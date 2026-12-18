import { Component, effect, input, signal } from '@angular/core';
import { AppIconComponent } from './app-icon.component';

@Component({
  selector: 'app-product-image',
  standalone: true,
  imports: [AppIconComponent],
  template: `
    @if (!src() || failed()) {
      <div
        [class]="
          'w-full h-full bg-gradient-to-br from-[#E2E8F0] to-[#CBD5E1] flex flex-col items-center justify-center p-6 text-center ' +
          extraClass()
        "
      >
        <app-icon name="package" svgClass="w-8 h-8 text-[#475569] mb-2" />
        <span class="text-xs font-medium text-[#475569] line-clamp-2">
          {{ title() }}
        </span>
      </div>
    } @else {
      <img
        [src]="src()"
        [alt]="alt()"
        referrerpolicy="no-referrer"
        (error)="failed.set(true)"
        [class]="
          'w-full h-full ' +
          (fit() === 'contain'
            ? 'object-contain'
            : 'object-cover ' + (position() === 'top' ? 'object-top' : 'object-center')) +
          ' ' +
          extraClass()
        "
      />
    }
  `,
})
export class ProductImageComponent {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly title = input.required<string>();
  readonly extraClass = input<string>('');
  readonly fit = input<'cover' | 'contain'>('cover');
  readonly position = input<'center' | 'top'>('center');

  readonly failed = signal(false);

  constructor() {
    effect(() => {
      this.src();
      this.failed.set(false);
    });
  }
}
