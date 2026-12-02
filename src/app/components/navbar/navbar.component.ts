import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FirebaseService } from '../../services/firebase.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      id="main-navbar"
      class="fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300"
      [ngClass]="{
        'bg-white/90 backdrop-blur-md border-b border-amber-100/70 shadow-sm py-2.5': isScrolled(),
        'bg-gradient-to-b from-[#14532D]/70 via-[#14532D]/30 to-transparent border-transparent py-4 text-white': !isScrolled()
      }"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <!-- Logo -->
        <a
          id="nav-logo"
          href="#home"
          (click)="scrollTo($event, 'home')"
          class="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
        >
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#14532D] to-[#2E8B57] text-white flex items-center justify-center shadow-md ring-2 ring-[#F59E0B]/50 group-hover:scale-105 transition-transform duration-300">
            <app-icon name="lotus" size="22" className="text-[#F59E0B]"></app-icon>
          </div>
          <div class="flex flex-col">
            <span class="font-display text-2xl font-bold tracking-tight" [ngClass]="isScrolled() ? 'text-[#14532D]' : 'text-white'">
              Eco<span class="bg-gradient-to-r from-[#F59E0B] to-[#F97316] bg-clip-text text-transparent">Puja</span>
            </span>
            <span class="text-[10px] tracking-widest uppercase font-semibold -mt-1" [ngClass]="isScrolled() ? 'text-stone-500' : 'text-emerald-100/90'">
              Sacred Flower Circularity
            </span>
          </div>
        </a>

        <!-- Desktop Navigation Links (Home, Awareness, Environmental Impact, Reuse Ideas, Community, About) -->
        <nav id="desktop-nav-links" class="hidden lg:flex items-center gap-1 xl:gap-1.5 text-sm font-medium">
          @for (item of navItems; track item.id) {
            <a
              [id]="'nav-link-' + item.id"
              [href]="'#' + item.id"
              (click)="scrollTo($event, item.id)"
              class="relative px-3.5 py-2 rounded-full transition-all duration-200 cursor-pointer"
              [ngClass]="{
                'font-bold text-[#14532D] after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-0.5 after:bg-[#F59E0B] after:rounded-full': activeSection() === item.id && isScrolled(),
                'font-bold text-white after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-0.5 after:bg-[#F59E0B] after:rounded-full': activeSection() === item.id && !isScrolled(),
                'text-stone-700 hover:text-[#14532D] hover:bg-amber-50/60': activeSection() !== item.id && isScrolled(),
                'text-white/85 hover:text-white hover:bg-white/10': activeSection() !== item.id && !isScrolled()
              }"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <!-- Right Side: Member Portal Button / User Badge -->
        <div class="hidden sm:flex items-center gap-3">
          @if (firebaseService.isAuthenticated()) {
            <!-- Signed In: Show Name & Dashboard trigger -->
            <button
              id="nav-member-portal-btn-logged"
              type="button"
              (click)="openPortal.emit('dashboard')"
              class="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#14532D] to-[#2E8B57] text-white text-sm font-semibold hover:shadow-md hover:shadow-emerald-900/20 active:scale-95 transition-all duration-300 border border-emerald-600/40 cursor-pointer"
            >
              <div class="w-6 h-6 rounded-full bg-[#F59E0B]/30 flex items-center justify-center text-xs text-[#F59E0B]">
                <app-icon name="user" size="14"></app-icon>
              </div>
              <span class="max-w-[140px] truncate">
                {{ userDisplayName() }}
              </span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-[#F59E0B] text-[#14532D] uppercase font-bold tracking-wider text-[10px]">
                {{ roleBadge() }}
              </span>
            </button>
          } @else {
            <!-- Signed Out: Sign In button with Marigold-Saffron Gradient -->
            <button
              id="nav-member-portal-btn"
              type="button"
              (click)="openPortal.emit('signin')"
              class="group flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-sm font-semibold shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-orange-500/30 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <app-icon name="user" size="16" className="text-white group-hover:scale-110 transition-transform"></app-icon>
              <span>Member Portal</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-white/25 text-white font-medium">Sign In</span>
            </button>
          }
        </div>

        <!-- Mobile Menu Toggle Button -->
        <div class="flex lg:hidden items-center gap-2">
          @if (firebaseService.isAuthenticated()) {
            <button
              id="mobile-portal-badge"
              type="button"
              (click)="openPortal.emit('dashboard')"
              class="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-xs font-semibold shadow-sm"
            >
              {{ userDisplayName() }}
            </button>
          }
          <button
            id="mobile-menu-toggle-btn"
            type="button"
            (click)="isMobileOpen.set(!isMobileOpen())"
            aria-label="Toggle navigation menu"
            class="p-2 rounded-xl transition-colors focus:outline-none"
            [ngClass]="isScrolled() ? 'text-[#14532D] hover:bg-amber-50' : 'text-white hover:bg-white/15'"
          >
            <app-icon [name]="isMobileOpen() ? 'x' : 'filter'" size="22"></app-icon>
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown Menu -->
      @if (isMobileOpen()) {
        <div id="mobile-nav-menu" class="lg:hidden border-t border-amber-100 bg-[#FFF9EF]/98 backdrop-blur-xl px-4 pt-3 pb-6 space-y-1 shadow-xl">
          @for (item of navItems; track item.id) {
            <a
              [href]="'#' + item.id"
              (click)="scrollTo($event, item.id); isMobileOpen.set(false)"
              class="block px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors"
              [ngClass]="{
                'text-[#14532D] font-bold bg-[#E6F0E3]': activeSection() === item.id,
                'text-[#1B2A21] hover:bg-amber-50': activeSection() !== item.id
              }"
            >
              {{ item.label }}
            </a>
          }

          <div class="pt-4 border-t border-amber-200/60 mt-2">
            @if (firebaseService.isAuthenticated()) {
              <button
                type="button"
                (click)="openPortal.emit('dashboard'); isMobileOpen.set(false)"
                class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#14532D] to-[#2E8B57] text-white font-semibold text-sm shadow-md"
              >
                <app-icon name="user" size="18"></app-icon>
                <span>Portal: {{ userDisplayName() }} ({{ roleBadge() }})</span>
              </button>
            } @else {
              <button
                type="button"
                (click)="openPortal.emit('signin'); isMobileOpen.set(false)"
                class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white font-semibold text-sm shadow-md shadow-orange-500/25"
              >
                <app-icon name="user" size="18"></app-icon>
                <span>Member Portal (Sign In)</span>
              </button>
            }
          </div>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  public firebaseService = inject(FirebaseService);

  @Input() activeSection = signal<string>('home');
  @Output() openPortal = new EventEmitter<'signin' | 'signup' | 'dashboard'>();

  public isScrolled = signal<boolean>(false);
  public isMobileOpen = signal<boolean>(false);

  // Exact navigation items per requirement: Home, Awareness, Environmental Impact, Reuse Ideas, Community, About
  public navItems = [
    { id: 'home', label: 'Home' },
    { id: 'awareness', label: 'Awareness' },
    { id: 'impact', label: 'Environmental Impact' },
    { id: 'reuse-ideas', label: 'Reuse Ideas' },
    { id: 'community', label: 'Community' },
    { id: 'about', label: 'About' },
  ];

  public userDisplayName(): string {
    const prof = this.firebaseService.currentProfile();
    if (prof && prof.fullName && prof.fullName.trim() && prof.fullName !== 'Member') {
      return prof.fullName;
    }
    const user = this.firebaseService.activeUser();
    if (user?.displayName && user.displayName.trim()) {
      return user.displayName;
    }
    return 'Member';
  }

  public roleBadge(): string {
    const role = this.firebaseService.currentProfile()?.role;
    if (role === 'temple') return 'Temple';
    if (role === 'household') return 'Household';
    if (role === 'vendor') return 'Vendor';
    return 'Member';
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (typeof window !== 'undefined') {
      this.isScrolled.set(window.scrollY > 20);
    }
  }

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
