import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { DropItem, Product, ProductCategory, SiteConfig } from './src/types.ts';

interface AdminAuthRecord {
  salt: string;
  hash: string;
  claimedAtMs: number;
}

interface PersistedSiteState {
  siteConfig: SiteConfig | null;
  productsOverride: Product[] | null;
  dropsOverride: DropItem[] | null;
  updatedAtMs: number | null;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), '.offdesk-data');
const AUTH_FILE_NAME = 'admin-auth.json';
const STATE_FILE_NAME = 'site-state.json';

// Runtime-only signing secret; read from env with strong ephemeral fallback
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const ALLOWED_CATEGORIES: ReadonlySet<string> = new Set([
  'gorras',
  'camisetas',
  'sudaderas',
  'accesorios',
]);

// Simple per-IP sliding-window rate limiter for admin auth attempts
const loginAttempts = new Map<string, number[]>();
const RATE_WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS_PER_WINDOW = 12;

function resolveConfinedDataFile(filename: string): string {
  const resolved = path.resolve(DATA_DIR, filename);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  return resolved;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readJsonFile<T>(filename: string, fallback: T): T {
  try {
    const filePath = resolveConfinedDataFile(filename);
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filename: string, payload: unknown): void {
  ensureDataDir();
  const filePath = resolveConfinedDataFile(filename);
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tmpPath, filePath);
}

let cachedAuthRecord: AdminAuthRecord | null = readJsonFile<AdminAuthRecord | null>(
  AUTH_FILE_NAME,
  null,
);
let cachedSiteState: PersistedSiteState = readJsonFile<PersistedSiteState>(
  STATE_FILE_NAME,
  {
    siteConfig: null,
    productsOverride: null,
    dropsOverride: null,
    updatedAtMs: null,
  },
);

function getEnvAdminKey(): string {
  return (process.env.ADMIN_ACCESS_KEY || '').trim();
}

function hasAdminKeyConfigured(): boolean {
  return Boolean(getEnvAdminKey()) || Boolean(cachedAuthRecord?.hash);
}

function constantTimeMatchPlain(candidate: string, expected: string): boolean {
  const digestA = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function verifyClaimedScrypt(candidate: string, record: AdminAuthRecord): boolean {
  const derived = crypto.scryptSync(candidate, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function verifyAdminPasscode(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (!trimmed) return false;
  const envKey = getEnvAdminKey();
  if (envKey) {
    return constantTimeMatchPlain(trimmed, envKey);
  }
  if (cachedAuthRecord?.hash && cachedAuthRecord?.salt) {
    return verifyClaimedScrypt(trimmed, cachedAuthRecord);
  }
  return false;
}

function createSignedAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
    'utf8',
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as { role?: string; exp?: number };
    return (
      decoded.role === 'admin' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return null;
  const match = /^Bearer\s+([^\s]+)$/i.exec(header.trim());
  return match ? match[1] : null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Sesión administrativa no válida o expirada.' });
    return;
  }
  next();
}

function isRateLimited(req: Request): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (loginAttempts.get(ip) || []).filter(
    (ts) => now - ts < RATE_WINDOW_MS,
  );
  if (recent.length >= MAX_ATTEMPTS_PER_WINDOW) {
    loginAttempts.set(ip, recent);
    return true;
  }
  recent.push(now);
  loginAttempts.set(ip, recent);
  return false;
}

function clearRateLimit(req: Request): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  loginAttempts.delete(ip);
}

function sanitizeSafeUrl(
  value: unknown,
  allowEmpty = false,
  maxLength = 500,
): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty ? '' : null;
  if (trimmed.length > maxLength) return null;

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return null;
  }

  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function readBoundedString(
  value: unknown,
  minLen: number,
  maxLen: number,
): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) return null;
  return trimmed;
}

function validateSiteConfig(raw: unknown): SiteConfig | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const brandTagline = readBoundedString(obj['brandTagline'], 1, 120);
  const locationLabel = readBoundedString(obj['locationLabel'], 1, 120);
  const heroTitle = readBoundedString(obj['heroTitle'], 2, 160);
  const heroSubtitle = readBoundedString(obj['heroSubtitle'], 2, 400);
  const heroPrimaryCta = readBoundedString(obj['heroPrimaryCta'], 1, 60);
  const heroSecondaryCta = readBoundedString(obj['heroSecondaryCta'], 1, 60);
  const marqueeText = readBoundedString(obj['marqueeText'], 2, 400);
  const winterBannerBadge = readBoundedString(obj['winterBannerBadge'], 1, 120);
  const winterBannerTitle = readBoundedString(obj['winterBannerTitle'], 2, 160);
  const winterBannerText = readBoundedString(obj['winterBannerText'], 2, 400);
  const dropsPageTitle = readBoundedString(obj['dropsPageTitle'], 2, 140);
  const dropsPageSubtitle = readBoundedString(obj['dropsPageSubtitle'], 2, 400);
  const aboutHeadline = readBoundedString(obj['aboutHeadline'], 2, 140);
  const aboutIntro = readBoundedString(obj['aboutIntro'], 2, 400);
  const aboutStory = readBoundedString(obj['aboutStory'], 0, 1200);
  const aboutPhilosophy = readBoundedString(obj['aboutPhilosophy'], 0, 600);
  const aboutTeam = readBoundedString(obj['aboutTeam'], 0, 600);
  const aboutImageUrl = sanitizeSafeUrl(obj['aboutImageUrl'], true, 500);
  const contactPhone = readBoundedString(obj['contactPhone'], 3, 30);
  const instagramHandle = readBoundedString(obj['instagramHandle'], 1, 60);
  const instagramDirectUrl = sanitizeSafeUrl(obj['instagramDirectUrl'], false, 300);
  const tiktokHandle = readBoundedString(obj['tiktokHandle'], 1, 60);

  if (
    brandTagline === null ||
    locationLabel === null ||
    heroTitle === null ||
    heroSubtitle === null ||
    heroPrimaryCta === null ||
    heroSecondaryCta === null ||
    marqueeText === null ||
    winterBannerBadge === null ||
    winterBannerTitle === null ||
    winterBannerText === null ||
    dropsPageTitle === null ||
    dropsPageSubtitle === null ||
    aboutHeadline === null ||
    aboutIntro === null ||
    aboutStory === null ||
    aboutPhilosophy === null ||
    aboutTeam === null ||
    aboutImageUrl === null ||
    contactPhone === null ||
    instagramHandle === null ||
    instagramDirectUrl === null ||
    tiktokHandle === null ||
    typeof obj['promoCodeEnabled'] !== 'boolean'
  ) {
    return null;
  }

  const discountPct = Number(obj['promoCodeDiscountPct']);
  const capPair = Number(obj['capPairPromoPrice']);
  const teePair = Number(obj['teePairPromoPrice']);
  if (
    !Number.isFinite(discountPct) ||
    discountPct < 0 ||
    discountPct > 90 ||
    !Number.isFinite(capPair) ||
    capPair < 0 ||
    capPair > 500 ||
    !Number.isFinite(teePair) ||
    teePair < 0 ||
    teePair > 500
  ) {
    return null;
  }

  return {
    brandTagline,
    locationLabel,
    heroTitle,
    heroSubtitle,
    heroPrimaryCta,
    heroSecondaryCta,
    marqueeText,
    winterBannerBadge,
    winterBannerTitle,
    winterBannerText,
    dropsPageTitle,
    dropsPageSubtitle,
    aboutHeadline,
    aboutIntro,
    aboutStory,
    aboutPhilosophy,
    aboutTeam,
    aboutImageUrl,
    contactPhone,
    instagramHandle: instagramHandle.replace(/^@/, ''),
    instagramDirectUrl,
    tiktokHandle: tiktokHandle.replace(/^@/, ''),
    promoCodeEnabled: obj['promoCodeEnabled'],
    promoCodeDiscountPct: Math.round(discountPct),
    capPairPromoPrice: Number(capPair.toFixed(2)),
    teePairPromoPrice: Number(teePair.toFixed(2)),
  };
}

function validateProductsList(raw: unknown): Product[] | null {
  if (!Array.isArray(raw) || raw.length > 100) return null;
  const validated: Product[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
    const obj = entry as Record<string, unknown>;
    const id = readBoundedString(obj['id'], 1, 128);
    const name = readBoundedString(obj['name'], 2, 100);
    const sku = readBoundedString(obj['sku'], 2, 32);
    const category = obj['category'];
    const price = Number(obj['price']);
    const imageUrl = sanitizeSafeUrl(obj['imageUrl'], false, 500);
    const description = readBoundedString(obj['description'] ?? '', 0, 500);
    const colorway = readBoundedString(obj['colorway'] ?? 'Core', 0, 40);

    if (
      !id ||
      !/^[a-zA-Z0-9_-]+$/.test(id) ||
      !name ||
      !sku ||
      !/^[A-Za-z0-9_-]+$/.test(sku) ||
      typeof category !== 'string' ||
      !ALLOWED_CATEGORIES.has(category) ||
      !Number.isFinite(price) ||
      price <= 0 ||
      price > 5000 ||
      !imageUrl ||
      description === null ||
      colorway === null ||
      typeof obj['active'] !== 'boolean'
    ) {
      return null;
    }

    let promoPairPrice: number | undefined;
    if (
      obj['promoPairPrice'] !== undefined &&
      obj['promoPairPrice'] !== null &&
      obj['promoPairPrice'] !== ''
    ) {
      const parsedPair = Number(obj['promoPairPrice']);
      if (!Number.isFinite(parsedPair) || parsedPair < 0 || parsedPair > 10000) {
        return null;
      }
      if (parsedPair > 0) {
        promoPairPrice = Number(parsedPair.toFixed(2));
      }
    }

    let gallery: { url: string; label: string }[] | undefined;
    if (Array.isArray(obj['gallery'])) {
      gallery = [];
      for (const slide of obj['gallery'].slice(0, 16)) {
        if (!slide || typeof slide !== 'object') continue;
        const sObj = slide as Record<string, unknown>;
        const url = sanitizeSafeUrl(sObj['url'], false, 500);
        const label = readBoundedString(sObj['label'] ?? 'Vista', 1, 40);
        if (url && label) {
          gallery.push({ url, label });
        }
      }
      if (gallery.length === 0) gallery = undefined;
    }

    validated.push({
      id,
      name,
      sku: sku.toUpperCase(),
      category: category as ProductCategory,
      price: Number(price.toFixed(2)),
      ...(promoPairPrice !== undefined ? { promoPairPrice } : {}),
      stock: 999,
      description,
      imageUrl,
      ...(gallery ? { gallery } : {}),
      isPromoPack: Boolean(obj['isPromoPack']),
      colorway: colorway || 'Core',
      active: obj['active'],
      isSeedPreview: false,
    });
  }

  return validated;
}

function validateDropsList(raw: unknown): DropItem[] | null {
  if (!Array.isArray(raw) || raw.length > 40) return null;
  const validated: DropItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
    const obj = entry as Record<string, unknown>;
    const id = readBoundedString(obj['id'], 1, 128);
    const title = readBoundedString(obj['title'], 2, 100);
    const subtitle = readBoundedString(obj['subtitle'], 2, 240);
    const releaseDateLabel = readBoundedString(obj['releaseDateLabel'], 2, 60);
    const discountLabel = readBoundedString(obj['discountLabel'], 2, 60);
    const category = readBoundedString(obj['category'], 2, 40);
    const imageUrl = sanitizeSafeUrl(obj['imageUrl'], false, 500);

    if (
      !id ||
      !/^[a-zA-Z0-9_-]+$/.test(id) ||
      !title ||
      !subtitle ||
      !releaseDateLabel ||
      !discountLabel ||
      !category ||
      !imageUrl ||
      typeof obj['active'] !== 'boolean'
    ) {
      return null;
    }

    validated.push({
      id,
      title,
      subtitle,
      releaseDateLabel,
      discountLabel,
      category,
      imageUrl,
      active: obj['active'],
      isSeedPreview: false,
    });
  }

  return validated;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '512kb' }));

  // Admin auth status
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const authenticated = token ? verifyAdminToken(token) : false;
    res.json({
      hasKeyConfigured: hasAdminKeyConfigured(),
      envConfigured: Boolean(getEnvAdminKey()),
      authenticated,
    });
  });

  // First-run one-time claim route (only when ADMIN_ACCESS_KEY env var is unset and unclaimed)
  app.post('/api/admin/claim', (req: Request, res: Response) => {
    if (hasAdminKeyConfigured()) {
      res.status(409).json({
        error: 'La clave de administrador ya está configurada.',
      });
      return;
    }

    const body = req.body as { key?: unknown } | undefined;
    const rawKey = typeof body?.key === 'string' ? body.key.trim() : '';
    if (rawKey.length < 4 || rawKey.length > 64) {
      res.status(400).json({
        error: 'La clave debe tener entre 4 y 64 caracteres.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(rawKey, salt, 64).toString('hex');
    const record: AdminAuthRecord = {
      salt,
      hash,
      claimedAtMs: Date.now(),
    };
    cachedAuthRecord = record;
    writeJsonFile(AUTH_FILE_NAME, record);

    const token = createSignedAdminToken();
    res.status(201).json({ token, expiresInMs: TOKEN_TTL_MS });
  });

  // Key-only admin login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    if (isRateLimited(req)) {
      res.status(429).json({
        error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
      });
      return;
    }

    if (!hasAdminKeyConfigured()) {
      res.status(409).json({
        error: 'No hay clave configurada todavía. Configura la clave primero.',
      });
      return;
    }

    const body = req.body as { key?: unknown } | undefined;
    const key = typeof body?.key === 'string' ? body.key : '';
    if (!verifyAdminPasscode(key)) {
      res.status(401).json({ error: 'Clave incorrecta.' });
      return;
    }

    clearRateLimit(req);
    const token = createSignedAdminToken();
    res.json({ token, expiresInMs: TOKEN_TTL_MS });
  });

  // Public live site state read
  app.get('/api/site-state', (_req: Request, res: Response) => {
    res.json(cachedSiteState);
  });

  // Admin: save live site config (Hero, Marquee, About, Promos, Contact)
  app.put(
    '/api/admin/site-config',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const validated = validateSiteConfig(req.body);
      if (!validated) {
        res.status(400).json({
          error: 'Datos de configuración inválidos o URL no permitida.',
        });
        return;
      }
      cachedSiteState = {
        ...cachedSiteState,
        siteConfig: validated,
        updatedAtMs: Date.now(),
      };
      writeJsonFile(STATE_FILE_NAME, cachedSiteState);
      res.json({ ok: true, siteConfig: validated });
    },
  );

  // Admin: save full product catalog overrides
  app.put(
    '/api/admin/products',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const body = req.body as { products?: unknown } | undefined;
      const validated = validateProductsList(body?.products);
      if (!validated) {
        res.status(400).json({
          error: 'Listado de productos inválido o con campos fuera de rango.',
        });
        return;
      }
      cachedSiteState = {
        ...cachedSiteState,
        productsOverride: validated,
        updatedAtMs: Date.now(),
      };
      writeJsonFile(STATE_FILE_NAME, cachedSiteState);
      res.json({ ok: true, products: validated });
    },
  );

  // Admin: save full drops list overrides
  app.put(
    '/api/admin/drops',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const body = req.body as { drops?: unknown } | undefined;
      const validated = validateDropsList(body?.drops);
      if (!validated) {
        res.status(400).json({
          error: 'Listado de drops inválido o con campos fuera de rango.',
        });
        return;
      }
      cachedSiteState = {
        ...cachedSiteState,
        dropsOverride: validated,
        updatedAtMs: Date.now(),
      };
      writeJsonFile(STATE_FILE_NAME, cachedSiteState);
      res.json({ ok: true, drops: validated });
    },
  );

  // Admin: restore default texts
  app.post(
    '/api/admin/reset-config',
    requireAdminAuth,
    (_req: Request, res: Response) => {
      cachedSiteState = {
        ...cachedSiteState,
        siteConfig: null,
        updatedAtMs: Date.now(),
      };
      writeJsonFile(STATE_FILE_NAME, cachedSiteState);
      res.json({ ok: true });
    },
  );

  if (IS_PRODUCTION) {
    const distDir = path.resolve(process.cwd(), 'dist/offdesk-store/browser');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OFFDESK_ server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
