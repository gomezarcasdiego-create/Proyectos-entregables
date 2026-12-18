import { Component, input } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  template: `
    <span [class]="'inline-flex items-center gap-2.5 select-none ' + extraClass()">
      <span
        [class]="
          'inline-flex items-center justify-center rounded-md px-2 py-1 ' +
          (inverted() ? 'bg-[#F8FAFC] shadow-xs' : 'bg-transparent')
        "
      >
        <img
          src="/assets/aistudio/image_746cb1c4.png"
          alt="OffDesk"
          class="h-8 w-auto object-contain mix-blend-multiply"
        />
      </span>
    </span>
  `,
})
export class BrandLogoComponent {
  readonly extraClass = input<string>('');
  readonly inverted = input<boolean>(false);
}
