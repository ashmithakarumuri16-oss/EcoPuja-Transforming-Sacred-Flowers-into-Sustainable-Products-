import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { BotanicalArtComponent } from '../botanical-art/botanical-art.component';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, IconComponent, BotanicalArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="home"
      class="relative min-h-[96vh] flex flex-col justify-between bg-[#14532D] text-white overflow-hidden pt-20"
    >
      <!-- Background Image of Sacred Flowers and Rivers with Slow Zoom -->
      <div class="absolute inset-0 z-0 overflow-hidden">
        <img
          id="hero-bg-image"
          src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=2000&q=85"
          alt="Sacred floral petals resting by tranquil river waters"
          class="w-full h-full object-cover object-center scale-105 transition-transform duration-[12000ms] ease-out hover:scale-110"
        />
        <!-- Layered Overlay: Deep green gradient from left + warm golden sunrise glow at bottom -->
        <div class="absolute inset-0 bg-gradient-to-r from-[#14532D]/95 via-[#14532D]/80 to-[#14532D]/40"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-[#F59E0B]/35 via-transparent to-[#14532D]/50"></div>
        <div class="absolute inset-0 bg-radial-at-c from-transparent via-[#14532D]/30 to-[#0F291E]/70 pointer-events-none"></div>
      </div>

      <!-- Decorative Botanical SVGs in Corners (10-25% opacity) -->
      <div class="absolute top-24 right-8 z-10 hidden md:block opacity-20 pointer-events-none">
        <app-botanical-art type="lotus" className="w-56 h-56" [sway]="true"></app-botanical-art>
      </div>
      <div class="absolute bottom-28 left-6 z-10 hidden lg:block opacity-20 pointer-events-none">
        <app-botanical-art type="jasmine" className="w-48 h-48" [sway]="true"></app-botanical-art>
      </div>

      <!-- Hero Content Container -->
      <div class="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 my-auto text-center">
        <!-- Small botanical pill badge -->
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-amber-200 text-xs sm:text-sm font-semibold tracking-wider uppercase mb-6 shadow-sm">
          <app-icon name="lotus" size="16" className="text-[#F59E0B]"></app-icon>
          <span>Sacred River Revival Initiative</span>
        </div>

        <!-- Main Heading with Fraunces & Marigold-to-Saffron Gradient Emphasis -->
        <h1
          id="hero-heading"
          class="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1] max-w-4xl mx-auto drop-shadow-sm"
        >
          EcoPuja - Transforming Sacred Flowers into
          <span class="bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#F97316] bg-clip-text text-transparent">Sustainable</span>
          Products
        </h1>

        <!-- Subheading -->
        <p
          id="hero-subheading"
          class="mt-6 sm:mt-8 text-lg sm:text-xl md:text-2xl text-emerald-100/95 font-normal leading-relaxed max-w-3xl mx-auto drop-shadow"
        >
          Together let's protect rivers, lakes, and aquatic life by reusing temple flowers responsibly.
        </p>

        <!-- Two Action Buttons -->
        <div class="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5">
          <a
            id="hero-btn-get-started"
            href="#awareness"
            (click)="scrollTo($event, 'awareness')"
            class="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white font-semibold text-base shadow-lg shadow-amber-500/30 hover:shadow-[0_0_30px_rgba(245,158,11,0.55)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            <span>Get Started</span>
            <app-icon name="arrow-right" size="18" className="group-hover:translate-x-1.5 transition-transform duration-300"></app-icon>
          </a>

          <a
            id="hero-btn-explore-reuse"
            href="#reuse-ideas"
            (click)="scrollTo($event, 'reuse-ideas')"
            class="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/40 backdrop-blur-md font-semibold text-base shadow-sm hover:shadow-lg hover:border-white/70 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            <app-icon name="leaf" size="18" className="text-amber-200 group-hover:scale-110 transition-transform duration-300"></app-icon>
            <span>Explore Reuse Ideas</span>
          </a>
        </div>
      </div>

      <!-- Smooth SVG Wave Divider transitioning into Jasmine Cream (#FFF9EF) -->
      <div class="relative z-20 w-full overflow-hidden leading-none select-none pointer-events-none -mb-1">
        <svg
          viewBox="0 0 1440 85"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="w-full h-10 sm:h-16 md:h-20 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 35C240 75 480 80 720 45C960 10 1200 5 1440 40V85H0V35Z"
            fill="#FFF9EF"
          />
        </svg>
      </div>
    </section>
  `,
})
export class HeroComponent {
  public scrollTo(event: Event, id: string): void {
    event.preventDefault();
    if (typeof document !== 'undefined') {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }
}

