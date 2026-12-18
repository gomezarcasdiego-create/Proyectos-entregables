import { Component, inject } from '@angular/core';
import { OffdeskStoreService } from '../services/offdesk-store.service';
import { AppIconComponent } from './app-icon.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [AppIconComponent],
  template: `
    @if (store.toasts().length > 0) {
      <div
        aria-live="polite"
        class="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        @for (toast of store.toasts(); track toast.id) {
          <div
            role="status"
            class="pointer-events-auto bg-[#F8FAFC] rounded-xl p-4 shadow-2xl flex items-start gap-3 transition-all"
          >
            @if (toast.type === 'success') {
              <app-icon
                name="check-circle"
                svgClass="w-5 h-5 text-[#15803D] shrink-0"
              />
            } @else if (toast.type === 'error') {
              <app-icon
                name="alert-circle"
                svgClass="w-5 h-5 text-[#DC2626] shrink-0"
              />
            } @else {
              <app-icon
                name="bell-ring"
                svgClass="w-5 h-5 text-[#1D4ED8] shrink-0"
              />
            }

            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-[#0F172A] leading-snug">
                {{ toast.title }}
              </p>
              @if (toast.description) {
                <p class="text-xs text-[#475569] mt-1 leading-relaxed">
                  {{ toast.description }}
                </p>
              }
            </div>

            <button
              type="button"
              (click)="store.dismissToast(toast.id)"
              aria-label="Cerrar notificación"
              class="p-1 text-[#64748B] hover:text-[#0F172A] rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
            >
              <app-icon name="x" svgClass="w-4 h-4" />
            </button>
          </div>
        }
      </div>
    }
  `,
})
export class ToastContainerComponent {
  readonly store = inject(OffdeskStoreService);
}
