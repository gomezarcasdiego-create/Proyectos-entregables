export type ProductCategory = 'gorras' | 'camisetas' | 'sudaderas' | 'accesorios';

export interface ProductGallerySlide {
  url: string;
  label: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  price: number;
  promoPairPrice?: number;
  stock: number;
  description?: string;
  imageUrl: string;
  gallery?: ProductGallerySlide[];
  isPromoPack?: boolean;
  colorway?: string;
  active: boolean;
  isSeedPreview?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
}

export interface PromoLineItem {
  label: string;
  savings: number;
}

export interface CartPricingSummary {
  rawSubtotal: number;
  bundleDiscount: number;
  voucherDiscount: number;
  totalSavings: number;
  shippingFee: number;
  finalTotal: number;
  appliedPromos: PromoLineItem[];
  capCount: number;
  teeCount: number;
}

export interface UserPrivateProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  notes?: string;
  pushEnabled: boolean;
}

export interface DropItem {
  id: string;
  title: string;
  subtitle: string;
  releaseDateLabel: string;
  discountLabel: string;
  category: string;
  imageUrl: string;
  active: boolean;
  isSeedPreview?: boolean;
}

export interface RegisteredUserRecord {
  uid: string;
  displayName: string;
  createdAtMs?: number;
}

export interface LoginEventRecord {
  id: string;
  userId: string;
  displayName: string;
  email: string;
  eventType: 'registro' | 'login';
  provider: 'google';
  deviceLabel: string;
  createdAtMs?: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface SiteConfig {
  brandTagline: string;
  locationLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  marqueeText: string;
  winterBannerBadge: string;
  winterBannerTitle: string;
  winterBannerText: string;
  dropsPageTitle: string;
  dropsPageSubtitle: string;
  aboutHeadline: string;
  aboutIntro: string;
  aboutStory: string;
  aboutPhilosophy: string;
  aboutTeam: string;
  aboutImageUrl: string;
  contactPhone: string;
  instagramHandle: string;
  instagramDirectUrl: string;
  tiktokHandle: string;
  promoCodeEnabled: boolean;
  promoCodeDiscountPct: number;
  capPairPromoPrice: number;
  teePairPromoPrice: number;
}

export type AppSection =
  | 'home'
  | 'catalog'
  | 'drops'
  | 'admin';
