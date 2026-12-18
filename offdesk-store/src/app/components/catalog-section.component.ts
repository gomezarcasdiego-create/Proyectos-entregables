import { Component, computed, inject, signal } from '@angular/core';
import { Product, ProductCategory, ProductGallerySlide } from '../../types';
import { OffdeskStoreService } from '../services/offdesk-store.service';
import { AppIconComponent } from './app-icon.component';
import { ProductImageComponent } from './product-image.component';

@Component({
  selector: 'app-catalog-section',
  standalone: true,
  imports: [AppIconComponent, ProductImageComponent],
  template: `
    <div class="space-y-8">
      <!-- Dedicated Productos Header + Toolbar -->
      <section id="catalogo-productos" class="space-y-6">
        <div class="bg-[#0B0F18]/88 backdrop-blur-md border border-[#1E293B] rounded-xl p-6 flex flex-col md:flex-row md:items-end justify-between gap-4 shadow-2xl">
          <div>
            <p class="text-xs font-mono uppercase tracking-wider text-[#60A5FA] mb-1">
              Catálogo OFFDESK_ · CantabriaStudio
            </p>
            <h1 class="font-display text-3xl md:text-4xl font-bold text-[#F8FAFC] tracking-tight">
              Productos
            </h1>
            <p class="text-sm text-[#CBD5E1] mt-1 max-w-2xl">
              Elige cada color por separado o el conjunto promocional de las dos juntas. En las camisetas puedes deslizar entre pecho, espalda y las dos juntas.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <div class="flex items-center gap-1 p-1 bg-[#141A29] border border-[#1E293B] rounded-lg">
              @for (tab of categoryTabs(); track tab.id) {
                <button
                  type="button"
                  (click)="store.catalogCategory.set(tab.id)"
                  [class]="
                    'px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3B82F6] ' +
                    (store.catalogCategory() === tab.id
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-[#CBD5E1] hover:text-white')
                  "
                >
                  {{ tab.label }}
                </button>
              }
            </div>

            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#94A3B8]">
                <app-icon name="search" svgClass="w-4 h-4" />
              </span>
              <input
                type="search"
                [value]="searchQuery()"
                (input)="searchQuery.set($any($event.target).value)"
                placeholder="Buscar modelo o color..."
                aria-label="Buscar producto"
                class="pl-9 pr-4 py-2 text-sm bg-[#141A29] border border-[#243047] rounded-lg text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] w-56"
              />
            </div>
          </div>
        </div>

        @if (activeProducts().length === 0) {
          <div class="bg-[#F8FAFC] rounded-xl p-12 text-center shadow-2xl">
            <app-icon name="sliders" svgClass="w-8 h-8 text-[#64748B] mx-auto mb-3" />
            <p class="text-base font-semibold text-[#0F172A]">
              No hay productos que coincidan con tu búsqueda
            </p>
            <p class="text-sm text-[#475569] mt-1">
              Prueba limpiando el filtro de categoría o revisa el catálogo.
            </p>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            @for (product of activeProducts(); track product.id) {
              <article class="bg-[#F8FAFC] rounded-xl overflow-hidden flex flex-col shadow-2xl transition-all duration-200 hover:-translate-y-0.5">
                <div class="relative aspect-[4/3] w-full bg-[#090C14] overflow-hidden p-2">
                  <button
                    type="button"
                    (click)="openProductModal(product)"
                    class="w-full h-full text-left focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
                  >
                    <app-product-image
                      [src]="getActiveSlide(product).url"
                      [alt]="product.name + ' - ' + getActiveSlide(product).label"
                      [title]="product.name"
                      fit="contain"
                    />
                  </button>

                  @if (getSlides(product).length > 1) {
                    <button
                      type="button"
                      (click)="$event.stopPropagation(); stepCardSlide(product, -1)"
                      aria-label="Imagen anterior"
                      class="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F8FAFC]/95 text-[#0F172A] hover:bg-[#2563EB] hover:text-white flex items-center justify-center shadow-xs transition-colors"
                    >
                      <app-icon name="chevron-left" svgClass="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      (click)="$event.stopPropagation(); stepCardSlide(product, 1)"
                      aria-label="Imagen siguiente"
                      class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F8FAFC]/95 text-[#0F172A] hover:bg-[#2563EB] hover:text-white flex items-center justify-center shadow-xs transition-colors"
                    >
                      <app-icon name="chevron-right" svgClass="w-4 h-4" />
                    </button>
                  }
                </div>

                @if (getSlides(product).length > 1) {
                  <div class="px-3 py-2 bg-[#E2E8F0] flex items-center justify-start sm:justify-center gap-1 overflow-x-auto">
                    @for (slide of getSlides(product); track slide.label; let idx = $index) {
                      <button
                        type="button"
                        (click)="selectCardSlide(product.id, idx)"
                        [class]="
                          'px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ' +
                          (getCardSlideIndex(product.id) === idx
                            ? 'bg-[#0F172A] text-white'
                            : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#CBD5E1]')
                        "
                      >
                        {{ slide.label }}
                      </button>
                    }
                  </div>
                }

                <div class="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between gap-2 text-xs text-[#475569]">
                      <span class="uppercase tracking-wider font-medium">
                        {{ product.category }} · {{ product.colorway || 'Core' }}
                      </span>
                      <span class="font-mono">{{ product.sku }}</span>
                    </div>

                    <h3 class="text-base font-semibold text-[#0F172A] leading-snug">
                      <button
                        type="button"
                        (click)="openProductModal(product)"
                        class="text-left hover:text-[#1D4ED8] transition-colors"
                      >
                        {{ product.name }}
                      </button>
                    </h3>

                    <div class="flex items-baseline gap-2.5 pt-1">
                      <span class="font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                        {{ product.price.toFixed(2) }} €
                      </span>
                      @if (getPairLabel(product); as pairLabel) {
                        <span class="text-xs font-semibold text-[#1D4ED8]">
                          {{ pairLabel }}
                        </span>
                      }
                    </div>
                  </div>

                  <div class="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                    <button
                      type="button"
                      (click)="openProductModal(product, 1)"
                      class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                    >
                      <app-icon name="plus" svgClass="w-4 h-4" />
                      {{ product.isPromoPack ? 'Personalizar conjunto' : 'Personalizar y añadir' }}
                    </button>

                    @if (!product.isPromoPack && getPairLabel(product)) {
                      <button
                        type="button"
                        (click)="openProductModal(product, 2)"
                        title="Elegir talla y añadir 2 unidades con descuento automático"
                        class="px-3 py-2.5 text-xs font-semibold text-[#0F172A] bg-[#E2E8F0] hover:bg-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
                      >
                        Pack ×2
                      </button>
                    }
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </section>

      <!-- Product Customization & Detail Modal -->
      @if (activeProduct(); as pdp) {
        <div
          class="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          <div class="bg-[#F8FAFC] rounded-xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-2">
            <div class="flex flex-col bg-[#090C14]">
              <div class="relative aspect-[4/3] md:flex-1 bg-[#090C14] p-3">
                <app-product-image
                  [src]="activeModalSlide().url"
                  [alt]="pdp.name + ' - ' + activeModalSlide().label"
                  [title]="pdp.name"
                  fit="contain"
                />
                @if (modalSlides().length > 1) {
                  <button
                    type="button"
                    (click)="stepModalSlide(-1)"
                    aria-label="Imagen anterior"
                    class="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F8FAFC]/95 text-[#0F172A] hover:bg-[#2563EB] hover:text-white flex items-center justify-center shadow-xs"
                  >
                    <app-icon name="chevron-left" svgClass="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    (click)="stepModalSlide(1)"
                    aria-label="Imagen siguiente"
                    class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F8FAFC]/95 text-[#0F172A] hover:bg-[#2563EB] hover:text-white flex items-center justify-center shadow-xs"
                  >
                    <app-icon name="chevron-right" svgClass="w-4 h-4" />
                  </button>
                }
              </div>

              @if (modalSlides().length > 1) {
                <div class="p-3 bg-[#E2E8F0] flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto">
                  @for (slide of modalSlides(); track slide.label; let idx = $index) {
                    <button
                      type="button"
                      (click)="modalSlideIdx.set(idx)"
                      [class]="
                        'px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ' +
                        (modalSlideIdx() === idx
                          ? 'bg-[#0F172A] text-white'
                          : 'text-[#475569] hover:bg-[#CBD5E1]')
                      "
                    >
                      {{ slide.label }}
                    </button>
                  }
                </div>
              }
            </div>

            <div class="p-6 md:p-8 flex flex-col justify-between gap-6">
              <div class="space-y-4">
                <div class="flex items-start justify-between gap-4">
                  <div class="text-xs text-[#475569] font-mono">
                    {{ pdp.sku }} · {{ pdp.category.toUpperCase() }}
                  </div>
                  <button
                    type="button"
                    (click)="activeProduct.set(null)"
                    aria-label="Cerrar detalle"
                    class="p-1.5 text-[#475569] hover:text-[#0F172A] rounded-md"
                  >
                    <app-icon name="x" svgClass="w-5 h-5" />
                  </button>
                </div>

                <h3
                  id="pdp-title"
                  class="font-display text-3xl font-bold text-[#0F172A] leading-tight"
                >
                  {{ pdp.name }}
                </h3>

                <div class="flex items-baseline gap-3">
                  <span class="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
                    {{ pdp.price.toFixed(2) }} €
                  </span>
                  @if (pdp.isPromoPack) {
                    <span class="text-sm font-semibold text-[#1D4ED8]">
                      Precio promocional conjunto
                    </span>
                  } @else if (pdp.category === 'gorras') {
                    <span class="text-sm font-semibold text-[#1D4ED8]">
                      2 gorras por {{ store.siteConfig().capPairPromoPrice.toFixed(2) }} €
                    </span>
                  } @else if (pdp.category === 'camisetas') {
                    <span class="text-sm font-semibold text-[#1D4ED8]">
                      2 camisetas por {{ store.siteConfig().teePairPromoPrice.toFixed(2) }} €
                    </span>
                  } @else if (pdp.category === 'sudaderas') {
                    <span class="text-sm font-semibold text-[#475569]">
                      Precio único · Sin promoción por pack
                    </span>
                  }
                </div>

                <p class="text-sm text-[#475569] leading-relaxed">
                  {{ pdp.description || 'Prenda oficial OffDesk confeccionada en CantabriaStudio.' }}
                </p>

                <!-- Size Selector -->
                <div class="pt-3 border-t border-[#E2E8F0] space-y-3">
                  @if (isTeePack()) {
                    <div class="space-y-3">
                      <div>
                        <p class="text-xs font-semibold text-[#0F172A] mb-1.5">
                          Talla Camiseta Blanca
                        </p>
                        <div class="grid grid-cols-4 gap-2">
                          @for (sz of teeSizes; track sz) {
                            <button
                              type="button"
                              (click)="packWhiteSize.set(sz)"
                              [class]="
                                'py-2 text-xs font-semibold rounded-lg border transition-colors ' +
                                (packWhiteSize() === sz
                                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                  : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0F172A]')
                              "
                            >
                              {{ sz }}
                            </button>
                          }
                        </div>
                      </div>

                      <div>
                        <p class="text-xs font-semibold text-[#0F172A] mb-1.5">
                          Talla Camiseta Negra
                        </p>
                        <div class="grid grid-cols-4 gap-2">
                          @for (sz of teeSizes; track sz) {
                            <button
                              type="button"
                              (click)="packBlackSize.set(sz)"
                              [class]="
                                'py-2 text-xs font-semibold rounded-lg border transition-colors ' +
                                (packBlackSize() === sz
                                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                  : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0F172A]')
                              "
                            >
                              {{ sz }}
                            </button>
                          }
                        </div>
                      </div>
                    </div>
                  } @else if (pdp.category === 'camisetas' || pdp.category === 'sudaderas') {
                    <div>
                      <p class="text-xs font-semibold text-[#0F172A] mb-1.5">
                        Elige tu talla
                      </p>
                      <div class="grid grid-cols-4 gap-2">
                        @for (sz of teeSizes; track sz) {
                          <button
                            type="button"
                            (click)="modalSize.set(sz)"
                            [class]="
                              'py-2 text-xs font-semibold rounded-lg border transition-colors ' +
                              (modalSize() === sz
                                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0F172A]')
                            "
                          >
                            {{ sz }}
                          </button>
                        }
                      </div>
                    </div>
                  } @else if (pdp.category === 'gorras') {
                    <div>
                      <p class="text-xs font-semibold text-[#0F172A] mb-1.5">
                        Talla
                      </p>
                      <button
                        type="button"
                        (click)="modalSize.set('Talla Única')"
                        class="w-full py-2 px-3 text-xs font-semibold rounded-lg border bg-[#0F172A] text-white border-[#0F172A] text-left"
                      >
                        Talla Única · Cierre Trucker Ajustable
                      </button>
                    </div>
                  } @else {
                    <div>
                      <p class="text-xs font-semibold text-[#0F172A] mb-1.5">
                        Elige tu talla
                      </p>
                      <div class="flex flex-wrap gap-2">
                        @for (sz of accessorySizes; track sz) {
                          <button
                            type="button"
                            (click)="modalSize.set(sz)"
                            [class]="
                              'px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ' +
                              (modalSize() === sz
                                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0F172A]')
                            "
                          >
                            {{ sz }}
                          </button>
                        }
                      </div>
                    </div>
                  }

                  <!-- Quantity + Quick Pack ×2 -->
                  <div class="flex items-center justify-between gap-3 pt-1">
                    <div>
                      <p class="text-xs font-semibold text-[#0F172A]">
                        Cantidad
                      </p>
                      <p class="text-[11px] text-[#475569]">
                        Colorway: {{ pdp.colorway || 'Único' }}
                      </p>
                    </div>
                    <div class="flex items-center gap-2">
                      @if (!pdp.isPromoPack && pairPromoPrice(); as pairPrice) {
                        <button
                          type="button"
                          (click)="modalQty.set(2)"
                          [class]="
                            'px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ' +
                            (modalQty() === 2
                              ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#1D4ED8]'
                              : 'bg-[#E2E8F0] text-[#0F172A] border-transparent hover:bg-[#CBD5E1]')
                          "
                        >
                          ×2 ({{ pairPrice }} €)
                        </button>
                      }
                      <div class="inline-flex items-center border border-[#CBD5E1] bg-white rounded-lg">
                        <button
                          type="button"
                          (click)="decrementQty()"
                          aria-label="Restar unidad"
                          class="px-3 py-1.5 text-sm font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
                        >
                          −
                        </button>
                        <span class="px-3 py-1.5 text-sm font-mono font-semibold tabular-nums text-[#0F172A]">
                          {{ modalQty() }}
                        </span>
                        <button
                          type="button"
                          (click)="incrementQty()"
                          aria-label="Sumar unidad"
                          class="px-3 py-1.5 text-sm font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                (click)="confirmAddToCart(pdp)"
                class="w-full py-3 px-5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg transition-colors font-mono tabular-nums"
              >
                Añadir al carrito ({{ modalQty() }}× · {{ resolvedSize() }}) · {{ estimatedTotal().toFixed(2) }} €
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class CatalogSectionComponent {
  readonly store = inject(OffdeskStoreService);

  readonly categoryTabs = computed<
    { id: 'all' | ProductCategory; label: string }[]
  >(() => {
    const cfg = this.store.siteConfig();
    return [
      { id: 'all', label: 'Todo' },
      { id: 'gorras', label: `Gorras (2×${cfg.capPairPromoPrice}€)` },
      { id: 'camisetas', label: `Camisetas (2×${cfg.teePairPromoPrice}€)` },
      { id: 'sudaderas', label: 'Sudaderas (25€)' },
    ];
  });
  readonly teeSizes = ['S', 'M', 'L', 'XL'] as const;
  readonly accessorySizes = ['Talla Única', 'S', 'M', 'L', 'XL'] as const;

  readonly searchQuery = signal('');
  readonly activeProduct = signal<Product | null>(null);
  readonly modalQty = signal(1);
  readonly modalSize = signal('M');
  readonly packWhiteSize = signal('M');
  readonly packBlackSize = signal('M');
  readonly modalSlideIdx = signal(0);
  readonly cardSlideIdx = signal<Record<string, number>>({});

  readonly activeProducts = computed(() => {
    const selectedCategory = this.store.catalogCategory();
    const q = this.searchQuery().trim().toLowerCase();

    return this.store
      .products()
      .filter((p) => p.active)
      .filter((p) =>
        selectedCategory === 'all' ? true : p.category === selectedCategory,
      )
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.colorway || '').toLowerCase().includes(q)
        );
      });
  });

  readonly modalSlides = computed<ProductGallerySlide[]>(() => {
    const p = this.activeProduct();
    if (!p) return [];
    return p.gallery && p.gallery.length > 0
      ? p.gallery
      : [{ url: p.imageUrl, label: p.colorway || 'Vista' }];
  });

  readonly activeModalSlide = computed<ProductGallerySlide>(() => {
    const slides = this.modalSlides();
    if (slides.length === 0) {
      return { url: '', label: 'Vista' };
    }
    return slides[this.modalSlideIdx() % slides.length] || slides[0];
  });

  readonly isTeePack = computed(() => {
    const p = this.activeProduct();
    return Boolean(p && p.isPromoPack && p.category === 'camisetas');
  });

  readonly resolvedSize = computed(() => {
    if (this.isTeePack()) {
      const white = this.packWhiteSize();
      const black = this.packBlackSize();
      return white === black ? white : `Blanca ${white} / Negra ${black}`;
    }
    return this.modalSize();
  });

  readonly pairPromoPrice = computed<number | undefined>(() => {
    const p = this.activeProduct();
    if (!p || p.isPromoPack) return undefined;
    const cfg = this.store.siteConfig();
    if (p.category === 'gorras') return cfg.capPairPromoPrice;
    if (p.category === 'camisetas') return cfg.teePairPromoPrice;
    return p.promoPairPrice;
  });

  readonly estimatedTotal = computed(() => {
    const p = this.activeProduct();
    if (!p) return 0;
    const qty = this.modalQty();
    const pairPrice = this.pairPromoPrice();
    if (pairPrice && qty >= 2) {
      return Math.floor(qty / 2) * pairPrice + (qty % 2) * p.price;
    }
    return p.price * qty;
  });

  getSlides(product: Product): ProductGallerySlide[] {
    return product.gallery && product.gallery.length > 0
      ? product.gallery
      : [{ url: product.imageUrl, label: product.colorway || 'Vista' }];
  }

  getCardSlideIndex(productId: string): number {
    return this.cardSlideIdx()[productId] ?? 0;
  }

  getActiveSlide(product: Product): ProductGallerySlide {
    const slides = this.getSlides(product);
    const idx = this.getCardSlideIndex(product.id);
    return slides[idx] || slides[0];
  }

  getPairLabel(product: Product): string | null {
    const cfg = this.store.siteConfig();
    if (product.isPromoPack) return 'Precio Promo Conjunto';
    if (product.category === 'gorras') return `Promo 2×${cfg.capPairPromoPrice} €`;
    if (product.category === 'camisetas') return `Promo 2×${cfg.teePairPromoPrice} €`;
    return null;
  }

  openProductModal(product: Product, initialQty = 1): void {
    this.activeProduct.set(product);
    this.modalQty.set(initialQty);
    this.modalSize.set(
      product.category === 'camisetas' || product.category === 'sudaderas'
        ? 'M'
        : 'Talla Única',
    );
    this.packWhiteSize.set('M');
    this.packBlackSize.set('M');
    this.modalSlideIdx.set(this.cardSlideIdx()[product.id] ?? 0);
  }

  stepCardSlide(product: Product, delta: number): void {
    const total = product.gallery?.length || 1;
    this.cardSlideIdx.update((prev) => {
      const current = prev[product.id] ?? 0;
      return {
        ...prev,
        [product.id]: (current + delta + total) % total,
      };
    });
  }

  selectCardSlide(productId: string, index: number): void {
    this.cardSlideIdx.update((prev) => ({
      ...prev,
      [productId]: index,
    }));
  }

  stepModalSlide(delta: number): void {
    const total = this.modalSlides().length || 1;
    this.modalSlideIdx.update((i) => (i + delta + total) % total);
  }

  decrementQty(): void {
    this.modalQty.update((q) => Math.max(1, q - 1));
  }

  incrementQty(): void {
    this.modalQty.update((q) => Math.min(50, q + 1));
  }

  confirmAddToCart(product: Product): void {
    this.store.addToCart(product, this.modalQty(), this.resolvedSize());
    this.activeProduct.set(null);
  }
}
