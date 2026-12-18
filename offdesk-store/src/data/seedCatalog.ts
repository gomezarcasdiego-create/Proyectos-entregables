import {
  CartItem,
  CartPricingSummary,
  DropItem,
  Product,
  ProductGallerySlide,
  SiteConfig,
} from '../types';

// Gorras HD Studio
export const CAP_BLUE_FRONT =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.38.13_0b2cf49b.jpeg';
export const CAP_BLUE_SIDE =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.38.12__1__6a84f89b.jpeg';
export const CAP_BLACK_FRONT =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.38.11_aa71ad0c.jpeg';
export const CAP_BLACK_SIDE =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.38.12__2__72ac3818.jpeg';
export const CAPS_PACK_DARK =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.38.12_1a4c96b1.jpeg';
export const CAPS_PACK_LIGHT =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.38.13__1__195df184.jpeg';

// Camiseta Blanca HD
export const TEE_WHITE_FRONT =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.36.17__3__5693487b.jpeg';
export const TEE_WHITE_BACK =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.36.17__2__d374bb0f.jpeg';
export const TEE_WHITE_HOOP =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.36.15_cd7b84ca.jpeg';
export const TEE_WHITE_SUNSET =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.36.17_6627b132.jpeg';
export const TEE_WHITE_BOTH = '/assets/offdesk/tee_white_hd_both.jpg';

// Camiseta Negra HD
export const TEE_BLACK_FRONT =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.36.17__1__5fa90092.jpeg';
export const TEE_BLACK_BACK =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.36.17__5__8b2a5418.jpeg';
export const TEE_BLACK_COLLAGE =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.36.15__1__f342417a.jpeg';
export const TEE_BLACK_RIA =
  '/assets/aistudio/WhatsApp_Image_2026-11-18_at_22.36.17__4__ad689dfc.jpeg';
export const TEE_BLACK_BOTH = '/assets/offdesk/tee_black_hd_both.jpg';

// Conjunto Camisetas HD
export const TEE_COMBO_FRONT = '/assets/offdesk/tee_combo_hd_front.jpg';
export const TEE_COMBO_BACK = '/assets/offdesk/tee_combo_hd_back.jpg';
export const TEE_COMBO_ALL = '/assets/offdesk/tee_combo_hd_all.jpg';

// Sudadera Media Cremallera Negra HD (8 fotos oficiales en JPEG estándar para navegador)
export const SWEATSHIRT_BLACK_FRONT =
  '/assets/offdesk/sweatshirt_black_front.jpg';
export const SWEATSHIRT_BLACK_BACK =
  '/assets/offdesk/sweatshirt_black_back.jpg';
export const SWEATSHIRT_BLACK_DETAIL =
  '/assets/offdesk/sweatshirt_black_detail.jpg';
export const SWEATSHIRT_BLACK_MODEL_ARCADE =
  '/assets/offdesk/sweatshirt_black_model_1.jpg';
export const SWEATSHIRT_BLACK_MODEL_CLOSE =
  '/assets/offdesk/sweatshirt_black_model_2.jpg';
export const SWEATSHIRT_BLACK_MODEL_CHURCH =
  '/assets/offdesk/sweatshirt_black_model_3.jpg';
export const SWEATSHIRT_BLACK_CAR_1 =
  '/assets/offdesk/sweatshirt_black_exterior_1.jpg';
export const SWEATSHIRT_BLACK_CAR_2 =
  '/assets/offdesk/sweatshirt_black_exterior_2.jpg';

export const REAL_LOGO_PHOTO = '/assets/aistudio/image_746cb1c4.png';
export const HERO_CAMPAIGN_IMAGE = CAPS_PACK_LIGHT;

export const LEGACY_SEED_IDS = [
  'offdesk_cap_obsidian',
  'offdesk_cap_stone',
  'offdesk_cap_cobalt',
  'offdesk_tee_charcoal',
  'offdesk_tee_chalk',
  'offdesk_tee_studio',
];

export const LEGACY_DROP_IDS = ['drop_pack_dual', 'drop_tees_restock'];

export const PRODUCT_IMAGE_PRESETS = [
  { label: 'Gorra Azul Frontal', url: CAP_BLUE_FRONT },
  { label: 'Gorra Negra Frontal', url: CAP_BLACK_FRONT },
  { label: 'Conjunto 2 Gorras (Studio)', url: CAPS_PACK_DARK },
  { label: 'Camiseta Blanca (Pecho)', url: TEE_WHITE_FRONT },
  { label: 'Camiseta Negra (Pecho)', url: TEE_BLACK_FRONT },
  { label: 'Conjunto 2 Camisetas', url: TEE_COMBO_ALL },
  { label: 'Sudadera Media Cremallera Negra', url: SWEATSHIRT_BLACK_FRONT },
];

export const CAP_BLUE_GALLERY: ProductGallerySlide[] = [
  { url: CAP_BLUE_FRONT, label: 'Frontal' },
  { url: CAP_BLUE_SIDE, label: 'Lateral' },
];

export const CAP_BLACK_GALLERY: ProductGallerySlide[] = [
  { url: CAP_BLACK_FRONT, label: 'Frontal' },
  { url: CAP_BLACK_SIDE, label: 'Lateral' },
];

export const CAP_PACK_GALLERY: ProductGallerySlide[] = [
  { url: CAPS_PACK_DARK, label: 'Estudio' },
  { url: CAPS_PACK_LIGHT, label: 'Las dos juntas' },
];

export const WHITE_TEE_GALLERY: ProductGallerySlide[] = [
  { url: TEE_WHITE_FRONT, label: 'Pecho' },
  { url: TEE_WHITE_BACK, label: 'Espalda' },
  { url: TEE_WHITE_BOTH, label: 'Las dos juntas' },
  { url: TEE_WHITE_HOOP, label: 'Lookbook' },
  { url: TEE_WHITE_SUNSET, label: 'Exterior' },
];

export const BLACK_TEE_GALLERY: ProductGallerySlide[] = [
  { url: TEE_BLACK_FRONT, label: 'Pecho' },
  { url: TEE_BLACK_BACK, label: 'Espalda' },
  { url: TEE_BLACK_BOTH, label: 'Las dos juntas' },
  { url: TEE_BLACK_COLLAGE, label: 'Studio' },
  { url: TEE_BLACK_RIA, label: 'Exterior' },
];

export const PACK_TEE_GALLERY: ProductGallerySlide[] = [
  { url: TEE_COMBO_FRONT, label: 'Pecho' },
  { url: TEE_COMBO_BACK, label: 'Espalda' },
  { url: TEE_COMBO_ALL, label: 'Las dos juntas' },
];

export const BLACK_SWEATSHIRT_GALLERY: ProductGallerySlide[] = [
  { url: SWEATSHIRT_BLACK_FRONT, label: 'Pecho' },
  { url: SWEATSHIRT_BLACK_BACK, label: 'Espalda' },
  { url: SWEATSHIRT_BLACK_DETAIL, label: 'Detalle Pecho' },
  { url: SWEATSHIRT_BLACK_MODEL_ARCADE, label: 'Modelo' },
  { url: SWEATSHIRT_BLACK_MODEL_CLOSE, label: 'Lookbook 1' },
  { url: SWEATSHIRT_BLACK_MODEL_CHURCH, label: 'Lookbook 2' },
  { url: SWEATSHIRT_BLACK_CAR_1, label: 'Exterior 1' },
  { url: SWEATSHIRT_BLACK_CAR_2, label: 'Exterior 2' },
];

export function attachProductPresentation(product: Product): Product {
  const skuUpper = product.sku.toUpperCase();
  const isPack =
    Boolean(product.isPromoPack) ||
    product.id.includes('pack') ||
    skuUpper.includes('PACK');

  let defaultGallery: ProductGallerySlide[] | undefined;
  let defaultImageUrl = '';

  if (product.id === 'offdesk_cap_blue' || skuUpper === 'OD-CAP-BLUE') {
    defaultGallery = CAP_BLUE_GALLERY;
    defaultImageUrl = CAP_BLUE_FRONT;
  } else if (
    product.id === 'offdesk_cap_black' ||
    skuUpper === 'OD-CAP-BLACK'
  ) {
    defaultGallery = CAP_BLACK_GALLERY;
    defaultImageUrl = CAP_BLACK_FRONT;
  } else if (
    product.id === 'offdesk_cap_pack' ||
    skuUpper === 'OD-CAP-PACK'
  ) {
    defaultGallery = CAP_PACK_GALLERY;
    defaultImageUrl = CAPS_PACK_DARK;
  } else if (
    product.id === 'offdesk_tee_white' ||
    skuUpper === 'OD-TEE-WHITE'
  ) {
    defaultGallery = WHITE_TEE_GALLERY;
    defaultImageUrl = TEE_WHITE_FRONT;
  } else if (
    product.id === 'offdesk_tee_black' ||
    skuUpper === 'OD-TEE-BLACK'
  ) {
    defaultGallery = BLACK_TEE_GALLERY;
    defaultImageUrl = TEE_BLACK_FRONT;
  } else if (
    product.id === 'offdesk_tee_pack' ||
    skuUpper === 'OD-TEE-PACK'
  ) {
    defaultGallery = PACK_TEE_GALLERY;
    defaultImageUrl = TEE_COMBO_FRONT;
  } else if (
    product.id === 'offdesk_sweatshirt_black' ||
    skuUpper === 'OD-SWEAT-BLK'
  ) {
    defaultGallery = BLACK_SWEATSHIRT_GALLERY;
    defaultImageUrl = SWEATSHIRT_BLACK_FRONT;
  }

  const imageUrl = product.imageUrl || defaultImageUrl;
  let gallery = product.gallery?.length ? product.gallery : defaultGallery;
  if (
    gallery &&
    gallery.length > 0 &&
    imageUrl &&
    !gallery.some((slide) => slide.url === imageUrl)
  ) {
    gallery = [{ url: imageUrl, label: 'Principal' }, ...gallery];
  }

  return {
    ...product,
    imageUrl,
    isPromoPack: isPack,
    gallery,
  };
}

export const INITIAL_SEED_PRODUCTS: Product[] = [
  {
    id: 'offdesk_cap_blue',
    name: 'Gorra Trucker OffDesk OD★ Azul',
    sku: 'OD-CAP-BLUE',
    category: 'gorras',
    price: 15,
    promoPairPrice: 25,
    stock: 999,
    colorway: 'Azul / Bordado Plata',
    description:
      'Gorra trucker oficial OffDesk en azul cobalto con rejilla trasera y bordado frontal OD★ en relieve plata.',
    imageUrl: CAP_BLUE_FRONT,
    gallery: CAP_BLUE_GALLERY,
    isPromoPack: false,
    active: true,
    isSeedPreview: true,
  },
  {
    id: 'offdesk_cap_black',
    name: 'Gorra Trucker OffDesk OD★ Negra',
    sku: 'OD-CAP-BLACK',
    category: 'gorras',
    price: 15,
    promoPairPrice: 25,
    stock: 999,
    colorway: 'Negro / Bordado Rojo',
    description:
      'Gorra trucker oficial OffDesk en negro con panel estructurado, rejilla trasera y bordado OD★ en rojo.',
    imageUrl: CAP_BLACK_FRONT,
    gallery: CAP_BLACK_GALLERY,
    isPromoPack: false,
    active: true,
    isSeedPreview: true,
  },
  {
    id: 'offdesk_cap_pack',
    name: 'Conjunto 2 Gorras OffDesk OD★ (Azul + Negra)',
    sku: 'OD-CAP-PACK',
    category: 'gorras',
    price: 25,
    promoPairPrice: 25,
    stock: 999,
    colorway: 'Azul + Negra',
    description:
      'Conjunto completo con las dos gorras trucker oficiales OffDesk OD★ (Azul/Plata + Negra/Roja) al precio exclusivo de promoción.',
    imageUrl: CAPS_PACK_DARK,
    gallery: CAP_PACK_GALLERY,
    isPromoPack: true,
    active: true,
    isSeedPreview: true,
  },
  {
    id: 'offdesk_tee_white',
    name: 'Camiseta OffDesk Blanca',
    sku: 'OD-TEE-WHITE',
    category: 'camisetas',
    price: 20,
    promoPairPrice: 35,
    stock: 999,
    colorway: 'Blanco / Negro',
    description:
      'Camiseta oficial OffDesk blanca con logo en el pecho y gráfico trasero "OFFDESK BREAKING THE RULES ESTABLISHED IN 2025".',
    imageUrl: TEE_WHITE_FRONT,
    gallery: WHITE_TEE_GALLERY,
    isPromoPack: false,
    active: true,
    isSeedPreview: true,
  },
  {
    id: 'offdesk_tee_black',
    name: 'Camiseta OffDesk Negra',
    sku: 'OD-TEE-BLACK',
    category: 'camisetas',
    price: 20,
    promoPairPrice: 35,
    stock: 999,
    colorway: 'Negro / Gráfico Blanco',
    description:
      'Camiseta oficial OffDesk negra con tipografía cursiva en el pecho y diseño de dados en la espalda.',
    imageUrl: TEE_BLACK_FRONT,
    gallery: BLACK_TEE_GALLERY,
    isPromoPack: false,
    active: true,
    isSeedPreview: true,
  },
  {
    id: 'offdesk_tee_pack',
    name: 'Conjunto 2 Camisetas OffDesk (Blanca + Negra)',
    sku: 'OD-TEE-PACK',
    category: 'camisetas',
    price: 35,
    promoPairPrice: 35,
    stock: 999,
    colorway: 'Blanca + Negra',
    description:
      'Conjunto con las dos camisetas oficiales OffDesk (Blanca + Negra) al precio exclusivo de promoción.',
    imageUrl: TEE_COMBO_FRONT,
    gallery: PACK_TEE_GALLERY,
    isPromoPack: true,
    active: true,
    isSeedPreview: true,
  },
  {
    id: 'offdesk_sweatshirt_black',
    name: 'Sudadera Media Cremallera OffDesk Negra',
    sku: 'OD-SWEAT-BLK',
    category: 'sudaderas',
    price: 25,
    stock: 999,
    colorway: 'Negro / Blanco',
    description:
      'Sudadera negra oficial OffDesk de cuello alto y media cremallera, con parche frontal OffDesk y gráfico cursivo blanco en la espalda. Modelo y color único sin promoción por pack.',
    imageUrl: SWEATSHIRT_BLACK_FRONT,
    gallery: BLACK_SWEATSHIRT_GALLERY,
    isPromoPack: false,
    active: true,
    isSeedPreview: true,
  },
];

export const INITIAL_SEED_DROPS: DropItem[] = [
  {
    id: 'drop_winter_cold',
    title: 'Drop Invierno · Ropa para aguantar el frío',
    subtitle:
      'Próximamente sacaremos prendas pensadas para aguantar el frío en invierno: sudaderas de alto gramaje, abrigos y capas térmicas con sello OffDesk.',
    releaseDateLabel: 'Próximamente · Nuevo Drop',
    discountLabel: 'Acceso Anticipado Push',
    category: 'Colección Invierno',
    imageUrl: '/src/assets/images/drop_upcoming_capsule_1795011886572.jpg',
    active: true,
    isSeedPreview: true,
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandTagline: 'OFFDESK_ · Est. 2025',
  locationLabel: 'CantabriaStudio · Revilla de Camargo',
  heroTitle: 'Streetwear diseñado fuera del escritorio.',
  heroSubtitle:
    'Gorras trucker OD★, camisetas OffDesk y la nueva sudadera media cremallera negra creadas desde 2025 en CantabriaStudio.',
  heroPrimaryCta: 'Ver productos',
  heroSecondaryCta: 'Próximos drops',
  marqueeText:
    'EST. 2025 · CANTABRIASTUDIO · NUEVA COLECCIÓN · GORRAS 2×25 € · CAMISETAS 2×35 € · SUDADERA 25 € · EDICIÓN LIMITADA · REVILLA DE CAMARGO',
  winterBannerBadge: 'Próximo Drop de Invierno · Est. 2025 · CantabriaStudio',
  winterBannerTitle: 'Prendas pensadas para aguantar el frío en invierno',
  winterBannerText:
    'Muy pronto lanzaremos nueva colección térmica y descuentos exclusivos desde Revilla de Camargo. Activa las alertas push para recibir el aviso instantáneo en cuanto salga el drop.',
  dropsPageTitle: 'Próximos Drops y Colección para el Frío de Invierno',
  dropsPageSubtitle:
    'Próximamente sacaremos prendas pensadas para aguantar el frío en invierno. Suscríbete con notificaciones push para recibir un aviso instantáneo cuando comiencen los descuentos exclusivos y nuevos lanzamientos.',
  aboutHeadline: 'Sobre Nosotros · Fundada en 2025',
  aboutIntro:
    'Nacidos en 2025 en CantabriaStudio (Revilla de Camargo). Desde aquí puedes personalizar la historia, identidad y fotografía oficial de OffDesk directamente desde el Panel Admin.',
  aboutStory: '',
  aboutPhilosophy: '',
  aboutTeam: '',
  aboutImageUrl: '',
  contactPhone: '+34 648 392 715',
  instagramHandle: 'offdesk_',
  instagramDirectUrl:
    'https://www.instagram.com/direct/t/17842048722550725/',
  tiktokHandle: 'offdesk_',
  promoCodeEnabled: true,
  promoCodeDiscountPct: 10,
  capPairPromoPrice: 25,
  teePairPromoPrice: 35,
};

export interface CartPromoOptions {
  capPairPromoPrice?: number;
  teePairPromoPrice?: number;
  promoCodeEnabled?: boolean;
  promoCodeDiscountPct?: number;
}

export function calculateCartTotals(
  items: CartItem[],
  promoCode: string,
  options?: CartPromoOptions,
): CartPricingSummary {
  const capPairTarget = options?.capPairPromoPrice ?? 25;
  const teePairTarget = options?.teePairPromoPrice ?? 35;
  const promoCodeEnabled = options?.promoCodeEnabled ?? true;
  const promoDiscountPct = options?.promoCodeDiscountPct ?? 10;

  let rawSubtotal = 0;
  let capCount = 0;
  let teeCount = 0;

  const singleCapPrices: number[] = [];
  const singleTeePrices: number[] = [];

  for (const item of items) {
    rawSubtotal += item.product.price * item.quantity;
    if (item.product.isPromoPack) {
      continue;
    }
    if (item.product.category === 'gorras') {
      capCount += item.quantity;
      for (let i = 0; i < item.quantity; i += 1) {
        singleCapPrices.push(item.product.price);
      }
    } else if (item.product.category === 'camisetas') {
      teeCount += item.quantity;
      for (let i = 0; i < item.quantity; i += 1) {
        singleTeePrices.push(item.product.price);
      }
    }
  }

  const appliedPromos: { label: string; savings: number }[] = [];
  let bundleDiscount = 0;

  const capPairs = Math.floor(capCount / 2);
  if (capPairs > 0 && capPairTarget > 0) {
    singleCapPrices.sort((a, b) => b - a);
    let capSavings = 0;
    for (let i = 0; i < capPairs; i += 1) {
      const pairRegular = singleCapPrices[i * 2] + singleCapPrices[i * 2 + 1];
      if (pairRegular > capPairTarget) {
        capSavings += pairRegular - capPairTarget;
      }
    }
    if (capSavings > 0) {
      bundleDiscount += capSavings;
      appliedPromos.push({
        label: `Promo Gorras (${capPairs}× pack 2×${capPairTarget} €)`,
        savings: Number(capSavings.toFixed(2)),
      });
    }
  }

  const teePairs = Math.floor(teeCount / 2);
  if (teePairs > 0 && teePairTarget > 0) {
    singleTeePrices.sort((a, b) => b - a);
    let teeSavings = 0;
    for (let i = 0; i < teePairs; i += 1) {
      const pairRegular = singleTeePrices[i * 2] + singleTeePrices[i * 2 + 1];
      if (pairRegular > teePairTarget) {
        teeSavings += pairRegular - teePairTarget;
      }
    }
    if (teeSavings > 0) {
      bundleDiscount += teeSavings;
      appliedPromos.push({
        label: `Promo Camisetas (${teePairs}× pack 2×${teePairTarget} €)`,
        savings: Number(teeSavings.toFixed(2)),
      });
    }
  }

  let voucherDiscount = 0;
  const cleanCode = promoCode.trim().toUpperCase();
  const afterBundle = Math.max(0, rawSubtotal - bundleDiscount);
  if (
    promoCodeEnabled &&
    promoDiscountPct > 0 &&
    cleanCode === 'FAM' &&
    afterBundle > 0
  ) {
    voucherDiscount = Number(
      (afterBundle * (promoDiscountPct / 100)).toFixed(2),
    );
    appliedPromos.push({
      label: `Código canjeado FAM (-${promoDiscountPct}%)`,
      savings: voucherDiscount,
    });
  }

  const totalSavings = Number((bundleDiscount + voucherDiscount).toFixed(2));
  const netMerchandise = Math.max(
    0,
    Number((rawSubtotal - totalSavings).toFixed(2)),
  );
  const shippingFee = 0;
  const finalTotal = Number(netMerchandise.toFixed(2));

  return {
    rawSubtotal: Number(rawSubtotal.toFixed(2)),
    bundleDiscount: Number(bundleDiscount.toFixed(2)),
    voucherDiscount: Number(voucherDiscount.toFixed(2)),
    totalSavings,
    shippingFee,
    finalTotal,
    appliedPromos,
    capCount,
    teeCount,
  };
}

export interface OrderCustomerDetails {
  name?: string;
  phone?: string;
  postalCode?: string;
}

export function buildInstagramOrderMessage(
  items: CartItem[],
  promoCode: string,
  customer?: OrderCustomerDetails,
  promoOptions?: CartPromoOptions,
  instagramHandle = 'offdesk_',
): string {
  if (items.length === 0) return '';
  const sum = calculateCartTotals(items, promoCode, promoOptions);

  const itemLines = items.map(
    ({ product, quantity, size }) =>
      `- ${quantity}× ${product.name} | Talla: ${size} | ${(product.price * quantity).toFixed(2)} €`,
  );
  const promoLines =
    sum.appliedPromos.length > 0
      ? sum.appliedPromos.map(
          (p) => `  • ${p.label}: -${p.savings.toFixed(2)} €`,
        )
      : [];

  const name = customer?.name?.trim();
  const phone = customer?.phone?.trim();
  const postalCode = customer?.postalCode?.trim();
  const customerLines: string[] = [];
  if (name) customerLines.push(`Nombre: ${name}`);
  if (phone) customerLines.push(`Teléfono: ${phone}`);
  if (postalCode) customerLines.push(`Código postal: ${postalCode}`);

  const cleanHandle = instagramHandle.replace(/^@/, '') || 'offdesk_';
  const lines = [
    `Hola @${cleanHandle}! Quiero finalizar este pedido:`,
    '',
    'PRENDAS:',
    ...itemLines,
    '',
    `Subtotal: ${sum.rawSubtotal.toFixed(2)} €`,
    ...(promoLines.length > 0 ? ['Promociones aplicadas:', ...promoLines] : []),
    `TOTAL: ${sum.finalTotal.toFixed(2)} €`,
    ...(customerLines.length > 0
      ? ['', 'DATOS DEL CLIENTE:', ...customerLines]
      : []),
  ];
  return lines.join('\n');
}
