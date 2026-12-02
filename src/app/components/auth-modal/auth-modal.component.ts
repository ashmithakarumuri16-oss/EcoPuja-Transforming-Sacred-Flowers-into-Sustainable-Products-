import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FirebaseService } from '../../services/firebase.service';
import { PoojaFrequency, UserRole, UserProfile, VendorBusinessType } from '../../models/models';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      id="member-portal-modal"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      (keydown.escape)="closeModal.emit()"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <!-- Backdrop button for accessible dismissal -->
      <button
        type="button"
        aria-label="Close portal modal backdrop"
        (click)="closeModal.emit()"
        class="fixed inset-0 bg-[#0F291E]/70 backdrop-blur-xs cursor-default w-full h-full border-0"
      ></button>

      <!-- Modal Card -->
      <div
        id="member-portal-modal-card"
        class="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FFF9EF] rounded-3xl shadow-2xl border border-amber-200/80 p-6 sm:p-8"
      >
        <!-- Close Button -->
        <button
          id="auth-modal-close-btn"
          type="button"
          (click)="closeModal.emit()"
          class="absolute top-5 right-5 w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <app-icon name="x" size="18"></app-icon>
        </button>

        <!-- Header -->
        <div class="flex items-center gap-3 mb-6">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#14532D] to-[#2E8B57] text-white flex items-center justify-center shadow-md">
            <app-icon name="flower" size="22"></app-icon>
          </div>
          <div>
            <h2 class="font-display text-2xl font-bold text-[#14532D]">
              EcoPuja Member Portal
            </h2>
            <p class="text-xs text-stone-500">
              Single unified access for Temples, Households, and Partner Vendors
            </p>
          </div>
        </div>

        <!-- Success Screen after Signup (only shown after Firestore read-back succeeds) -->
        @if (isSubmittedSuccess()) {
          <div id="signup-thankyou-view" class="py-6 space-y-5">
            <div class="text-center space-y-3">
              <div class="w-16 h-16 rounded-full bg-emerald-100 text-[#14532D] flex items-center justify-center mx-auto shadow-sm">
                <app-icon name="check-circle" size="36"></app-icon>
              </div>
              <h3 class="font-display text-3xl font-bold text-[#14532D]">
                Thank you for joining EcoPuja
              </h3>
              <p class="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                Your listing is saved and verified in Firestore. Opening your Member Profile...
              </p>
            </div>

            @if (registeredProfile(); as saved) {
              <div class="bg-white rounded-2xl border border-emerald-200/80 p-4 sm:p-5 text-left text-xs space-y-2 shadow-xs">
                <div class="flex items-center justify-between gap-2 pb-2 border-b border-stone-100">
                  <span class="font-display text-base font-bold text-[#14532D]">{{ saved.fullName }}</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#14532D] font-bold uppercase text-[10px]">
                    {{ saved.role }}
                  </span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-stone-700">
                  <div><span class="text-stone-400">Email:</span> <span class="font-medium">{{ saved.email }}</span></div>
                  <div><span class="text-stone-400">Phone:</span> <span class="font-medium">{{ saved.phone }}</span></div>
                  <div><span class="text-stone-400">Location:</span> <span class="font-medium">{{ saved.area ? saved.area + ', ' : '' }}{{ saved.city }}, {{ saved.state }}</span></div>
                  <div><span class="text-stone-400">Address:</span> <span class="font-medium">{{ saved.address }}</span></div>
                  @if (saved.businessType) {
                    <div><span class="text-stone-400">Business Category:</span> <span class="font-medium">{{ saved.businessType }}</span></div>
                  }
                  @if (saved.poojaFrequency) {
                    <div><span class="text-stone-400">Pooja Frequency:</span> <span class="font-medium">{{ saved.poojaFrequency }}</span></div>
                  }
                  @if (saved.contactPerson) {
                    <div><span class="text-stone-400">Contact Person:</span> <span class="font-medium">{{ saved.contactPerson }}</span></div>
                  }
                  <div>
                    <span class="text-stone-400">Flower Estimate:</span>
                    <span class="font-semibold text-[#14532D]">
                      {{ saved.kgEstimate }} kg / {{ saved.role === 'household' ? 'week' : 'day' }}
                    </span>
                  </div>
                </div>
              </div>
            }

            <div class="pt-2 text-center">
              <button
                id="portal-goto-dashboard-btn"
                type="button"
                (click)="onCompleteSuccess()"
                class="px-8 py-3 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white font-semibold text-sm hover:shadow-lg transition-all cursor-pointer shadow-md"
              >
                Go to Member Profile
              </button>
            </div>
          </div>
        } @else if (needsProfileRetry()) {
          <!-- Complete your profile screen (keeps user signed in if saveMemberProfile failed) -->
          <div id="complete-profile-retry-view" class="py-4 space-y-5">
            <div class="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <app-icon name="alert-triangle" size="22" className="text-amber-700 shrink-0 mt-0.5"></app-icon>
              <div>
                <h3 class="font-display text-xl font-bold text-[#14532D]">
                  Complete your profile
                </h3>
                <p class="text-xs text-stone-700 mt-1 leading-relaxed">
                  Your account (<span class="font-semibold">{{ firebaseService.currentUser()?.email || email }}</span>) is signed in, but your profile documents have not been saved to Firestore yet. Please retry saving so your account is never left without its listing.
                </p>
              </div>
            </div>

            @if (retrySaveError()) {
              <div id="complete-profile-error" class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 break-words">
                <p class="font-semibold mb-0.5">Could not save profile to Firestore:</p>
                <p>{{ retrySaveError() }}</p>
              </div>
            }

            <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              <div class="flex items-center gap-2">
                <button
                  id="retry-edit-details-btn"
                  type="button"
                  (click)="returnToEditDetails()"
                  [disabled]="isLoading()"
                  class="px-4 py-2.5 rounded-full border border-stone-300 bg-white text-stone-700 text-xs font-semibold hover:bg-stone-50 cursor-pointer disabled:opacity-50"
                >
                  Edit Details
                </button>
                <button
                  id="retry-signout-btn"
                  type="button"
                  (click)="handleRetrySignOut()"
                  [disabled]="isLoading()"
                  class="px-4 py-2.5 rounded-full border border-stone-300 bg-white text-stone-600 text-xs font-semibold hover:bg-stone-50 cursor-pointer disabled:opacity-50"
                >
                  Sign Out
                </button>
              </div>
              <button
                id="retry-save-profile-btn"
                type="button"
                (click)="handleRetrySaveProfile()"
                [disabled]="isLoading()"
                class="px-7 py-3 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white font-semibold text-sm hover:shadow-lg transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                @if (isLoading()) {
                  <span>Retrying Save...</span>
                } @else {
                  <span>Retry</span>
                }
              </button>
            </div>
          </div>
        } @else {
          <!-- Mode Selector (Sign In vs Sign Up) -->
          <div class="flex rounded-xl bg-amber-100/60 p-1 mb-6 border border-amber-200/50">
            <button
              id="auth-mode-signin-tab"
              type="button"
              (click)="switchMode('signin')"
              class="flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer"
              [ngClass]="{
                'bg-white text-[#14532D] shadow-xs': mode() === 'signin',
                'text-stone-600 hover:text-stone-900': mode() !== 'signin'
              }"
            >
              Sign In
            </button>
            <button
              id="auth-mode-signup-tab"
              type="button"
              (click)="switchMode('signup')"
              class="flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer"
              [ngClass]="{
                'bg-white text-[#14532D] shadow-xs': mode() === 'signup',
                'text-stone-600 hover:text-stone-900': mode() !== 'signup'
              }"
            >
              New Registration (3 Steps)
            </button>
          </div>

          <!-- ================= SIGN IN FORM ================= -->
          @if (mode() === 'signin') {
            <div class="space-y-4">
              <!-- One-Click Google Sign In -->
              <button
                id="signin-google-btn"
                type="button"
                (click)="handleGoogleSignIn()"
                [disabled]="isLoading()"
                class="w-full py-3 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-sm flex items-center justify-center gap-3 transition-all cursor-pointer shadow-xs disabled:opacity-50"
              >
                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
                <span>Continue with Google</span>
              </button>

              <div class="relative flex items-center justify-center my-3">
                <div class="border-t border-amber-200/60 w-full"></div>
                <span class="bg-[#FFF9EF] px-3 text-xs text-stone-400 shrink-0">or sign in with email</span>
                <div class="border-t border-amber-200/60 w-full"></div>
              </div>

              <form (ngSubmit)="handleSignIn()" class="space-y-4">
                <div>
                  <label for="signin-email" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    Registered Email
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    [(ngModel)]="signInEmail"
                    name="signInEmail"
                    required
                    placeholder="name@example.com"
                    class="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                  />
                </div>

                <div>
                  <div class="flex items-center justify-between mb-1">
                    <label for="signin-password" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
                      Password
                    </label>
                    <button
                      id="signin-forgot-btn"
                      type="button"
                      (click)="handleForgotPassword()"
                      class="text-xs text-[#14532D] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    id="signin-password"
                    type="password"
                    [(ngModel)]="signInPassword"
                    name="signInPassword"
                    required
                    placeholder="••••••••"
                    class="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                  />
                </div>

                @if (authError()) {
                  <div class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                    <p class="font-medium">{{ authError() }}</p>
                  </div>
                }

                @if (resetSuccessMessage()) {
                  <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    {{ resetSuccessMessage() }}
                  </div>
                }

                <button
                  id="signin-submit-btn"
                  type="submit"
                  [disabled]="isLoading()"
                  class="w-full py-3.5 px-4 rounded-xl bg-[#14532D] text-white font-semibold text-sm hover:bg-[#2E8B57] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  @if (isLoading()) {
                    <span>Signing in...</span>
                  } @else {
                    <span>Sign In to Member Portal</span>
                    <app-icon name="arrow-right" size="16"></app-icon>
                  }
                </button>

                <div class="pt-3 text-center text-xs text-stone-500">
                  Don't have an account yet?
                  <button
                    type="button"
                    (click)="switchMode('signup')"
                    class="font-semibold text-[#14532D] underline ml-1 cursor-pointer"
                  >
                    Register here
                  </button>
                </div>
              </form>
            </div>
          }

          <!-- ================= SIGN UP 3-STEP FORM ================= -->
          @if (mode() === 'signup') {
            <div>
              <!-- 3-Step Progress Indicator -->
              <div class="mb-6">
                <div class="flex items-center justify-between text-xs font-semibold text-stone-600 mb-2">
                  <span [ngClass]="step() >= 1 ? 'text-[#14532D] font-bold' : ''">1. Choose Role</span>
                  <span [ngClass]="step() >= 2 ? 'text-[#14532D] font-bold' : ''">2. Common Details</span>
                  <span [ngClass]="step() >= 3 ? 'text-[#14532D] font-bold' : ''">3. Role Profile</span>
                </div>
                <div class="w-full h-2 bg-amber-200/50 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] transition-all duration-300 rounded-full"
                    [style.width]="(step() / 3) * 100 + '%'"
                  ></div>
                </div>
              </div>

              @if (infoMessage()) {
                <div class="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  {{ infoMessage() }}
                </div>
              }

              <!-- STEP 1: Choose Role -->
              @if (step() === 1) {
                <div class="space-y-4">
                  <h3 class="text-sm font-semibold text-stone-800">
                    Step 1: Select your member registration role
                  </h3>

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <!-- Role: Temple -->
                    <button
                      id="signup-role-temple"
                      type="button"
                      (click)="selectedRole = 'temple'"
                      class="p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between"
                      [ngClass]="{
                        'border-[#14532D] bg-[#E6F0E3] ring-2 ring-[#14532D]/30': selectedRole === 'temple',
                        'border-stone-200 bg-white hover:border-stone-300': selectedRole !== 'temple'
                      }"
                    >
                      <div class="w-10 h-10 rounded-xl bg-emerald-100 text-[#14532D] flex items-center justify-center mb-3">
                        <app-icon name="temple" size="20"></app-icon>
                      </div>
                      <div>
                        <span class="font-bold text-stone-900 text-sm block">Temple</span>
                        <span class="text-xs text-stone-500">Shrines, trusts & places of worship</span>
                      </div>
                    </button>

                    <!-- Role: Household -->
                    <button
                      id="signup-role-household"
                      type="button"
                      (click)="selectedRole = 'household'"
                      class="p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between"
                      [ngClass]="{
                        'border-[#14532D] bg-[#E6F0E3] ring-2 ring-[#14532D]/30': selectedRole === 'household',
                        'border-stone-200 bg-white hover:border-stone-300': selectedRole !== 'household'
                      }"
                    >
                      <div class="w-10 h-10 rounded-xl bg-amber-100 text-[#9A3412] flex items-center justify-center mb-3">
                        <app-icon name="household" size="20"></app-icon>
                      </div>
                      <div>
                        <span class="font-bold text-stone-900 text-sm block">Household</span>
                        <span class="text-xs text-stone-500">Individual devotees & residences</span>
                      </div>
                    </button>

                    <!-- Role: Vendor -->
                    <button
                      id="signup-role-vendor"
                      type="button"
                      (click)="selectedRole = 'vendor'"
                      class="p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between"
                      [ngClass]="{
                        'border-[#14532D] bg-[#E6F0E3] ring-2 ring-[#14532D]/30': selectedRole === 'vendor',
                        'border-stone-200 bg-white hover:border-stone-300': selectedRole !== 'vendor'
                      }"
                    >
                      <div class="w-10 h-10 rounded-xl bg-teal-100 text-[#0F766E] flex items-center justify-center mb-3">
                        <app-icon name="vendor" size="20"></app-icon>
                      </div>
                      <div>
                        <span class="font-bold text-stone-900 text-sm block">Vendor</span>
                        <span class="text-xs text-stone-500">Artisans, recyclers & composters</span>
                      </div>
                    </button>
                  </div>

                  <div class="pt-4 flex justify-end">
                    <button
                      id="signup-step1-next"
                      type="button"
                      (click)="goToStep2()"
                      class="px-6 py-3 rounded-full bg-[#14532D] text-white font-semibold text-sm hover:bg-[#2E8B57] flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <span>Continue to Details</span>
                      <app-icon name="arrow-right" size="16"></app-icon>
                    </button>
                  </div>
                </div>
              }

              <!-- STEP 2: Common Fields -->
              @if (step() === 2) {
                <div class="space-y-4">
                  <div class="flex items-center justify-between">
                    <h3 class="text-sm font-semibold text-stone-800">
                      Step 2: Account & contact details
                    </h3>
                    @if (isSignedInAccount()) {
                      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-[#14532D]">
                        ✓ Account Signed In
                      </span>
                    }
                  </div>

                  <!-- Quick Google Autofill Option -->
                  @if (!isSignedInAccount()) {
                    <button
                      type="button"
                      (click)="linkWithGoogle()"
                      [disabled]="isLoading()"
                      class="w-full py-2.5 px-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-xs"
                    >
                      <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                        <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                      </svg>
                      <span>Auto-fill details with Google</span>
                    </button>
                  }

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div class="sm:col-span-2">
                      <label for="signup-fullname" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                        Full Name <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="signup-fullname"
                        type="text"
                        [(ngModel)]="fullName"
                        placeholder="e.g. Anand Sharma"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                      />
                    </div>

                    <div class="sm:col-span-2">
                      <label for="signup-email" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                        Email Address <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="signup-email"
                        type="email"
                        [(ngModel)]="email"
                        placeholder="e.g. anand@example.com"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                      />
                    </div>

                    @if (!isSignedInAccount()) {
                      <div>
                        <label for="signup-password" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Password <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="signup-password"
                          type="password"
                          [(ngModel)]="password"
                          placeholder="Min 6 characters"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>

                      <div>
                        <label for="signup-confirmpass" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Confirm Password <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="signup-confirmpass"
                          type="password"
                          [(ngModel)]="confirmPassword"
                          placeholder="Repeat password"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>
                    }

                    <!-- Phone Number (Indian mobile validation) -->
                    <div class="sm:col-span-2">
                      <label for="signup-phone" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                        Indian Mobile Phone <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="signup-phone"
                        type="tel"
                        [(ngModel)]="phone"
                        placeholder="10 digits e.g. 9876543210 (or +91 9876543210)"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                      />
                      <span class="text-[11px] text-stone-500 mt-1 block">
                        Must be a 10-digit Indian mobile number (optionally with +91)
                      </span>
                    </div>

                    <div class="sm:col-span-2">
                      <label for="signup-area" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                        Area / Locality <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="signup-area"
                        type="text"
                        [(ngModel)]="area"
                        placeholder="e.g. Vadlapudi, Indiranagar"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                      />
                    </div>

                    <div>
                      <label for="signup-city" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                        City <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="signup-city"
                        type="text"
                        [(ngModel)]="city"
                        placeholder="e.g. Bengaluru"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                      />
                    </div>

                    <div>
                      <label for="signup-state" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                        State <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="signup-state"
                        type="text"
                        [(ngModel)]="state"
                        placeholder="e.g. Karnataka"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                      />
                    </div>
                  </div>

                  @if (step2Error()) {
                    <p class="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
                      {{ step2Error() }}
                    </p>
                  }

                  <div class="pt-4 flex items-center justify-between">
                    <button
                      type="button"
                      (click)="goBackToStep(1)"
                      class="px-5 py-2.5 rounded-full border border-stone-300 text-stone-600 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      id="signup-step2-next"
                      type="button"
                      (click)="goToStep3()"
                      class="px-6 py-2.5 rounded-full bg-[#14532D] text-white font-semibold text-xs hover:bg-[#2E8B57] flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <span>Next: Role Profile</span>
                      <app-icon name="arrow-right" size="14"></app-icon>
                    </button>
                  </div>
                </div>
              }

              <!-- STEP 3: Role-Specific Fields & Privacy Agreement -->
              @if (step() === 3) {
                <div class="space-y-4">
                  <div class="flex items-center justify-between">
                    <h3 class="text-sm font-semibold text-stone-800 capitalize">
                      Step 3: {{ selectedRole }} Specific Profile
                    </h3>
                    <span class="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#14532D] font-bold uppercase">
                      {{ selectedRole }}
                    </span>
                  </div>

                  <!-- ============ Temple Specific Fields ============ -->
                  @if (selectedRole === 'temple') {
                    <div class="space-y-3.5">
                      <div>
                        <label for="temple-name-input" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Temple Name <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="temple-name-input"
                          type="text"
                          [(ngModel)]="templeName"
                          placeholder="e.g. Sri Someshwara Temple"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>

                      <div>
                        <label for="temple-contact-person" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Contact Person <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="temple-contact-person"
                          type="text"
                          [(ngModel)]="contactPerson"
                          placeholder="e.g. Head Priest / Temple Trustee"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>

                      <div>
                        <label for="temple-address-input" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Full Address <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="temple-address-input"
                          type="text"
                          [(ngModel)]="address"
                          placeholder="Full temple address, street, landmark"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>

                      <div>
                        <label for="temple-waste-kg" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Approx. Flower Waste / Day (kg) <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="temple-waste-kg"
                          type="number"
                          [(ngModel)]="wastePerDayKg"
                          placeholder="e.g. 25"
                          min="1"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>
                    </div>
                  }

                  <!-- ============ Household Specific Fields ============ -->
                  @if (selectedRole === 'household') {
                    <div class="space-y-3.5">
                      <div>
                        <label for="hh-address-input" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Full Address <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="hh-address-input"
                          type="text"
                          [(ngModel)]="address"
                          placeholder="Street and area. Door number optional"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                        <span class="text-[11px] text-stone-500 mt-1 block">
                          Street and area. Door number optional
                        </span>
                      </div>

                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label for="hh-pooja-freq" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                            Frequency of Pooja <span class="text-red-500">*</span>
                          </label>
                          <select
                            id="hh-pooja-freq"
                            [(ngModel)]="poojaFrequency"
                            class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                          >
                            <option value="Daily">Daily</option>
                            <option value="Weekly">Weekly</option>
                            <option value="Occasional">Occasional</option>
                          </select>
                        </div>

                        <div>
                          <label for="hh-waste-kg" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                            Flower Waste / Week (kg) <span class="text-red-500">*</span>
                          </label>
                          <input
                            id="hh-waste-kg"
                            type="number"
                            step="0.1"
                            [(ngModel)]="wastePerWeekKg"
                            placeholder="e.g. 1.5"
                            min="0.1"
                            class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                          />
                        </div>
                      </div>
                    </div>
                  }

                  <!-- ============ Vendor Specific Fields ============ -->
                  @if (selectedRole === 'vendor') {
                    <div class="space-y-3.5">
                      <div>
                        <label for="vendor-business-name" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Business Name <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="vendor-business-name"
                          type="text"
                          [(ngModel)]="businessName"
                          placeholder="e.g. Sugandh Eco Fragrances"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>

                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label for="vendor-business-type" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                            Business Type <span class="text-red-500">*</span>
                          </label>
                          <select
                            id="vendor-business-type"
                            [(ngModel)]="businessType"
                            class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                          >
                            <option value="Agarbathi Maker">Agarbathi Maker</option>
                            <option value="Perfume Maker">Perfume Maker</option>
                            <option value="Compost Maker">Compost Maker</option>
                            <option value="Natural Dye Producer">Natural Dye Producer</option>
                            <option value="Candle Maker">Candle Maker</option>
                          </select>
                        </div>

                        <div>
                          <label for="vendor-contact-person" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                            Contact Person <span class="text-red-500">*</span>
                          </label>
                          <input
                            id="vendor-contact-person"
                            type="text"
                            [(ngModel)]="contactPerson"
                            placeholder="e.g. Unit Manager / Artisan"
                            class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                          />
                        </div>
                      </div>

                      <div>
                        <label for="vendor-address" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Business Address <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="vendor-address"
                          type="text"
                          [(ngModel)]="address"
                          placeholder="Workshop, unit, or factory address"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>

                      <div>
                        <label for="vendor-capacity-kg" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Collection Capacity in kg / day <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="vendor-capacity-kg"
                          type="number"
                          [(ngModel)]="collectionCapacityKg"
                          placeholder="e.g. 50"
                          min="1"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        />
                      </div>

                      <div>
                        <label for="vendor-description" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                          Business Description <span class="text-red-500">*</span>
                        </label>
                        <textarea
                          id="vendor-description"
                          rows="2"
                          [(ngModel)]="description"
                          placeholder="Describe your flower collection needs and upcycling process..."
                          class="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/30"
                        ></textarea>
                      </div>
                    </div>
                  }

                  <!-- Required Checkbox for Contact Visibility Agreement -->
                  <div class="pt-2">
                    <label class="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-amber-200/80 cursor-pointer shadow-xs">
                      <input
                        id="signup-terms-checkbox"
                        type="checkbox"
                        [(ngModel)]="termsAgreed"
                        class="mt-0.5 h-4 w-4 rounded text-[#14532D] focus:ring-[#2E8B57] cursor-pointer"
                      />
                      <span class="text-xs text-stone-800 leading-snug">
                        I agree that my contact details (name, phone, email and address) will be visible to authorized signed-in EcoPuja members.
                      </span>
                    </label>
                  </div>

                  @if (step3Error()) {
                    <div class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                      <p class="font-medium">{{ step3Error() }}</p>
                    </div>
                  }

                  <div class="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      (click)="goBackToStep(2)"
                      class="px-5 py-2.5 rounded-full border border-stone-300 text-stone-600 text-xs font-semibold hover:bg-stone-50 cursor-pointer order-last sm:order-first"
                    >
                      Back
                    </button>

                    <div class="flex flex-col sm:flex-row items-center gap-2">
                      <button
                        id="signup-step3-google-btn"
                        type="button"
                        (click)="handleSignUpWithGoogle()"
                        [disabled]="isLoading()"
                        class="w-full sm:w-auto px-4 py-3 rounded-full border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                          <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                        </svg>
                        <span>Register with Google</span>
                      </button>

                      <button
                        id="signup-step3-submit"
                        type="button"
                        (click)="handleSignUpSubmit()"
                        [disabled]="isLoading()"
                        class="w-full sm:w-auto px-6 py-3 rounded-full bg-[#14532D] text-white font-semibold text-sm hover:bg-[#2E8B57] transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                      >
                        @if (isLoading()) {
                          <span>Registering Member...</span>
                        } @else {
                          <span>{{ isSignedInAccount() ? 'Complete Registration' : 'Submit Registration' }}</span>
                          <app-icon name="check" size="16"></app-icon>
                        }
                      </button>
                    </div>
                  </div>
                </div>
              }

            </div>
          }
        }

      </div>
    </div>
  `,
})
export class AuthModalComponent implements OnInit, OnDestroy {
  public firebaseService = inject(FirebaseService);

  @Input() initialMode: 'signin' | 'signup' = 'signin';
  @Output() closeModal = new EventEmitter<void>();
  @Output() openDashboard = new EventEmitter<void>();

  public mode = signal<'signin' | 'signup'>('signin');
  public step = signal<1 | 2 | 3>(1);
  public isLoading = signal<boolean>(false);
  public isSubmittedSuccess = signal<boolean>(false);
  public registeredProfile = signal<UserProfile | null>(null);
  private redirectTimer: ReturnType<typeof setTimeout> | null = null;

  // Sign In Fields
  public signInEmail = '';
  public signInPassword = '';
  public authError = signal<string>('');
  public resetSuccessMessage = signal<string>('');
  public infoMessage = signal<string>('');
  public isGoogleConnected = signal<boolean>(false);
  public needsProfileRetry = signal<boolean>(false);
  public retrySaveError = signal<string>('');

  public isSignedInAccount = computed(
    () => this.isGoogleConnected() || Boolean(this.firebaseService.currentUser())
  );

  // Sign Up Common Fields
  public selectedRole: UserRole = 'temple';
  public fullName = '';
  public email = '';
  public password = '';
  public confirmPassword = '';
  public phone = '';
  public area = '';
  public city = '';
  public state = '';
  public step2Error = signal<string>('');

  // Role-Specific Fields
  public templeName = '';
  public address = '';
  public contactPerson = '';
  public wastePerDayKg: number | null = null;

  public poojaFrequency: PoojaFrequency = 'Daily';
  public wastePerWeekKg: number | null = null;

  public businessName = '';
  public businessType: VendorBusinessType = 'Agarbathi Maker';
  public description = '';
  public collectionCapacityKg: number | null = null;

  // Required Checkbox on Step 3
  public termsAgreed = false;
  public step3Error = signal<string>('');

  ngOnInit(): void {
    const existingUser = this.firebaseService.currentUser();
    const existingProfile = this.firebaseService.currentProfile();
    if (existingUser && !existingProfile) {
      this.mode.set('signup');
      this.step.set(1);
      this.fullName = existingUser.displayName || this.fullName || '';
      this.email = existingUser.email || this.email || '';
      this.isGoogleConnected.set(
        Boolean(existingUser.providerData?.some((p) => p.providerId === 'google.com'))
      );
      this.infoMessage.set(
        `Signed in as ${existingUser.email || 'your account'}. Complete the 3 steps below to save your EcoPuja profile.`
      );
      return;
    }
    this.mode.set(this.initialMode);
  }

  ngOnDestroy(): void {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
      this.redirectTimer = null;
    }
  }

  public switchMode(nextMode: 'signin' | 'signup'): void {
    this.mode.set(nextMode);
    this.authError.set('');
    this.resetSuccessMessage.set('');
    this.infoMessage.set('');
    this.step2Error.set('');
    this.step3Error.set('');
  }

  public goBackToStep(targetStep: 1 | 2): void {
    this.step2Error.set('');
    this.step3Error.set('');
    this.step.set(targetStep);
  }

  public goToStep2(): void {
    this.step2Error.set('');
    this.step3Error.set('');
    this.step.set(2);
  }

  public async linkWithGoogle(): Promise<void> {
    this.step2Error.set('');
    this.isLoading.set(true);
    try {
      const { user, profile } = await this.firebaseService.signInWithGoogle();
      if (profile) {
        this.closeModal.emit();
        this.openDashboard.emit();
        return;
      }
      if (user) {
        this.fullName = user.displayName || this.fullName || '';
        this.email = user.email || this.email || '';
        this.isGoogleConnected.set(true);
      }
    } catch (err: unknown) {
      console.error('Google account link error:', err);
      const msg = err instanceof Error ? err.message : 'Failed to connect Google account.';
      this.step2Error.set(msg);
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Validates 10-digit Indian mobile number (optionally with +91)
   */
  private isValidIndianMobile(phoneStr: string): boolean {
    const cleaned = phoneStr.replace(/[\s-]/g, '');
    return /^(?:\+91|91)?[6-9]\d{9}$/.test(cleaned);
  }

  private validateStep2Fields(requirePassword: boolean): string | null {
    if (!this.fullName.trim()) {
      return 'Please enter your full name.';
    }
    if (!this.email.trim() || !this.email.includes('@')) {
      return 'Please provide a valid email address.';
    }
    if (requirePassword) {
      if (!this.password || this.password.length < 6) {
        return 'Password must be at least 6 characters.';
      }
      if (this.password !== this.confirmPassword) {
        return 'Passwords do not match.';
      }
    }
    if (!this.phone.trim()) {
      return 'Please enter your phone number.';
    }
    if (!this.isValidIndianMobile(this.phone)) {
      return 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +91 9876543210).';
    }
    if (!this.area.trim() || !this.city.trim() || !this.state.trim()) {
      return 'Please specify your area, city, and state.';
    }
    return null;
  }

  public goToStep3(): void {
    this.step2Error.set('');
    const err = this.validateStep2Fields(!this.isSignedInAccount());
    if (err) {
      this.step2Error.set(err);
      return;
    }
    this.step.set(3);
  }

  private validateStep3Fields(): boolean {
    if (this.selectedRole === 'temple') {
      if (!this.templeName.trim()) {
        this.step3Error.set('Please provide the temple name.');
        return false;
      }
      if (!this.contactPerson.trim()) {
        this.step3Error.set('Please provide the contact person for the temple.');
        return false;
      }
      if (!this.address.trim()) {
        this.step3Error.set('Please provide the full temple address.');
        return false;
      }
      if (
        this.wastePerDayKg === null ||
        this.wastePerDayKg === undefined ||
        isNaN(Number(this.wastePerDayKg)) ||
        Number(this.wastePerDayKg) <= 0
      ) {
        this.step3Error.set('Please enter approximate flower waste per day in kg.');
        return false;
      }
    } else if (this.selectedRole === 'household') {
      if (!this.address.trim()) {
        this.step3Error.set('Please provide your residential address (Street and area).');
        return false;
      }
      if (
        this.wastePerWeekKg === null ||
        this.wastePerWeekKg === undefined ||
        isNaN(Number(this.wastePerWeekKg)) ||
        Number(this.wastePerWeekKg) <= 0
      ) {
        this.step3Error.set('Please enter approximate flower waste per week in kg.');
        return false;
      }
    } else if (this.selectedRole === 'vendor') {
      if (!this.businessName.trim()) {
        this.step3Error.set('Please provide your business or enterprise name.');
        return false;
      }
      if (!this.contactPerson.trim()) {
        this.step3Error.set('Please provide the contact person name.');
        return false;
      }
      if (!this.address.trim()) {
        this.step3Error.set('Please provide your business address.');
        return false;
      }
      if (
        this.collectionCapacityKg === null ||
        this.collectionCapacityKg === undefined ||
        isNaN(Number(this.collectionCapacityKg)) ||
        Number(this.collectionCapacityKg) <= 0
      ) {
        this.step3Error.set('Please enter collection capacity in kg per day.');
        return false;
      }
      if (!this.description.trim()) {
        this.step3Error.set('Please provide a short business description.');
        return false;
      }
    }

    if (!this.termsAgreed) {
      this.step3Error.set(
        'Please check the contact visibility agreement to complete registration.'
      );
      return false;
    }

    return true;
  }

  private buildProfilePayload(): Omit<UserProfile, 'uid'> {
    const roleName =
      this.selectedRole === 'temple'
        ? this.templeName.trim()
        : this.selectedRole === 'vendor'
        ? this.businessName.trim()
        : this.fullName.trim();

    const wasteAmount =
      this.selectedRole === 'temple'
        ? Number(this.wastePerDayKg) || 0
        : this.selectedRole === 'household'
        ? Number(this.wastePerWeekKg) || 0
        : Number(this.collectionCapacityKg) || 0;

    const payload: Omit<UserProfile, 'uid'> = {
      fullName: roleName || this.fullName.trim() || 'EcoPuja Member',
      role: this.selectedRole,
      email: this.email.trim(),
      phone: this.phone.trim(),
      area: this.area.trim(),
      city: this.city.trim(),
      state: this.state.trim(),
      address: this.address.trim(),
      kgEstimate: wasteAmount,
    };

    if (this.contactPerson.trim()) {
      payload.contactPerson = this.contactPerson.trim();
    }
    if (this.selectedRole === 'household') {
      payload.poojaFrequency = this.poojaFrequency;
    }
    if (this.selectedRole === 'vendor') {
      payload.businessType = this.businessType;
      payload.description = this.description.trim();
    }

    return payload;
  }

  private scheduleDashboardRedirect(): void {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
    }
    this.redirectTimer = setTimeout(() => {
      this.onCompleteSuccess();
    }, 1800);
  }

  public async handleSignUpSubmit(): Promise<void> {
    this.step3Error.set('');

    // a) Validate all 3 steps before creating user or saving
    const step2Err = this.validateStep2Fields(!this.isSignedInAccount());
    if (step2Err) {
      this.step3Error.set(step2Err);
      return;
    }
    if (!this.validateStep3Fields()) {
      return;
    }

    this.isLoading.set(true);

    try {
      const profileData = this.buildProfilePayload();
      let saved: UserProfile;

      if (this.isSignedInAccount()) {
        // Signed in (Google user without profile, or signed-in user completing profile)
        saved = await this.firebaseService.completeCurrentUserProfile(profileData);
      } else {
        // b) createUserWithEmailAndPassword -> c) await saveMemberProfile (with read-back)
        saved = await this.firebaseService.signUpWithEmailAndPassword(
          profileData,
          this.password,
          this.fullName.trim()
        );
      }

      // e) Only show Thank you after read-back succeeds
      this.needsProfileRetry.set(false);
      this.retrySaveError.set('');
      this.registeredProfile.set(saved);
      this.isSubmittedSuccess.set(true);
      this.scheduleDashboardRedirect();
    } catch (err: unknown) {
      console.error('Sign-up submit error:', err);
      const code = (err as { code?: string })?.code;
      const rawMsg = err instanceof Error ? err.message : String(err);
      const displayMsg = code && !rawMsg.includes(code) ? `${code}: ${rawMsg}` : rawMsg;

      // d) If user is already signed in and saveMemberProfile failed, keep user signed in on "Complete your profile" retry screen
      if (this.firebaseService.currentUser()) {
        this.retrySaveError.set(displayMsg || 'Failed to save profile to Firestore.');
        this.needsProfileRetry.set(true);
      } else {
        this.step3Error.set(displayMsg || 'Failed to create member account. Please try again.');
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  public async handleRetrySaveProfile(): Promise<void> {
    this.retrySaveError.set('');
    const step2Err = this.validateStep2Fields(false);
    if (step2Err) {
      this.retrySaveError.set(step2Err);
      return;
    }
    if (!this.validateStep3Fields()) {
      this.retrySaveError.set(this.step3Error() || 'Please complete all required fields.');
      return;
    }

    this.isLoading.set(true);
    try {
      const profileData = this.buildProfilePayload();
      const saved = await this.firebaseService.completeCurrentUserProfile(profileData);
      this.needsProfileRetry.set(false);
      this.retrySaveError.set('');
      this.registeredProfile.set(saved);
      this.isSubmittedSuccess.set(true);
      this.scheduleDashboardRedirect();
    } catch (err: unknown) {
      console.error('Retry saveMemberProfile error:', err);
      const code = (err as { code?: string })?.code;
      const rawMsg = err instanceof Error ? err.message : String(err);
      this.retrySaveError.set(code && !rawMsg.includes(code) ? `${code}: ${rawMsg}` : rawMsg);
    } finally {
      this.isLoading.set(false);
    }
  }

  public returnToEditDetails(): void {
    this.needsProfileRetry.set(false);
    this.mode.set('signup');
    this.step.set(2);
  }

  public async handleRetrySignOut(): Promise<void> {
    this.isLoading.set(true);
    try {
      await this.firebaseService.signOutUser();
      this.needsProfileRetry.set(false);
      this.retrySaveError.set('');
      this.isGoogleConnected.set(false);
      this.mode.set('signin');
    } finally {
      this.isLoading.set(false);
    }
  }

  public async handleSignUpWithGoogle(): Promise<void> {
    this.step3Error.set('');

    const step2Err = this.validateStep2Fields(false);
    if (step2Err) {
      this.step3Error.set(step2Err);
      return;
    }
    if (!this.validateStep3Fields()) {
      return;
    }

    this.isLoading.set(true);

    try {
      const profileData = this.buildProfilePayload();
      const saved = await this.firebaseService.signUpUserWithGoogle(profileData);
      this.needsProfileRetry.set(false);
      this.retrySaveError.set('');
      this.registeredProfile.set(saved);
      this.isSubmittedSuccess.set(true);
      this.scheduleDashboardRedirect();
    } catch (err: unknown) {
      console.error('Google registration error:', err);
      const code = (err as { code?: string })?.code;
      const rawMsg = err instanceof Error ? err.message : 'Failed to register with Google. Please try again.';
      const displayMsg = code && !rawMsg.includes(code) ? `${code}: ${rawMsg}` : rawMsg;

      if (this.firebaseService.currentUser()) {
        this.retrySaveError.set(displayMsg);
        this.needsProfileRetry.set(true);
      } else {
        this.step3Error.set(displayMsg);
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  public async handleSignIn(): Promise<void> {
    this.authError.set('');
    this.resetSuccessMessage.set('');

    if (!this.signInEmail.trim() || !this.signInEmail.includes('@')) {
      this.authError.set('Please enter a valid registered email address.');
      return;
    }
    if (!this.signInPassword) {
      this.authError.set('Please enter your password.');
      return;
    }

    this.isLoading.set(true);

    try {
      const profile = await this.firebaseService.signInWithEmail(
        this.signInEmail.trim(),
        this.signInPassword
      );
      if (!profile) {
        const currentUser = this.firebaseService.currentUser();
        this.fullName = currentUser?.displayName || this.fullName || '';
        this.email = currentUser?.email || this.signInEmail.trim();
        this.mode.set('signup');
        this.step.set(1);
        this.infoMessage.set(
          'You are signed in, but your profile listing has not been saved yet. Complete the 3 steps below to save your EcoPuja profile.'
        );
        return;
      }
      this.closeModal.emit();
      this.openDashboard.emit();
    } catch (err: unknown) {
      console.error('Email sign-in error:', err);
      const rawMsg = err instanceof Error ? err.message : String(err);
      this.authError.set(rawMsg || 'Invalid email or password.');
    } finally {
      this.isLoading.set(false);
    }
  }

  public async handleGoogleSignIn(): Promise<void> {
    this.authError.set('');
    this.resetSuccessMessage.set('');
    this.isLoading.set(true);

    try {
      const { user, profile } = await this.firebaseService.signInWithGoogle();
      if (!profile) {
        // Google user has no directory/{uid} document -> show 3-step form without password before saving
        this.isGoogleConnected.set(true);
        this.fullName = user.displayName || this.fullName || '';
        this.email = user.email || this.email || '';
        this.mode.set('signup');
        this.step.set(1);
        this.infoMessage.set(
          'Your Google account is connected. Choose your role and complete the 3 steps below to publish your member profile.'
        );
        return;
      }
      this.closeModal.emit();
      this.openDashboard.emit();
    } catch (err: unknown) {
      console.error('Google sign-in error:', err);
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.';
      this.authError.set(msg);
    } finally {
      this.isLoading.set(false);
    }
  }

  public async handleForgotPassword(): Promise<void> {
    this.authError.set('');
    this.resetSuccessMessage.set('');

    if (!this.signInEmail || !this.signInEmail.includes('@')) {
      this.authError.set('Please enter your email above to receive a password reset link.');
      return;
    }

    try {
      await this.firebaseService.resetPassword(this.signInEmail.trim());
      this.resetSuccessMessage.set('Password reset link sent to ' + this.signInEmail);
      this.authError.set('');
    } catch (err: unknown) {
      console.error('Password reset error:', err);
      const msg = err instanceof Error ? err.message : 'Failed to send reset email.';
      this.authError.set(msg);
    }
  }

  public onCompleteSuccess(): void {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
      this.redirectTimer = null;
    }
    this.closeModal.emit();
    this.openDashboard.emit();
  }
}
