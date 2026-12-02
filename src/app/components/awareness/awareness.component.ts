import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { BotanicalArtComponent } from '../botanical-art/botanical-art.component';

@Component({
  selector: 'app-awareness',
  standalone: true,
  imports: [CommonModule, IconComponent, BotanicalArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="awareness"
      class="relative py-20 sm:py-28 bg-[#FFF9EF] text-[#1B2A21] overflow-hidden"
    >
      <!-- Subtle repeating botanical leaf line pattern background -->
      <div
        class="absolute inset-0 pointer-events-none opacity-[0.04]"
        style="background-image: radial-gradient(#14532D 1px, transparent 1px), radial-gradient(#2E8B57 1px, #FFF9EF 1px); background-size: 32px 32px; background-position: 0 0, 16px 16px;"
      ></div>

      <!-- Corner Botanical Accents -->
      <div class="absolute top-10 left-4 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="leaves" className="w-44 h-44" [sway]="true"></app-botanical-art>
      </div>
      <div class="absolute bottom-20 right-6 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="water-ripples" className="w-52 h-28"></app-botanical-art>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Section Header -->
        <div class="max-w-3xl mx-auto text-center mb-16">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E6F0E3] text-[#14532D] text-xs font-bold uppercase tracking-widest ring-1 ring-[#14532D]/10 mb-4 shadow-sm">
            <app-icon name="marigold" size="14" className="text-[#F59E0B]"></app-icon>
            <span>Why EcoPuja Is Important</span>
          </div>
          <h2 id="awareness-heading" class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#14532D] tracking-tight leading-tight">
            Understanding the <span class="bg-gradient-to-r from-[#F59E0B] to-[#F97316] bg-clip-text text-transparent">Silent Crisis</span> in Our Waters
          </h2>
          <p class="mt-4 text-base sm:text-lg text-[#1B2A21]/80 leading-relaxed">
            Every day, millions of devotees offer fresh flowers in reverence. When these sacred offerings are immersed into rivers and lakes, they inadvertently trigger severe ecological damage.
          </p>
        </div>

        <!-- Two Clean Warning Cards: Colored top borders, gradient icon circles, soft tinted shadows -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          <!-- Card 1: River Pollution with Blue-Teal Top Border -->
          <div
            id="awareness-card-rivers"
            class="eco-card border-t-4 border-t-teal-600 bg-white p-8 sm:p-10 flex flex-col justify-between shadow-[0_12px_30px_-6px_rgba(13,148,136,0.08)] hover:-translate-y-1.5 transition-all duration-300"
          >
            <div>
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-50 via-emerald-50 to-teal-100 text-teal-700 border border-teal-200/80 flex items-center justify-center mb-6 shadow-sm">
                <app-icon name="waves" size="30"></app-icon>
              </div>
              <h3 class="font-display text-2xl font-bold text-[#14532D] mb-3">
                Throwing Flowers in Rivers Causes
              </h3>
              <p class="text-sm text-stone-500 mb-6 leading-relaxed">
                Fast-moving riverine corridors become choked with decaying botanical mass, destabilizing aquatic habitats downstream.
              </p>

              <!-- Points with One-Line Explanations -->
              <ul class="space-y-4">
                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Water Pollution</strong>
                    <span class="text-sm text-stone-600">Organic matter and packaging dyes compromise raw surface water purity.</span>
                  </div>
                </li>

                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Reduced Oxygen Levels</strong>
                    <span class="text-sm text-stone-600">Aerobic bacteria consume dissolved oxygen rapidly as rotting vegetation breaks down.</span>
                  </div>
                </li>

                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Harm to Fish and Aquatic Life</strong>
                    <span class="text-sm text-stone-600">Oxygen depletion and decaying debris suffocate fish species and aquatic flora.</span>
                  </div>
                </li>

                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Growth of Harmful Bacteria</strong>
                    <span class="text-sm text-stone-600">Stagnant floral clumps cultivate pathogenic coliforms and microbial blooms.</span>
                  </div>
                </li>

                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Bad Odor and Water Contamination</strong>
                    <span class="text-sm text-stone-600">Anaerobic decay releases foul volatile sulfur gases along community ghats.</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <!-- Card 2: Lake Pollution with Leaf Green Top Border -->
          <div
            id="awareness-card-lakes"
            class="eco-card border-t-4 border-t-[#2E8B57] bg-white p-8 sm:p-10 flex flex-col justify-between shadow-[0_12px_30px_-6px_rgba(46,139,87,0.08)] hover:-translate-y-1.5 transition-all duration-300"
          >
            <div>
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-50 via-lime-50 to-emerald-100 text-[#2E8B57] border border-emerald-200/80 flex items-center justify-center mb-6 shadow-sm">
                <app-icon name="droplet" size="30"></app-icon>
              </div>
              <h3 class="font-display text-2xl font-bold text-[#14532D] mb-3">
                Throwing Flowers in Lakes Causes
              </h3>
              <p class="text-sm text-stone-500 mb-6 leading-relaxed">
                Enclosed still-water wetlands suffer compounded distress because stagnant waters cannot flush decomposing debris.
              </p>

              <!-- Points with One-Line Explanations -->
              <ul class="space-y-4">
                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Eutrophication</strong>
                    <span class="text-sm text-stone-600">Excess phosphorus and nitrogen trigger dense, light-blocking algal blooms.</span>
                  </div>
                </li>

                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Water Quality Degradation</strong>
                    <span class="text-sm text-stone-600">Turbidity spikes and water bodies become unsuitable for birds, livestock, and drinking.</span>
                  </div>
                </li>

                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Harm to Ecosystems</strong>
                    <span class="text-sm text-stone-600">Submerged benthic plants die off, unraveling fragile wetland biodiversity.</span>
                  </div>
                </li>

                <li class="flex items-start gap-3.5">
                  <div class="mt-1 w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                    <app-icon name="x" size="12"></app-icon>
                  </div>
                  <div>
                    <strong class="text-[#1B2A21] text-sm font-semibold block">Increased Waste Accumulation</strong>
                    <span class="text-sm text-stone-600">Heavy layers of organic sludge settle at lakebeds, drastically reducing water holding capacity.</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Closing Note (Pesticides) on Soft Peach/Amber Background -->
        <div
          id="awareness-closing-note"
          class="mt-12 p-6 sm:p-7 rounded-2xl bg-[#FFE7CC]/70 border border-amber-300/60 shadow-sm flex items-start gap-4"
        >
          <div class="w-10 h-10 rounded-xl bg-[#F59E0B]/20 text-[#D97706] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
            <app-icon name="shield-alert" size="22"></app-icon>
          </div>
          <div class="text-sm sm:text-base text-[#1B2A21] leading-relaxed">
            <strong class="font-bold text-[#B45309] block mb-1">Important Chemical Hazard Note:</strong>
            Flowers grown for worship are often treated with pesticides, and these residues can leach into the water when the flowers are dumped, posing severe risks to public health and vulnerable aquatic organisms.
          </div>
        </div>
      </div>

      <!-- Wave Transition into Deep Forest Green Impact Section -->
      <div class="relative z-10 w-full overflow-hidden leading-none select-none pointer-events-none -mb-1 mt-16 sm:mt-24">
        <svg
          viewBox="0 0 1440 70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="w-full h-8 sm:h-14 md:h-16 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 25C360 65 720 65 1080 20C1200 5 1320 5 1440 25V70H0V25Z"
            fill="#14532D"
          />
        </svg>
      </div>
    </section>
  `,
})
export class AwarenessComponent {}

