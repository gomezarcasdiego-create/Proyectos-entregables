import { Component, computed, inject, signal } from '@angular/core';
import {
  CAPS_PACK_DARK,
  CAP_BLUE_FRONT,
  REAL_LOGO_PHOTO,
  SWEATSHIRT_BLACK_FRONT,
  TEE_COMBO_ALL,
  TEE_WHITE_FRONT,
} from '../data/seedCatalog';
import { AppSection, ProductCategory } from '../types';
import { AdminInventorySectionComponent } from './components/admin-inventory-section.component';
import { AppIconComponent } from './components/app-icon.component';
import { BrandLogoComponent } from './components/brand-logo.component';
import { CartDrawerComponent } from './components/cart-drawer.component';
import { CatalogSectionComponent } from './components/catalog-section.component';
import { DropsSectionComponent } from './components/drops-section.component';
import { HomeSectionComponent } from './components/home-section.component';
import { LavaBackgroundComponent } from './components/lava-background.component';
import { ToastContainerComponent } from './components/toast-container.component';
import { OffdeskStoreService } from './services/offdesk-store.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    BrandLogoComponent,
    AppIconComponent,
    LavaBackgroundComponent,
    HomeSectionComponent,
    CatalogSectionComponent,
    DropsSectionComponent,
    AdminInventorySectionComponent,
    CartDrawerComponent,
    ToastContainerComponent,
  ],
  template: `
    <div class="relative min-h-screen text-[#F8FAFC]">
      <!-- Animated Lava Lamp Interior Background (Cobalt + Crimson + Obsidian) -->
      <app-lava-background />

      <div class="relative z-10 min-h-screen flex flex-col">
        <!-- Sticky Streetwear Top Navigation Bar with Mini Product Thumbnails -->
        <header class="sticky top-0 z-40 bg-[#0A0D14]/88 backdrop-blur-md border-b border-[#1E293B]">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 xl:gap-6">
            <!-- Zone 1: Brand Wordmark -->
            <button
              type="button"
              (click)="goToSection('home')"
              class="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3B82F6] rounded-md"
            >
              <app-brand-logo [inverted]="true" />
            </button>

            <!-- Zone 2: Single-line Nav Links with Mini Images + Productos Dropdown -->
            <nav
              aria-label="Navegación principal"
              class="hidden lg:flex items-center gap-3 xl:gap-5 text-sm font-medium"
            >
              <!-- Inicio with mini logo thumb -->
              <button
                type="button"
                (click)="goToSection('home')"
                [class]="navLinkClass('home')"
              >
                <img
                  [src]="miniLogo"
                  alt="Logo OFFDESK"
                  class="w-5 h-5 rounded object-contain bg-[#F8FAFC] p-0.5 shrink-0"
                />
                <span>Inicio</span>
              </button>

              <!-- Productos with mini cap + tee thumbnails and interactive dropdown -->
              <div
                class="relative"
                (mouseenter)="productsDropdownOpen.set(true)"
                (mouseleave)="productsDropdownOpen.set(false)"
              >
                <button
                  type="button"
                  (click)="toggleProductsDropdown()"
                  [attr.aria-expanded]="productsDropdownOpen()"
                  [class]="navLinkClass('catalog')"
                >
                  <span class="inline-flex items-center -space-x-1.5 shrink-0">
                    <img
                      [src]="miniCap"
                      alt="Gorra OD★"
                      class="w-5 h-5 rounded-full object-cover border border-[#0A0D14] ring-1 ring-[#334155]"
                    />
                    <img
                      [src]="miniTee"
                      alt="Camiseta OffDesk"
                      class="w-5 h-5 rounded-full object-cover object-top border border-[#0A0D14] ring-1 ring-[#334155]"
                    />
                  </span>
                  <span>Productos</span>
                  <app-icon name="chevron-down" svgClass="w-3.5 h-3.5 opacity-75" />
                </button>

                @if (productsDropdownOpen()) {
                  <div
                    class="absolute left-0 top-full pt-2 w-72 z-50"
                    role="menu"
                    aria-label="Categorías de productos"
                  >
                    <div class="bg-[#F8FAFC] rounded-xl shadow-2xl p-2 space-y-1">
                      <button
                        type="button"
                        (click)="goToProducts('all')"
                        class="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#E2E8F0] transition-colors text-left"
                      >
                        <img
                          [src]="miniTeeCombo"
                          alt="Todo el catálogo OffDesk"
                          class="w-10 h-10 rounded-md object-contain bg-[#090C14] p-0.5 shrink-0"
                        />
                        <div class="min-w-0">
                          <p class="text-xs font-semibold text-[#0F172A]">
                            Todo el catálogo
                          </p>
                          <p class="text-[11px] text-[#475569]">
                            Gorras, camisetas, sudadera y packs
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        (click)="goToProducts('gorras')"
                        class="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#E2E8F0] transition-colors text-left"
                      >
                        <img
                          [src]="miniCapsPack"
                          alt="Gorras Trucker OD★"
                          class="w-10 h-10 rounded-md object-contain bg-[#090C14] p-0.5 shrink-0"
                        />
                        <div class="min-w-0">
                          <p class="text-xs font-semibold text-[#0F172A]">
                            Gorras Trucker OD★
                          </p>
                          <p class="text-[11px] text-[#1D4ED8] font-mono font-semibold">
                            15 € / ud · Promo 2×25 €
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        (click)="goToProducts('camisetas')"
                        class="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#E2E8F0] transition-colors text-left"
                      >
                        <img
                          [src]="miniTee"
                          alt="Camisetas OffDesk"
                          class="w-10 h-10 rounded-md object-contain bg-[#090C14] p-0.5 shrink-0"
                        />
                        <div class="min-w-0">
                          <p class="text-xs font-semibold text-[#0F172A]">
                            Camisetas OffDesk®
                          </p>
                          <p class="text-[11px] text-[#1D4ED8] font-mono font-semibold">
                            20 € / ud · Promo 2×35 €
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        (click)="goToProducts('sudaderas')"
                        class="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#E2E8F0] transition-colors text-left"
                      >
                        <img
                          [src]="miniSweatshirt"
                          alt="Sudadera Media Cremallera OffDesk"
                          class="w-10 h-10 rounded-md object-contain bg-[#090C14] p-0.5 shrink-0"
                        />
                        <div class="min-w-0">
                          <p class="text-xs font-semibold text-[#0F172A]">
                            Sudaderas OffDesk
                          </p>
                          <p class="text-[11px] text-[#1D4ED8] font-mono font-semibold">
                            25 € · Modelo único sin promo
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>
                }
              </div>

              <!-- Remaining single-line aligned nav links -->
              @for (item of trailingNavItems; track item.id) {
                <button
                  type="button"
                  (click)="goToSection(item.id)"
                  [class]="navLinkClass(item.id)"
                >
                  {{ item.label }}
                </button>
              }
            </nav>

            <!-- Zone 3: Carrito Action + Mobile Hamburger Button -->
            <div class="flex items-center gap-3 shrink-0">
              <button
                type="button"
                (click)="store.cartOpen.set(true)"
                class="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
              >
                <app-icon name="shopping-bag" svgClass="w-4 h-4" />
                <span class="font-mono tabular-nums">
                  Carrito ({{ store.totalCartItems() }})
                </span>
              </button>

              <button
                type="button"
                (click)="toggleMobileMenu()"
                [attr.aria-expanded]="store.mobileMenuOpen()"
                aria-label="Abrir menú"
                class="lg:hidden p-2 text-[#F8FAFC] hover:bg-[#161D2C] rounded-lg transition-colors"
              >
                @if (store.mobileMenuOpen()) {
                  <app-icon name="x" svgClass="w-5 h-5" />
                } @else {
                  <app-icon name="menu" svgClass="w-5 h-5" />
                }
              </button>
            </div>
          </div>

          <!-- Animated Mobile Hamburger Drawer with Mini Product Thumbnails -->
          @if (store.mobileMenuOpen()) {
            <nav
              aria-label="Navegación móvil"
              class="lg:hidden border-t border-[#1E293B] bg-[#0D111C]/95 px-4 py-4 space-y-3 mobile-drawer-enter shadow-lg"
            >
              <div class="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  (click)="goToProducts('gorras')"
                  class="flex items-center gap-2 p-2 rounded-lg border border-[#1E293B] bg-[#141A29] text-left"
                >
                  <img
                    [src]="miniCap"
                    alt="Gorras OD★"
                    class="w-8 h-8 rounded object-contain bg-[#090C14] p-0.5 shrink-0"
                  />
                  <div class="min-w-0">
                    <p class="text-xs font-semibold text-[#F8FAFC] truncate">Gorras</p>
                    <p class="text-[11px] font-mono text-[#60A5FA]">2×25 €</p>
                  </div>
                </button>
                <button
                  type="button"
                  (click)="goToProducts('camisetas')"
                  class="flex items-center gap-2 p-2 rounded-lg border border-[#1E293B] bg-[#141A29] text-left"
                >
                  <img
                    [src]="miniTee"
                    alt="Camisetas OffDesk"
                    class="w-8 h-8 rounded object-contain bg-[#090C14] p-0.5 shrink-0"
                  />
                  <div class="min-w-0">
                    <p class="text-xs font-semibold text-[#F8FAFC] truncate">Camisetas</p>
                    <p class="text-[11px] font-mono text-[#60A5FA]">2×35 €</p>
                  </div>
                </button>
                <button
                  type="button"
                  (click)="goToProducts('sudaderas')"
                  class="flex items-center gap-2 p-2 rounded-lg border border-[#1E293B] bg-[#141A29] text-left"
                >
                  <img
                    [src]="miniSweatshirt"
                    alt="Sudadera OffDesk"
                    class="w-8 h-8 rounded object-contain bg-[#090C14] p-0.5 shrink-0"
                  />
                  <div class="min-w-0">
                    <p class="text-xs font-semibold text-[#F8FAFC] truncate">Sudadera</p>
                    <p class="text-[11px] font-mono text-[#60A5FA]">25 €</p>
                  </div>
                </button>
              </div>

              <div class="flex flex-wrap gap-2">
                @for (item of navItems; track item.id) {
                  <button
                    type="button"
                    (click)="goToSection(item.id)"
                    [class]="
                      'inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ' +
                      (store.section() === item.id
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#161D2C] text-[#CBD5E1]')
                    "
                  >
                    @if (item.id === 'home') {
                      <img
                        [src]="miniLogo"
                        alt="Inicio"
                        class="w-4 h-4 rounded-xs object-contain bg-[#F8FAFC]"
                      />
                    }
                    <span>{{ item.label }}</span>
                  </button>
                }
              </div>
            </nav>
          }
        </header>

        <!-- Main Content -->
        <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
          @switch (store.section()) {
            @case ('home') {
              <app-home-section />
            }
            @case ('catalog') {
              <app-catalog-section />
            }
            @case ('drops') {
              <app-drops-section />
            }
            @case ('admin') {
              <app-admin-inventory-section />
            }
          }
        </main>

        <!-- Clean Minimal Footer (Est. 2025) -->
        <footer class="border-t border-[#1E293B] bg-[#0A0D14]/88 backdrop-blur-md">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4 text-xs text-[#94A3B8]">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div class="flex flex-wrap items-center gap-3">
                <app-brand-logo [inverted]="true" />
                <span>·</span>
                <span>{{ store.siteConfig().brandTagline }} · {{ store.siteConfig().locationLabel }}</span>
                <span>·</span>
                <a
                  [href]="telHref()"
                  class="font-mono text-[#F8FAFC] hover:text-[#60A5FA]"
                >
                  Tel. {{ store.siteConfig().contactPhone }}
                </a>
              </div>

              <div class="flex items-center gap-5 shrink-0">
                <a
                  [href]="instagramProfileUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="font-semibold text-[#F8FAFC] hover:text-[#60A5FA] whitespace-nowrap"
                >
                  Instagram &#64;{{ store.siteConfig().instagramHandle }}
                </a>
                <a
                  [href]="tiktokProfileUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="font-semibold text-[#F8FAFC] hover:text-[#F87171] whitespace-nowrap"
                >
                  TikTok &#64;{{ store.siteConfig().tiktokHandle }}
                </a>
              </div>
            </div>

            <div class="pt-4 border-t border-[#1A2233] flex flex-wrap items-center justify-between gap-4">
              <nav
                aria-label="Navegación del pie de página"
                class="flex flex-wrap items-center gap-5"
              >
                @for (item of navItems; track 'footer-' + item.id) {
                  <button
                    type="button"
                    (click)="goToSection(item.id)"
                    [class]="
                      'inline-flex items-center leading-none whitespace-nowrap transition-colors ' +
                      (store.section() === item.id
                        ? 'text-[#60A5FA] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]')
                    "
                  >
                    {{ item.label }}
                  </button>
                }
              </nav>
              <span class="text-[11px] text-[#64748B]">
                © {{ foundingYear }} OFFDESK_ · Est. {{ foundingYear }} · CantabriaStudio
              </span>
            </div>
          </div>
        </footer>

        <!-- Cart Slide-Over Drawer -->
        <app-cart-drawer />

        <!-- Toast Notifications -->
        <app-toast-container />
      </div>
    </div>
  `,
})
export class AppComponent {
  readonly store = inject(OffdeskStoreService);
  readonly foundingYear = 2025;

  readonly telHref = computed(() => {
    const clean = this.store.siteConfig().contactPhone.replace(/[^+\d]/g, '');
    return `tel:${clean || '+34648392715'}`;
  });
  readonly instagramProfileUrl = computed(
    () =>
      `https://www.instagram.com/${encodeURIComponent(this.store.siteConfig().instagramHandle || 'offdesk_')}/`,
  );
  readonly tiktokProfileUrl = computed(
    () =>
      `https://www.tiktok.com/@${encodeURIComponent(this.store.siteConfig().tiktokHandle || 'offdesk_')}`,
  );

  readonly miniLogo = REAL_LOGO_PHOTO;
  readonly miniCap = CAP_BLUE_FRONT;
  readonly miniTee = TEE_WHITE_FRONT;
  readonly miniSweatshirt = SWEATSHIRT_BLACK_FRONT;
  readonly miniCapsPack = CAPS_PACK_DARK;
  readonly miniTeeCombo = TEE_COMBO_ALL;

  readonly productsDropdownOpen = signal(false);

  readonly navItems: { id: AppSection; label: string }[] = [
    { id: 'home', label: 'Inicio' },
    { id: 'catalog', label: 'Productos' },
    { id: 'drops', label: 'Próximos Drops' },
    { id: 'admin', label: 'Panel Admin' },
  ];

  readonly trailingNavItems: { id: AppSection; label: string }[] = [
    { id: 'drops', label: 'Próximos Drops' },
    { id: 'admin', label: 'Panel Admin' },
  ];

  navLinkClass(id: AppSection): string {
    const active = this.store.section() === id;
    return (
      'inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 h-9 leading-none border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#3B82F6] ' +
      (active
        ? 'text-[#60A5FA] border-[#3B82F6] font-semibold'
        : 'text-[#CBD5E1] border-transparent hover:text-[#F8FAFC]')
    );
  }

  goToSection(id: AppSection): void {
    this.productsDropdownOpen.set(false);
    this.store.navigate(id);
  }

  goToProducts(category: 'all' | ProductCategory): void {
    this.productsDropdownOpen.set(false);
    this.store.navigate('catalog', category);
  }

  toggleProductsDropdown(): void {
    if (this.store.section() !== 'catalog') {
      this.goToProducts('all');
    } else {
      this.productsDropdownOpen.update((v) => !v);
    }
  }

  toggleMobileMenu(): void {
    this.store.mobileMenuOpen.update((v) => !v);
  }
}
