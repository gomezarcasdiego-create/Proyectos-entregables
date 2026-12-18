import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  CAPS_PACK_DARK,
  CAPS_PACK_LIGHT,
  CAP_BLACK_FRONT,
  CAP_BLUE_FRONT,
  SWEATSHIRT_BLACK_BACK,
  SWEATSHIRT_BLACK_FRONT,
  TEE_BLACK_FRONT,
  TEE_COMBO_ALL,
  TEE_WHITE_FRONT,
} from '../../data/seedCatalog';
import { ProductCategory } from '../../types';
import { OffdeskStoreService } from '../services/offdesk-store.service';
import { AppIconComponent } from './app-icon.component';

interface CarouselSlideItem {
  url: string;
  alt: string;
  title: string;
  tag: string;
  priceLabel: string;
  category: ProductCategory;
}

declare global {
  interface Window {
    tiktokEmbed?: {
      lib?: {
        render?: (elements?: HTMLElement[]) => void;
      };
    };
  }
}

const DEFAULT_TIKTOK_HANDLE = 'offdesk_';

@Component({
  selector: 'app-home-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppIconComponent],
  template: `
    <div class="space-y-10 md:space-y-14">
      <!-- 1. DARK STREETWEAR HERO + OFFICIAL TIKTOK EMBED (Con Parallax Ligero) -->
      <section class="relative bg-[#0B0F18]/88 backdrop-blur-md text-[#F8FAFC] rounded-2xl overflow-hidden border border-[#1E293B] shadow-2xl">
        <!-- Subtle Parallax Atmospheric Layer -->
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 opacity-22 transition-transform duration-150 ease-out"
          [style.transform]="parallaxTransform()"
        >
          <img
            [src]="capsPackLight"
            alt=""
            class="w-full h-[120%] object-cover object-center scale-105 blur-[2px]"
          />
          <div class="absolute inset-0 bg-gradient-to-r from-[#0B0F18] via-[#0B0F18]/88 to-[#0B0F18]/68"></div>
        </div>

        <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10 lg:p-12">
          <!-- Left Copy & Primary CTA -->
          <div class="lg:col-span-7 space-y-6">
            <div class="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#94A3B8]">
              <span class="text-[#60A5FA]">{{ store.siteConfig().brandTagline }}</span>
              <span aria-hidden="true">·</span>
              <span>{{ store.siteConfig().locationLabel }}</span>
            </div>

            <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[0.95] text-[#F8FAFC] text-balance">
              {{ store.siteConfig().heroTitle }}
            </h1>

            <p class="text-sm sm:text-base text-[#CBD5E1] max-w-xl leading-relaxed">
              {{ store.siteConfig().heroSubtitle }}
            </p>

            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                (click)="store.navigate('catalog', 'all')"
                class="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
              >
                <span>{{ store.siteConfig().heroPrimaryCta }}</span>
                <app-icon name="arrow-right" svgClass="w-4 h-4" />
              </button>

              <button
                type="button"
                (click)="store.navigate('drops')"
                class="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] bg-[#161D2C] hover:bg-[#1E293B] border border-[#2D3B55] rounded-lg transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                {{ store.siteConfig().heroSecondaryCta }}
              </button>

              <button
                type="button"
                (click)="store.enableGlobalPush()"
                class="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <app-icon name="bell-ring" svgClass="w-4 h-4" />
                <span>Activar alertas push</span>
              </button>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#1E293B] max-w-xl text-xs">
              <div>
                <p class="text-[#94A3B8]">Fundada en</p>
                <p class="font-mono text-base font-bold text-[#F8FAFC] mt-0.5">2025</p>
              </div>
              <div>
                <p class="text-[#94A3B8]">Gorras OD★</p>
                <p class="font-mono text-base font-bold text-[#F8FAFC] tabular-nums mt-0.5">
                  15€ · 2×{{ store.siteConfig().capPairPromoPrice }}€
                </p>
              </div>
              <div>
                <p class="text-[#94A3B8]">Camisetas</p>
                <p class="font-mono text-base font-bold text-[#F8FAFC] tabular-nums mt-0.5">
                  20€ · 2×{{ store.siteConfig().teePairPromoPrice }}€
                </p>
              </div>
              <div>
                <p class="text-[#94A3B8]">Sudadera</p>
                <p class="font-mono text-base font-bold text-[#F8FAFC] tabular-nums mt-0.5">25€ única</p>
              </div>
            </div>
          </div>

          <!-- Right: Centered & Responsive Official @offdesk_ TikTok Account Embed -->
          <div class="lg:col-span-5 flex flex-col items-center justify-center">
            <div class="w-full max-w-[340px] bg-[#111723]/95 border border-[#243047] rounded-xl p-3 shadow-2xl space-y-2.5">
              <div class="flex items-center justify-between px-1 text-[11px] font-mono text-[#CBD5E1]">
                <span>TikTok oficial &#64;{{ tiktokHandle() }}</span>
                <a
                  [href]="tiktokProfileUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 text-[#60A5FA] hover:underline"
                >
                  <span>&#64;{{ tiktokHandle() }}</span>
                  <app-icon name="external-link" svgClass="w-3 h-3" />
                </a>
              </div>

              <!-- Official TikTok Creator Profile Embed strictly for @offdesk_ -->
              <div
                #tiktokCreatorWrapper
                [class]="tiktokCreatorReady() ? 'w-full flex justify-center overflow-hidden rounded-lg bg-white' : 'hidden'"
              >
                <blockquote
                  class="tiktok-embed"
                  [attr.cite]="tiktokProfileUrl()"
                  [attr.data-unique-id]="tiktokHandle()"
                  data-embed-type="creator"
                  data-embed-from="oembed"
                  style="max-width: 325px; min-width: 260px; margin: 0 auto;"
                >
                  <section>
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      [href]="tiktokProfileUrl() + '?refer=creator_embed'"
                    >
                      &#64;{{ tiktokHandle() }}
                    </a>
                  </section>
                </blockquote>
              </div>

              @if (!tiktokCreatorReady()) {
                <a
                  [href]="tiktokProfileUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group relative block aspect-[9/14] max-h-[430px] w-full rounded-lg overflow-hidden bg-[#090C14]"
                >
                  <img
                    [src]="capsPackDark"
                    alt="Perfil oficial en TikTok"
                    class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-between p-4">
                    <span class="self-start px-2.5 py-1 rounded bg-black/75 text-[11px] font-mono text-[#F8FAFC]">
                      Cuenta Oficial &#64;{{ tiktokHandle() }}
                    </span>
                    <div class="space-y-2.5">
                      <div class="w-12 h-12 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-lg group-hover:bg-[#DC2626] transition-colors">
                        <app-icon name="play" svgClass="w-5 h-5" />
                      </div>
                      <div>
                        <p class="font-display text-xl font-bold uppercase tracking-tight text-white">
                          TikToks de &#64;{{ tiktokHandle() }}
                        </p>
                        <p class="text-xs text-[#CBD5E1]">
                          Ver exclusivamente los vídeos publicados por &#64;{{ tiktokHandle() }}
                        </p>
                      </div>
                    </div>
                  </div>
                </a>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- 2. DYNAMIC BRAND MARQUEE / TICKER -->
      <section
        aria-label="Mensajes de la marca OFFDESK_"
        class="offdesk-marquee overflow-hidden bg-[#0E1422]/90 backdrop-blur-md text-[#F8FAFC] rounded-xl border border-[#1E293B] py-3 shadow-lg"
      >
        <div class="offdesk-marquee-track font-display text-sm sm:text-base font-bold uppercase tracking-widest whitespace-nowrap">
          @for (repeat of [1, 2]; track repeat) {
            <span class="inline-flex items-center gap-6 px-4">
              <span class="text-[#60A5FA]">{{ store.siteConfig().marqueeText }}</span>
              <span aria-hidden="true" class="text-[#64748B]">·</span>
            </span>
          }
        </div>
      </section>

      <!-- 3. COMPACT FIRST CARD WITH CAROUSEL (GORRAS & CAMISETAS) + COLLECTIONS -->
      <section
        data-reveal
        class="reveal-block space-y-6"
      >
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-[#0B0F18]/85 backdrop-blur-md border border-[#1E293B] rounded-xl px-5 py-4 shadow-lg">
          <div>
            <p class="text-xs font-mono uppercase tracking-wider text-[#60A5FA]">
              Selección OffDesk · Est. 2025
            </p>
            <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F8FAFC] tracking-tight">
              Colecciones y Piezas Destacadas
            </h2>
          </div>
          <button
            type="button"
            (click)="store.navigate('catalog', 'all')"
            class="inline-flex items-center gap-2 text-sm font-semibold text-[#60A5FA] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>Ir al catálogo completo</span>
            <app-icon name="arrow-right" svgClass="w-4 h-4" />
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- COMPACT FIRST CARD WITH MULTI-ITEM CAROUSEL (Gorras <-> Camisetas, sin recortes) -->
          <article
            (mouseenter)="carouselHovered.set(true)"
            (mouseleave)="carouselHovered.set(false)"
            class="lg:col-span-4 max-w-md mx-auto lg:mx-0 w-full bg-[#F8FAFC] rounded-xl overflow-hidden shadow-2xl hover:-translate-y-0.5 transition-all duration-300"
          >
            <!-- Top Label + Optional Autoplay Toggle -->
            <div class="px-3.5 py-2.5 bg-[#090C14] border-b border-[#1E293B] flex items-center justify-between gap-2 text-[#F8FAFC]">
              <span class="text-[11px] font-mono uppercase tracking-wider text-[#60A5FA]">
                {{ activeCarouselSlide().tag }}
              </span>
              <button
                type="button"
                (click)="toggleAutoplay()"
                [attr.aria-label]="autoplayEnabled() ? 'Pausar carrusel' : 'Reanudar carrusel'"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#161D2C] hover:bg-[#2563EB] text-[#F8FAFC] text-[10px] font-mono transition-colors"
              >
                <app-icon [name]="autoplayEnabled() ? 'pause' : 'play'" svgClass="w-3 h-3" />
                <span>{{ autoplayEnabled() ? 'Auto' : 'Pausa' }}</span>
              </button>
            </div>

            <!-- Uncropped Sliding Image Track -->
            <div
              (touchstart)="onTouchStart($event)"
              (touchend)="onTouchEnd($event)"
              class="relative h-64 sm:h-72 bg-[#090C14] overflow-hidden select-none"
            >
              <div
                class="flex h-full w-full transition-transform duration-300 ease-out"
                [style.transform]="'translate3d(-' + carouselIndex() * 100 + '%, 0, 0)'"
              >
                @for (slide of carouselSlides; track slide.title; let idx = $index) {
                  <div class="min-w-full w-full h-full shrink-0 flex items-center justify-center p-2">
                    <img
                      [src]="slide.url"
                      [alt]="slide.alt"
                      [attr.loading]="idx === 0 ? 'eager' : 'lazy'"
                      referrerpolicy="no-referrer"
                      class="max-w-full max-h-full w-full h-full object-contain rounded"
                    />
                  </div>
                }
              </div>

              <!-- Carousel Controls: Arrows -->
              <button
                type="button"
                (click)="stepCarousel(-1)"
                aria-label="Prenda anterior"
                class="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F8FAFC]/95 text-[#0F172A] hover:bg-[#2563EB] hover:text-white flex items-center justify-center shadow-sm transition-colors"
              >
                <app-icon name="chevron-left" svgClass="w-4 h-4" />
              </button>
              <button
                type="button"
                (click)="stepCarousel(1)"
                aria-label="Siguiente prenda"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F8FAFC]/95 text-[#0F172A] hover:bg-[#2563EB] hover:text-white flex items-center justify-center shadow-sm transition-colors"
              >
                <app-icon name="chevron-right" svgClass="w-4 h-4" />
              </button>
            </div>

            <!-- Indicator Dots (Outside image so nothing overlaps garment) -->
            <div class="px-4 py-2 bg-[#E2E8F0] flex items-center justify-center gap-1.5">
              @for (slide of carouselSlides; track slide.title; let idx = $index) {
                <button
                  type="button"
                  (click)="carouselIndex.set(idx)"
                  [attr.aria-label]="'Ir a ' + slide.title"
                  [class]="
                    'h-2 rounded-full transition-all ' +
                    (carouselIndex() === idx
                      ? 'w-6 bg-[#0F172A]'
                      : 'w-2 bg-[#94A3B8] hover:bg-[#475569]')
                  "
                ></button>
              }
            </div>

            <div class="p-4">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <h3 class="font-display text-lg font-bold text-[#0F172A] truncate">
                    {{ activeCarouselSlide().title }}
                  </h3>
                  <p class="font-mono text-xs text-[#1D4ED8] font-semibold tabular-nums">
                    {{ activeCarouselSlide().priceLabel }}
                  </p>
                </div>
                <button
                  type="button"
                  (click)="store.navigate('catalog', activeCarouselSlide().category)"
                  class="px-3 py-1.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Ver
                </button>
              </div>
            </div>
          </article>

          <!-- THREE COLLECTION ENTRY CARDS -->
          <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            <article class="group bg-[#F8FAFC] rounded-xl overflow-hidden flex flex-col shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div class="aspect-[4/3] bg-[#090C14] overflow-hidden p-2 flex items-center justify-center">
                <img
                  [src]="capsPackDark"
                  alt="Gorras Trucker OD★ Azul y Negra"
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div class="p-5 flex-1 flex flex-col justify-between gap-4">
                <div class="space-y-1.5">
                  <p class="text-xs font-mono uppercase tracking-wider text-[#1D4ED8] font-semibold">
                    Gorras · 15,00 € · 2×{{ store.siteConfig().capPairPromoPrice }} €
                  </p>
                  <h3 class="font-display text-2xl font-bold text-[#0F172A]">
                    Gorras Trucker OD★
                  </h3>
                  <p class="text-sm text-[#475569]">
                    Modelos Azul y Negra por separado o en conjunto promocional con ajuste trasero de rejilla.
                  </p>
                </div>
                <button
                  type="button"
                  (click)="store.navigate('catalog', 'gorras')"
                  class="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F172A] group-hover:bg-[#1D4ED8] rounded-lg transition-colors self-start"
                >
                  <span>Ver gorras en Productos</span>
                  <app-icon name="arrow-right" svgClass="w-4 h-4" />
                </button>
              </div>
            </article>

            <article class="group bg-[#F8FAFC] rounded-xl overflow-hidden flex flex-col shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div class="aspect-[4/3] bg-[#090C14] overflow-hidden p-2 flex items-center justify-center">
                <img
                  [src]="teeComboAll"
                  alt="Camisetas OffDesk Blanca y Negra"
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div class="p-5 flex-1 flex flex-col justify-between gap-4">
                <div class="space-y-1.5">
                  <p class="text-xs font-mono uppercase tracking-wider text-[#1D4ED8] font-semibold">
                    Camisetas · 20,00 € · 2×{{ store.siteConfig().teePairPromoPrice }} €
                  </p>
                  <h3 class="font-display text-2xl font-bold text-[#0F172A]">
                    Camisetas OffDesk®
                  </h3>
                  <p class="text-sm text-[#475569]">
                    Blanca «Breaking The Rules» y Negra Script disponibles por separado o en conjunto, tallas S–XL.
                  </p>
                </div>
                <button
                  type="button"
                  (click)="store.navigate('catalog', 'camisetas')"
                  class="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F172A] group-hover:bg-[#1D4ED8] rounded-lg transition-colors self-start"
                >
                  <span>Ver camisetas en Productos</span>
                  <app-icon name="arrow-right" svgClass="w-4 h-4" />
                </button>
              </div>
            </article>

            <article class="group sm:col-span-2 xl:col-span-1 bg-[#F8FAFC] rounded-xl overflow-hidden flex flex-col shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div class="aspect-[4/3] bg-[#090C14] overflow-hidden p-2 flex items-center justify-center">
                <img
                  [src]="sweatshirtBlackFront"
                  alt="Sudadera Media Cremallera OffDesk Negra"
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div class="p-5 flex-1 flex flex-col justify-between gap-4">
                <div class="space-y-1.5">
                  <p class="text-xs font-mono uppercase tracking-wider text-[#1D4ED8] font-semibold">
                    Sudadera · 25,00 € · Precio único
                  </p>
                  <h3 class="font-display text-2xl font-bold text-[#0F172A]">
                    Sudadera Half-Zip
                  </h3>
                  <p class="text-sm text-[#475569]">
                    Modelo único en negro con media cremallera, parche frontal y logo OffDesk en espalda. Tallas S–XL, sin promoción.
                  </p>
                </div>
                <button
                  type="button"
                  (click)="store.navigate('catalog', 'sudaderas')"
                  class="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F172A] group-hover:bg-[#1D4ED8] rounded-lg transition-colors self-start"
                >
                  <span>Ver sudadera en Productos</span>
                  <app-icon name="arrow-right" svgClass="w-4 h-4" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 4. ALTERNATING DARK EDITORIAL SECTION: WINTER DROP + EST. 2025 MANIFESTO -->
      <section
        data-reveal
        class="reveal-block bg-[#0B0F18]/88 backdrop-blur-md text-[#F8FAFC] border border-[#1E293B] rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-2xl"
      >
        <div class="space-y-3 max-w-2xl">
          <div class="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#60A5FA]">
            <app-icon name="snowflake" svgClass="w-4 h-4" />
            <span>{{ store.siteConfig().winterBannerBadge }}</span>
          </div>
          <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F8FAFC]">
            {{ store.siteConfig().winterBannerTitle }}
          </h2>
          <p class="text-sm text-[#CBD5E1] leading-relaxed">
            {{ store.siteConfig().winterBannerText }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            (click)="store.navigate('drops')"
            class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
          >
            <app-icon name="sparkles" svgClass="w-4 h-4" />
            <span>Ver próximos drops</span>
          </button>
        </div>
      </section>

      <!-- 5. LIGHT CHALK SPECS STRIP -->
      <section
        data-reveal
        class="reveal-block grid grid-cols-2 lg:grid-cols-4 bg-[#F8FAFC] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0] overflow-hidden shadow-xl"
      >
        <div class="p-5">
          <p class="text-xs text-[#475569]">Gorras Trucker OD★</p>
          <p class="font-mono text-lg font-semibold text-[#0F172A] tabular-nums mt-1">
            15,00 € · Conj. {{ store.siteConfig().capPairPromoPrice }} €
          </p>
        </div>
        <div class="p-5">
          <p class="text-xs text-[#475569]">Camisetas OffDesk</p>
          <p class="font-mono text-lg font-semibold text-[#0F172A] tabular-nums mt-1">
            20,00 € · Conj. {{ store.siteConfig().teePairPromoPrice }} €
          </p>
        </div>
        <div class="p-5">
          <p class="text-xs text-[#475569]">Sudadera Negra</p>
          <p class="font-mono text-lg font-semibold text-[#0F172A] tabular-nums mt-1">
            25,00 € · Sin promo
          </p>
        </div>
        <div class="p-5">
          <p class="text-xs text-[#475569]">CantabriaStudio</p>
          <p class="font-mono text-lg font-semibold text-[#0F172A] mt-1">
            Est. 2025
          </p>
        </div>
      </section>
    </div>
  `,
})
export class HomeSectionComponent implements AfterViewInit, OnDestroy {
  readonly store = inject(OffdeskStoreService);

  readonly tiktokHandle = computed(() => {
    const raw = (this.store.siteConfig().tiktokHandle || DEFAULT_TIKTOK_HANDLE)
      .trim()
      .replace(/^@/, '')
      .replace(/[^a-zA-Z0-9._-]/g, '');
    return raw || DEFAULT_TIKTOK_HANDLE;
  });
  readonly tiktokProfileUrl = computed(
    () => `https://www.tiktok.com/@${this.tiktokHandle()}`,
  );

  readonly capsPackDark = CAPS_PACK_DARK;
  readonly capsPackLight = CAPS_PACK_LIGHT;
  readonly teeComboAll = TEE_COMBO_ALL;
  readonly sweatshirtBlackFront = SWEATSHIRT_BLACK_FRONT;

  private readonly hostEl: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly tiktokCreatorWrapper = viewChild<ElementRef<HTMLElement>>(
    'tiktokCreatorWrapper',
  );

  readonly tiktokCreatorReady = signal(false);
  readonly scrollY = signal(0);
  readonly parallaxTransform = computed(() => {
    const offset = Math.min(48, Math.round(this.scrollY() * 0.14));
    return `translate3d(0, ${offset}px, 0)`;
  });

  // Compact First Card Alternating Carousel (Gorras <-> Camisetas <-> Sudadera)
  readonly carouselSlides: CarouselSlideItem[] = [
    {
      url: SWEATSHIRT_BLACK_FRONT,
      alt: 'Sudadera Media Cremallera OffDesk Negra vista frontal',
      title: 'Sudadera Media Cremallera',
      tag: 'Sudadera · Novedad',
      priceLabel: '25,00 € · Sin promo',
      category: 'sudaderas',
    },
    {
      url: CAP_BLUE_FRONT,
      alt: 'Gorra Trucker OffDesk OD★ Azul bordada en plata',
      title: 'Gorra OD★ Azul',
      tag: 'Gorra',
      priceLabel: '15,00 € · 2×25 €',
      category: 'gorras',
    },
    {
      url: TEE_WHITE_FRONT,
      alt: 'Camiseta OffDesk Blanca diseño Breaking The Rules 2025',
      title: 'Camiseta Blanca',
      tag: 'Camiseta',
      priceLabel: '20,00 € · 2×35 €',
      category: 'camisetas',
    },
    {
      url: SWEATSHIRT_BLACK_BACK,
      alt: 'Sudadera Media Cremallera OffDesk Negra logo espalda',
      title: 'Sudadera Espalda Script',
      tag: 'Sudadera · Novedad',
      priceLabel: '25,00 € · Precio único',
      category: 'sudaderas',
    },
    {
      url: CAP_BLACK_FRONT,
      alt: 'Gorra Trucker OffDesk OD★ Negra con bordado rojo',
      title: 'Gorra OD★ Negra',
      tag: 'Gorra',
      priceLabel: '15,00 € · 2×25 €',
      category: 'gorras',
    },
    {
      url: TEE_BLACK_FRONT,
      alt: 'Camiseta OffDesk Negra Script con gráfico de dados',
      title: 'Camiseta Negra',
      tag: 'Camiseta',
      priceLabel: '20,00 € · 2×35 €',
      category: 'camisetas',
    },
    {
      url: CAPS_PACK_LIGHT,
      alt: 'Conjunto promocional de las 2 Gorras Trucker OffDesk OD★',
      title: 'Pack 2 Gorras OD★',
      tag: 'Conjunto Gorras',
      priceLabel: '25,00 € Promo',
      category: 'gorras',
    },
    {
      url: TEE_COMBO_ALL,
      alt: 'Conjunto promocional de las 2 Camisetas OffDesk Blanca y Negra',
      title: 'Pack 2 Camisetas',
      tag: 'Conjunto Camisetas',
      priceLabel: '35,00 € Promo',
      category: 'camisetas',
    },
  ];

  readonly carouselIndex = signal(0);
  readonly autoplayEnabled = signal(true);
  readonly carouselHovered = signal(false);
  readonly activeCarouselSlide = computed(
    () => this.carouselSlides[this.carouselIndex()] || this.carouselSlides[0],
  );

  private touchStartX = 0;
  private autoplayTimer?: number;
  private scrollListener?: () => void;
  private revealObserver?: IntersectionObserver;
  private tiktokObserver?: MutationObserver;
  private tiktokFallbackTimer?: number;

  ngAfterViewInit(): void {
    this.setupScrollParallax();
    this.setupScrollReveal();
    this.setupCarouselAutoplay();
    this.loadCreatorProfileEmbed();
  }

  ngOnDestroy(): void {
    if (this.autoplayTimer !== undefined) {
      window.clearInterval(this.autoplayTimer);
    }
    if (this.tiktokFallbackTimer !== undefined) {
      window.clearTimeout(this.tiktokFallbackTimer);
    }
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
    }
    this.revealObserver?.disconnect();
    this.tiktokObserver?.disconnect();
  }

  stepCarousel(delta: number): void {
    const total = this.carouselSlides.length;
    this.carouselIndex.update((i) => (i + delta + total) % total);
  }

  toggleAutoplay(): void {
    this.autoplayEnabled.update((v) => !v);
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0]?.clientX ?? 0;
  }

  onTouchEnd(event: TouchEvent): void {
    const endX = event.changedTouches[0]?.clientX ?? 0;
    const dx = endX - this.touchStartX;
    if (Math.abs(dx) > 35) {
      this.stepCarousel(dx < 0 ? 1 : -1);
    }
  }

  private setupCarouselAutoplay(): void {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) {
      this.autoplayEnabled.set(false);
      return;
    }
    this.autoplayTimer = window.setInterval(() => {
      if (this.autoplayEnabled() && !this.carouselHovered()) {
        this.stepCarousel(1);
      }
    }, 3600);
  }

  private setupScrollParallax(): void {
    if (typeof window === 'undefined') return;
    this.scrollListener = () => {
      this.scrollY.set(window.scrollY || 0);
    };
    window.addEventListener('scroll', this.scrollListener, { passive: true });
  }

  private setupScrollReveal(): void {
    if (typeof window === 'undefined') return;
    const elements =
      this.hostEl.nativeElement.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    this.revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.revealObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    elements.forEach((el) => this.revealObserver?.observe(el));
  }

  private loadCreatorProfileEmbed(): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const wrapper = this.tiktokCreatorWrapper()?.nativeElement;
    if (!wrapper) return;

    const checkIframeReady = () => {
      const iframe = wrapper.querySelector('iframe');
      if (iframe) {
        this.tiktokCreatorReady.set(true);
      }
    };

    checkIframeReady();

    this.tiktokObserver?.disconnect();
    this.tiktokObserver = new MutationObserver(() => {
      checkIframeReady();
    });
    this.tiktokObserver.observe(wrapper, { childList: true, subtree: true });

    if (this.tiktokFallbackTimer !== undefined) {
      window.clearTimeout(this.tiktokFallbackTimer);
    }
    this.tiktokFallbackTimer = window.setTimeout(() => {
      checkIframeReady();
    }, 4500);

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.tiktok.com/embed.js"]',
    );
    if (existingScript) {
      const bq = wrapper.querySelector<HTMLElement>('blockquote.tiktok-embed');
      if (bq && window.tiktokEmbed?.lib?.render) {
        window.tiktokEmbed.lib.render([bq]);
      }
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://www.tiktok.com/embed.js';
    script.async = true;
    script.onerror = () => {
      this.tiktokCreatorReady.set(false);
    };
    document.body.appendChild(script);
  }
}
