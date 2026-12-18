import { Injectable, OnDestroy, computed, effect, signal } from '@angular/core';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
  logoutUser,
  signInWithGoogle,
  testConnection,
} from '../../firebase';
import {
  AppSection,
  CartItem,
  DropItem,
  LoginEventRecord,
  Product,
  ProductCategory,
  RegisteredUserRecord,
  SiteConfig,
  ToastMessage,
  UserPrivateProfile,
} from '../../types';
import {
  DEFAULT_SITE_CONFIG,
  INITIAL_SEED_DROPS,
  INITIAL_SEED_PRODUCTS,
  LEGACY_DROP_IDS,
  LEGACY_SEED_IDS,
  OrderCustomerDetails,
  attachProductPresentation,
  buildInstagramOrderMessage,
} from '../../data/seedCatalog';

@Injectable({ providedIn: 'root' })
export class OffdeskStoreService implements OnDestroy {

  readonly section = signal<AppSection>('home');
  readonly catalogCategory = signal<'all' | ProductCategory>('all');
  readonly mobileMenuOpen = signal(false);
  readonly cartOpen = signal(false);

  readonly user = signal<User | null>(null);
  readonly authReady = signal(false);
  readonly isAdmin = signal(false);
  readonly profile = signal<UserPrivateProfile | null>(null);

  private readonly firestoreProducts = signal<Product[]>([]);
  private readonly productsLoaded = signal(false);
  private readonly firestoreDrops = signal<DropItem[]>([]);
  private readonly dropsLoaded = signal(false);
  private readonly firestoreSiteConfig = signal<SiteConfig | null>(null);

  // Admin-key session (in-memory only, never localStorage/sessionStorage)
  private readonly adminToken = signal<string | null>(null);
  readonly adminKeyAuthenticated = computed(() => Boolean(this.adminToken()));
  readonly adminKeyConfigured = signal<boolean>(true);
  readonly adminEnvConfigured = signal<boolean>(false);
  readonly adminStatusLoaded = signal<boolean>(false);

  // Live server-persisted overrides (populated by /api/site-state)
  private readonly serverSiteConfig = signal<SiteConfig | null>(null);
  private readonly serverProductsOverride = signal<Product[] | null>(null);
  private readonly serverDropsOverride = signal<DropItem[] | null>(null);

  readonly siteConfig = computed<SiteConfig>(() => ({
    ...DEFAULT_SITE_CONFIG,
    ...(this.firestoreSiteConfig() ?? {}),
    ...(this.serverSiteConfig() ?? {}),
  }));

  readonly subscribedDropIds = signal<string[]>(this.loadInitialDropAlerts());
  readonly loginEvents = signal<LoginEventRecord[]>([]);
  readonly registeredUsers = signal<RegisteredUserRecord[]>([]);

  readonly cart = signal<CartItem[]>(this.loadInitialCart());
  readonly promoCode = signal('');
  readonly toasts = signal<ToastMessage[]>([]);
  readonly pushPermission = signal<NotificationPermission | 'unsupported'>(
    this.detectPushPermission(),
  );

  readonly products = computed<Product[]>(() => {
    const serverOverride = this.serverProductsOverride();
    if (serverOverride && serverOverride.length > 0) {
      return serverOverride.map(attachProductPresentation);
    }
    const loaded = this.productsLoaded();
    const list = this.firestoreProducts();
    if (loaded && list.length > 0) {
      const hasNewCatalog = list.some((p) => p.id === 'offdesk_cap_blue');
      if (!hasNewCatalog) {
        return INITIAL_SEED_PRODUCTS;
      }
      const mapped = list.map(attachProductPresentation);
      const hasSweatshirt = mapped.some(
        (p) => p.id === 'offdesk_sweatshirt_black',
      );
      if (!hasSweatshirt) {
        const seedSweatshirt = INITIAL_SEED_PRODUCTS.find(
          (p) => p.id === 'offdesk_sweatshirt_black',
        );
        if (seedSweatshirt) {
          return [...mapped, seedSweatshirt];
        }
      }
      return mapped;
    }
    return INITIAL_SEED_PRODUCTS;
  });

  readonly drops = computed<DropItem[]>(() => {
    const serverOverride = this.serverDropsOverride();
    if (serverOverride) {
      return serverOverride;
    }
    const loaded = this.dropsLoaded();
    const list = this.firestoreDrops().filter(
      (d) => !LEGACY_DROP_IDS.includes(d.id),
    );
    if (loaded && list.length > 0) {
      const hasNewWinterDrop = list.some((d) => d.id === 'drop_winter_cold');
      if (!hasNewWinterDrop) {
        return INITIAL_SEED_DROPS;
      }
      return list;
    }
    return INITIAL_SEED_DROPS;
  });

  readonly totalCartItems = computed(() =>
    this.cart().reduce((acc, item) => acc + item.quantity, 0),
  );

  readonly userLoginEvents = computed(() => {
    const uid = this.user()?.uid;
    return uid ? this.loginEvents().filter((e) => e.userId === uid) : [];
  });

  private unsubAuth?: () => void;
  private unsubProducts?: () => void;
  private unsubDrops?: () => void;
  private unsubSiteConfig?: () => void;
  private unsubProfile?: () => void;
  private unsubPush?: () => void;
  private unsubLoginEvents?: () => void;
  private unsubUsers?: () => void;
  private seededOnConnect = false;

  constructor() {
    void testConnection();
    this.initAuthListener();
    this.initPublicListeners();
    void this.refreshAdminStatus();
    void this.loadServerSiteState();

    effect(() => {
      const currentCart = this.cart();
      try {
        localStorage.setItem('offdesk_cart_v1', JSON.stringify(currentCart));
      } catch {
        // Ignore storage quota issues
      }
    });

    effect(() => {
      const ready = this.authReady();
      const admin = this.isAdmin();
      const prodLoaded = this.productsLoaded();
      const drpLoaded = this.dropsLoaded();
      const fsProducts = this.firestoreProducts();
      const fsDrops = this.firestoreDrops();

      if (!ready || !admin || !prodLoaded || !drpLoaded || this.seededOnConnect) {
        return;
      }

      const needsInitialSeed = fsProducts.length === 0;
      const needsCatalogMigration =
        fsProducts.some((p) => LEGACY_SEED_IDS.includes(p.id)) ||
        !fsProducts.some((p) => p.id === 'offdesk_cap_pack') ||
        !fsProducts.some((p) => p.id === 'offdesk_sweatshirt_black') ||
        fsProducts.some(
          (p) =>
            p.id === 'offdesk_cap_blue' &&
            !p.imageUrl.includes('WhatsApp_Image_2026-11-18_at_22.38.13_0b2cf49b'),
        ) ||
        fsDrops.some((d) => LEGACY_DROP_IDS.includes(d.id));

      if (needsInitialSeed || needsCatalogMigration) {
        this.seededOnConnect = true;
        void this.seedDatabase();
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubAuth?.();
    this.unsubProducts?.();
    this.unsubDrops?.();
    this.unsubSiteConfig?.();
    this.cleanupUserListeners();
  }

  private detectPushPermission(): NotificationPermission | 'unsupported' {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  }

  private loadInitialCart(): CartItem[] {
    try {
      const saved = localStorage.getItem('offdesk_cart_v1');
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Partial<CartItem>[];
      return parsed
        .filter((i): i is CartItem => Boolean(i && i.product && i.quantity))
        .map((i) => ({
          product: i.product,
          quantity: i.quantity,
          size:
            i.size ||
            (i.product.category === 'camisetas' ||
            i.product.category === 'sudaderas'
              ? 'M'
              : 'Talla Única'),
        }));
    } catch {
      return [];
    }
  }

  private loadInitialDropAlerts(): string[] {
    try {
      const saved = localStorage.getItem('offdesk_drop_alerts_v1');
      if (!saved) return [];
      const parsed = JSON.parse(saved) as unknown;
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : [];
    } catch {
      return [];
    }
  }

  private saveDropAlerts(ids: string[]): void {
    try {
      localStorage.setItem('offdesk_drop_alerts_v1', JSON.stringify(ids));
    } catch {
      // Ignore storage quota issues
    }
  }

  private cleanupUserListeners(): void {
    this.unsubProfile?.();
    this.unsubPush?.();
    this.unsubLoginEvents?.();
    this.unsubUsers?.();
    this.unsubProfile = undefined;
    this.unsubPush = undefined;
    this.unsubLoginEvents = undefined;
    this.unsubUsers = undefined;
  }

  private initAuthListener(): void {
    this.unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
        this.user.set(currentUser);
        this.cleanupUserListeners();

        if (!currentUser) {
          this.isAdmin.set(false);
          this.profile.set(null);
          this.subscribedDropIds.set(this.loadInitialDropAlerts());
          this.loginEvents.set([]);
          this.registeredUsers.set([]);
          this.authReady.set(true);
          return;
        }

        const isBootstrapped =
          currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL &&
          currentUser.emailVerified;

        let hasAdminMarker = false;
        try {
          const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
          hasAdminMarker = adminSnap.exists();
        } catch {
          hasAdminMarker = false;
        }

        const adminFlag = isBootstrapped || hasAdminMarker;
        this.isAdmin.set(adminFlag);

        let isNewRegistration = false;
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const existingSnap = await getDoc(userRef);
          const safeDisplayName = (
            currentUser.displayName?.trim() || 'Cliente OFFDESK_'
          ).slice(0, 80);
          const safeEmail = (
            currentUser.email?.trim() || 'usuario@offdesk.es'
          ).slice(0, 120);

          if (!existingSnap.exists()) {
            isNewRegistration = true;
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: safeDisplayName,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          const sessionKey = `offdesk_login_recorded_${currentUser.uid}`;
          const alreadyRecorded =
            typeof sessionStorage !== 'undefined' &&
            sessionStorage.getItem(sessionKey) === '1';

          if (!alreadyRecorded && currentUser.emailVerified) {
            const rawPlatform =
              typeof navigator !== 'undefined'
                ? `${navigator.platform || 'Web'} · ${navigator.language || 'es'}`
                : 'Web Browser';
            const browserSummary = rawPlatform.trim().slice(0, 120) || 'Web Browser';
            await addDoc(collection(db, 'loginEvents'), {
              userId: currentUser.uid,
              displayName: safeDisplayName,
              email: safeEmail,
              eventType: isNewRegistration ? 'registro' : 'login',
              provider: 'google',
              deviceLabel: browserSummary,
              createdAt: serverTimestamp(),
            });
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.setItem(sessionKey, '1');
            }
          }
        } catch {
          // Non-blocking if email not verified
        }

        this.attachUserListeners(currentUser, adminFlag);
        this.authReady.set(true);
    });
  }

  private initPublicListeners(): void {
    const productsPath = 'products';
    this.unsubProducts = onSnapshot(
      collection(db, productsPath),
      (snapshot) => {
          const list: Product[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data['name'] || ''),
              sku: String(data['sku'] || ''),
              category: data['category'] || 'gorras',
              price: Number(data['price'] || 0),
              promoPairPrice:
                data['promoPairPrice'] !== undefined
                  ? Number(data['promoPairPrice'])
                  : undefined,
              stock: Number(data['stock'] || 0),
              description: data['description'] ? String(data['description']) : '',
              imageUrl: String(data['imageUrl'] || ''),
              colorway: data['colorway'] ? String(data['colorway']) : '',
              active: Boolean(data['active']),
              isSeedPreview: false,
            };
          });
          this.firestoreProducts.set(list);
          this.productsLoaded.set(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, productsPath);
      },
    );

    const dropsPath = 'drops';
    this.unsubDrops = onSnapshot(
      collection(db, dropsPath),
      (snapshot) => {
          const list: DropItem[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data['title'] || ''),
              subtitle: String(data['subtitle'] || ''),
              releaseDateLabel: String(data['releaseDateLabel'] || ''),
              discountLabel: String(data['discountLabel'] || ''),
              category: String(data['category'] || ''),
              imageUrl: String(data['imageUrl'] || ''),
              active: Boolean(data['active']),
              isSeedPreview: false,
            };
          });
          this.firestoreDrops.set(list);
          this.dropsLoaded.set(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, dropsPath);
      },
    );

    const siteConfigPath = 'siteConfig/main';
    this.unsubSiteConfig = onSnapshot(
      doc(db, 'siteConfig', 'main'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          this.firestoreSiteConfig.set({
            ...DEFAULT_SITE_CONFIG,
            brandTagline: String(d['brandTagline'] || DEFAULT_SITE_CONFIG.brandTagline),
            locationLabel: String(d['locationLabel'] || DEFAULT_SITE_CONFIG.locationLabel),
            heroTitle: String(d['heroTitle'] || DEFAULT_SITE_CONFIG.heroTitle),
            heroSubtitle: String(d['heroSubtitle'] || DEFAULT_SITE_CONFIG.heroSubtitle),
            heroPrimaryCta: String(d['heroPrimaryCta'] || DEFAULT_SITE_CONFIG.heroPrimaryCta),
            heroSecondaryCta: String(d['heroSecondaryCta'] || DEFAULT_SITE_CONFIG.heroSecondaryCta),
            marqueeText: String(d['marqueeText'] || DEFAULT_SITE_CONFIG.marqueeText),
            winterBannerBadge: String(d['winterBannerBadge'] || DEFAULT_SITE_CONFIG.winterBannerBadge),
            winterBannerTitle: String(d['winterBannerTitle'] || DEFAULT_SITE_CONFIG.winterBannerTitle),
            winterBannerText: String(d['winterBannerText'] || DEFAULT_SITE_CONFIG.winterBannerText),
            dropsPageTitle: String(d['dropsPageTitle'] || DEFAULT_SITE_CONFIG.dropsPageTitle),
            dropsPageSubtitle: String(d['dropsPageSubtitle'] || DEFAULT_SITE_CONFIG.dropsPageSubtitle),
            aboutHeadline: String(d['aboutHeadline'] || DEFAULT_SITE_CONFIG.aboutHeadline),
            aboutIntro: String(d['aboutIntro'] || DEFAULT_SITE_CONFIG.aboutIntro),
            aboutStory: String(d['aboutStory'] || ''),
            aboutPhilosophy: String(d['aboutPhilosophy'] || ''),
            aboutTeam: String(d['aboutTeam'] || ''),
            aboutImageUrl: String(d['aboutImageUrl'] || ''),
            contactPhone: String(d['contactPhone'] || DEFAULT_SITE_CONFIG.contactPhone),
            instagramHandle: String(d['instagramHandle'] || DEFAULT_SITE_CONFIG.instagramHandle),
            instagramDirectUrl: String(d['instagramDirectUrl'] || DEFAULT_SITE_CONFIG.instagramDirectUrl),
            tiktokHandle: String(d['tiktokHandle'] || DEFAULT_SITE_CONFIG.tiktokHandle),
            promoCodeEnabled:
              d['promoCodeEnabled'] !== undefined
                ? Boolean(d['promoCodeEnabled'])
                : DEFAULT_SITE_CONFIG.promoCodeEnabled,
            promoCodeDiscountPct:
              d['promoCodeDiscountPct'] !== undefined
                ? Number(d['promoCodeDiscountPct'])
                : DEFAULT_SITE_CONFIG.promoCodeDiscountPct,
            capPairPromoPrice:
              d['capPairPromoPrice'] !== undefined
                ? Number(d['capPairPromoPrice'])
                : DEFAULT_SITE_CONFIG.capPairPromoPrice,
            teePairPromoPrice:
              d['teePairPromoPrice'] !== undefined
                ? Number(d['teePairPromoPrice'])
                : DEFAULT_SITE_CONFIG.teePairPromoPrice,
          });
        }
      },
      (error) => {
        // Ignore unauthenticated read errors on non-existent siteConfig cleanly
        if (error instanceof Error && !error.message.includes('permission')) {
          handleFirestoreError(error, OperationType.GET, siteConfigPath);
        }
      },
    );
  }

  private attachUserListeners(currentUser: User, adminFlag: boolean): void {
    const profilePath = `users/${currentUser.uid}/private/profile`;
    this.unsubProfile = onSnapshot(
      doc(db, 'users', currentUser.uid, 'private', 'profile'),
      (snap) => {
          if (snap.exists()) {
            const d = snap.data();
            this.profile.set({
              uid: currentUser.uid,
              fullName: String(d['fullName'] || ''),
              email: String(d['email'] || ''),
              phone: String(d['phone'] || ''),
              address: String(d['address'] || ''),
              city: String(d['city'] || ''),
              postalCode: String(d['postalCode'] || ''),
              country: String(d['country'] || 'España'),
              notes: d['notes'] ? String(d['notes']) : '',
              pushEnabled: Boolean(d['pushEnabled']),
            });
          }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, profilePath);
      },
    );

    const pushPath = 'pushSubscriptions';
    const pushQ = query(
      collection(db, pushPath),
      where('userId', '==', currentUser.uid),
    );
    this.unsubPush = onSnapshot(
      pushQ,
      (snapshot) => {
          this.subscribedDropIds.set(
            snapshot.docs.map((d) => String(d.data()['dropId'] || '')),
          );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, pushPath);
      },
    );

    const loginPath = 'loginEvents';
    const loginQ = adminFlag
      ? query(collection(db, loginPath))
      : query(collection(db, loginPath), where('userId', '==', currentUser.uid));
    this.unsubLoginEvents = onSnapshot(
      loginQ,
      (snapshot) => {
          const list: LoginEventRecord[] = snapshot.docs.map((d) => {
            const data = d.data();
            const createdAt = data['createdAt'] as { toMillis?: () => number } | undefined;
            const ts = createdAt?.toMillis ? createdAt.toMillis() : 0;
            return {
              id: d.id,
              userId: String(data['userId'] || ''),
              displayName: String(data['displayName'] || ''),
              email: String(data['email'] || ''),
              eventType: data['eventType'] === 'registro' ? 'registro' : 'login',
              provider: 'google',
              deviceLabel: String(data['deviceLabel'] || ''),
              createdAtMs: ts,
            };
          });
          list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
          this.loginEvents.set(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, loginPath);
      },
    );

    if (adminFlag) {
      const usersPath = 'users';
      this.unsubUsers = onSnapshot(
        collection(db, usersPath),
        (snapshot) => {
            const list: RegisteredUserRecord[] = snapshot.docs.map((d) => {
              const data = d.data();
              const createdAt = data['createdAt'] as { toMillis?: () => number } | undefined;
              const ts = createdAt?.toMillis ? createdAt.toMillis() : 0;
              return {
                uid: d.id,
                displayName: String(data['displayName'] || 'Usuario OFFDESK_'),
                createdAtMs: ts,
              };
            });
            list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
            this.registeredUsers.set(list);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, usersPath);
        },
      );
    }
  }

  navigate(target: AppSection, category?: 'all' | ProductCategory): void {
    if (category) {
      this.catalogCategory.set(category);
    }
    this.section.set(target);
    this.mobileMenuOpen.set(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  pushToast(toast: Omit<ToastMessage, 'id'>): void {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    this.toasts.update((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      this.dismissToast(id);
    }, 4500);
  }

  dismissToast(id: string): void {
    this.toasts.update((prev) => prev.filter((t) => t.id !== id));
  }

  async signIn(): Promise<void> {
    try {
      const result = await signInWithGoogle();
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(`offdesk_login_recorded_${result.user.uid}`);
      }
      this.pushToast({
        type: 'success',
        title: `Bienvenido, ${result.user.displayName || 'miembro OFFDESK_'}`,
        description: 'Sesión iniciada y registrada correctamente.',
      });
    } catch (error) {
      this.pushToast({
        type: 'error',
        title: 'No se pudo iniciar sesión',
        description:
          error instanceof Error
            ? error.message
            : 'Comprueba la ventana emergente de Google.',
      });
    }
  }

  async signOut(): Promise<void> {
    const current = this.user();
    if (current && typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(`offdesk_login_recorded_${current.uid}`);
    }
    await logoutUser();
    this.pushToast({
      type: 'info',
      title: 'Sesión cerrada',
      description: 'Puedes volver a iniciar sesión cuando quieras.',
    });
  }

  copyTextToClipboardSync(text: string): boolean {
    if (!text || typeof document === 'undefined') return false;

    let copied = false;
    try {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.left = '-9999px';
      helper.style.top = '0';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.focus({ preventScroll: true });
      helper.select();
      helper.setSelectionRange(0, text.length);
      copied = document.execCommand('copy');
      document.body.removeChild(helper);
    } catch {
      copied = false;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).catch(() => undefined);
      copied = true;
    }

    return copied;
  }

  copyOrderSummaryToClipboard(customer?: OrderCustomerDetails): boolean {
    const profile = this.profile();
    const user = this.user();
    const cfg = this.siteConfig();
    const resolvedCustomer: OrderCustomerDetails = {
      name: customer?.name?.trim() || profile?.fullName || user?.displayName || undefined,
      phone: customer?.phone?.trim() || profile?.phone || undefined,
      postalCode: customer?.postalCode?.trim() || profile?.postalCode || undefined,
    };
    const msg = buildInstagramOrderMessage(
      this.cart(),
      this.promoCode(),
      resolvedCustomer,
      {
        capPairPromoPrice: cfg.capPairPromoPrice,
        teePairPromoPrice: cfg.teePairPromoPrice,
        promoCodeEnabled: cfg.promoCodeEnabled,
        promoCodeDiscountPct: cfg.promoCodeDiscountPct,
      },
      cfg.instagramHandle,
    );
    if (!msg) return false;
    return this.copyTextToClipboardSync(msg);
  }

  addToCart(product: Product, qty = 1, size?: string): void {
    const resolvedSize =
      size ||
      (product.category === 'camisetas' || product.category === 'sudaderas'
        ? 'M'
        : 'Talla Única');

    this.cart.update((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.size === resolvedSize,
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.size === resolvedSize
            ? { ...item, product, quantity: item.quantity + qty }
            : item,
        );
      }
      return [...prev, { product, quantity: qty, size: resolvedSize }];
    });

    const copied = this.copyOrderSummaryToClipboard();
    this.pushToast({
      type: 'success',
      title: 'Añadido al carrito',
      description: copied
        ? `${qty}× ${product.name} · Talla ${resolvedSize} (pedido copiado)`
        : `${qty}× ${product.name} · Talla ${resolvedSize}`,
    });
  }

  updateCartQty(productId: string, size: string, delta: number): void {
    const liveList = this.products();
    this.cart.update((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId || item.size !== size) return item;
          const liveProduct =
            liveList.find((p) => p.id === productId) || item.product;
          return {
            ...item,
            product: liveProduct,
            quantity: Math.max(0, item.quantity + delta),
          };
        })
        .filter((item) => item.quantity > 0),
    );
    this.copyOrderSummaryToClipboard();
  }

  updateCartSize(productId: string, oldSize: string, newSize: string): void {
    if (oldSize === newSize) return;
    this.cart.update((prev) => {
      const target = prev.find(
        (item) => item.product.id === productId && item.size === oldSize,
      );
      if (!target) return prev;
      const duplicate = prev.find(
        (item) => item.product.id === productId && item.size === newSize,
      );
      if (duplicate) {
        return prev
          .filter(
            (item) => !(item.product.id === productId && item.size === oldSize),
          )
          .map((item) =>
            item.product.id === productId && item.size === newSize
              ? { ...item, quantity: item.quantity + target.quantity }
              : item,
          );
      }
      return prev.map((item) =>
        item.product.id === productId && item.size === oldSize
          ? { ...item, size: newSize }
          : item,
      );
    });
    this.copyOrderSummaryToClipboard();
  }

  removeCartItem(productId: string, size: string): void {
    this.cart.update((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.size === size),
      ),
    );
    this.copyOrderSummaryToClipboard();
  }

  clearCart(): void {
    this.cart.set([]);
    this.promoCode.set('');
  }

  applyPromoCode(code: string): void {
    const clean = code.trim().toUpperCase();
    const cfg = this.siteConfig();
    if (clean === 'FAM' && cfg.promoCodeEnabled && cfg.promoCodeDiscountPct > 0) {
      this.promoCode.set('FAM');
      this.copyOrderSummaryToClipboard();
      this.pushToast({
        type: 'success',
        title: 'Código FAM canjeado',
        description: `Descuento del ${cfg.promoCodeDiscountPct}% aplicado al resumen de tu carrito.`,
      });
    } else {
      this.promoCode.set('');
      this.copyOrderSummaryToClipboard();
      if (clean) {
        this.pushToast({
          type: 'error',
          title: 'Código no válido',
          description: 'El código introducido no es válido o no está activo.',
        });
      }
    }
  }

  async saveProfile(data: Omit<UserPrivateProfile, 'uid'>): Promise<void> {
    const currentUser = this.user();
    if (!currentUser) return;
    if (!currentUser.emailVerified) {
      this.pushToast({
        type: 'error',
        title: 'Correo pendiente de verificación',
        description:
          'Verifica tu cuenta de correo para guardar tus datos personales.',
      });
      return;
    }
    const path = `users/${currentUser.uid}/private/profile`;
    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'private', 'profile'), {
        uid: currentUser.uid,
        fullName: data.fullName.trim().slice(0, 100),
        email: data.email.trim().slice(0, 120),
        phone: data.phone.trim().slice(0, 30),
        address: data.address.trim().slice(0, 200),
        city: data.city.trim().slice(0, 80),
        postalCode: data.postalCode.trim().slice(0, 20),
        country: data.country.trim().slice(0, 60),
        notes: (data.notes || '').trim().slice(0, 300),
        pushEnabled: data.pushEnabled,
        updatedAt: serverTimestamp(),
      });
      this.pushToast({
        type: 'success',
        title: 'Datos personales guardados',
        description: 'Tu información se autocompletará en tu próxima compra.',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  async requestPushPermission(): Promise<NotificationPermission | 'unsupported'> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    if (Notification.permission === 'granted') {
      this.pushPermission.set('granted');
      return 'granted';
    }
    const perm = await Notification.requestPermission();
    this.pushPermission.set(perm);
    return perm;
  }

  sendPushOrToast(title: string, body: string): void {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(title, { body });
      } catch {
        // Fallback silently to in-app toast
      }
    }
    this.pushToast({ type: 'info', title, description: body });
  }

  async enableGlobalPush(): Promise<void> {
    const perm = await this.requestPushPermission();
    if (perm === 'granted') {
      this.sendPushOrToast(
        'Alertas OFFDESK_ activadas',
        'Te avisaremos al instante cuando empiecen descuentos exclusivos y nuevos drops.',
      );
    } else {
      this.pushToast({
        type: 'info',
        title: 'Alertas activadas en la aplicación',
        description:
          'Recibirás notificaciones en pantalla en cuanto comience un drop o promo exclusiva.',
      });
    }
  }

  async toggleDropAlert(drop: DropItem): Promise<void> {
    const perm = await this.requestPushPermission();
    const currentUser = this.user();
    if (!currentUser) {
      const exists = this.subscribedDropIds().includes(drop.id);
      const nextIds = exists
        ? this.subscribedDropIds().filter((id) => id !== drop.id)
        : [...this.subscribedDropIds(), drop.id];
      this.subscribedDropIds.set(nextIds);
      this.saveDropAlerts(nextIds);

      if (exists) {
        this.pushToast({
          type: 'info',
          title: 'Alerta desactivada',
          description: drop.title,
        });
      } else {
        this.sendPushOrToast(
          `Alerta activada para ${drop.title}`,
          perm === 'granted'
            ? 'Te notificaremos en el navegador cuando empiece el lanzamiento.'
            : 'Aviso activado en este dispositivo para el próximo drop.',
        );
      }
      return;
    }

    if (!currentUser.emailVerified) {
      this.pushToast({
        type: 'error',
        title: 'Verifica tu correo electrónico',
        description: 'Necesitas una cuenta verificada para guardar alertas push.',
      });
      return;
    }

    const subId = `${currentUser.uid}_${drop.id}`
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 128);
    const isAlreadySubscribed = this.subscribedDropIds().includes(drop.id);

    try {
      if (isAlreadySubscribed) {
        await deleteDoc(doc(db, 'pushSubscriptions', subId));
        this.pushToast({
          type: 'info',
          title: 'Alerta desactivada',
          description: drop.title,
        });
      } else {
        await setDoc(doc(db, 'pushSubscriptions', subId), {
          userId: currentUser.uid,
          dropId: drop.id.slice(0, 128),
          channel: perm === 'granted' ? 'browser_push' : 'in_app',
          createdAt: serverTimestamp(),
        });
        this.sendPushOrToast(
          `Notificación push activada: ${drop.title}`,
          `Aviso programado (${drop.discountLabel}).`,
        );
      }
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `pushSubscriptions/${subId}`,
      );
    }
  }

  async triggerTestPush(): Promise<void> {
    await this.requestPushPermission();
    this.sendPushOrToast(
      'OFFDESK_ · Alertas de Drops Activas',
      'Te avisaremos en cuanto salgan las nuevas prendas de invierno y ventajas en packs 2×25 € y 2×35 €.',
    );
  }

  async refreshAdminStatus(): Promise<void> {
    if (typeof fetch === 'undefined') return;
    try {
      const headers: Record<string, string> = {};
      const token = this.adminToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch('/api/admin/status', { headers });
      if (!res.ok) return;
      const data = (await res.json()) as {
        hasKeyConfigured?: boolean;
        envConfigured?: boolean;
        authenticated?: boolean;
      };
      this.adminKeyConfigured.set(Boolean(data.hasKeyConfigured));
      this.adminEnvConfigured.set(Boolean(data.envConfigured));
      if (token && !data.authenticated) {
        this.adminToken.set(null);
      }
    } catch {
      // Non-blocking fallback when API unavailable
    } finally {
      this.adminStatusLoaded.set(true);
    }
  }

  async loadServerSiteState(): Promise<void> {
    if (typeof fetch === 'undefined') return;
    try {
      const res = await fetch('/api/site-state');
      if (!res.ok) return;
      const data = (await res.json()) as {
        siteConfig?: SiteConfig | null;
        productsOverride?: Product[] | null;
        dropsOverride?: DropItem[] | null;
      };
      if (data.siteConfig) {
        this.serverSiteConfig.set(data.siteConfig);
      }
      if (Array.isArray(data.productsOverride) && data.productsOverride.length > 0) {
        this.serverProductsOverride.set(data.productsOverride);
      }
      if (Array.isArray(data.dropsOverride)) {
        this.serverDropsOverride.set(data.dropsOverride);
      }
    } catch {
      // Keep default/Firestore state silently
    }
  }

  async claimAdminKey(key: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        return {
          ok: false,
          error: data.error || 'No se pudo configurar la clave de administrador.',
        };
      }
      this.adminToken.set(data.token);
      this.adminKeyConfigured.set(true);
      this.pushToast({
        type: 'success',
        title: 'Panel Admin desbloqueado',
        description: 'Clave guardada. Ya puedes editar la aplicación en vivo.',
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Error de conexión con el servidor.' };
    }
  }

  async loginWithAdminKey(key: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        return {
          ok: false,
          error: data.error || 'Clave incorrecta.',
        };
      }
      this.adminToken.set(data.token);
      this.pushToast({
        type: 'success',
        title: 'Acceso concedido al Panel Admin',
        description: 'Todos los cambios que guardes actualizarán la tienda.',
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Error de conexión con el servidor.' };
    }
  }

  lockAdminPanel(): void {
    this.adminToken.set(null);
    this.pushToast({
      type: 'info',
      title: 'Panel Admin bloqueado',
      description: 'Introduce de nuevo la clave para volver a editar.',
    });
  }

  async saveSiteConfig(nextConfig: SiteConfig): Promise<boolean> {
    const token = this.adminToken();
    let savedOnServer = false;

    if (token) {
      try {
        const res = await fetch('/api/admin/site-config', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(nextConfig),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          siteConfig?: SiteConfig;
          error?: string;
        };
        if (res.status === 401) {
          this.adminToken.set(null);
          this.pushToast({
            type: 'error',
            title: 'Sesión admin caducada',
            description: 'Vuelve a introducir la clave de administrador.',
          });
          return false;
        }
        if (!res.ok || !data.siteConfig) {
          this.pushToast({
            type: 'error',
            title: 'No se pudieron guardar los cambios',
            description: data.error || 'Revisa los textos y URLs introducidos.',
          });
          return false;
        }
        this.serverSiteConfig.set(data.siteConfig);
        savedOnServer = true;
      } catch {
        this.pushToast({
          type: 'error',
          title: 'Error de conexión al guardar',
        });
        return false;
      }
    }

    if (this.isAdmin()) {
      try {
        await setDoc(doc(db, 'siteConfig', 'main'), {
          ...nextConfig,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        if (!savedOnServer) {
          handleFirestoreError(error, OperationType.WRITE, 'siteConfig/main');
        }
      }
    }

    this.pushToast({
      type: 'success',
      title: 'Cambios publicados en la tienda',
      description: 'La portada, promos y enlaces ya están actualizados.',
    });
    return true;
  }

  async resetSiteConfig(): Promise<boolean> {
    const token = this.adminToken();
    if (token) {
      const res = await fetch('/api/admin/reset-config', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return false;
      this.serverSiteConfig.set(null);
    }
    if (this.isAdmin()) {
      await deleteDoc(doc(db, 'siteConfig', 'main')).catch(() => undefined);
      this.firestoreSiteConfig.set(null);
    }
    this.pushToast({
      type: 'info',
      title: 'Textos restaurados a los valores originales',
    });
    return true;
  }

  async seedDatabase(): Promise<void> {
    const token = this.adminToken();
    if (token) {
      try {
        const resProd = await fetch('/api/admin/products', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ products: INITIAL_SEED_PRODUCTS }),
        });
        const resDrops = await fetch('/api/admin/drops', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ drops: INITIAL_SEED_DROPS }),
        });
        if (resProd.ok) {
          this.serverProductsOverride.set(INITIAL_SEED_PRODUCTS);
        }
        if (resDrops.ok) {
          this.serverDropsOverride.set(INITIAL_SEED_DROPS);
        }
      } catch {
        // Fallback silently if offline
      }
    }

    if (this.isAdmin()) {
      try {
        for (const legacyId of LEGACY_SEED_IDS) {
          await deleteDoc(doc(db, 'products', legacyId)).catch(() => undefined);
        }
        for (const item of INITIAL_SEED_PRODUCTS) {
          await setDoc(doc(db, 'products', item.id), {
            name: item.name,
            sku: item.sku,
            category: item.category,
            price: item.price,
            promoPairPrice: item.promoPairPrice ?? 0,
            stock: 999,
            description: item.description || '',
            imageUrl: item.imageUrl,
            colorway: item.colorway || 'Core',
            active: item.active,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        for (const legacyDropId of LEGACY_DROP_IDS) {
          await deleteDoc(doc(db, 'drops', legacyDropId)).catch(() => undefined);
        }
        for (const drop of INITIAL_SEED_DROPS) {
          await setDoc(doc(db, 'drops', drop.id), {
            title: drop.title,
            subtitle: drop.subtitle,
            releaseDateLabel: drop.releaseDateLabel,
            discountLabel: drop.discountLabel,
            category: drop.category,
            imageUrl: drop.imageUrl,
            active: drop.active,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        if (!token) {
          handleFirestoreError(error, OperationType.WRITE, 'products');
        }
      }
    }

    this.pushToast({
      type: 'success',
      title: 'Catálogo oficial OffDesk sincronizado',
      description: 'Productos y drops oficiales actualizados.',
    });
  }

  async syncCurrentStateToFirestore(): Promise<boolean> {
    if (!this.isAdmin()) return false;
    try {
      await setDoc(doc(db, 'siteConfig', 'main'), {
        ...this.siteConfig(),
        updatedAt: serverTimestamp(),
      });
      for (const item of this.products()) {
        await setDoc(doc(db, 'products', item.id), {
          name: item.name,
          sku: item.sku,
          category: item.category,
          price: item.price,
          promoPairPrice: item.promoPairPrice ?? 0,
          stock: 999,
          description: item.description || '',
          imageUrl: item.imageUrl,
          colorway: item.colorway || 'Core',
          active: item.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const drop of this.drops()) {
        await setDoc(doc(db, 'drops', drop.id), {
          title: drop.title,
          subtitle: drop.subtitle,
          releaseDateLabel: drop.releaseDateLabel,
          discountLabel: drop.discountLabel,
          category: drop.category,
          imageUrl: drop.imageUrl,
          active: drop.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      this.pushToast({
        type: 'success',
        title: 'Respaldo guardado en Firebase',
        description: 'Todos tus cambios actuales están sincronizados en la nube.',
      });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteConfig/main');
    }
  }

  async saveProduct(
    payload: Omit<Product, 'id' | 'isSeedPreview'>,
    existingId?: string,
  ): Promise<void> {
    const currentList = this.products();
    const targetId =
      existingId ||
      `od_${payload.sku.toLowerCase().replace(/[^a-z0-9_-]/g, '_')}_${Date.now().toString(36)}`;
    const existingItem = currentList.find((p) => p.id === targetId);
    const nextItem: Product = {
      id: targetId,
      name: payload.name,
      sku: payload.sku,
      category: payload.category,
      price: payload.price,
      promoPairPrice: payload.promoPairPrice,
      stock: payload.stock,
      description: payload.description || '',
      imageUrl: payload.imageUrl,
      gallery: existingItem?.gallery,
      isPromoPack: existingItem?.isPromoPack ?? false,
      colorway: payload.colorway || 'Core',
      active: payload.active,
      isSeedPreview: false,
    };

    const nextList = existingItem
      ? currentList.map((p) => (p.id === targetId ? nextItem : p))
      : [...currentList, nextItem];

    const token = this.adminToken();
    if (token) {
      const res = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ products: nextList }),
      });
      if (res.status === 401) {
        this.adminToken.set(null);
        this.pushToast({
          type: 'error',
          title: 'Sesión admin caducada',
          description: 'Vuelve a introducir la clave de administrador.',
        });
        return;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        this.pushToast({
          type: 'error',
          title: 'Error al guardar producto',
          description: err.error || 'Revisa los datos e inténtalo de nuevo.',
        });
        return;
      }
      const data = (await res.json()) as { products: Product[] };
      this.serverProductsOverride.set(data.products);
    }

    if (this.isAdmin()) {
      try {
        await setDoc(doc(db, 'products', targetId), {
          name: payload.name,
          sku: payload.sku,
          category: payload.category,
          price: payload.price,
          promoPairPrice: payload.promoPairPrice ?? 0,
          stock: payload.stock,
          description: payload.description || '',
          imageUrl: payload.imageUrl,
          colorway: payload.colorway || 'Core',
          active: payload.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        if (!token) {
          handleFirestoreError(error, OperationType.WRITE, `products/${targetId}`);
        }
      }
    }

    this.pushToast({
      type: 'success',
      title: existingItem ? 'Producto actualizado' : 'Producto cargado en catálogo',
      description: `${payload.name} actualizado en la tienda.`,
    });
  }

  async deleteProduct(productId: string): Promise<void> {
    const nextList = this.products().filter((p) => p.id !== productId);
    const token = this.adminToken();

    if (token) {
      const res = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ products: nextList }),
      });
      if (res.ok) {
        const data = (await res.json()) as { products: Product[] };
        this.serverProductsOverride.set(data.products);
      }
    }

    if (this.isAdmin()) {
      await deleteDoc(doc(db, 'products', productId)).catch(() => undefined);
    }

    this.pushToast({
      type: 'success',
      title: 'Producto eliminado del catálogo',
    });
  }

  async createDrop(drop: Omit<DropItem, 'id' | 'isSeedPreview'>): Promise<void> {
    const nextDrop: DropItem = {
      ...drop,
      id: `drop_${Date.now().toString(36)}`,
      isSeedPreview: false,
    };
    const nextList = [...this.drops(), nextDrop];
    const token = this.adminToken();

    if (token) {
      const res = await fetch('/api/admin/drops', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ drops: nextList }),
      });
      if (res.ok) {
        const data = (await res.json()) as { drops: DropItem[] };
        this.serverDropsOverride.set(data.drops);
      }
    }

    if (this.isAdmin()) {
      try {
        await setDoc(doc(db, 'drops', nextDrop.id), {
          title: drop.title,
          subtitle: drop.subtitle,
          releaseDateLabel: drop.releaseDateLabel,
          discountLabel: drop.discountLabel,
          category: drop.category,
          imageUrl: drop.imageUrl,
          active: drop.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        if (!token) {
          handleFirestoreError(error, OperationType.CREATE, 'drops');
        }
      }
    }

    this.pushToast({
      type: 'success',
      title: 'Nuevo drop publicado',
      description: drop.title,
    });
  }

  async updateDrop(
    dropId: string,
    patch: Omit<DropItem, 'id' | 'isSeedPreview'>,
  ): Promise<void> {
    const nextList = this.drops().map((d) =>
      d.id === dropId ? { ...patch, id: dropId, isSeedPreview: false } : d,
    );
    const token = this.adminToken();

    if (token) {
      const res = await fetch('/api/admin/drops', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ drops: nextList }),
      });
      if (res.ok) {
        const data = (await res.json()) as { drops: DropItem[] };
        this.serverDropsOverride.set(data.drops);
      }
    }

    if (this.isAdmin()) {
      await setDoc(doc(db, 'drops', dropId), {
        title: patch.title,
        subtitle: patch.subtitle,
        releaseDateLabel: patch.releaseDateLabel,
        discountLabel: patch.discountLabel,
        category: patch.category,
        imageUrl: patch.imageUrl,
        active: patch.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    }

    this.pushToast({
      type: 'success',
      title: 'Drop actualizado',
      description: patch.title,
    });
  }

  async deleteDrop(dropId: string): Promise<void> {
    const nextList = this.drops().filter((d) => d.id !== dropId);
    const token = this.adminToken();

    if (token) {
      const res = await fetch('/api/admin/drops', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ drops: nextList }),
      });
      if (res.ok) {
        const data = (await res.json()) as { drops: DropItem[] };
        this.serverDropsOverride.set(data.drops);
      }
    }

    if (this.isAdmin()) {
      await deleteDoc(doc(db, 'drops', dropId)).catch(() => undefined);
    }

    this.pushToast({
      type: 'success',
      title: 'Drop eliminado',
    });
  }
}
