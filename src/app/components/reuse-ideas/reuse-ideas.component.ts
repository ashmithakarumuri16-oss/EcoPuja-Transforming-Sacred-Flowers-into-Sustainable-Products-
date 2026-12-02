import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { REUSE_IDEAS } from '../../data/eco-data';
import { ReuseIdea } from '../../models/models';
import { IconComponent } from '../icon/icon.component';
import { BotanicalArtComponent } from '../botanical-art/botanical-art.component';

interface ProductTint {
  tagBg: string;
  tagText: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  hoverBorder: string;
  overlay: string;
  btnBorder: string;
  btnText: string;
  btnHoverBg: string;
}

@Component({
  selector: 'app-reuse-ideas',
  standalone: true,
  imports: [CommonModule, IconComponent, BotanicalArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="reuse-ideas"
      class="relative py-20 sm:py-28 bg-gradient-to-b from-[#FFF5EB] via-[#FFF9EF] to-[#FFF5EB] text-[#1B2A21] overflow-hidden"
    >
      <!-- Subtle Decorative Floral Line art in background -->
      <div class="absolute top-12 right-4 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="marigold" className="w-52 h-52" [sway]="true"></app-botanical-art>
      </div>
      <div class="absolute bottom-16 left-4 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="lotus" className="w-48 h-48"></app-botanical-art>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Section Header -->
        <div class="max-w-3xl mx-auto text-center mb-16">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFE7CC] text-[#9A3412] ring-1 ring-orange-300/60 text-xs font-bold uppercase tracking-widest mb-4 shadow-sm">
            <app-icon name="marigold" size="14" className="text-[#F59E0B]"></app-icon>
            <span>Circular Flower Economy</span>
          </div>
          <h2 id="reuse-heading" class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#14532D] tracking-tight leading-tight">
            Creative <span class="bg-gradient-to-r from-[#F59E0B] via-[#F97316] to-[#D9467A] bg-clip-text text-transparent">Reuse & Upcycling</span> Ideas
          </h2>
          <p class="mt-4 text-base sm:text-lg text-[#1B2A21]/80 leading-relaxed">
            Every petal holds inherent fragrance, natural organic compounds, and botanical fibers. Discover proven pathways to repurpose puja flowers at household and enterprise scales.
          </p>
        </div>

        <!-- 8 Reuse Cards Grid with Unique Product Tints & Soft Shadows -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (idea of ideas; track idea.id) {
            @let tint = getProductTint(idea.id);
            <div
              [id]="'reuse-card-' + idea.id"
              class="eco-card overflow-hidden flex flex-col justify-between group bg-white rounded-2xl border border-stone-200/80 shadow-[0_10px_25px_-5px_rgba(245,158,11,0.07)] hover:-translate-y-1.5 hover:shadow-[0_20px_35px_-8px_rgba(245,158,11,0.18)] transition-all duration-300"
            >
              <div>
                <!-- Image Container with 4:3 Ratio, Rounded Corners & Fallback -->
                <div class="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
                  @if (failedImages()[idea.id]) {
                    <div
                      class="w-full h-full rounded-xl bg-gradient-to-br from-[#E6F0E3] via-[#DCFCE7] to-[#BBF7D0] flex items-center justify-center"
                      role="img"
                      [attr.aria-label]="idea.imageAlt"
                    >
                      <app-icon [name]="idea.icon" size="48" className="text-[#14532D]/80"></app-icon>
                    </div>
                  } @else {
                    <img
                      [src]="idea.image"
                      [alt]="idea.imageAlt"
                      loading="lazy"
                      (error)="onImageError(idea.id)"
                      class="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-500"
                    />
                  }
                  <!-- Color tint overlay on hover -->
                  <div
                    class="absolute inset-0 opacity-0 group-hover:opacity-25 transition-opacity duration-300 pointer-events-none"
                    [class]="tint.overlay"
                  ></div>
                  <!-- Subtle gradient vignette for readability -->
                  <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>

                  <div class="absolute top-3 right-3">
                    <span
                      class="inline-block px-3 py-1 rounded-full text-[11px] font-bold tracking-wide shadow-xs backdrop-blur-md"
                      [class]="tint.tagBg + ' ' + tint.tagText"
                    >
                      {{ idea.suitableFor }}
                    </span>
                  </div>
                </div>

                <!-- Card Content -->
                <div class="p-6">
                  <h3 class="font-display text-xl font-bold text-[#14532D] mb-2 group-hover:text-[#2E8B57] transition-colors">
                    {{ idea.title }}
                  </h3>
                  <p class="text-xs sm:text-sm text-[#1B2A21]/75 line-clamp-3 mb-4 leading-relaxed">
                    {{ idea.shortDescription }}
                  </p>

                  <!-- Practical Details Pill with Unique Product Tint -->
                  <div
                    class="p-2.5 rounded-xl text-[11px] font-medium mb-2 border transition-colors"
                    [class]="tint.pillBg + ' ' + tint.pillBorder + ' ' + tint.pillText"
                  >
                    {{ idea.practicalDetails }}
                  </div>
                </div>
              </div>

              <!-- Action Button with Rounded-Full & Group Hover Animation -->
              <div class="p-6 pt-0">
                <button
                  [id]="'reuse-btn-' + idea.id"
                  type="button"
                  (click)="openModal(idea)"
                  class="w-full py-2.5 px-4 rounded-full border text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
                  [class]="tint.btnBorder + ' ' + tint.btnText + ' ' + tint.btnHoverBg"
                >
                  <span>Learn More</span>
                  <app-icon name="arrow-right" size="14" className="group-hover:translate-x-1 transition-transform"></app-icon>
                </button>
              </div>
            </div>
          }
        </div>

      </div>

      <!-- Detail Modal Popup with Clean Design & Botanical Accents -->
      @if (selectedIdea(); as modalIdea) {
        <div
          id="reuse-detail-modal"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          (keydown.escape)="closeModal()"
          class="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <!-- Backdrop Button for clean accessible closing -->
          <button
            type="button"
            aria-label="Close background overlay"
            (click)="closeModal()"
            class="fixed inset-0 bg-[#0F291E]/70 backdrop-blur-sm cursor-default w-full h-full border-0"
          ></button>

          <!-- Modal Dialog Content -->
          <div class="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFF9EF] rounded-2xl shadow-2xl border border-amber-200/80 p-6 sm:p-8">
            <!-- Close Button -->
            <button
              id="reuse-modal-close-btn"
              type="button"
              (click)="closeModal()"
              class="absolute top-5 right-5 w-9 h-9 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <app-icon name="x" size="18"></app-icon>
            </button>

            <!-- Modal Header -->
            <div class="flex items-start gap-4 mb-5 pr-10">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-white flex items-center justify-center shrink-0 shadow-md">
                <app-icon name="lotus" size="24"></app-icon>
              </div>
              <div>
                <h3 class="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
                  {{ modalIdea.title }}
                </h3>
                <div class="mt-2 inline-block px-3 py-1 rounded-full bg-[#E6F0E3] text-[#14532D] text-xs font-semibold border border-emerald-300/60">
                  {{ modalIdea.practicalDetails }}
                </div>
              </div>
            </div>

            <!-- Modal Photo (4:3 Ratio, Rounded Corners, Fallback) -->
            <div class="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100 mb-5 shadow-xs">
              @if (failedImages()[modalIdea.id]) {
                <div
                  class="w-full h-full rounded-xl bg-gradient-to-br from-[#E6F0E3] via-[#DCFCE7] to-[#BBF7D0] flex items-center justify-center"
                  role="img"
                  [attr.aria-label]="modalIdea.imageAlt"
                >
                  <app-icon [name]="modalIdea.icon" size="56" className="text-[#14532D]/80"></app-icon>
                </div>
              } @else {
                <img
                  [src]="modalIdea.image"
                  [alt]="modalIdea.imageAlt"
                  loading="lazy"
                  (error)="onImageError(modalIdea.id)"
                  class="w-full h-full object-cover rounded-xl"
                />
              }
            </div>

            <!-- Longer Explanation -->
            <div class="mb-6 text-sm sm:text-base text-[#1B2A21] leading-relaxed bg-white/80 p-4 sm:p-5 rounded-2xl border border-amber-100 shadow-xs">
              {{ modalIdea.fullExplanation }}
            </div>

            <!-- Step-by-Step Process -->
            <div class="mb-6">
              <h4 class="text-xs uppercase tracking-wider font-bold text-[#14532D] mb-3 flex items-center gap-2">
                <app-icon name="check-circle" size="16" className="text-[#2E8B57]"></app-icon>
                <span>Step-by-Step Process</span>
              </h4>
              <ol class="space-y-2.5">
                @for (step of modalIdea.steps; track $index) {
                  <li class="flex items-start gap-3 text-xs sm:text-sm text-[#1B2A21]">
                    <span class="w-5 h-5 rounded-full bg-[#E6F0E3] text-[#14532D] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ring-1 ring-emerald-300">
                      {{ $index + 1 }}
                    </span>
                    <span class="leading-relaxed">{{ step }}</span>
                  </li>
                }
              </ol>
            </div>

            <!-- 3 Plain Qualitative Benefits -->
            <div class="mb-6">
              <h4 class="text-xs uppercase tracking-wider font-bold text-[#14532D] mb-3 flex items-center gap-2">
                <app-icon name="leaf" size="16" className="text-[#2E8B57]"></app-icon>
                <span>Key Benefits</span>
              </h4>
              <ul class="space-y-2">
                @for (benefit of modalIdea.benefits; track $index) {
                  <li class="flex items-start gap-2.5 text-xs sm:text-sm text-[#1B2A21]">
                    <app-icon name="check" size="16" className="text-[#2E8B57] mt-0.5 shrink-0"></app-icon>
                    <span>{{ benefit }}</span>
                  </li>
                }
              </ul>
            </div>

            <div class="pt-4 border-t border-amber-200/60 flex justify-end">
              <button
                type="button"
                (click)="closeModal()"
                class="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-sm font-semibold hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                Close Window
              </button>
            </div>

          </div>
        </div>
      }

      <!-- Wave Transition into Sage Mist (#E6F0E3) Community Section -->
      <div class="relative z-10 w-full overflow-hidden leading-none select-none pointer-events-none -mb-1 mt-16 sm:mt-24">
        <svg
          viewBox="0 0 1440 70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="w-full h-8 sm:h-14 md:h-16 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 25C280 65 640 10 980 50C1180 70 1340 30 1440 15V70H0V25Z"
            fill="#E6F0E3"
          />
        </svg>
      </div>

    </section>
  `,
})
export class ReuseIdeasComponent {
  public ideas = REUSE_IDEAS;
  public selectedIdea = signal<ReuseIdea | null>(null);
  public failedImages = signal<Record<string, boolean>>({});

  public onImageError(id: string): void {
    this.failedImages.update((prev) => ({ ...prev, [id]: true }));
  }

  public openModal(idea: ReuseIdea): void {
    this.selectedIdea.set(idea);
  }

  public closeModal(): void {
    this.selectedIdea.set(null);
  }

  // Product-specific accent tints:
  // incense = saffron, compost = leaf green, dyes = marigold, soap = lotus pink,
  // candle = warm amber, paper = sage mist, potpourri = hibiscus pink, bio-leather = terracotta
  public getProductTint(id: string): ProductTint {
    switch (id) {
      case 'incense':
        return {
          tagBg: 'bg-[#F97316]/90 text-white',
          tagText: 'text-white',
          pillBg: 'bg-orange-50',
          pillBorder: 'border-orange-200',
          pillText: 'text-orange-900',
          hoverBorder: 'border-orange-400',
          overlay: 'bg-orange-500',
          btnBorder: 'border-[#F97316]',
          btnText: 'text-[#F97316]',
          btnHoverBg: 'hover:bg-[#F97316] hover:text-white',
        };
      case 'compost':
        return {
          tagBg: 'bg-[#2E8B57]/90 text-white',
          tagText: 'text-white',
          pillBg: 'bg-emerald-50',
          pillBorder: 'border-emerald-200',
          pillText: 'text-emerald-900',
          hoverBorder: 'border-emerald-500',
          overlay: 'bg-[#2E8B57]',
          btnBorder: 'border-[#2E8B57]',
          btnText: 'text-[#2E8B57]',
          btnHoverBg: 'hover:bg-[#2E8B57] hover:text-white',
        };
      case 'dyes':
        return {
          tagBg: 'bg-[#F59E0B]/90 text-white',
          tagText: 'text-white',
          pillBg: 'bg-amber-50',
          pillBorder: 'border-amber-200',
          pillText: 'text-amber-900',
          hoverBorder: 'border-amber-400',
          overlay: 'bg-[#F59E0B]',
          btnBorder: 'border-[#F59E0B]',
          btnText: 'text-[#B45309]',
          btnHoverBg: 'hover:bg-[#F59E0B] hover:text-white',
        };
      case 'soaps':
        return {
          tagBg: 'bg-[#D9467A]/90 text-white',
          tagText: 'text-white',
          pillBg: 'bg-[#FDE8EF]',
          pillBorder: 'border-pink-200',
          pillText: 'text-[#9D174D]',
          hoverBorder: 'border-pink-400',
          overlay: 'bg-[#D9467A]',
          btnBorder: 'border-[#D9467A]',
          btnText: 'text-[#D9467A]',
          btnHoverBg: 'hover:bg-[#D9467A] hover:text-white',
        };
      case 'candles':
        return {
          tagBg: 'bg-[#D97706]/90 text-white',
          tagText: 'text-white',
          pillBg: 'bg-amber-50',
          pillBorder: 'border-amber-300',
          pillText: 'text-amber-950',
          hoverBorder: 'border-amber-500',
          overlay: 'bg-amber-600',
          btnBorder: 'border-amber-600',
          btnText: 'text-amber-700',
          btnHoverBg: 'hover:bg-amber-600 hover:text-white',
        };
      case 'paper':
        return {
          tagBg: 'bg-[#14532D]/90 text-white',
          tagText: 'text-white',
          pillBg: 'bg-[#E6F0E3]',
          pillBorder: 'border-emerald-200',
          pillText: 'text-[#14532D]',
          hoverBorder: 'border-emerald-600',
          overlay: 'bg-[#14532D]',
          btnBorder: 'border-[#14532D]',
          btnText: 'text-[#14532D]',
          btnHoverBg: 'hover:bg-[#14532D] hover:text-white',
        };
      case 'potpourri':
        return {
          tagBg: 'bg-[#BE185D]/90 text-white',
          tagText: 'text-white',
          pillBg: 'bg-pink-50',
          pillBorder: 'border-pink-200',
          pillText: 'text-pink-900',
          hoverBorder: 'border-pink-400',
          overlay: 'bg-pink-600',
          btnBorder: 'border-pink-600',
          btnText: 'text-pink-700',
          btnHoverBg: 'hover:bg-pink-600 hover:text-white',
        };
      case 'leather':
        return {
          tagBg: 'bg-[#C2410C]/90 text-white',
          tagText: 'text-white',
          pillBg: 'bg-orange-50',
          pillBorder: 'border-orange-200',
          pillText: 'text-orange-950',
          hoverBorder: 'border-orange-500',
          overlay: 'bg-[#C2410C]',
          btnBorder: 'border-[#C2410C]',
          btnText: 'text-[#C2410C]',
          btnHoverBg: 'hover:bg-[#C2410C] hover:text-white',
        };
      default:
        return {
          tagBg: 'bg-emerald-700 text-white',
          tagText: 'text-white',
          pillBg: 'bg-emerald-50',
          pillBorder: 'border-emerald-200',
          pillText: 'text-emerald-900',
          hoverBorder: 'border-emerald-400',
          overlay: 'bg-emerald-600',
          btnBorder: 'border-emerald-700',
          btnText: 'text-emerald-700',
          btnHoverBg: 'hover:bg-emerald-700 hover:text-white',
        };
    }
  }
}

