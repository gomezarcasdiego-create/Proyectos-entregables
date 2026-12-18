import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { PRODUCT_IMAGE_PRESETS } from '../../data/seedCatalog';
import { DropItem, Product, ProductCategory, SiteConfig } from '../../types';
import { OffdeskStoreService } from '../services/offdesk-store.service';
import { AppIconComponent } from './app-icon.component';
import { ProductImageComponent } from './product-image.component';

type AdminTab = 'editor' | 'catalog' | 'drops' | 'cloud';

@Component({
  selector: 'app-admin-inventory-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppIconComponent, ProductImageComponent],
  template: `
    @if (!store.adminStatusLoaded()) {
      <section class="bg-[#0B0F18]/90 backdrop-blur-md border border-[#1E293B] rounded-2xl p-10 text-center max-w-lg mx-auto space-y-3 shadow-2xl">
        <app-icon name="clock" svgClass="w-8 h-8 text-[#60A5FA] mx-auto" />
        <h2 class="font-display text-2xl font-bold text-[#F8FAFC]">
          Verificando acceso administrativo...
        </h2>
      </section>
    } @else if (!store.adminKeyAuthenticated()) {
      @if (!store.adminKeyConfigured()) {
        <section class="bg-[#F8FAFC] rounded-2xl p-8 sm:p-10 max-w-lg mx-auto space-y-6 shadow-2xl">
          <div class="text-center space-y-2">
            <div class="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center mx-auto">
              <app-icon name="shield-check" svgClass="w-6 h-6" />
            </div>
            <h2 class="font-display text-3xl font-bold text-[#0F172A]">
              Configurar Clave Admin
            </h2>
            <p class="text-sm text-[#475569] leading-relaxed">
              Primer acceso al Panel Administrativo OffDesk. Establece la clave privada con la que entrarás siempre para editar textos, productos, drops y promociones con la web ya publicada.
            </p>
          </div>

          <form
            (submit)="$event.preventDefault(); handleClaimSubmit()"
            class="space-y-4 text-left"
          >
            <div>
              <label
                for="claim-key"
                class="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Clave de administrador *
              </label>
              <input
                id="claim-key"
                [type]="showAccessKey() ? 'text' : 'password'"
                autocomplete="new-password"
                maxlength="64"
                [value]="claimKeyInput()"
                (input)="claimKeyInput.set($any($event.target).value); authError.set('')"
                placeholder="Introduce tu clave de acceso..."
                class="w-full px-3.5 py-2.5 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label
                for="claim-key-confirm"
                class="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Confirmar clave *
              </label>
              <input
                id="claim-key-confirm"
                [type]="showAccessKey() ? 'text' : 'password'"
                autocomplete="new-password"
                maxlength="64"
                [value]="claimConfirmInput()"
                (input)="claimConfirmInput.set($any($event.target).value); authError.set('')"
                placeholder="Repite la clave de acceso..."
                class="w-full px-3.5 py-2.5 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <label class="flex items-center gap-2 text-xs text-[#475569] cursor-pointer select-none">
              <input
                type="checkbox"
                [checked]="showAccessKey()"
                (change)="showAccessKey.set($any($event.target).checked)"
                class="w-4 h-4 accent-[#1D4ED8]"
              />
              <span>Mostrar caracteres de la clave</span>
            </label>

            @if (authError()) {
              <div class="p-3 rounded-lg bg-[#FEE2E2] text-xs font-medium text-[#B91C1C]">
                {{ authError() }}
              </div>
            }

            <button
              type="submit"
              [disabled]="authSubmitting()"
              class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors"
            >
              <app-icon name="shield-check" svgClass="w-4 h-4" />
              <span>{{ authSubmitting() ? 'Guardando clave...' : 'Activar clave y entrar' }}</span>
            </button>

            <p class="text-[11px] text-[#64748B] leading-relaxed">
              Consejo de despliegue: guarda también la variable de entorno <span class="font-mono">ADMIN_ACCESS_KEY</span> en los secretos del proyecto para mantener la misma clave tras cualquier reinicio limpio del servidor.
            </p>
          </form>
        </section>
      } @else {
        <section class="bg-[#F8FAFC] rounded-2xl p-8 sm:p-10 max-w-md mx-auto space-y-6 shadow-2xl">
          <div class="text-center space-y-2">
            <div class="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center mx-auto">
              <app-icon name="shield-alert" svgClass="w-6 h-6" />
            </div>
            <h2 class="font-display text-3xl font-bold text-[#0F172A]">
              Panel Admin OffDesk
            </h2>
            <p class="text-sm text-[#475569]">
              Introduce la clave única de administrador para editar la aplicación, catálogo, drops y promociones.
            </p>
          </div>

          <form
            (submit)="$event.preventDefault(); handleLoginSubmit()"
            class="space-y-4 text-left"
          >
            <div>
              <label
                for="admin-access-key"
                class="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Clave de administrador
              </label>
              <input
                id="admin-access-key"
                [type]="showAccessKey() ? 'text' : 'password'"
                autocomplete="current-password"
                maxlength="64"
                [value]="loginKeyInput()"
                (input)="loginKeyInput.set($any($event.target).value); authError.set('')"
                placeholder="Introduce tu clave..."
                class="w-full px-3.5 py-2.5 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <label class="flex items-center gap-2 text-xs text-[#475569] cursor-pointer select-none">
              <input
                type="checkbox"
                [checked]="showAccessKey()"
                (change)="showAccessKey.set($any($event.target).checked)"
                class="w-4 h-4 accent-[#1D4ED8]"
              />
              <span>Mostrar clave</span>
            </label>

            @if (authError()) {
              <div class="p-3 rounded-lg bg-[#FEE2E2] text-xs font-medium text-[#B91C1C]">
                {{ authError() }}
              </div>
            }

            <button
              type="submit"
              [disabled]="authSubmitting()"
              class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors"
            >
              <app-icon name="log-in" svgClass="w-4 h-4" />
              <span>{{ authSubmitting() ? 'Verificando...' : 'Entrar al Panel Admin' }}</span>
            </button>
          </form>
        </section>
      }
    } @else {
      <section class="space-y-8">
        <!-- Header + Primary Actions -->
        <div class="bg-[#0B0F18]/88 backdrop-blur-md border border-[#1E293B] rounded-xl p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4 shadow-2xl">
          <div>
            <span class="text-xs font-mono uppercase tracking-wider text-[#60A5FA]">
              Edición en Vivo · Cambios inmediatos en toda la web
            </span>
            <h2 class="font-display text-3xl md:text-4xl font-bold text-[#F8FAFC] tracking-tight mt-1">
              Panel Administrativo OffDesk
            </h2>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              (click)="store.seedDatabase()"
              class="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] bg-[#161D2C] hover:bg-[#1E293B] border border-[#2D3B55] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <app-icon name="database" svgClass="w-4 h-4 text-[#60A5FA]" />
              <span>Sincronizar catálogo oficial</span>
            </button>
            <button
              type="button"
              (click)="openCreateModal()"
              class="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <app-icon name="plus" svgClass="w-4 h-4" />
              <span>Nuevo producto</span>
            </button>
            <button
              type="button"
              (click)="handleLockPanel()"
              class="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#CBD5E1] hover:text-white bg-[#141A29] hover:bg-[#1E293B] border border-[#2D3B55] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <app-icon name="log-out" svgClass="w-4 h-4" />
              <span>Bloquear panel</span>
            </button>
          </div>
        </div>

        <!-- KPI Summary Strip -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-[#F8FAFC] rounded-xl p-5 shadow-2xl">
            <p class="text-xs text-[#475569]">Productos totales</p>
            <p class="font-mono text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
              {{ store.products().length }}
            </p>
          </div>
          <div class="bg-[#F8FAFC] rounded-xl p-5 shadow-2xl">
            <p class="text-xs text-[#475569]">Publicados en tienda</p>
            <p class="font-mono text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
              {{ activeProductsCount() }}
            </p>
          </div>
          <div class="bg-[#F8FAFC] rounded-xl p-5 shadow-2xl">
            <p class="text-xs text-[#475569]">Drops configurados</p>
            <p class="font-mono text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
              {{ store.drops().length }}
            </p>
          </div>
          <div class="bg-[#F8FAFC] rounded-xl p-5 shadow-2xl">
            <p class="text-xs text-[#475569]">Código descuento FAM</p>
            <p class="font-mono text-xl font-bold text-[#1D4ED8] tabular-nums mt-1">
              {{
                store.siteConfig().promoCodeEnabled
                  ? store.siteConfig().promoCodeDiscountPct + '% activo'
                  : 'Desactivado'
              }}
            </p>
          </div>
        </div>

        <!-- Admin Sub-Tabs -->
        <div class="flex flex-wrap items-center gap-1 p-1 bg-[#0B0F18]/88 backdrop-blur-md border border-[#1E293B] rounded-lg w-fit">
          @for (tab of adminTabs(); track tab.id) {
            <button
              type="button"
              (click)="adminTab.set(tab.id)"
              [class]="
                'px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ' +
                (adminTab() === tab.id
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-[#CBD5E1] hover:text-white')
              "
            >
              {{ tab.label }}
            </button>
          }
        </div>

        <!-- TAB 1: LIVE APPLICATION EDITOR -->
        @if (adminTab() === 'editor') {
          <form
            (submit)="$event.preventDefault(); handleSaveSiteConfig()"
            class="space-y-6"
          >
            <div class="bg-[#F8FAFC] rounded-xl p-6 md:p-8 shadow-2xl space-y-6">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <div>
                  <h3 class="font-display text-2xl font-bold text-[#0F172A]">
                    Editor en Vivo de la Aplicación
                  </h3>
                  <p class="text-xs text-[#475569] mt-1">
                    Modifica cualquier texto, título, precios de pack o enlaces después de publicar la web.
                  </p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    (click)="reloadDraftFromStore()"
                    class="px-3.5 py-2 text-xs font-semibold text-[#475569] hover:text-[#0F172A] bg-[#E2E8F0] hover:bg-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Recargar valores actuales
                  </button>
                  <button
                    type="button"
                    (click)="handleResetSiteConfig()"
                    [disabled]="savingSiteConfig()"
                    class="px-3.5 py-2 text-xs font-semibold text-[#DC2626] bg-[#FEE2E2] hover:bg-[#FECACA] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Restaurar textos originales
                  </button>
                </div>
              </div>

              @if (siteConfigError()) {
                <div class="p-3.5 rounded-lg bg-[#FEE2E2] text-xs font-medium text-[#B91C1C]">
                  {{ siteConfigError() }}
                </div>
              }

              <!-- Section A: Portada y Banner -->
              <div class="space-y-4">
                <h4 class="font-mono text-xs uppercase tracking-wider font-bold text-[#1D4ED8]">
                  1. Portada, Cinta Animada y Banner Invierno
                </h4>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Etiqueta de marca
                    </label>
                    <input
                      type="text"
                      maxlength="120"
                      [value]="draftConfig().brandTagline"
                      (input)="patchDraft('brandTagline', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Ubicación / Estudio
                    </label>
                    <input
                      type="text"
                      maxlength="120"
                      [value]="draftConfig().locationLabel"
                      (input)="patchDraft('locationLabel', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    Titular principal (Hero)
                  </label>
                  <input
                    type="text"
                    maxlength="160"
                    [value]="draftConfig().heroTitle"
                    (input)="patchDraft('heroTitle', $any($event.target).value)"
                    class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    Subtítulo de portada
                  </label>
                  <textarea
                    rows="2"
                    maxlength="400"
                    [value]="draftConfig().heroSubtitle"
                    (input)="patchDraft('heroSubtitle', $any($event.target).value)"
                    class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  ></textarea>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Botón principal
                    </label>
                    <input
                      type="text"
                      maxlength="60"
                      [value]="draftConfig().heroPrimaryCta"
                      (input)="patchDraft('heroPrimaryCta', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Botón secundario
                    </label>
                    <input
                      type="text"
                      maxlength="60"
                      [value]="draftConfig().heroSecondaryCta"
                      (input)="patchDraft('heroSecondaryCta', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    Texto de la cinta móvil (Marquee)
                  </label>
                  <input
                    type="text"
                    maxlength="400"
                    [value]="draftConfig().marqueeText"
                    (input)="patchDraft('marqueeText', $any($event.target).value)"
                    class="w-full px-3.5 py-2 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Insignia banner inferior
                    </label>
                    <input
                      type="text"
                      maxlength="120"
                      [value]="draftConfig().winterBannerBadge"
                      (input)="patchDraft('winterBannerBadge', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Título banner inferior
                    </label>
                    <input
                      type="text"
                      maxlength="160"
                      [value]="draftConfig().winterBannerTitle"
                      (input)="patchDraft('winterBannerTitle', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    Texto banner inferior
                  </label>
                  <textarea
                    rows="2"
                    maxlength="400"
                    [value]="draftConfig().winterBannerText"
                    (input)="patchDraft('winterBannerText', $any($event.target).value)"
                    class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  ></textarea>
                </div>
              </div>

              <!-- Section B: Promos, Drops & Contacto -->
              <div class="space-y-4 pt-5 border-t border-[#E2E8F0]">
                <h4 class="font-mono text-xs uppercase tracking-wider font-bold text-[#1D4ED8]">
                  2. Promociones, Página Drops y Contacto Directo
                </h4>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <label class="flex items-center gap-2.5 text-sm font-medium text-[#0F172A] py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      [checked]="draftConfig().promoCodeEnabled"
                      (change)="patchDraft('promoCodeEnabled', $any($event.target).checked)"
                      class="w-4 h-4 accent-[#1D4ED8]"
                    />
                    <span>Código FAM activo</span>
                  </label>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      % Descuento código FAM
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="90"
                      [value]="draftConfig().promoCodeDiscountPct"
                      (input)="patchDraftNumber('promoCodeDiscountPct', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-medium text-[#475569] mb-1">
                        Pack 2 Gorras (€)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="500"
                        [value]="draftConfig().capPairPromoPrice"
                        (input)="patchDraftNumber('capPairPromoPrice', $any($event.target).value)"
                        class="w-full px-3 py-2 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-medium text-[#475569] mb-1">
                        Pack 2 Camisetas (€)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="500"
                        [value]="draftConfig().teePairPromoPrice"
                        (input)="patchDraftNumber('teePairPromoPrice', $any($event.target).value)"
                        class="w-full px-3 py-2 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Título página Drops
                    </label>
                    <input
                      type="text"
                      maxlength="140"
                      [value]="draftConfig().dropsPageTitle"
                      (input)="patchDraft('dropsPageTitle', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Subtítulo página Drops
                    </label>
                    <input
                      type="text"
                      maxlength="400"
                      [value]="draftConfig().dropsPageSubtitle"
                      (input)="patchDraft('dropsPageSubtitle', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Teléfono contacto
                    </label>
                    <input
                      type="text"
                      maxlength="30"
                      [value]="draftConfig().contactPhone"
                      (input)="patchDraft('contactPhone', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Usuario Instagram (sin arroba)
                    </label>
                    <input
                      type="text"
                      maxlength="60"
                      [value]="draftConfig().instagramHandle"
                      (input)="patchDraft('instagramHandle', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Usuario TikTok (sin arroba)
                    </label>
                    <input
                      type="text"
                      maxlength="60"
                      [value]="draftConfig().tiktokHandle"
                      (input)="patchDraft('tiktokHandle', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      URL DM Instagram Checkout
                    </label>
                    <input
                      type="url"
                      maxlength="300"
                      [value]="draftConfig().instagramDirectUrl"
                      (input)="patchDraft('instagramDirectUrl', $any($event.target).value)"
                      class="w-full px-3.5 py-2 text-xs font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>
              </div>

              <div class="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <span class="text-xs text-[#475569]">
                  {{
                    editorDirty()
                      ? 'Tienes cambios sin guardar en el formulario.'
                      : 'Todos los textos de la tienda están sincronizados.'
                  }}
                </span>
                <button
                  type="submit"
                  [disabled]="savingSiteConfig()"
                  class="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors"
                >
                  <app-icon name="save" svgClass="w-4 h-4" />
                  <span>
                    {{
                      savingSiteConfig()
                        ? 'Publicando cambios...'
                        : 'Guardar cambios en la aplicación'
                    }}
                  </span>
                </button>
              </div>
            </div>
          </form>
        }

        <!-- TAB 2: CATALOG MANAGEMENT -->
        @if (adminTab() === 'catalog') {
          <div class="bg-[#F8FAFC] rounded-xl overflow-hidden shadow-2xl">
            <div class="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none">
                  <app-icon name="search" svgClass="w-4 h-4" />
                </span>
                <input
                  type="search"
                  [value]="searchTerm()"
                  (input)="searchTerm.set($any($event.target).value)"
                  placeholder="Filtrar por nombre, SKU o categoría..."
                  class="pl-9 pr-4 py-2 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg w-72 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <span class="text-xs text-[#475569]">
                Puedes editar, ocultar o eliminar cualquier producto al instante.
              </span>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-[#E2E8F0] border-b border-[#CBD5E1] text-[11px] uppercase tracking-wider text-[#475569]">
                    <th class="py-3 px-4 font-semibold">Producto</th>
                    <th class="py-3 px-4 font-semibold">SKU</th>
                    <th class="py-3 px-4 font-semibold">Categoría</th>
                    <th class="py-3 px-4 font-semibold">Precio</th>
                    <th class="py-3 px-4 font-semibold">Estado</th>
                    <th class="py-3 px-4 font-semibold text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2E8F0] text-sm">
                  @for (product of filteredProducts(); track product.id) {
                    <tr class="hover:bg-[#F1F5F9]">
                      <td class="py-3.5 px-4">
                        <div class="flex items-center gap-3">
                          <div class="w-11 h-11 rounded-md bg-[#090C14] p-0.5 overflow-hidden shrink-0">
                            <app-product-image
                              [src]="product.imageUrl"
                              [alt]="product.name"
                              [title]="product.name"
                              fit="contain"
                            />
                          </div>
                          <div class="min-w-0">
                            <p class="font-semibold text-[#0F172A] truncate max-w-[240px]">
                              {{ product.name }}
                            </p>
                            <p class="text-xs text-[#475569]">
                              {{ product.colorway || 'Único' }}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td class="py-3.5 px-4 font-mono text-xs text-[#475569]">
                        {{ product.sku }}
                      </td>
                      <td class="py-3.5 px-4 capitalize text-[#0F172A]">
                        {{ product.category }}
                      </td>
                      <td class="py-3.5 px-4 font-mono tabular-nums">
                        <span class="font-semibold text-[#0F172A]">
                          {{ product.price.toFixed(2) }} €
                        </span>
                        @if (product.promoPairPrice && !product.isPromoPack) {
                          <span class="text-xs text-[#1D4ED8] font-semibold ml-1.5">
                            (2×{{ product.promoPairPrice }} €)
                          </span>
                        }
                      </td>
                      <td class="py-3.5 px-4 text-xs">
                        <button
                          type="button"
                          (click)="toggleProductActive(product)"
                          [class]="
                            'px-2.5 py-1 rounded-md font-semibold transition-colors ' +
                            (product.active
                              ? 'bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
                              : 'bg-[#E2E8F0] text-[#475569] hover:bg-[#CBD5E1]')
                          "
                        >
                          {{ product.active ? 'Publicado' : 'Oculto' }}
                        </button>
                      </td>
                      <td class="py-3.5 px-4 text-right">
                        <div class="inline-flex items-center gap-2">
                          <button
                            type="button"
                            (click)="openEditModal(product)"
                            class="p-1.5 text-[#475569] hover:text-[#1D4ED8] rounded-md hover:bg-[#EFF6FF]"
                            title="Editar producto"
                          >
                            <app-icon name="edit" svgClass="w-4 h-4" />
                          </button>

                          @if (confirmDeleteProductId() === product.id) {
                            <button
                              type="button"
                              (click)="confirmDeleteProduct(product.id)"
                              class="px-2.5 py-1 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-md"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              (click)="confirmDeleteProductId.set(null)"
                              class="px-2 py-1 text-xs font-semibold text-[#475569] hover:text-[#0F172A]"
                            >
                              No
                            </button>
                          } @else {
                            <button
                              type="button"
                              (click)="confirmDeleteProductId.set(product.id)"
                              class="p-1.5 text-[#475569] hover:text-[#DC2626] rounded-md hover:bg-[#FEE2E2]"
                              title="Eliminar producto"
                            >
                              <app-icon name="trash" svgClass="w-4 h-4" />
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 3: DROPS MANAGEMENT (LIST + CREATE/EDIT) -->
        @if (adminTab() === 'drops') {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <!-- Current Drops List -->
            <div class="lg:col-span-6 space-y-4">
              <div class="bg-[#F8FAFC] rounded-xl p-5 shadow-2xl space-y-4">
                <div class="flex items-center justify-between">
                  <h3 class="font-display text-xl font-bold text-[#0F172A]">
                    Drops Publicados ({{ store.drops().length }})
                  </h3>
                </div>

                @if (store.drops().length === 0) {
                  <p class="text-sm text-[#475569]">
                    No hay drops activos todavía. Crea uno nuevo con el formulario.
                  </p>
                } @else {
                  <div class="space-y-3">
                    @for (drop of store.drops(); track drop.id) {
                      <article class="border border-[#E2E8F0] bg-white rounded-xl p-4 space-y-3">
                        <div class="flex items-start gap-3">
                          <div class="w-16 h-16 rounded-lg overflow-hidden bg-[#090C14] shrink-0">
                            <img
                              [src]="drop.imageUrl"
                              [alt]="drop.title"
                              class="w-full h-full object-cover"
                            />
                          </div>
                          <div class="min-w-0 flex-1 space-y-1">
                            <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                              <span class="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] font-semibold">
                                {{ drop.releaseDateLabel }}
                              </span>
                              <span class="px-2 py-0.5 rounded bg-[#E2E8F0] text-[#0F172A]">
                                {{ drop.discountLabel }}
                              </span>
                            </div>
                            <h4 class="font-display text-lg font-bold text-[#0F172A]">
                              {{ drop.title }}
                            </h4>
                            <p class="text-xs text-[#475569] leading-relaxed">
                              {{ drop.subtitle }}
                            </p>
                          </div>
                        </div>

                        <div class="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            (click)="toggleDropActive(drop)"
                            [class]="
                              'px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ' +
                              (drop.active
                                ? 'bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
                                : 'bg-[#E2E8F0] text-[#475569] hover:bg-[#CBD5E1]')
                            "
                          >
                            {{ drop.active ? 'Visible en Drops' : 'Oculto' }}
                          </button>

                          <div class="inline-flex items-center gap-2">
                            <button
                              type="button"
                              (click)="startEditDrop(drop)"
                              class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md"
                            >
                              <app-icon name="edit" svgClass="w-3.5 h-3.5" />
                              <span>Editar</span>
                            </button>

                            @if (confirmDeleteDropId() === drop.id) {
                              <button
                                type="button"
                                (click)="confirmDeleteDrop(drop.id)"
                                class="px-2.5 py-1 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-md"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                (click)="confirmDeleteDropId.set(null)"
                                class="px-2 py-1 text-xs font-semibold text-[#475569]"
                              >
                                No
                              </button>
                            } @else {
                              <button
                                type="button"
                                (click)="confirmDeleteDropId.set(drop.id)"
                                class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#DC2626] bg-[#FEE2E2] hover:bg-[#FECACA] rounded-md"
                              >
                                <app-icon name="trash" svgClass="w-3.5 h-3.5" />
                                <span>Eliminar</span>
                              </button>
                            }
                          </div>
                        </div>
                      </article>
                    }
                  </div>
                }
              </div>
            </div>

            <!-- Create / Edit Drop Form -->
            <div class="lg:col-span-6 bg-[#F8FAFC] rounded-xl p-6 md:p-8 space-y-5 shadow-2xl">
              <div class="flex items-center justify-between gap-3">
                <h3 class="font-display text-2xl font-bold text-[#0F172A]">
                  {{ editingDropId() ? 'Editar Drop' : 'Publicar Nuevo Drop o Promo' }}
                </h3>
                @if (editingDropId()) {
                  <button
                    type="button"
                    (click)="resetDropForm()"
                    class="text-xs font-semibold text-[#475569] hover:text-[#0F172A]"
                  >
                    Cancelar edición
                  </button>
                }
              </div>

              <form
                (submit)="$event.preventDefault(); handleDropSubmit()"
                class="space-y-4"
              >
                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    Título del Drop *
                  </label>
                  <input
                    type="text"
                    maxlength="100"
                    [value]="dropTitle()"
                    (input)="dropTitle.set($any($event.target).value)"
                    placeholder="Ej. Drop Invierno · Prendas para el frío"
                    class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                  @if (dropErrors()['title']) {
                    <p class="text-xs text-[#DC2626] mt-1">{{ dropErrors()['title'] }}</p>
                  }
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    Descripción de la promoción *
                  </label>
                  <textarea
                    rows="2"
                    maxlength="240"
                    [value]="dropSubtitle()"
                    (input)="dropSubtitle.set($any($event.target).value)"
                    placeholder="Ej. Prendas térmicas y sudaderas de alto gramaje..."
                    class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  ></textarea>
                  @if (dropErrors()['subtitle']) {
                    <p class="text-xs text-[#DC2626] mt-1">{{ dropErrors()['subtitle'] }}</p>
                  }
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Fecha de lanzamiento *
                    </label>
                    <input
                      type="text"
                      maxlength="60"
                      [value]="dropDate()"
                      (input)="dropDate.set($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                    @if (dropErrors()['date']) {
                      <p class="text-xs text-[#DC2626] mt-1">{{ dropErrors()['date'] }}</p>
                    }
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Etiqueta de descuento *
                    </label>
                    <input
                      type="text"
                      maxlength="60"
                      [value]="dropDiscount()"
                      (input)="dropDiscount.set($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                    @if (dropErrors()['discount']) {
                      <p class="text-xs text-[#DC2626] mt-1">{{ dropErrors()['discount'] }}</p>
                    }
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Categoría *
                    </label>
                    <input
                      type="text"
                      maxlength="40"
                      [value]="dropCategory()"
                      (input)="dropCategory.set($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                    @if (dropErrors()['category']) {
                      <p class="text-xs text-[#DC2626] mt-1">{{ dropErrors()['category'] }}</p>
                    }
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Imagen de campaña (preset)
                    </label>
                    <select
                      [value]="dropPresetValue()"
                      (change)="handleDropImagePreset($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    >
                      @for (preset of imagePresets; track preset.url) {
                        <option [value]="preset.url">{{ preset.label }}</option>
                      }
                      <option value="custom">URL personalizada</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    URL de imagen del Drop *
                  </label>
                  <input
                    type="text"
                    maxlength="500"
                    [value]="dropImage()"
                    (input)="dropImage.set($any($event.target).value)"
                    class="w-full px-3.5 py-2.5 text-xs font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                  @if (dropErrors()['image']) {
                    <p class="text-xs text-[#DC2626] mt-1">{{ dropErrors()['image'] }}</p>
                  }
                </div>

                <label class="flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    [checked]="dropActive()"
                    (change)="dropActive.set($any($event.target).checked)"
                    class="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span>Visible inmediatamente en la sección Drops</span>
                </label>

                <button
                  type="submit"
                  [disabled]="savingDrop()"
                  class="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors"
                >
                  <app-icon name="sparkles" svgClass="w-4 h-4" />
                  <span>
                    {{
                      savingDrop()
                        ? 'Guardando...'
                        : editingDropId()
                          ? 'Actualizar Drop'
                          : 'Publicar Drop'
                    }}
                  </span>
                </button>
              </form>
            </div>
          </div>
        }

        <!-- TAB 4: OPTIONAL FIREBASE BACKUP & ACCOUNTS -->
        @if (adminTab() === 'cloud') {
          <div class="space-y-6">
            <div class="bg-[#F8FAFC] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl">
              <div class="space-y-1 max-w-2xl">
                <h3 class="font-display text-2xl font-bold text-[#0F172A]">
                  Respaldo en la Nube (Opcional · Firebase)
                </h3>
                <p class="text-sm text-[#475569]">
                  Todos tus cambios del Editor, Catálogo y Drops ya se guardan directamente en tu servidor con la clave de administrador. Si quieres hacer también una copia en Firebase Firestore, conecta tu cuenta Google administradora aquí.
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-3 shrink-0">
                @if (!store.user()) {
                  <button
                    type="button"
                    (click)="store.signIn()"
                    class="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg transition-colors"
                  >
                    <app-icon name="log-in" svgClass="w-4 h-4" />
                    <span>Conectar Google para respaldo</span>
                  </button>
                } @else {
                  @if (store.isAdmin()) {
                    <button
                      type="button"
                      (click)="store.syncCurrentStateToFirestore()"
                      class="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
                    >
                      <app-icon name="database" svgClass="w-4 h-4" />
                      <span>Respaldar en Firebase ahora</span>
                    </button>
                  }
                  <button
                    type="button"
                    (click)="store.signOut()"
                    class="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] bg-[#E2E8F0] rounded-lg transition-colors"
                  >
                    <app-icon name="log-out" svgClass="w-4 h-4" />
                    <span>Cerrar sesión Google</span>
                  </button>
                }
              </div>
            </div>

            @if (store.isAdmin()) {
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div class="lg:col-span-5 bg-[#F8FAFC] rounded-xl overflow-hidden shadow-2xl">
                  <div class="px-5 py-4 border-b border-[#E2E8F0]">
                    <h3 class="font-display text-xl font-bold text-[#0F172A]">
                      Cuentas Registradas ({{ store.registeredUsers().length }})
                    </h3>
                  </div>
                  @if (store.registeredUsers().length === 0) {
                    <div class="p-6 text-sm text-[#475569]">
                      Aún no hay cuentas registradas en la base de datos.
                    </div>
                  } @else {
                    <ul class="divide-y divide-[#E2E8F0]">
                      @for (u of store.registeredUsers(); track u.uid) {
                        <li class="px-5 py-3.5 flex items-center justify-between gap-3 text-sm">
                          <div class="min-w-0">
                            <p class="font-semibold text-[#0F172A] truncate">
                              {{ u.displayName }}
                            </p>
                            <p class="font-mono text-xs text-[#64748B] truncate">
                              {{ u.uid }}
                            </p>
                          </div>
                          <span class="font-mono text-xs text-[#475569] shrink-0">
                            {{ formatUserDate(u.createdAtMs) }}
                          </span>
                        </li>
                      }
                    </ul>
                  }
                </div>

                <div class="lg:col-span-7 bg-[#F8FAFC] rounded-xl overflow-hidden shadow-2xl">
                  <div class="px-5 py-4 border-b border-[#E2E8F0]">
                    <h3 class="font-display text-xl font-bold text-[#0F172A]">
                      Historial de Logins ({{ store.loginEvents().length }})
                    </h3>
                  </div>
                  @if (store.loginEvents().length === 0) {
                    <div class="p-6 text-sm text-[#475569]">
                      Sin eventos de acceso registrados todavía.
                    </div>
                  } @else {
                    <div class="overflow-x-auto">
                      <table class="w-full text-left border-collapse">
                        <thead>
                          <tr class="bg-[#E2E8F0] border-b border-[#CBD5E1] text-[11px] uppercase tracking-wider text-[#475569]">
                            <th class="py-3 px-4 font-semibold">Usuario</th>
                            <th class="py-3 px-4 font-semibold">Evento</th>
                            <th class="py-3 px-4 font-semibold">Dispositivo</th>
                            <th class="py-3 px-4 font-semibold text-right">Fecha</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y divide-[#E2E8F0] text-xs">
                          @for (ev of store.loginEvents(); track ev.id) {
                            <tr class="hover:bg-[#F1F5F9]">
                              <td class="py-3 px-4">
                                <p class="font-semibold text-[#0F172A]">
                                  {{ ev.displayName }}
                                </p>
                                <p class="font-mono text-[#475569]">{{ ev.email }}</p>
                              </td>
                              <td class="py-3 px-4">
                                <span
                                  [class]="
                                    'inline-block px-2 py-0.5 rounded font-semibold ' +
                                    (ev.eventType === 'registro'
                                      ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                      : 'bg-[#DCFCE7] text-[#15803D]')
                                  "
                                >
                                  {{ ev.eventType === 'registro' ? 'Registro' : 'Login' }}
                                </span>
                              </td>
                              <td class="py-3 px-4 text-[#475569]">
                                {{ ev.deviceLabel }}
                              </td>
                              <td class="py-3 px-4 text-right font-mono text-[#475569] whitespace-nowrap">
                                {{ formatEventDateTime(ev.createdAtMs) }}
                              </td>
                            </tr>
                          }
                        </tbody>
                      </table>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        }

        <!-- Create / Edit Product Modal -->
        @if (isFormOpen()) {
          <div
            class="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Formulario de producto"
          >
            <div class="bg-[#F8FAFC] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl space-y-5">
              <div class="flex items-center justify-between">
                <h3 class="font-display text-2xl font-bold text-[#0F172A]">
                  {{ editingProduct() ? 'Editar producto' : 'Cargar nuevo producto' }}
                </h3>
                <button
                  type="button"
                  (click)="isFormOpen.set(false)"
                  class="p-1.5 text-[#475569] hover:text-[#0F172A] rounded-md"
                >
                  <app-icon name="x" svgClass="w-5 h-5" />
                </button>
              </div>

              <form
                (submit)="$event.preventDefault(); handleSubmitProduct()"
                class="space-y-4"
              >
                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    Nombre del producto *
                  </label>
                  <input
                    type="text"
                    maxlength="100"
                    [value]="name()"
                    (input)="name.set($any($event.target).value)"
                    placeholder="Ej. Gorra Trucker OffDesk Azul"
                    class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                  @if (formErrors()['name']) {
                    <p class="text-xs text-[#DC2626] mt-1">{{ formErrors()['name'] }}</p>
                  }
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      SKU *
                    </label>
                    <input
                      type="text"
                      maxlength="32"
                      [value]="sku()"
                      (input)="sku.set($any($event.target).value)"
                      placeholder="OD-CAP-010"
                      class="w-full px-3.5 py-2.5 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                    @if (formErrors()['sku']) {
                      <p class="text-xs text-[#DC2626] mt-1">{{ formErrors()['sku'] }}</p>
                    }
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Categoría *
                    </label>
                    <select
                      [value]="category()"
                      (change)="handleCategoryAutoPrice($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    >
                      <option value="gorras">Gorras (15 € / 2×25 €)</option>
                      <option value="camisetas">Camisetas (20 € / 2×35 €)</option>
                      <option value="sudaderas">Sudaderas (25 € sin promo)</option>
                      <option value="accesorios">Accesorios</option>
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Precio (€) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      max="5000"
                      [value]="price()"
                      (input)="price.set($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                    @if (formErrors()['price']) {
                      <p class="text-xs text-[#DC2626] mt-1">{{ formErrors()['price'] }}</p>
                    }
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Promo 2 uds (€)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10000"
                      [value]="promoPairPrice()"
                      (input)="promoPairPrice.set($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 text-sm font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                    @if (formErrors()['promoPairPrice']) {
                      <p class="text-xs text-[#DC2626] mt-1">
                        {{ formErrors()['promoPairPrice'] }}
                      </p>
                    }
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Colorway
                    </label>
                    <input
                      type="text"
                      maxlength="40"
                      [value]="colorway()"
                      (input)="colorway.set($any($event.target).value)"
                      placeholder="Ej. Azul / Plata"
                      class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    />
                    @if (formErrors()['colorway']) {
                      <p class="text-xs text-[#DC2626] mt-1">
                        {{ formErrors()['colorway'] }}
                      </p>
                    }
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-[#475569] mb-1">
                      Foto de producto
                    </label>
                    <select
                      [value]="presetSelectValue()"
                      (change)="handlePresetSelect($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    >
                      @for (preset of imagePresets; track preset.url) {
                        <option [value]="preset.url">{{ preset.label }}</option>
                      }
                      <option value="custom">URL personalizada</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    URL de imagen *
                  </label>
                  <input
                    type="text"
                    maxlength="500"
                    [value]="imageUrl()"
                    (input)="imageUrl.set($any($event.target).value)"
                    class="w-full px-3.5 py-2.5 text-xs font-mono bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                  @if (formErrors()['imageUrl']) {
                    <p class="text-xs text-[#DC2626] mt-1">{{ formErrors()['imageUrl'] }}</p>
                  }
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#475569] mb-1">
                    Descripción
                  </label>
                  <textarea
                    rows="2"
                    maxlength="500"
                    [value]="description()"
                    (input)="description.set($any($event.target).value)"
                    class="w-full px-3.5 py-2.5 text-sm bg-white text-[#0F172A] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                    placeholder="Material, corte y detalles..."
                  ></textarea>
                  @if (formErrors()['description']) {
                    <p class="text-xs text-[#DC2626] mt-1">
                      {{ formErrors()['description'] }}
                    </p>
                  }
                </div>

                <label class="flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    [checked]="active()"
                    (change)="active.set($any($event.target).checked)"
                    class="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span>Visible inmediatamente en la tienda</span>
                </label>

                <div class="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    (click)="isFormOpen.set(false)"
                    class="px-4 py-2.5 text-sm font-semibold text-[#475569] hover:text-[#0F172A] rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    [disabled]="savingProduct()"
                    class="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors"
                  >
                    @if (savingProduct()) {
                      Guardando...
                    } @else if (editingProduct()) {
                      Actualizar producto
                    } @else {
                      Guardar producto
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        }
      </section>
    }
  `,
})
export class AdminInventorySectionComponent {
  readonly store = inject(OffdeskStoreService);
  readonly imagePresets = PRODUCT_IMAGE_PRESETS;

  // Admin auth state
  readonly claimKeyInput = signal('');
  readonly claimConfirmInput = signal('');
  readonly loginKeyInput = signal('');
  readonly showAccessKey = signal(false);
  readonly authError = signal('');
  readonly authSubmitting = signal(false);

  // Navigation & table state
  readonly adminTab = signal<AdminTab>('editor');
  readonly searchTerm = signal('');
  readonly editingProduct = signal<Product | null>(null);
  readonly isFormOpen = signal(false);
  readonly confirmDeleteProductId = signal<string | null>(null);

  // Live SiteConfig Editor signals
  readonly draftConfig = signal<SiteConfig>({ ...this.store.siteConfig() });
  readonly editorDirty = signal(false);
  readonly savingSiteConfig = signal(false);
  readonly siteConfigError = signal('');

  // Product modal form signals
  readonly name = signal('');
  readonly sku = signal('');
  readonly category = signal<ProductCategory>('gorras');
  readonly price = signal('15');
  readonly promoPairPrice = signal('25');
  readonly colorway = signal('');
  readonly imageUrl = signal<string>(PRODUCT_IMAGE_PRESETS[0].url);
  readonly description = signal('');
  readonly active = signal(true);
  readonly formErrors = signal<Record<string, string>>({});
  readonly savingProduct = signal(false);

  // Drop create/edit signals
  readonly editingDropId = signal<string | null>(null);
  readonly dropTitle = signal('');
  readonly dropSubtitle = signal('');
  readonly dropDate = signal('Invierno 2026');
  readonly dropDiscount = signal('Acceso Anticipado Push');
  readonly dropCategory = signal('Colección Invierno');
  readonly dropImage = signal<string>(PRODUCT_IMAGE_PRESETS[6].url);
  readonly dropActive = signal(true);
  readonly dropErrors = signal<Record<string, string>>({});
  readonly savingDrop = signal(false);
  readonly confirmDeleteDropId = signal<string | null>(null);

  readonly filteredProducts = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const list = this.store.products();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  });

  readonly activeProductsCount = computed(
    () => this.store.products().filter((p) => p.active).length,
  );

  readonly adminTabs = computed(() => [
    { id: 'editor' as const, label: 'Editor de la Web' },
    {
      id: 'catalog' as const,
      label: `Catálogo (${this.store.products().length})`,
    },
    { id: 'drops' as const, label: `Drops (${this.store.drops().length})` },
    { id: 'cloud' as const, label: 'Nube y Cuentas' },
  ]);

  readonly presetSelectValue = computed(() =>
    PRODUCT_IMAGE_PRESETS.some((p) => p.url === this.imageUrl())
      ? this.imageUrl()
      : 'custom',
  );

  readonly dropPresetValue = computed(() => {
    const url = this.dropImage();
    return PRODUCT_IMAGE_PRESETS.some((p) => p.url === url) ? url : 'custom';
  });

  constructor() {
    effect(() => {
      const live = this.store.siteConfig();
      if (!this.editorDirty()) {
        this.draftConfig.set({ ...live });
      }
    });
  }

  private isSafeImageUrl(raw: string, allowEmpty = false): boolean {
    const trimmed = raw.trim();
    if (!trimmed) return allowEmpty;
    if (trimmed.length > 500) return false;
    if (trimmed.startsWith('/')) return true;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  async handleClaimSubmit(): Promise<void> {
    const key = this.claimKeyInput().trim();
    const confirm = this.claimConfirmInput().trim();
    if (key.length < 4 || key.length > 64) {
      this.authError.set('La clave debe tener entre 4 y 64 caracteres.');
      return;
    }
    if (key !== confirm) {
      this.authError.set('Las dos claves no coinciden.');
      return;
    }

    this.authSubmitting.set(true);
    this.authError.set('');
    try {
      const res = await this.store.claimAdminKey(key);
      if (!res.ok) {
        this.authError.set(
          res.error || 'No se pudo configurar la clave de administrador.',
        );
      } else {
        this.claimKeyInput.set('');
        this.claimConfirmInput.set('');
      }
    } finally {
      this.authSubmitting.set(false);
    }
  }

  async handleLoginSubmit(): Promise<void> {
    const key = this.loginKeyInput().trim();
    if (!key) {
      this.authError.set('Introduce la clave de administrador.');
      return;
    }

    this.authSubmitting.set(true);
    this.authError.set('');
    try {
      const res = await this.store.loginWithAdminKey(key);
      if (!res.ok) {
        this.authError.set(res.error || 'Clave incorrecta.');
      } else {
        this.loginKeyInput.set('');
      }
    } finally {
      this.authSubmitting.set(false);
    }
  }

  handleLockPanel(): void {
    this.loginKeyInput.set('');
    this.authError.set('');
    this.store.lockAdminPanel();
  }

  patchDraft<K extends keyof SiteConfig>(field: K, value: SiteConfig[K]): void {
    this.editorDirty.set(true);
    this.siteConfigError.set('');
    this.draftConfig.update((prev) => ({ ...prev, [field]: value }));
  }

  patchDraftNumber(
    field: 'promoCodeDiscountPct' | 'capPairPromoPrice' | 'teePairPromoPrice',
    rawValue: string,
  ): void {
    const parsed = Number(rawValue);
    this.patchDraft(field, Number.isFinite(parsed) ? parsed : 0);
  }

  reloadDraftFromStore(): void {
    this.draftConfig.set({ ...this.store.siteConfig() });
    this.editorDirty.set(false);
    this.siteConfigError.set('');
  }

  async handleSaveSiteConfig(): Promise<void> {
    const draft = this.draftConfig();
    if (
      !draft.heroTitle.trim() ||
      !draft.heroSubtitle.trim() ||
      !draft.contactPhone.trim() ||
      !draft.instagramHandle.trim() ||
      !draft.tiktokHandle.trim()
    ) {
      this.siteConfigError.set(
        'Completa los campos obligatorios (portada, teléfono y redes).',
      );
      return;
    }
    if (!this.isSafeImageUrl(draft.instagramDirectUrl, false)) {
      this.siteConfigError.set(
        'La URL del chat de Instagram debe empezar por https:// o http://.',
      );
      return;
    }

    this.savingSiteConfig.set(true);
    this.siteConfigError.set('');
    try {
      const cleaned: SiteConfig = {
        ...draft,
        brandTagline: draft.brandTagline.trim(),
        locationLabel: draft.locationLabel.trim(),
        heroTitle: draft.heroTitle.trim(),
        heroSubtitle: draft.heroSubtitle.trim(),
        heroPrimaryCta: draft.heroPrimaryCta.trim(),
        heroSecondaryCta: draft.heroSecondaryCta.trim(),
        marqueeText: draft.marqueeText.trim(),
        winterBannerBadge: draft.winterBannerBadge.trim(),
        winterBannerTitle: draft.winterBannerTitle.trim(),
        winterBannerText: draft.winterBannerText.trim(),
        dropsPageTitle: draft.dropsPageTitle.trim(),
        dropsPageSubtitle: draft.dropsPageSubtitle.trim(),
        aboutHeadline: draft.aboutHeadline.trim(),
        aboutIntro: draft.aboutIntro.trim(),
        aboutStory: draft.aboutStory.trim(),
        aboutPhilosophy: draft.aboutPhilosophy.trim(),
        aboutTeam: draft.aboutTeam.trim(),
        aboutImageUrl: draft.aboutImageUrl.trim(),
        contactPhone: draft.contactPhone.trim(),
        instagramHandle: draft.instagramHandle.trim().replace(/^@/, ''),
        instagramDirectUrl: draft.instagramDirectUrl.trim(),
        tiktokHandle: draft.tiktokHandle.trim().replace(/^@/, ''),
        promoCodeDiscountPct: Math.max(
          0,
          Math.min(90, Math.round(Number(draft.promoCodeDiscountPct) || 0)),
        ),
        capPairPromoPrice: Math.max(
          0,
          Math.min(500, Number(draft.capPairPromoPrice) || 0),
        ),
        teePairPromoPrice: Math.max(
          0,
          Math.min(500, Number(draft.teePairPromoPrice) || 0),
        ),
      };
      const ok = await this.store.saveSiteConfig(cleaned);
      if (ok) {
        this.editorDirty.set(false);
      }
    } finally {
      this.savingSiteConfig.set(false);
    }
  }

  async handleResetSiteConfig(): Promise<void> {
    this.savingSiteConfig.set(true);
    this.siteConfigError.set('');
    try {
      const ok = await this.store.resetSiteConfig();
      if (ok) {
        this.editorDirty.set(false);
        this.draftConfig.set({ ...this.store.siteConfig() });
      }
    } finally {
      this.savingSiteConfig.set(false);
    }
  }

  formatUserDate(ms?: number): string {
    return ms ? new Date(ms).toLocaleDateString('es-ES') : '—';
  }

  formatEventDateTime(ms?: number): string {
    if (!ms) return '—';
    return new Date(ms).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  openCreateModal(): void {
    this.editingProduct.set(null);
    this.name.set('');
    this.sku.set(`OD-${Math.floor(100 + Math.random() * 899)}`);
    this.category.set('gorras');
    this.price.set('15');
    this.promoPairPrice.set(String(this.store.siteConfig().capPairPromoPrice));
    this.colorway.set('Azul / Negro');
    this.imageUrl.set(PRODUCT_IMAGE_PRESETS[0].url);
    this.description.set('');
    this.active.set(true);
    this.formErrors.set({});
    this.isFormOpen.set(true);
  }

  openEditModal(product: Product): void {
    this.editingProduct.set(product);
    this.name.set(product.name);
    this.sku.set(product.sku);
    this.category.set(product.category);
    this.price.set(String(product.price));
    this.promoPairPrice.set(String(product.promoPairPrice ?? ''));
    this.colorway.set(product.colorway || '');
    this.imageUrl.set(product.imageUrl);
    this.description.set(product.description || '');
    this.active.set(product.active);
    this.formErrors.set({});
    this.isFormOpen.set(true);
  }

  async toggleProductActive(product: Product): Promise<void> {
    await this.store.saveProduct(
      {
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: product.price,
        promoPairPrice: product.promoPairPrice,
        stock: product.stock,
        colorway: product.colorway || 'Core',
        imageUrl: product.imageUrl,
        description: product.description || '',
        active: !product.active,
      },
      product.id,
    );
  }

  async confirmDeleteProduct(productId: string): Promise<void> {
    this.confirmDeleteProductId.set(null);
    await this.store.deleteProduct(productId);
  }

  handleCategoryAutoPrice(nextCat: string): void {
    const cat = (
      nextCat === 'camisetas' || nextCat === 'sudaderas' || nextCat === 'accesorios'
        ? nextCat
        : 'gorras'
    ) as ProductCategory;
    this.category.set(cat);
    if (!this.editingProduct()) {
      const cfg = this.store.siteConfig();
      if (cat === 'gorras') {
        this.price.set('15');
        this.promoPairPrice.set(String(cfg.capPairPromoPrice));
        this.imageUrl.set(PRODUCT_IMAGE_PRESETS[0].url);
      } else if (cat === 'camisetas') {
        this.price.set('20');
        this.promoPairPrice.set(String(cfg.teePairPromoPrice));
        this.imageUrl.set(PRODUCT_IMAGE_PRESETS[3].url);
      } else if (cat === 'sudaderas') {
        this.price.set('25');
        this.promoPairPrice.set('');
        this.imageUrl.set(PRODUCT_IMAGE_PRESETS[6].url);
      } else {
        this.price.set('25');
        this.promoPairPrice.set('45');
      }
    }
  }

  handlePresetSelect(val: string): void {
    if (val !== 'custom') {
      this.imageUrl.set(val);
    }
  }

  private validateProductForm(): boolean {
    const next: Record<string, string> = {};
    if (this.name().trim().length < 2 || this.name().trim().length > 100) {
      next['name'] = 'El nombre debe tener entre 2 y 100 caracteres.';
    }
    if (!/^[A-Za-z0-9_-]{2,32}$/.test(this.sku().trim())) {
      next['sku'] =
        'El SKU solo puede contener letras, números, guiones o guiones bajos.';
    }
    const parsedPrice = Number(this.price());
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0 || parsedPrice > 5000) {
      next['price'] = 'Introduce un precio válido mayor que 0 (máx. 5000 €).';
    }
    if (this.promoPairPrice().trim() !== '') {
      const parsedPair = Number(this.promoPairPrice());
      if (Number.isNaN(parsedPair) || parsedPair < 0 || parsedPair > 10000) {
        next['promoPairPrice'] =
          'La promo 2 uds debe estar entre 0 y 10000 €.';
      }
    }
    if (this.colorway().trim().length > 40) {
      next['colorway'] = 'El colorway no puede superar los 40 caracteres.';
    }
    if (!this.isSafeImageUrl(this.imageUrl(), false)) {
      next['imageUrl'] =
        'Introduce una URL válida (https://, http:// o /assets/...).';
    }
    if (this.description().trim().length > 500) {
      next['description'] = 'La descripción no puede superar los 500 caracteres.';
    }
    this.formErrors.set(next);
    return Object.keys(next).length === 0;
  }

  async handleSubmitProduct(): Promise<void> {
    if (!this.validateProductForm()) return;

    this.savingProduct.set(true);
    const editing = this.editingProduct();
    try {
      await this.store.saveProduct(
        {
          name: this.name().trim(),
          sku: this.sku().trim().toUpperCase(),
          category: this.category(),
          price: Number(Number(this.price()).toFixed(2)),
          promoPairPrice: this.promoPairPrice()
            ? Number(this.promoPairPrice())
            : undefined,
          stock: 999,
          colorway: this.colorway().trim() || 'Core',
          imageUrl: this.imageUrl().trim(),
          description: this.description().trim(),
          active: this.active(),
        },
        editing ? editing.id : undefined,
      );
      this.isFormOpen.set(false);
    } finally {
      this.savingProduct.set(false);
    }
  }

  startEditDrop(drop: DropItem): void {
    this.editingDropId.set(drop.id);
    this.dropTitle.set(drop.title);
    this.dropSubtitle.set(drop.subtitle);
    this.dropDate.set(drop.releaseDateLabel);
    this.dropDiscount.set(drop.discountLabel);
    this.dropCategory.set(drop.category);
    this.dropImage.set(drop.imageUrl);
    this.dropActive.set(drop.active);
    this.dropErrors.set({});
  }

  resetDropForm(): void {
    this.editingDropId.set(null);
    this.dropTitle.set('');
    this.dropSubtitle.set('');
    this.dropDate.set('Invierno 2026');
    this.dropDiscount.set('Acceso Anticipado Push');
    this.dropCategory.set('Colección Invierno');
    this.dropImage.set(PRODUCT_IMAGE_PRESETS[6].url);
    this.dropActive.set(true);
    this.dropErrors.set({});
  }

  handleDropImagePreset(val: string): void {
    if (val !== 'custom') {
      this.dropImage.set(val);
    }
  }

  async toggleDropActive(drop: DropItem): Promise<void> {
    await this.store.updateDrop(drop.id, {
      title: drop.title,
      subtitle: drop.subtitle,
      releaseDateLabel: drop.releaseDateLabel,
      discountLabel: drop.discountLabel,
      category: drop.category,
      imageUrl: drop.imageUrl,
      active: !drop.active,
    });
  }

  async confirmDeleteDrop(dropId: string): Promise<void> {
    this.confirmDeleteDropId.set(null);
    if (this.editingDropId() === dropId) {
      this.resetDropForm();
    }
    await this.store.deleteDrop(dropId);
  }

  private validateDropForm(): boolean {
    const next: Record<string, string> = {};
    if (
      this.dropTitle().trim().length < 2 ||
      this.dropTitle().trim().length > 100
    ) {
      next['title'] = 'El título debe tener entre 2 y 100 caracteres.';
    }
    if (
      this.dropSubtitle().trim().length < 2 ||
      this.dropSubtitle().trim().length > 240
    ) {
      next['subtitle'] = 'La descripción debe tener entre 2 y 240 caracteres.';
    }
    if (
      this.dropDate().trim().length < 2 ||
      this.dropDate().trim().length > 60
    ) {
      next['date'] = 'La fecha debe tener entre 2 y 60 caracteres.';
    }
    if (
      this.dropDiscount().trim().length < 2 ||
      this.dropDiscount().trim().length > 60
    ) {
      next['discount'] = 'La etiqueta debe tener entre 2 y 60 caracteres.';
    }
    if (
      this.dropCategory().trim().length < 2 ||
      this.dropCategory().trim().length > 40
    ) {
      next['category'] = 'La categoría debe tener entre 2 y 40 caracteres.';
    }
    if (!this.isSafeImageUrl(this.dropImage(), false)) {
      next['image'] = 'La URL debe empezar por https://, http:// o /.';
    }
    this.dropErrors.set(next);
    return Object.keys(next).length === 0;
  }

  async handleDropSubmit(): Promise<void> {
    if (!this.validateDropForm()) return;
    this.savingDrop.set(true);
    try {
      const payload = {
        title: this.dropTitle().trim(),
        subtitle: this.dropSubtitle().trim(),
        releaseDateLabel: this.dropDate().trim(),
        discountLabel: this.dropDiscount().trim(),
        category: this.dropCategory().trim(),
        imageUrl: this.dropImage().trim(),
        active: this.dropActive(),
      };
      const editId = this.editingDropId();
      if (editId) {
        await this.store.updateDrop(editId, payload);
      } else {
        await this.store.createDrop(payload);
      }
      this.resetDropForm();
    } finally {
      this.savingDrop.set(false);
    }
  }
}
