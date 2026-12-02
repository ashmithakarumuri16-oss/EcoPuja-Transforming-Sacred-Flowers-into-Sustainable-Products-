import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { BotanicalArtComponent } from '../botanical-art/botanical-art.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, IconComponent, BotanicalArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="about"
      class="relative py-20 sm:py-28 bg-gradient-to-b from-[#FDE8EF]/60 via-[#FFF9EF] to-[#FFF9EF] text-[#1B2A21] overflow-hidden"
    >
      <!-- Lotus Pink Subtle Floral Accents in Background -->
      <div class="absolute top-16 right-6 hidden lg:block opacity-20 pointer-events-none">
        <app-botanical-art type="lotus" className="w-64 h-64 text-[#D9467A]" [sway]="true"></app-botanical-art>
      </div>
      <div class="absolute bottom-20 left-4 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="jasmine" className="w-48 h-48 text-[#14532D]"></app-botanical-art>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Section Header -->
        <div class="max-w-3xl mx-auto text-center mb-16">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FDE8EF] text-[#D9467A] text-xs font-bold uppercase tracking-widest ring-1 ring-[#D9467A]/20 mb-4 shadow-sm">
            <app-icon name="lotus" size="14" className="text-[#D9467A]"></app-icon>
            <span>Our Foundation</span>
          </div>
          <h2 id="about-heading" class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#14532D] tracking-tight leading-tight">
            About <span class="bg-gradient-to-r from-[#F59E0B] via-[#F97316] to-[#D9467A] bg-clip-text text-transparent">EcoPuja</span>
          </h2>
          <p class="mt-4 text-base sm:text-lg text-[#1B2A21]/80 leading-relaxed max-w-2xl mx-auto">
            EcoPuja is an initiative that bridges temples, households, and eco-friendly vendors to reduce flower waste pollution.
          </p>
        </div>

        <!-- Narrative & Core Pillars: Two-column layout with photo having organic rounded shape and warm glow -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          <!-- Text Narrative -->
          <div class="lg:col-span-6 space-y-6 text-[#1B2A21]/85 leading-relaxed text-sm sm:text-base">
            <div class="p-6 rounded-3xl bg-white/70 border border-pink-200/50 shadow-sm backdrop-blur-xs">
              <p>
                In Indian cultural traditions, fresh blossoms symbolize devotion, gratitude, and surrender. However, the custom of immersing used devotional flowers in nearby holy water bodies inadvertently introduces vast quantities of decomposing organic matter into vulnerable rivers and civic lakes.
              </p>
            </div>
            <div class="p-6 rounded-3xl bg-white/70 border border-emerald-200/50 shadow-sm backdrop-blur-xs">
              <p>
                EcoPuja offers a respectful, reverent solution. By coordinating timely collection and connecting temple custodians and daily worshippers directly with certified upcycling partners, sacred flowers never touch stagnant waters. Instead, they find renewed purpose as pure agarbathi, organic soil fertilizers, botanical extracts, and artisanal goods.
              </p>
            </div>
            <p class="text-xs sm:text-sm text-[#14532D] font-medium px-4">
              We operate as a community facilitator, ensuring seamless transparency without altering the sanctity of daily devotional rituals.
            </p>
          </div>

          <!-- Visual Illustration with organic rounded shape & warm glow -->
          <div class="lg:col-span-6">
            <div class="relative group">
              <!-- Warm Glow behind Image -->
              <div class="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-r from-[#F59E0B]/25 via-[#D9467A]/20 to-[#2E8B57]/25 blur-xl group-hover:blur-2xl transition-all opacity-80 pointer-events-none"></div>

              <div class="relative rounded-[2rem] overflow-hidden shadow-2xl border border-amber-200/60 bg-white">
                <img
                  src="https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=80"
                  alt="Colorful freshly plucked puja marigold flowers"
                  class="w-full h-80 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0F291E]/85 via-black/20 to-transparent flex items-end p-6 sm:p-8">
                  <div class="text-white">
                    <span class="text-xs uppercase tracking-widest font-bold text-amber-300 block mb-1">Tradition Meets Sustainability</span>
                    <p class="text-sm font-light text-stone-100">Honoring religious heritage while fiercely protecting freshwater ecosystems.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Mission & Vision Cards side-by-side with marigold and leaf-green accent headers -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          
          <!-- Mission Card: Leaf-Green Accent Header -->
          <div
            id="about-mission-card"
            class="eco-card bg-white p-8 sm:p-10 rounded-3xl border border-emerald-200/70 shadow-[0_10px_25px_-5px_rgba(20,83,45,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div class="w-14 h-14 rounded-2xl bg-[#E6F0E3] text-[#14532D] flex items-center justify-center mb-6 shadow-sm ring-1 ring-emerald-300/50">
                <app-icon name="shield-alert" size="26"></app-icon>
              </div>
              <span class="text-xs uppercase tracking-widest font-extrabold text-[#2E8B57] block mb-2">Our Mission</span>
              <h3 class="font-display text-2xl font-bold text-[#14532D] mb-3 leading-snug">
                Protect nature while preserving traditions.
              </h3>
              <p class="text-sm text-[#1B2A21]/75 leading-relaxed">
                Empowering communities to honor devotion without compromising our sacred rivers, lakes, and freshwater life.
              </p>
            </div>
          </div>

          <!-- Vision Card: Marigold Accent Header -->
          <div
            id="about-vision-card"
            class="eco-card bg-white p-8 sm:p-10 rounded-3xl border border-amber-200/70 shadow-[0_10px_25px_-5px_rgba(245,158,11,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div class="w-14 h-14 rounded-2xl bg-[#FFE7CC] text-[#9A3412] flex items-center justify-center mb-6 shadow-sm ring-1 ring-orange-300/50">
                <app-icon name="flower" size="26"></app-icon>
              </div>
              <span class="text-xs uppercase tracking-widest font-extrabold text-[#F59E0B] block mb-2">Our Vision</span>
              <h3 class="font-display text-2xl font-bold text-[#14532D] mb-3 leading-snug">
                A future where every sacred flower gets a second life.
              </h3>
              <p class="text-sm text-[#1B2A21]/75 leading-relaxed">
                Building an ecosystem where zero ceremonial blossoms are discarded into waterways, creating dignified artisan livelihoods across the nation.
              </p>
            </div>
          </div>

        </div>

      </div>

      <!-- Wave Transition into Deep Forest Green (#14532D) Footer -->
      <div class="relative z-10 w-full overflow-hidden leading-none select-none pointer-events-none -mb-1 mt-16 sm:mt-24">
        <svg
          viewBox="0 0 1440 70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="w-full h-8 sm:h-14 md:h-16 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 20C320 60 700 10 1040 50C1220 70 1350 30 1440 20V70H0V20Z"
            fill="#14532D"
          />
        </svg>
      </div>

    </section>
  `,
})
export class AboutComponent {}

