import { Component, computed, inject } from '@angular/core';
import { OffdeskStoreService } from '../services/offdesk-store.service';
import { AppIconComponent } from './app-icon.component';
import { ProductImageComponent } from './product-image.component';

@Component({
  selector: 'app-drops-section',
  standalone: true,
  imports: [AppIconComponent, ProductImageComponent],
  template: `
    <section class="space-y-8">
      <!-- Header + Push Notification Control Card -->
      <div class="bg-[#0B0F18]/88 backdrop-blur-md border border-[#1E293B] rounded-xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl">
        <div class="space-y-2 max-w-2xl">
          <div class="text-xs font-mono uppercase tracking-wider text-[#60A5FA]">
            Calendario OffDesk · {{ store.siteConfig().locationLabel }}
          </div>
          <h2 class="font-display text-3xl md:text-4xl font-bold text-[#F8FAFC] tracking-tight">
            {{ store.siteConfig().dropsPageTitle }}
          </h2>
          <p class="text-sm text-[#CBD5E1] leading-relaxed">
            {{ store.siteConfig().dropsPageSubtitle }}
          </p>
        </div>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div class="px-4 py-2.5 rounded-lg bg-[#141A29] border border-[#243047] text-xs text-[#94A3B8]">
            Estado Push:
            <strong class="text-[#F8FAFC]">
              @if (store.pushPermission() === 'granted') {
                Activado en navegador
              } @else if (store.pushPermission() === 'denied') {
                Bloqueado (solo aviso en app)
              } @else if (store.pushPermission() === 'unsupported') {
                Aviso directo en app
              } @else {
                Pendiente de permiso
              }
            </strong>
          </div>

          <button
            type="button"
            (click)="store.triggerTestPush()"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <app-icon name="bell-ring" svgClass="w-4 h-4" />
            Probar alerta push de descuento
          </button>
        </div>
      </div>

      <!-- Upcoming Drops Grid (Solo nuevo drop) -->
      <div
        [class]="
          activeDrops().length === 1
            ? 'grid grid-cols-1 max-w-lg mx-auto'
            : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8'
        "
      >
        @for (drop of activeDrops(); track drop.id) {
          <article class="bg-[#F8FAFC] rounded-xl overflow-hidden flex flex-col shadow-2xl">
            <div class="aspect-[4/3] bg-[#090C14] overflow-hidden relative p-2">
              <app-product-image
                [src]="drop.imageUrl"
                [alt]="drop.title"
                [title]="drop.title"
                fit="contain"
              />
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-4 pointer-events-none">
                <span class="text-xs font-mono text-[#F8FAFC]">
                  {{ drop.category }} · {{ drop.discountLabel }}
                </span>
              </div>
            </div>

            <div class="p-6 flex-1 flex flex-col justify-between gap-5">
              <div class="space-y-2">
                <div class="flex items-center gap-1.5 text-xs text-[#475569] font-mono">
                  <app-icon name="calendar" svgClass="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>{{ drop.releaseDateLabel }}</span>
                </div>
                <h3 class="font-display text-2xl font-bold text-[#0F172A]">
                  {{ drop.title }}
                </h3>
                <p class="text-sm text-[#475569] leading-relaxed">
                  {{ drop.subtitle }}
                </p>
              </div>

              <button
                type="button"
                (click)="store.toggleDropAlert(drop)"
                [class]="
                  'w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors ' +
                  (isSubscribed(drop.id)
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#1D4ED8]'
                    : 'bg-[#0F172A] text-white hover:bg-[#1D4ED8]')
                "
              >
                @if (isSubscribed(drop.id)) {
                  <app-icon name="check" svgClass="w-4 h-4" />
                  Alerta push activada
                } @else {
                  <app-icon name="bell" svgClass="w-4 h-4" />
                  Notificarme cuando empiece
                }
              </button>
            </div>
          </article>
        }
      </div>

      <!-- Upcoming Clothing Promo Rules Summary -->
      <div class="bg-[#F8FAFC] rounded-xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xl">
        <div class="flex items-start gap-3">
          <app-icon name="sparkles" svgClass="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div>
            <p class="text-sm font-semibold text-[#0F172A]">
              Ventajas exclusivas de temporada y acceso anticipado
            </p>
            <p class="text-xs text-[#475569] mt-0.5">
              Compatibles con las ofertas permanentes de 2 gorras por {{ store.siteConfig().capPairPromoPrice }} € y 2 camisetas por {{ store.siteConfig().teePairPromoPrice }} € en tu carrito.
            </p>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class DropsSectionComponent {
  readonly store = inject(OffdeskStoreService);

  readonly activeDrops = computed(() =>
    this.store.drops().filter((d) => d.active),
  );

  isSubscribed(dropId: string): boolean {
    return this.store.subscribedDropIds().includes(dropId);
  }
}
