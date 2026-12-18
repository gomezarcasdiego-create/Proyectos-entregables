import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  buildInstagramOrderMessage,
  calculateCartTotals,
} from '../../data/seedCatalog';
import { OffdeskStoreService } from '../services/offdesk-store.service';
import { AppIconComponent } from './app-icon.component';
import { ProductImageComponent } from './product-image.component';

@Component({
  selector: 'app-cart-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppIconComponent, ProductImageComponent],
  template: `
    @if (store.cartOpen()) {
      <div
        class="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compra OFFDESK_"
      >
        <div class="bg-[#F8FAFC] text-[#0F172A] w-full max-w-lg h-full flex flex-col shadow-2xl">
          <!-- Drawer Header -->
          <div class="px-6 py-4 bg-[#0B0F18] text-[#F8FAFC] border-b border-[#1E293B] flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2.5">
              <app-icon name="shopping-bag" svgClass="w-5 h-5 text-[#60A5FA]" />
              <h2 class="font-display text-2xl font-bold text-[#F8FAFC] tracking-tight">
                Tu Carrito y Pedido
              </h2>
            </div>
            <button
              type="button"
              (click)="store.cartOpen.set(false)"
              aria-label="Cerrar carrito"
              class="p-2 text-[#94A3B8] hover:text-white rounded-lg hover:bg-[#161D2C] transition-colors"
            >
              <app-icon name="x" svgClass="w-5 h-5" />
            </button>
          </div>

          <!-- Scrollable Body -->
          <div class="flex-1 overflow-y-auto p-6 space-y-6">
            @if (store.cart().length === 0) {
              <div class="py-16 text-center space-y-3">
                <app-icon name="shopping-bag" svgClass="w-10 h-10 text-[#64748B] mx-auto" />
                <p class="text-base font-semibold text-[#0F172A]">
                  Tu carrito está vacío
                </p>
                <p class="text-sm text-[#475569] max-w-xs mx-auto">
                  Personaliza talla y cantidad en gorras (15 € · 2×25 €) o camisetas (20 € · 2×35 €) para finalizar tu pedido directo en Instagram.
                </p>
              </div>
            } @else {
              <!-- Bundle Optimization Hint -->
              @if (oddCaps() || oddTees()) {
                <div class="p-3.5 rounded-lg bg-[#EFF6FF] text-xs text-[#1D4ED8] space-y-1">
                  @if (oddCaps()) {
                    <p>
                      Te falta <strong>1 gorra más</strong> para activar el pack
                      <strong>2×25 €</strong> y ahorrar 5 €.
                    </p>
                  }
                  @if (oddTees()) {
                    <p>
                      Te falta <strong>1 camiseta más</strong> para activar el pack
                      <strong>2×35 €</strong> y ahorrar 5 €.
                    </p>
                  }
                </div>
              }

              <!-- Items List with Size & Qty Controls -->
              <ul class="divide-y divide-[#E2E8F0]">
                @for (item of store.cart(); track item.product.id + '__' + item.size) {
                  <li class="py-4 flex gap-4">
                    <div class="w-20 h-20 rounded-lg bg-[#090C14] p-1 overflow-hidden shrink-0">
                      <app-product-image
                        [src]="item.product.imageUrl"
                        [alt]="item.product.name"
                        [title]="item.product.name"
                        fit="contain"
                      />
                    </div>

                    <div class="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                          <h3 class="text-sm font-semibold text-[#0F172A] truncate">
                            {{ item.product.name }}
                          </h3>
                          <p class="text-xs text-[#475569]">
                            @if (item.product.isPromoPack) {
                              Conjunto Promocional
                            } @else if (item.product.category === 'gorras') {
                              Gorra · Promo 2×25 €
                            } @else if (item.product.category === 'camisetas') {
                              Camiseta · Promo 2×35 €
                            } @else if (item.product.category === 'sudaderas') {
                              Sudadera
                            } @else {
                              {{ item.product.category }}
                            }
                            · {{ item.product.price.toFixed(2) }} €/ud
                          </p>
                        </div>
                        <button
                          type="button"
                          (click)="store.removeCartItem(item.product.id, item.size)"
                          [attr.aria-label]="'Eliminar ' + item.product.name"
                          class="p-1 text-[#64748B] hover:text-[#DC2626]"
                        >
                          <app-icon name="trash" svgClass="w-4 h-4" />
                        </button>
                      </div>

                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                          @if ((item.product.category === 'camisetas' || item.product.category === 'sudaderas') && !item.product.isPromoPack) {
                            <label class="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                              <span>Talla:</span>
                              <select
                                [value]="item.size"
                                (change)="onSizeSelectChange(item.product.id, item.size, $event)"
                                [attr.aria-label]="'Talla de ' + item.product.name"
                                class="px-2 py-1 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#1D4ED8]"
                              >
                                @for (sz of teeSizes; track sz) {
                                  <option [value]="sz" [selected]="item.size === sz">{{ sz }}</option>
                                }
                              </select>
                            </label>
                          } @else {
                            <span class="px-2 py-1 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md">
                              Talla: {{ item.size }}
                            </span>
                          }

                          <div class="inline-flex items-center border border-[#CBD5E1] bg-white rounded-lg">
                            <button
                              type="button"
                              (click)="store.updateCartQty(item.product.id, item.size, -1)"
                              aria-label="Restar unidad"
                              class="p-1.5 text-[#0F172A] hover:bg-[#E2E8F0]"
                            >
                              <app-icon name="minus" svgClass="w-3.5 h-3.5" />
                            </button>
                            <span class="px-2.5 text-xs font-mono font-semibold tabular-nums">
                              {{ item.quantity }}
                            </span>
                            <button
                              type="button"
                              (click)="store.updateCartQty(item.product.id, item.size, 1)"
                              aria-label="Sumar unidad"
                              class="p-1.5 text-[#0F172A] hover:bg-[#E2E8F0]"
                            >
                              <app-icon name="plus" svgClass="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <span class="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                          {{ (item.product.price * item.quantity).toFixed(2) }} €
                        </span>
                      </div>
                    </div>
                  </li>
                }
              </ul>

              <!-- Promo Code Redemption -->
              <div class="pt-4 border-t border-[#E2E8F0] space-y-2">
                <label
                  for="promo-code-input"
                  class="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5"
                >
                  <app-icon name="tag" svgClass="w-3.5 h-3.5 text-[#1D4ED8]" />
                  Canjear código promocional
                </label>
                <div class="flex gap-2">
                  <input
                    id="promo-code-input"
                    type="text"
                    [value]="codeInput()"
                    (input)="onPromoInputChange($event)"
                    placeholder="Introduce código..."
                    class="flex-1 px-3 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg uppercase font-mono focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <button
                    type="button"
                    (click)="store.applyPromoCode(codeInput())"
                    class="px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#E2E8F0] hover:bg-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Canjear
                  </button>
                </div>
              </div>

              <!-- Redeemed Promos & Totals Breakdown -->
              <div class="p-4 rounded-xl bg-[#E2E8F0] space-y-2.5 text-sm">
                <div class="flex justify-between text-[#475569]">
                  <span>Subtotal productos</span>
                  <span class="font-mono tabular-nums">
                    {{ summary().rawSubtotal.toFixed(2) }} €
                  </span>
                </div>

                @for (promo of summary().appliedPromos; track promo.label) {
                  <div class="flex justify-between text-[#15803D] font-medium text-xs">
                    <span class="flex items-center gap-1.5">
                      <app-icon name="check" svgClass="w-3.5 h-3.5 shrink-0" />
                      {{ promo.label }}
                    </span>
                    <span class="font-mono tabular-nums">
                      −{{ promo.savings.toFixed(2) }} €
                    </span>
                  </div>
                }

                <div class="pt-2.5 border-t border-[#CBD5E1] flex justify-between items-baseline">
                  <span class="font-semibold text-[#0F172A]">Total</span>
                  <span class="font-mono text-xl font-bold text-[#0F172A] tabular-nums">
                    {{ summary().finalTotal.toFixed(2) }} €
                  </span>
                </div>
              </div>

              <!-- Optional Customer Details (Never blocks checkout) -->
              <div class="pt-2 space-y-3">
                <div>
                  <h3 class="font-display text-lg font-bold text-[#0F172A]">
                    Tus datos para el envío (opcional)
                  </h3>
                  <p class="text-xs text-[#475569] mt-0.5">
                    Si quieres incluirlos ahora en el mensaje, rellénalos abajo. Al finalizar compra se copian automáticamente y se abre el chat directo.
                  </p>
                </div>

                <form (submit)="handleFormSubmit($event)" class="space-y-3" novalidate>
                  <div>
                    <label
                      for="cart-customer-name"
                      class="block text-xs font-medium text-[#475569] mb-1"
                    >
                      Nombre completo
                    </label>
                    <input
                      id="cart-customer-name"
                      type="text"
                      maxlength="100"
                      [value]="customerName()"
                      (input)="onFieldInput(customerName, $event)"
                      class="w-full px-3 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                      placeholder="Ej. Diego Gómez"
                    />
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        for="cart-customer-phone"
                        class="block text-xs font-medium text-[#475569] mb-1"
                      >
                        Teléfono
                      </label>
                      <input
                        id="cart-customer-phone"
                        type="tel"
                        maxlength="30"
                        [value]="shippingPhone()"
                        (input)="onFieldInput(shippingPhone, $event)"
                        class="w-full px-3 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                        placeholder="+34 600 000 000"
                      />
                    </div>
                    <div>
                      <label
                        for="cart-customer-postal"
                        class="block text-xs font-medium text-[#475569] mb-1"
                      >
                        Código postal
                      </label>
                      <input
                        id="cart-customer-postal"
                        type="text"
                        maxlength="20"
                        [value]="shippingPostalCode()"
                        (input)="onFieldInput(shippingPostalCode, $event)"
                        class="w-full px-3 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                        placeholder="39600"
                      />
                    </div>
                  </div>
                </form>

                @if (instagramReady()) {
                  <div class="p-3.5 rounded-xl bg-[#E2E8F0] space-y-2.5">
                    <div class="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                      <app-icon name="check" svgClass="w-4 h-4 shrink-0" />
                      <span>
                        Mensaje copiado automáticamente · Pega (Ctrl+V / Pegar) en el chat de Instagram y envía
                      </span>
                    </div>
                    <textarea
                      readonly
                      rows="5"
                      [value]="instagramOrderMessage()"
                      class="w-full p-2.5 text-xs font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none"
                    ></textarea>
                    <button
                      type="button"
                      (click)="store.clearCart()"
                      class="text-xs font-semibold text-[#475569] hover:text-[#0F172A] underline"
                    >
                      Vaciar carrito después de enviarlo
                    </button>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Always-Visible Sticky Checkout Footer -->
          @if (store.cart().length > 0) {
            <div class="px-6 py-4 bg-white border-t border-[#E2E8F0] space-y-2 shrink-0">
              <a
                #instagramLink
                [href]="instagramDirectUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="sr-only"
                tabindex="-1"
                aria-hidden="true"
              >
                Abrir chat directo de Instagram
              </a>

              <button
                type="button"
                (click)="finalizePurchase()"
                class="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg transition-colors shadow-sm"
              >
                <span>
                  Finalizar compra en Instagram · {{ summary().finalTotal.toFixed(2) }} €
                </span>
                <app-icon name="external-link" svgClass="w-4 h-4 shrink-0" />
              </button>

              <p class="text-[11px] text-[#64748B] leading-snug text-center">
                El resumen de tu pedido ya se copia automáticamente al portapapeles; en Instagram solo pega y envía.
              </p>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class CartDrawerComponent {
  readonly store = inject(OffdeskStoreService);
  readonly instagramDirectUrl = computed(
    () => this.store.siteConfig().instagramDirectUrl,
  );
  readonly teeSizes = ['S', 'M', 'L', 'XL'] as const;

  private readonly instagramLinkRef =
    viewChild<ElementRef<HTMLAnchorElement>>('instagramLink');

  readonly customerName = signal('');
  readonly shippingPhone = signal('');
  readonly shippingPostalCode = signal('');
  readonly codeInput = signal('');
  readonly instagramReady = signal(false);

  readonly summary = computed(() => {
    const cfg = this.store.siteConfig();
    return calculateCartTotals(this.store.cart(), this.store.promoCode(), {
      capPairPromoPrice: cfg.capPairPromoPrice,
      teePairPromoPrice: cfg.teePairPromoPrice,
      promoCodeEnabled: cfg.promoCodeEnabled,
      promoCodeDiscountPct: cfg.promoCodeDiscountPct,
    });
  });
  readonly oddCaps = computed(() => this.summary().capCount % 2 === 1);
  readonly oddTees = computed(() => this.summary().teeCount % 2 === 1);

  readonly instagramOrderMessage = computed(() => {
    const cfg = this.store.siteConfig();
    return buildInstagramOrderMessage(
      this.store.cart(),
      this.store.promoCode(),
      {
        name: this.customerName(),
        phone: this.shippingPhone(),
        postalCode: this.shippingPostalCode(),
      },
      {
        capPairPromoPrice: cfg.capPairPromoPrice,
        teePairPromoPrice: cfg.teePairPromoPrice,
        promoCodeEnabled: cfg.promoCodeEnabled,
        promoCodeDiscountPct: cfg.promoCodeDiscountPct,
      },
      cfg.instagramHandle,
    );
  });

  constructor() {
    effect(() => {
      const profile = this.store.profile();
      const user = this.store.user();
      if (profile) {
        if (!this.customerName() && profile.fullName) {
          this.customerName.set(profile.fullName);
        }
        if (!this.shippingPhone() && profile.phone) {
          this.shippingPhone.set(profile.phone);
        }
        if (!this.shippingPostalCode() && profile.postalCode) {
          this.shippingPostalCode.set(profile.postalCode);
        }
      } else if (user?.displayName && !this.customerName()) {
        this.customerName.set(user.displayName);
      }
    });

    effect(() => {
      this.codeInput.set(this.store.promoCode());
    });

    effect(() => {
      if (this.store.cart().length === 0) {
        this.instagramReady.set(false);
      }
    });
  }

  onSizeSelectChange(productId: string, oldSize: string, event: Event): void {
    const select = event.target as HTMLSelectElement | null;
    if (select) {
      this.store.updateCartSize(productId, oldSize, select.value);
    }
  }

  onPromoInputChange(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.codeInput.set(input ? input.value : '');
  }

  onFieldInput(targetSignal: ReturnType<typeof signal<string>>, event: Event): void {
    const input = event.target as HTMLInputElement | null;
    targetSignal.set(input ? input.value : '');
  }

  handleFormSubmit(event: Event): void {
    event.preventDefault();
    this.finalizePurchase();
  }

  finalizePurchase(): void {
    if (this.store.cart().length === 0) return;

    // 1. Copy synchronously WHILE this tab still has focus (before redirect switches tabs)
    const msg = this.instagramOrderMessage();
    this.store.copyTextToClipboardSync(msg);
    this.instagramReady.set(true);

    this.store.pushToast({
      type: 'success',
      title: 'Pedido copiado · Abriendo chat de @offdesk_',
      description:
        'Tu mensaje ya está copiado automáticamente: solo pega en el chat de Instagram y envía.',
    });

    // 2. Immediately redirect / open the Instagram Direct thread in the same click gesture
    this.instagramLinkRef()?.nativeElement.click();
  }
}
