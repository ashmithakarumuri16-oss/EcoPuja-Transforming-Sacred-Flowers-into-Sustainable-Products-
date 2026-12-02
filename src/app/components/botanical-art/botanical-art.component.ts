import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-botanical-art',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.class]="'pointer-events-none select-none shrink-0 transition-opacity ' + (className || 'w-48 h-48 opacity-15') + (sway ? ' animate-slow-sway' : '')"
      aria-hidden="true"
    >
      @switch (type) {
        @case ('lotus') {
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
            <g stroke="#D9467A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
              <!-- Water ripple at base -->
              <path d="M40 160c30 8 90 8 120 0m-100 12c20 5 60 5 80 0" stroke="#2E8B57" stroke-width="1.5" />
              <!-- Outer large petals -->
              <path d="M40 145c-15-25-5-60 15-75 10 20 20 45 45 60" fill="#FDE8EF" fill-opacity="0.35" />
              <path d="M160 145c15-25 5-60-15-75-10 20-20 45-45 60" fill="#FDE8EF" fill-opacity="0.35" />
              <!-- Mid petals -->
              <path d="M60 140c-10-35 5-70 30-90 10 25 15 55 10 85" fill="#FDE8EF" fill-opacity="0.55" />
              <path d="M140 140c10-35-5-70-30-90-10 25-15 55-10 85" fill="#FDE8EF" fill-opacity="0.55" />
              <!-- Central Lotus Bud -->
              <path d="M100 35c-15 25-15 65 0 95 15-30 15-70 0-95Z" fill="#F59E0B" fill-opacity="0.25" stroke="#F59E0B" stroke-width="2" />
              <!-- Central Lotus Stamens -->
              <circle cx="100" cy="120" r="4" fill="#F59E0B" />
              <path d="M92 115c2-10 14-10 16 0" />
            </g>
          </svg>
        }
        @case ('marigold') {
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
            <g stroke="#F97316" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <!-- Foliage underneath -->
              <path d="M100 130c-25 25-45 15-55 35 15-5 35-15 55-25m0-10c25 25 45 15 55 35-15-5-35-15-55-25" stroke="#2E8B57" stroke-width="2" />
              <!-- Outer concentric petals -->
              <path d="M100 25c12 15 25 15 35 0 10 15 22 12 30 0 8 18 20 18 25 5 5 18 18 20 20 5 0 18 12 25 10 10-18 12-22 25-5 30-18 5-25 15-10 30-18 0-25 5-20 20-18 0-25-12-10-30-18-5-25-15-5-30 18 0-25-5-20-20-18 0-25-12-10-30" fill="#FFE7CC" fill-opacity="0.4" />
              <circle cx="100" cy="100" r="55" fill="#F59E0B" fill-opacity="0.3" stroke="#F59E0B" stroke-width="2" />
              <circle cx="100" cy="100" r="38" fill="#F97316" fill-opacity="0.35" stroke="#F97316" stroke-width="2" />
              <circle cx="100" cy="100" r="22" fill="#F59E0B" fill-opacity="0.7" stroke="#D9467A" stroke-width="1.8" />
              <circle cx="100" cy="100" r="8" fill="#14532D" />
            </g>
          </svg>
        }
        @case ('hibiscus') {
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
            <g stroke="#D9467A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M100 100c-35-30-55-15-70 5 10 25 35 25 70-5Z" fill="#FDE8EF" fill-opacity="0.5" />
              <path d="M100 100c15-40 40-45 65-25-5 30-30 40-65 25Z" fill="#FDE8EF" fill-opacity="0.5" />
              <path d="M100 100c40-10 55 15 50 45-25 15-45 0-50-45Z" fill="#FDE8EF" fill-opacity="0.5" />
              <path d="M100 100c10 40-15 55-45 50-15-25 0-45 45-50Z" fill="#FDE8EF" fill-opacity="0.5" />
              <path d="M100 100c-30 20-50 5-45-25 25-15 45 0 45 25Z" fill="#FDE8EF" fill-opacity="0.5" />
              <!-- Long Stamen -->
              <path d="M100 100c15-20 40-45 60-65" stroke="#F59E0B" stroke-width="3" />
              <circle cx="160" cy="35" r="4" fill="#F59E0B" />
              <circle cx="152" cy="42" r="3" fill="#F59E0B" />
              <circle cx="145" cy="50" r="3" fill="#F59E0B" />
            </g>
          </svg>
        }
        @case ('jasmine') {
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
            <g stroke="#2E8B57" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <!-- Stem & Leaves -->
              <path d="M30 170c40-20 80-60 120-120" stroke="#14532D" stroke-width="2" />
              <path d="M80 130c-25-5-40 10-50 25 15-5 35-10 50-25Z" fill="#E6F0E3" fill-opacity="0.8" />
              <path d="M110 95c25 5 40-10 50-25-15 5-35 10-50 25Z" fill="#E6F0E3" fill-opacity="0.8" />
              <!-- Jasmine Star Blossoms -->
              <g transform="translate(140, 50)" stroke="#F59E0B" stroke-width="1.5">
                <circle cx="0" cy="0" r="2.5" fill="#F59E0B" />
                <path d="M0 -15c-3 6-3 9 0 15 3-6 3-9 0-15Z" fill="#FFF9EF" fill-opacity="0.9" />
                <path d="M15 0c-6-3-9-3-15 0 6 3 9 3 15 0Z" fill="#FFF9EF" fill-opacity="0.9" />
                <path d="M0 15c-3-6-3-9 0-15 3 6 3 9 0 15Z" fill="#FFF9EF" fill-opacity="0.9" />
                <path d="M-15 0c6-3 9-3 15 0-6 3-9 3-15 0Z" fill="#FFF9EF" fill-opacity="0.9" />
              </g>
            </g>
          </svg>
        }
        @case ('leaves') {
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
            <g stroke="#2E8B57" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 180C60 160 110 120 160 30" stroke="#14532D" stroke-width="2.5" />
              <path d="M60 150c-25-15-45 5-55 25 20-5 45-10 55-25Z" fill="#E6F0E3" fill-opacity="0.7" />
              <path d="M80 130c25-15 45 5 55 25-20-5-45-10-55-25Z" fill="#E6F0E3" fill-opacity="0.7" />
              <path d="M110 90c-25-15-45 5-55 25 20-5 45-10 55-25Z" fill="#E6F0E3" fill-opacity="0.7" />
              <path d="M135 65c25-15 45 5 55 25-20-5-45-10-55-25Z" fill="#E6F0E3" fill-opacity="0.7" />
            </g>
          </svg>
        }
        @case ('water-ripples') {
          <svg viewBox="0 0 200 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
            <g stroke="#2E8B57" stroke-width="1.5" stroke-linecap="round" opacity="0.6">
              <path d="M10 20c25 6 60 6 90 0 30-6 65-6 90 0" />
              <path d="M30 45c20 5 50 5 70 0 25-5 50-5 70 0" />
              <path d="M20 70c30 5 70 5 100 0 30-5 50-5 70 0" />
            </g>
          </svg>
        }
      }
    </div>
  `,
})
export class BotanicalArtComponent {
  @Input() type: 'lotus' | 'marigold' | 'hibiscus' | 'jasmine' | 'leaves' | 'water-ripples' = 'marigold';
  @Input() className?: string;
  @Input() sway = false;
}
