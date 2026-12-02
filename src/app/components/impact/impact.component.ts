import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FirebaseService } from '../../services/firebase.service';
import { IconComponent } from '../icon/icon.component';
import { BotanicalArtComponent } from '../botanical-art/botanical-art.component';

@Component({
  selector: 'app-impact',
  standalone: true,
  imports: [CommonModule, IconComponent, BotanicalArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="impact"
      class="relative py-20 sm:py-28 bg-gradient-to-b from-[#14532D] via-[#0D381E] to-[#14532D] text-white overflow-hidden"
    >
      <!-- Decorative Botanical Accents in Deep Green Section -->
      <div class="absolute top-12 right-6 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="marigold" className="w-52 h-52" [sway]="true"></app-botanical-art>
      </div>
      <div class="absolute bottom-20 left-4 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="lotus" className="w-48 h-48"></app-botanical-art>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- ================= Part A: The Scale of the Problem ================= -->
        <div class="max-w-3xl mx-auto text-center mb-16">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-600/40 text-amber-300 text-xs font-bold uppercase tracking-widest mb-4 shadow-sm backdrop-blur-sm">
            <app-icon name="marigold" size="14" className="text-[#F59E0B]"></app-icon>
            <span>Environmental Impact & Scale</span>
          </div>
          <h2 id="impact-heading" class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
            The <span class="bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#F97316] bg-clip-text text-transparent">Scale</span> of the Problem
          </h2>
          <p class="mt-4 text-base sm:text-lg text-emerald-100/85 leading-relaxed">
            Understanding documented floral waste generation and verified real-world circular recycling models.
          </p>
        </div>

        <!-- Four Glass-Style Impact Cards with Marigold Numbers -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <!-- Card 1: 8M tonnes (estimate) -->
          <div
            id="impact-card-national"
            class="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 flex flex-col justify-between shadow-xl shadow-black/20 hover:-translate-y-1.5 hover:bg-white/15 hover:border-amber-400/40 transition-all duration-300"
          >
            <div>
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  estimate
                </span>
                <div class="w-9 h-9 rounded-xl bg-white/15 text-[#F59E0B] flex items-center justify-center border border-white/20">
                  <app-icon name="waves" size="20"></app-icon>
                </div>
              </div>
              <div class="font-display text-4xl sm:text-5xl font-bold text-[#F59E0B] tracking-tight mb-2">
                ~8M
                <span class="text-xs font-sans font-medium text-emerald-200 block uppercase tracking-wider mt-1">tonnes / year</span>
              </div>
              <p class="text-sm text-emerald-50/85 leading-relaxed mt-3">
                Estimated floral waste dumped into India's rivers, lakes, and other water bodies.
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-white/10 text-[11px] text-emerald-200/70 font-medium">
              National Environmental Estimate
            </div>
          </div>

          <!-- Card 2: 5-6 tonnes per day (Mahakaleshwar Temple) -->
          <div
            id="impact-card-temple"
            class="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 flex flex-col justify-between shadow-xl shadow-black/20 hover:-translate-y-1.5 hover:bg-white/15 hover:border-amber-400/40 transition-all duration-300"
          >
            <div>
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-emerald-200 border border-white/20">
                  single temple
                </span>
                <div class="w-9 h-9 rounded-xl bg-white/15 text-[#F59E0B] flex items-center justify-center border border-white/20">
                  <app-icon name="temple" size="20"></app-icon>
                </div>
              </div>
              <div class="font-display text-4xl sm:text-5xl font-bold text-[#F59E0B] tracking-tight mb-2">
                5-6
                <span class="text-xs font-sans font-medium text-emerald-200 block uppercase tracking-wider mt-1">tonnes / day</span>
              </div>
              <p class="text-sm text-emerald-50/85 leading-relaxed mt-3">
                Floral waste produced by a single major temple (Mahakaleshwar Temple, Ujjain).
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-white/10 text-[11px] text-emerald-200/70 font-medium">
              Reported Local Temple Generation
            </div>
          </div>

          <!-- Card 3: 21+ tonnes per week (Kanpur social enterprise) -->
          <div
            id="impact-card-recycling"
            class="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 flex flex-col justify-between shadow-xl shadow-black/20 hover:-translate-y-1.5 hover:bg-white/15 hover:border-amber-400/40 transition-all duration-300"
          >
            <div>
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                  proven model
                </span>
                <div class="w-9 h-9 rounded-xl bg-white/15 text-[#F59E0B] flex items-center justify-center border border-white/20">
                  <app-icon name="recycle" size="20"></app-icon>
                </div>
              </div>
              <div class="font-display text-4xl sm:text-5xl font-bold text-[#F59E0B] tracking-tight mb-2">
                21+
                <span class="text-xs font-sans font-medium text-emerald-200 block uppercase tracking-wider mt-1">tonnes / week</span>
              </div>
              <p class="text-sm text-emerald-50/85 leading-relaxed mt-3">
                Floral waste collected and recycled by one Kanpur-based social enterprise, showing that recycling works at scale.
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-white/10 text-[11px] text-emerald-200/70 font-medium">
              Demonstrated Social Enterprise Scale
            </div>
          </div>

          <!-- Card 4: Live count total registered members on EcoPuja (from database) -->
          <div
            id="impact-card-live"
            class="rounded-2xl bg-gradient-to-br from-white/15 to-emerald-900/40 backdrop-blur-md border border-amber-400/50 p-6 flex flex-col justify-between shadow-xl shadow-black/25 hover:-translate-y-1.5 hover:border-amber-400 transition-all duration-300 ring-1 ring-amber-400/30"
          >
            <div>
              <div class="flex items-center justify-between mb-4">
                <span class="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white shadow-xs">
                  <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                  live database
                </span>
                <div class="w-9 h-9 rounded-xl bg-white/20 text-white flex items-center justify-center border border-white/20">
                  <app-icon name="user" size="20"></app-icon>
                </div>
              </div>
              <div class="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight mb-2">
                {{ firebaseService.realMembersCount() }}
                <span class="text-xs font-sans font-medium text-amber-200 block uppercase tracking-wider mt-1">registered members</span>
              </div>
              <p class="text-sm text-emerald-50/90 leading-relaxed mt-3">
                Total registered members on EcoPuja (temples + households + vendors), read directly from the live database.
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-white/15 text-[11px] text-amber-300 font-medium flex items-center justify-between">
              <span>Real-Time Sync</span>
              <span class="flex items-center gap-1">
                <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
                Firestore Active
              </span>
            </div>
          </div>

        </div>

        <!-- Footnote Under Cards -->
        <p id="impact-footnote" class="mt-6 text-xs text-center text-emerald-200/70 italic max-w-2xl mx-auto">
          National figures are widely cited estimates and vary by source. Local examples are as reported by the organisations and media covering them.
        </p>

        <!-- ================= Part B: EcoPuja Community Progress ================= -->
        <div class="mt-20 pt-16 border-t border-white/15">
          <div class="max-w-3xl mx-auto text-center mb-12">
            <h3 id="progress-heading" class="font-display text-2xl sm:text-3xl font-bold text-white">
              EcoPuja <span class="bg-gradient-to-r from-[#F59E0B] to-[#F97316] bg-clip-text text-transparent">Community Progress</span>
            </h3>
            <p class="mt-2 text-sm sm:text-base text-emerald-100/80">
              Live metrics from Firestore tracking real community adoption against our first-year pilot targets.
            </p>
            @if (firebaseService.realMembersCount() === 0) {
              <div class="mt-3 inline-block px-4 py-1.5 rounded-full bg-emerald-950/60 border border-amber-400/40 text-xs font-medium text-amber-200 shadow-xs">
                We're just getting started - be one of the first to join.
              </div>
            }
          </div>

          <!-- Exactly Three Progress Bars Grid: Temples (5), Households (25), Vendors (5) -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            
            <!-- Progress Item 1: Temples -->
            <div class="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 hover:border-amber-400/30 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-white/15 text-[#F59E0B] flex items-center justify-center border border-white/15">
                      <app-icon name="temple" size="18"></app-icon>
                    </div>
                    <div>
                      <h4 class="text-sm font-semibold text-white">Temples registered</h4>
                      <span class="text-xs text-emerald-200/70">Pilot target: {{ firebaseService.TARGET_TEMPLES }} temples</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-baseline justify-between mt-2">
                  <div class="text-2xl font-bold text-[#F59E0B]">
                    {{ firebaseService.realTemplesCount() }}
                    <span class="text-xs text-emerald-200/70 font-normal"> / {{ firebaseService.TARGET_TEMPLES }}</span>
                  </div>
                  <span class="text-xs font-bold text-amber-300">{{ templePct() }}%</span>
                </div>
              </div>
              <div class="w-full h-3.5 bg-black/40 rounded-full overflow-hidden mt-4 p-0.5 border border-emerald-950">
                <div
                  class="h-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] rounded-full transition-all duration-700 ease-out shadow-xs"
                  [style.width.%]="templeBarWidth()"
                ></div>
              </div>
            </div>

            <!-- Progress Item 2: Households -->
            <div class="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 hover:border-amber-400/30 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-white/15 text-[#F59E0B] flex items-center justify-center border border-white/15">
                      <app-icon name="household" size="18"></app-icon>
                    </div>
                    <div>
                      <h4 class="text-sm font-semibold text-white">Households registered</h4>
                      <span class="text-xs text-emerald-200/70">Pilot target: {{ firebaseService.TARGET_HOUSEHOLDS }} households</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-baseline justify-between mt-2">
                  <div class="text-2xl font-bold text-[#F59E0B]">
                    {{ firebaseService.realHouseholdsCount() }}
                    <span class="text-xs text-emerald-200/70 font-normal"> / {{ firebaseService.TARGET_HOUSEHOLDS }}</span>
                  </div>
                  <span class="text-xs font-bold text-amber-300">{{ householdPct() }}%</span>
                </div>
              </div>
              <div class="w-full h-3.5 bg-black/40 rounded-full overflow-hidden mt-4 p-0.5 border border-emerald-950">
                <div
                  class="h-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] rounded-full transition-all duration-700 ease-out shadow-xs"
                  [style.width.%]="householdBarWidth()"
                ></div>
              </div>
            </div>

            <!-- Progress Item 3: Vendors -->
            <div class="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 hover:border-amber-400/30 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-white/15 text-[#F59E0B] flex items-center justify-center border border-white/15">
                      <app-icon name="vendor" size="18"></app-icon>
                    </div>
                    <div>
                      <h4 class="text-sm font-semibold text-white">Vendors registered</h4>
                      <span class="text-xs text-emerald-200/70">Pilot target: {{ firebaseService.TARGET_VENDORS }} vendors</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-baseline justify-between mt-2">
                  <div class="text-2xl font-bold text-[#F59E0B]">
                    {{ firebaseService.realVendorsCount() }}
                    <span class="text-xs text-emerald-200/70 font-normal"> / {{ firebaseService.TARGET_VENDORS }}</span>
                  </div>
                  <span class="text-xs font-bold text-amber-300">{{ vendorPct() }}%</span>
                </div>
              </div>
              <div class="w-full h-3.5 bg-black/40 rounded-full overflow-hidden mt-4 p-0.5 border border-emerald-950">
                <div
                  class="h-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] rounded-full transition-all duration-700 ease-out shadow-xs"
                  [style.width.%]="vendorBarWidth()"
                ></div>
              </div>
            </div>

          </div>

          <!-- Employment Sentence -->
          <div
            id="impact-employment-statement"
            class="mt-12 max-w-3xl mx-auto p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center shadow-lg"
          >
            <p class="text-sm sm:text-base text-emerald-50 font-medium leading-relaxed">
              Turning flowers into products creates livelihood opportunities for local collectors and artisans, especially women's self-help groups.
            </p>
          </div>

        </div>

      </div>

      <!-- Wave Transition into Warm Peach / Cream Reuse Ideas Section -->
      <div class="relative z-10 w-full overflow-hidden leading-none select-none pointer-events-none -mb-1 mt-16 sm:mt-24">
        <svg
          viewBox="0 0 1440 75"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="w-full h-8 sm:h-14 md:h-16 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 35C320 -5 540 65 880 20C1160 -15 1320 45 1440 25V75H0V35Z"
            fill="#FFF5EB"
          />
        </svg>
      </div>
    </section>
  `,
})
export class ImpactComponent {
  public firebaseService = inject(FirebaseService);

  public templePct = computed(() => {
    const count = this.firebaseService.realTemplesCount();
    const val = (count / this.firebaseService.TARGET_TEMPLES) * 100;
    return Math.min(Math.round(val), 100);
  });
  public templeBarWidth = computed(() => Math.min(this.templePct(), 100));

  public householdPct = computed(() => {
    const count = this.firebaseService.realHouseholdsCount();
    const val = (count / this.firebaseService.TARGET_HOUSEHOLDS) * 100;
    return Math.min(Math.round(val), 100);
  });
  public householdBarWidth = computed(() => Math.min(this.householdPct(), 100));

  public vendorPct = computed(() => {
    const count = this.firebaseService.realVendorsCount();
    const val = (count / this.firebaseService.TARGET_VENDORS) * 100;
    return Math.min(Math.round(val), 100);
  });
  public vendorBarWidth = computed(() => Math.min(this.vendorPct(), 100));
}
