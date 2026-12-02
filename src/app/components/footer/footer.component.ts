import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { BotanicalArtComponent } from '../botanical-art/botanical-art.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, IconComponent, BotanicalArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer id="main-footer" class="relative bg-gradient-to-b from-[#14532D] via-[#114626] to-[#0A2E19] text-[#FFF9EF]/80 pt-14 pb-12 overflow-hidden">
      <!-- Decorative Botanical Florals in Footer Background -->
      <div class="absolute -top-10 -right-10 opacity-10 pointer-events-none">
        <app-botanical-art type="lotus" className="w-64 h-64 text-[#F59E0B]"></app-botanical-art>
      </div>
      <div class="absolute bottom-4 left-4 opacity-10 pointer-events-none">
        <app-botanical-art type="jasmine" className="w-48 h-48 text-[#FFF9EF]"></app-botanical-art>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-emerald-500/20">
          
          <!-- Column 1: Brand & Short About EcoPuja Line -->
          <div class="md:col-span-7 space-y-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-white flex items-center justify-center shadow-md">
                <app-icon name="flower" size="20"></app-icon>
              </div>
              <span class="font-display text-2xl font-bold tracking-tight text-[#FFF9EF]">
                Eco<span class="bg-gradient-to-r from-[#F59E0B] to-[#F97316] bg-clip-text text-transparent">Puja</span>
              </span>
            </div>
            <p class="text-sm text-[#FFF9EF]/80 leading-relaxed max-w-lg">
              EcoPuja is an eco-friendly platform that reduces water pollution caused by dumping used temple flowers in rivers and lakes. We educate communities and connect temples, households, and vendors who turn flowers into sustainable products.
            </p>
            <div class="text-xs text-[#F59E0B] font-semibold flex items-center gap-1.5">
              <app-icon name="leaf" size="14"></app-icon>
              <span>Protect nature while preserving sacred devotional traditions.</span>
            </div>
          </div>

          <!-- Column 2: Quick Links (Home, Awareness, Environmental Impact, Reuse Ideas, Community, About) -->
          <div class="md:col-span-5 space-y-3">
            <h4 class="text-xs uppercase tracking-widest font-extrabold text-[#F59E0B] mb-3">
              Quick Links
            </h4>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <a href="#home" (click)="scrollTo($event, 'home')" class="hover:text-[#F59E0B] transition-colors flex items-center gap-1.5">
                <span class="text-[#F59E0B]/50 text-xs">›</span>
                <span>Home</span>
              </a>
              <a href="#awareness" (click)="scrollTo($event, 'awareness')" class="hover:text-[#F59E0B] transition-colors flex items-center gap-1.5">
                <span class="text-[#F59E0B]/50 text-xs">›</span>
                <span>Awareness</span>
              </a>
              <a href="#impact" (click)="scrollTo($event, 'impact')" class="hover:text-[#F59E0B] transition-colors flex items-center gap-1.5">
                <span class="text-[#F59E0B]/50 text-xs">›</span>
                <span>Impact</span>
              </a>
              <a href="#reuse-ideas" (click)="scrollTo($event, 'reuse-ideas')" class="hover:text-[#F59E0B] transition-colors flex items-center gap-1.5">
                <span class="text-[#F59E0B]/50 text-xs">›</span>
                <span>Reuse Ideas</span>
              </a>
              <a href="#community" (click)="scrollTo($event, 'community')" class="hover:text-[#F59E0B] transition-colors flex items-center gap-1.5">
                <span class="text-[#F59E0B]/50 text-xs">›</span>
                <span>Community</span>
              </a>
              <a href="#about" (click)="scrollTo($event, 'about')" class="hover:text-[#F59E0B] transition-colors flex items-center gap-1.5">
                <span class="text-[#F59E0B]/50 text-xs">›</span>
                <span>About Us</span>
              </a>
            </div>
          </div>

        </div>

        <!-- Copyright (Exact Text: © 2026 EcoPuja. All Rights Reserved.) -->
        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#FFF9EF]/60 gap-4">
          <p id="footer-copyright">
            © 2026 EcoPuja. All Rights Reserved.
          </p>
          <div class="flex items-center gap-6">
            <span>Clean Rivers & Lakes</span>
            <span>•</span>
            <span>Zero Floral River Waste</span>
            <span>•</span>
            <span>Safe Circularity</span>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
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
