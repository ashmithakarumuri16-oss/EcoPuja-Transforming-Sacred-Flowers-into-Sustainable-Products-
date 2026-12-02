import { ChangeDetectionStrategy, Component, HostListener, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { HeroComponent } from './components/hero/hero.component';
import { AwarenessComponent } from './components/awareness/awareness.component';
import { ImpactComponent } from './components/impact/impact.component';
import { ReuseIdeasComponent } from './components/reuse-ideas/reuse-ideas.component';
import { CommunityComponent } from './components/community/community.component';
import { AboutComponent } from './components/about/about.component';
import { FooterComponent } from './components/footer/footer.component';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { FirebaseService } from './services/firebase.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    HeroComponent,
    AwarenessComponent,
    ImpactComponent,
    ReuseIdeasComponent,
    CommunityComponent,
    AboutComponent,
    FooterComponent,
    AuthModalComponent,
    DashboardComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  public firebaseService = inject(FirebaseService);

  public activeSection = signal<string>('home');
  public showAuthModal = signal<boolean>(false);
  public authInitialMode = signal<'signin' | 'signup'>('signin');
  public showDashboard = signal<boolean>(false);
  private promptedIncompleteUid: string | null = null;

  constructor() {
    effect(() => {
      const loading = this.firebaseService.isAuthLoading();
      const user = this.firebaseService.currentUser();
      const profile = this.firebaseService.currentProfile();

      if (!loading && user && !profile) {
        if (this.promptedIncompleteUid !== user.uid) {
          this.promptedIncompleteUid = user.uid;
          this.showDashboard.set(false);
          this.authInitialMode.set('signup');
          this.showAuthModal.set(true);
        }
      } else if (!user || profile) {
        this.promptedIncompleteUid = null;
      }
    });
  }

  public handleOpenPortal(target: 'signin' | 'signup' | 'dashboard'): void {
    if (target === 'dashboard') {
      if (this.firebaseService.isAuthenticated() && !this.firebaseService.currentProfile()) {
        this.authInitialMode.set('signup');
        this.showAuthModal.set(true);
        return;
      }
      this.showDashboard.set(true);
    } else {
      this.authInitialMode.set(target);
      this.showAuthModal.set(true);
    }
  }

  public handleOpenDashboard(): void {
    this.showAuthModal.set(false);
    this.showDashboard.set(true);
  }

  public closeAuthModal(): void {
    this.showAuthModal.set(false);
  }

  public closeDashboard(): void {
    this.showDashboard.set(false);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (typeof document === 'undefined') return;

    const sections = ['home', 'awareness', 'impact', 'reuse-ideas', 'community', 'about'];
    const scrollPosition = window.scrollY + 200;

    for (const sectionId of sections) {
      const el = document.getElementById(sectionId);
      if (el) {
        const top = el.offsetTop;
        const height = el.offsetHeight;
        if (scrollPosition >= top && scrollPosition < top + height) {
          this.activeSection.set(sectionId);
          break;
        }
      }
    }
  }
}
