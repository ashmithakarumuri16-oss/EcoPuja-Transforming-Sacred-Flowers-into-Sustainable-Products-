import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-section-divider',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.class]="'w-full overflow-hidden leading-none select-none pointer-events-none ' + (flip ? 'rotate-180 -mb-1' : '-mt-1')"
      [style.backgroundColor]="bottomColor || 'transparent'"
      aria-hidden="true"
    >
      @switch (variant) {
        @case ('wave') {
          <svg
            viewBox="0 0 1440 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            class="w-full h-8 md:h-16 block"
            preserveAspectRatio="none"
          >
            <path
              d="M0 25C240 70 480 75 720 35C960 -5 1200 -5 1440 30V80H0V25Z"
              [attr.fill]="fillColor"
            />
          </svg>
        }
        @case ('curve') {
          <svg
            viewBox="0 0 1440 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            class="w-full h-6 md:h-12 block"
            preserveAspectRatio="none"
          >
            <path
              d="M0 0C480 65 960 65 1440 0V60H0V0Z"
              [attr.fill]="fillColor"
            />
          </svg>
        }
        @case ('ripple') {
          <svg
            viewBox="0 0 1440 70"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            class="w-full h-7 md:h-14 block"
            preserveAspectRatio="none"
          >
            <path
              d="M0 45C320 10 480 65 760 30C1040 -5 1240 55 1440 25V70H0V45Z"
              [attr.fill]="fillColor"
            />
          </svg>
        }
      }
    </div>
  `,
})
export class SectionDividerComponent {
  @Input() fillColor = '#FFF9EF';
  @Input() bottomColor?: string;
  @Input() variant: 'wave' | 'curve' | 'ripple' = 'wave';
  @Input() flip = false;
}
