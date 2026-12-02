import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  OnInit,
  Output,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FirebaseService } from '../../services/firebase.service';
import { PoojaFrequency, UserProfile, VendorBusinessType } from '../../models/models';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      id="member-dashboard-modal"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      (keydown.escape)="closeDashboard.emit()"
      class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <!-- Accessible Dismissal Backdrop -->
      <button
        type="button"
        aria-label="Close dashboard backdrop"
        (click)="closeDashboard.emit()"
        class="fixed inset-0 bg-[#0F291E]/75 backdrop-blur-xs cursor-default w-full h-full border-0"
      ></button>

      <!-- Dashboard Modal Shell: One simple page, NO sidebar, NO tabs -->
      <div
        id="member-dashboard-container"
        class="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FFF9EF] rounded-3xl shadow-2xl border border-amber-200/90 p-6 sm:p-8"
      >
        <!-- Top Bar with Return to Website & Close button -->
        <div class="flex items-center justify-between pb-6 border-b border-amber-200/70 mb-6">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#14532D] to-[#2E8B57] text-white flex items-center justify-center shadow-md">
              <app-icon name="flower" size="22"></app-icon>
            </div>
            <div>
              <span class="font-display text-2xl font-bold text-[#14532D] block leading-tight">
                EcoPuja Member Profile
              </span>
              <p class="text-xs text-stone-500">
                Manage your directory listing and contact details
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              id="dash-top-return-btn"
              type="button"
              (click)="closeDashboard.emit()"
              class="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold cursor-pointer transition-colors shadow-xs"
            >
              <app-icon name="arrow-right" size="14" className="rotate-180"></app-icon>
              <span>Return to Website</span>
            </button>
            <button
              id="dash-top-close-btn"
              type="button"
              (click)="closeDashboard.emit()"
              class="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close dashboard"
            >
              <app-icon name="x" size="18"></app-icon>
            </button>
          </div>
        </div>

        @if (firebaseService.isAuthLoading()) {
          <div class="py-16 text-center text-stone-500 text-sm">
            <div class="w-8 h-8 border-3 border-[#14532D] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <span>Loading member profile...</span>
          </div>
        } @else {
          <!-- Member Header: Real full name (never blank, never email prefix) + Role badge (Temple, Household, Vendor) -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-[#14532D] to-[#1E5D38] text-white mb-6 shadow-lg relative overflow-hidden">
            <div class="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-[#FFF9EF] text-xs font-bold uppercase tracking-wider mb-2 backdrop-blur-xs">
                  <app-icon [name]="roleIcon()" size="14"></app-icon>
                  <span>{{ memberRoleLabel() }}</span>
                </div>
                <h2 id="member-portal-name" class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#FFF9EF]">
                  {{ memberRealFullName() }}
                </h2>
                <p class="text-xs text-emerald-100/90 mt-1 flex items-center gap-2">
                  <span>{{ profile()?.email || userEmail() }}</span>
                  <span>•</span>
                  <span>{{ profile()?.area ? profile()?.area + ', ' : '' }}{{ profile()?.city || 'Local Area' }}, {{ profile()?.state || 'India' }}</span>
                </p>
              </div>

              <!-- Top Action Buttons -->
              <div class="flex items-center gap-2 shrink-0">
                @if (!isEditing()) {
                  <button
                    id="member-edit-profile-btn"
                    type="button"
                    (click)="startEditing()"
                    class="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-xs font-bold hover:shadow-md cursor-pointer transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <app-icon name="user" size="14"></app-icon>
                    <span>Edit Profile</span>
                  </button>
                }
                <button
                  id="member-signout-btn"
                  type="button"
                  (click)="handleSignOut()"
                  class="px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          <!-- Role-specific contact visibility privacy note -->
          <div class="p-4 rounded-xl bg-amber-50/90 border border-amber-200/80 text-xs text-stone-800 flex items-center gap-2.5 mb-6">
            <app-icon name="lock" size="16" className="text-amber-700 shrink-0"></app-icon>
            <span id="member-privacy-note" class="font-medium">
              {{ privacyNote() }}
            </span>
          </div>

          <!-- Registration Success Banner -->
          @if (firebaseService.justRegisteredBanner()) {
            <div
              id="dashboard-registration-success-banner"
              class="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900 mb-6 flex items-center justify-between gap-3 shadow-xs"
            >
              <div class="flex items-center gap-2.5">
                <app-icon name="check-circle" size="18" className="text-[#14532D] shrink-0"></app-icon>
                <div>
                  <span class="font-bold text-sm text-[#14532D] block">Registration Successful!</span>
                  <span>Your listing is now saved and live in the EcoPuja Community Directory.</span>
                </div>
              </div>
              <button
                type="button"
                (click)="firebaseService.justRegisteredBanner.set(false)"
                class="underline font-bold shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          }

          <!-- Success / Error Alerts -->
          @if (saveMessage()) {
            <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 mb-6 flex items-center justify-between">
              <span>{{ saveMessage() }}</span>
              <button type="button" (click)="saveMessage.set('')" class="underline font-bold">Dismiss</button>
            </div>
          }
          @if (errorMessage()) {
            <div class="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 mb-6 flex items-center justify-between">
              <span>{{ errorMessage() }}</span>
              <button type="button" (click)="errorMessage.set('')" class="underline font-bold">Dismiss</button>
            </div>
          }

          <!-- ================= READ-ONLY PROFILE VIEW ================= -->
          @if (!isEditing()) {
            <div class="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-7 shadow-xs space-y-5">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                
                <!-- Full Name / Entity Name -->
                <div>
                  <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                    {{ profile()?.role === 'temple' ? 'Temple Name' : profile()?.role === 'vendor' ? 'Business Name' : 'Full Name' }}
                  </span>
                  <span class="font-semibold text-stone-900 text-base">
                    {{ memberRealFullName() }}
                  </span>
                </div>

                <!-- Role -->
                <div>
                  <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                    Member Role
                  </span>
                  <span class="inline-block px-3 py-0.5 rounded-full bg-emerald-100 text-[#14532D] text-xs font-bold uppercase">
                    {{ memberRoleLabel() }}
                  </span>
                </div>

                <!-- Phone -->
                <div>
                  <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                    Phone Number
                  </span>
                  <a [href]="'tel:' + profile()?.phone" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1.5">
                    <app-icon name="phone" size="14"></app-icon>
                    <span>{{ profile()?.phone || 'Not provided' }}</span>
                  </a>
                </div>

                <!-- Email -->
                <div>
                  <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                    Email Address
                  </span>
                  <a [href]="'mailto:' + profile()?.email" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1.5">
                    <app-icon name="mail" size="14"></app-icon>
                    <span>{{ profile()?.email || userEmail() }}</span>
                  </a>
                </div>

                <!-- Area / Locality -->
                <div>
                  <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                    Area / Locality
                  </span>
                  <span class="text-stone-800 font-medium">
                    {{ profile()?.area || '—' }}
                  </span>
                </div>

                <!-- City & State -->
                <div>
                  <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                    City & State
                  </span>
                  <span class="text-stone-800 font-medium">
                    {{ profile()?.city || '—' }}, {{ profile()?.state || '—' }}
                  </span>
                </div>

                <!-- Full Address -->
                <div>
                  <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                    Full Address
                  </span>
                  <span class="text-stone-800 font-medium">
                    {{ profile()?.address || '—' }}
                  </span>
                </div>

                <!-- Contact Person (Temples & Vendors) -->
                @if (profile()?.role === 'temple' || profile()?.role === 'vendor') {
                  <div>
                    <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                      Contact Person
                    </span>
                    <span class="text-stone-800 font-medium">
                      {{ profile()?.contactPerson || '—' }}
                    </span>
                  </div>
                }

                <!-- Role specific details -->
                @if (profile()?.role === 'temple') {
                  <div>
                    <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                      Approx. Flower Waste / Day
                    </span>
                    <span class="text-stone-900 font-bold">
                      {{ profile()?.kgEstimate || 0 }} kg per day
                    </span>
                  </div>
                }

                @if (profile()?.role === 'household') {
                  <div>
                    <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                      Pooja Frequency
                    </span>
                    <span class="text-stone-800 font-medium">
                      {{ profile()?.poojaFrequency || 'Daily' }}
                    </span>
                  </div>
                  <div>
                    <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                      Approx. Flower Waste / Week
                    </span>
                    <span class="text-stone-900 font-bold">
                      {{ profile()?.kgEstimate || 0 }} kg per week
                    </span>
                  </div>
                }

                @if (profile()?.role === 'vendor') {
                  <div>
                    <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                      Business Type
                    </span>
                    <span class="text-stone-800 font-medium">
                      {{ profile()?.businessType || 'Eco Recycler' }}
                    </span>
                  </div>
                  <div>
                    <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                      Collection Capacity
                    </span>
                    <span class="text-stone-900 font-bold">
                      Can collect up to {{ profile()?.kgEstimate || 0 }} kg per day
                    </span>
                  </div>
                  <div class="sm:col-span-2">
                    <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
                      Business Description
                    </span>
                    <p class="text-stone-700 leading-relaxed text-xs sm:text-sm">
                      {{ profile()?.description || '—' }}
                    </p>
                  </div>
                }

              </div>

              <div class="pt-5 border-t border-stone-100 flex items-center justify-between">
                <button
                  type="button"
                  (click)="startEditing()"
                  class="px-6 py-2.5 rounded-full bg-[#14532D] text-white text-xs font-bold hover:bg-[#2E8B57] cursor-pointer transition-colors shadow-sm"
                >
                  Edit Profile Details
                </button>
                <button
                  type="button"
                  (click)="closeDashboard.emit()"
                  class="text-xs text-stone-500 hover:text-stone-800 font-medium cursor-pointer"
                >
                  Return to Website
                </button>
              </div>
            </div>
          }

          <!-- ================= EDITABLE FORM VIEW ================= -->
          @if (isEditing()) {
            <form (ngSubmit)="saveChanges()" class="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-7 shadow-xs space-y-4">
              <h3 class="font-display text-lg font-bold text-[#14532D] mb-4">
                Edit Member Profile Details
              </h3>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- Name -->
                <div class="sm:col-span-2">
                  <label for="edit-name" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    {{ profile()?.role === 'temple' ? 'Temple Name' : profile()?.role === 'vendor' ? 'Business Name' : 'Full Name' }} <span class="text-red-500">*</span>
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    [(ngModel)]="formFullName"
                    name="formFullName"
                    required
                    class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                  />
                </div>

                <!-- Phone (Indian validation) -->
                <div>
                  <label for="edit-phone" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    Indian Mobile Phone <span class="text-red-500">*</span>
                  </label>
                  <input
                    id="edit-phone"
                    type="tel"
                    [(ngModel)]="formPhone"
                    name="formPhone"
                    required
                    placeholder="10 digits e.g. 9876543210"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                  />
                </div>

                <!-- Contact Person (if applicable) -->
                @if (profile()?.role === 'temple' || profile()?.role === 'vendor') {
                  <div>
                    <label for="edit-contact-person" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                      Contact Person
                    </label>
                    <input
                      id="edit-contact-person"
                      type="text"
                      [(ngModel)]="formContactPerson"
                      name="formContactPerson"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                    />
                  </div>
                }

                <!-- Area / Locality -->
                <div class="sm:col-span-2">
                  <label for="edit-area" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    Area / Locality <span class="text-red-500">*</span>
                  </label>
                  <input
                    id="edit-area"
                    type="text"
                    [(ngModel)]="formArea"
                    name="formArea"
                    required
                    placeholder="e.g. Vadlapudi, Indiranagar"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                  />
                </div>

                <!-- City -->
                <div>
                  <label for="edit-city" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    City <span class="text-red-500">*</span>
                  </label>
                  <input
                    id="edit-city"
                    type="text"
                    [(ngModel)]="formCity"
                    name="formCity"
                    required
                    class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                  />
                </div>

                <!-- State -->
                <div>
                  <label for="edit-state" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    State <span class="text-red-500">*</span>
                  </label>
                  <input
                    id="edit-state"
                    type="text"
                    [(ngModel)]="formState"
                    name="formState"
                    required
                    class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                  />
                </div>

                <!-- Address -->
                <div class="sm:col-span-2">
                  <label for="edit-address" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    Full Address <span class="text-red-500">*</span>
                  </label>
                  <input
                    id="edit-address"
                    type="text"
                    [(ngModel)]="formAddress"
                    name="formAddress"
                    required
                    class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                  />
                </div>

                <!-- Role specific fields -->
                @if (profile()?.role === 'temple') {
                  <div class="sm:col-span-2">
                    <label for="edit-waste-day" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                      Approx. Flower Waste / Day (kg) <span class="text-red-500">*</span>
                    </label>
                    <input
                      id="edit-waste-day"
                      type="number"
                      min="1"
                      [(ngModel)]="formKgEstimate"
                      name="formKgEstimate"
                      required
                      class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                    />
                  </div>
                }

                @if (profile()?.role === 'household') {
                  <div>
                    <label for="edit-pooja-freq" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                      Pooja Frequency
                    </label>
                    <select
                      id="edit-pooja-freq"
                      [(ngModel)]="formPoojaFrequency"
                      name="formPoojaFrequency"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                    >
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Occasional">Occasional</option>
                    </select>
                  </div>
                  <div>
                    <label for="edit-waste-week" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                      Flower Waste / Week (kg) <span class="text-red-500">*</span>
                    </label>
                    <input
                      id="edit-waste-week"
                      type="number"
                      step="0.1"
                      min="0.1"
                      [(ngModel)]="formKgEstimate"
                      name="formKgEstimate"
                      required
                      class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                    />
                  </div>
                }

                @if (profile()?.role === 'vendor') {
                  <div>
                    <label for="edit-biz-type" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                      Business Type
                    </label>
                    <select
                      id="edit-biz-type"
                      [(ngModel)]="formBusinessType"
                      name="formBusinessType"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                    >
                      <option value="Agarbathi Maker">Agarbathi Maker</option>
                      <option value="Perfume Maker">Perfume Maker</option>
                      <option value="Compost Maker">Compost Maker</option>
                      <option value="Natural Dye Producer">Natural Dye Producer</option>
                      <option value="Candle Maker">Candle Maker</option>
                    </select>
                  </div>
                  <div>
                    <label for="edit-capacity" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                      Collection Capacity in kg / day <span class="text-red-500">*</span>
                    </label>
                    <input
                      id="edit-capacity"
                      type="number"
                      min="1"
                      [(ngModel)]="formKgEstimate"
                      name="formKgEstimate"
                      required
                      class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                    />
                  </div>
                  <div class="sm:col-span-2">
                    <label for="edit-desc" class="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                      Description <span class="text-red-500">*</span>
                    </label>
                    <textarea
                      id="edit-desc"
                      rows="3"
                      [(ngModel)]="formDescription"
                      name="formDescription"
                      required
                      class="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-sm focus:ring-2 focus:ring-[#2E8B57]/30"
                    ></textarea>
                  </div>
                }
              </div>

              <div class="mt-6 pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  (click)="cancelEditing()"
                  class="px-5 py-2.5 rounded-full border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="dash-save-btn"
                  type="submit"
                  [disabled]="isSaving()"
                  class="px-7 py-2.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-xs font-bold hover:shadow-md cursor-pointer disabled:opacity-50 transition-all shadow-sm"
                >
                  @if (isSaving()) {
                    <span>Saving...</span>
                  } @else {
                    <span>Save Changes</span>
                  }
                </button>
              </div>
            </form>
          }

          <!-- ================= DELETE ACCOUNT SECTION ================= -->
          <div class="mt-8 pt-6 border-t border-stone-200/80">
            @if (!showDeleteConfirm()) {
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-red-50/50 border border-red-200/60">
                <div>
                  <h4 class="text-xs font-bold text-red-900 uppercase tracking-wider mb-0.5">
                    Delete Listing & Account
                  </h4>
                  <p class="text-xs text-stone-600">
                    Permanently remove your directory listing and delete your login credentials from EcoPuja.
                  </p>
                </div>
                <button
                  id="delete-account-trigger-btn"
                  type="button"
                  (click)="showDeleteConfirm.set(true)"
                  class="px-4 py-2 rounded-xl border border-red-300 text-red-700 text-xs font-bold hover:bg-red-100/60 transition-colors cursor-pointer shrink-0"
                >
                  Delete my account and listing
                </button>
              </div>
            } @else {
              <div class="p-5 rounded-2xl bg-red-50 border border-red-300 space-y-3">
                <div class="flex items-start gap-2.5">
                  <app-icon name="alert-triangle" size="20" className="text-red-600 shrink-0 mt-0.5"></app-icon>
                  <div>
                    <h4 class="text-sm font-bold text-red-900">Are you sure you want to delete your account?</h4>
                    <p class="text-xs text-red-800 mt-1 leading-relaxed">
                      This action is permanent and cannot be undone. Both your public directory listing and your member contact records will be completely deleted.
                    </p>
                  </div>
                </div>

                <div class="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    (click)="showDeleteConfirm.set(false)"
                    class="px-4 py-2 rounded-full border border-stone-300 bg-white text-stone-700 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="confirm-delete-account-btn"
                    type="button"
                    (click)="confirmDeleteAccount()"
                    [disabled]="isDeleting()"
                    class="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors shadow-xs"
                  >
                    @if (isDeleting()) {
                      <span>Deleting...</span>
                    } @else {
                      <span>Yes, Delete Account & Listing</span>
                    }
                  </button>
                </div>
              </div>
            }
          </div>

          <!-- Bottom Return to Website button on mobile -->
          <div class="mt-8 text-center sm:hidden">
            <button
              type="button"
              (click)="closeDashboard.emit()"
              class="w-full py-3 rounded-full border border-stone-300 bg-white text-stone-700 text-xs font-semibold cursor-pointer shadow-xs"
            >
              Return to Website
            </button>
          </div>
        }

      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  public firebaseService = inject(FirebaseService);

  @Output() closeDashboard = new EventEmitter<void>();

  public profile = this.firebaseService.currentProfile;
  public currentUser = this.firebaseService.activeUser;

  public isEditing = signal<boolean>(false);
  public isSaving = signal<boolean>(false);
  public isDeleting = signal<boolean>(false);
  public showDeleteConfirm = signal<boolean>(false);
  public saveMessage = signal<string>('');
  public errorMessage = signal<string>('');

  // Edit form state
  public formFullName = '';
  public formPhone = '';
  public formArea = '';
  public formCity = '';
  public formState = '';
  public formAddress = '';
  public formContactPerson = '';
  public formKgEstimate: number | null = null;
  public formPoojaFrequency: PoojaFrequency = 'Daily';
  public formBusinessType: VendorBusinessType = 'Agarbathi Maker';
  public formDescription = '';

  ngOnInit(): void {
    this.syncFormFields();
  }

  public userEmail(): string {
    return this.currentUser()?.email || '';
  }

  public memberRoleLabel(): string {
    const role = this.profile()?.role;
    if (role === 'temple') return 'Temple';
    if (role === 'household') return 'Household';
    if (role === 'vendor') return 'Vendor';
    return 'Household';
  }

  public roleIcon(): string {
    const role = this.profile()?.role;
    if (role === 'temple') return 'temple';
    if (role === 'vendor') return 'vendor';
    return 'household';
  }

  public privacyNote(): string {
    const role = this.profile()?.role;
    if (role === 'temple') {
      return 'Your contact details are visible to signed-in households and vendors.';
    }
    if (role === 'vendor') {
      return 'Your contact details are visible to signed-in temples and households.';
    }
    return 'Your contact details are visible only to signed-in vendors.';
  }

  /**
   * The member's real full name: never the email prefix, never blank.
   */
  public memberRealFullName(): string {
    const p = this.profile();
    if (p?.fullName && p.fullName.trim() && p.fullName !== 'Member') {
      return p.fullName.trim();
    }
    const user = this.currentUser();
    if (user?.displayName && user.displayName.trim()) {
      return user.displayName.trim();
    }
    return 'EcoPuja Member';
  }

  public startEditing(): void {
    this.syncFormFields();
    this.saveMessage.set('');
    this.errorMessage.set('');
    this.isEditing.set(true);
  }

  public cancelEditing(): void {
    this.isEditing.set(false);
    this.saveMessage.set('');
    this.errorMessage.set('');
  }

  private syncFormFields(): void {
    const p = this.profile();
    if (!p) return;
    this.formFullName = p.fullName || '';
    this.formPhone = p.phone || '';
    this.formArea = p.area || '';
    this.formCity = p.city || '';
    this.formState = p.state || '';
    this.formAddress = p.address || '';
    this.formContactPerson = p.contactPerson || '';
    this.formKgEstimate = p.kgEstimate ?? null;
    this.formPoojaFrequency = p.poojaFrequency || 'Daily';
    this.formBusinessType = p.businessType || 'Agarbathi Maker';
    this.formDescription = p.description || '';
  }

  private isValidIndianMobile(phoneStr: string): boolean {
    const cleaned = phoneStr.replace(/[\s-]/g, '');
    return /^(?:\+91|91)?[6-9]\d{9}$/.test(cleaned);
  }

  public async saveChanges(): Promise<void> {
    this.errorMessage.set('');
    this.saveMessage.set('');

    if (!this.formFullName.trim()) {
      this.errorMessage.set('Name cannot be blank.');
      return;
    }
    if (!this.formPhone.trim() || !this.isValidIndianMobile(this.formPhone)) {
      this.errorMessage.set('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +91 9876543210).');
      return;
    }
    if (!this.formArea.trim() || !this.formCity.trim() || !this.formState.trim() || !this.formAddress.trim()) {
      this.errorMessage.set('Please specify area, city, state, and address.');
      return;
    }

    this.isSaving.set(true);

    try {
      const updated: Partial<UserProfile> = {
        fullName: this.formFullName.trim(),
        phone: this.formPhone.trim(),
        area: this.formArea.trim(),
        city: this.formCity.trim(),
        state: this.formState.trim(),
        address: this.formAddress.trim(),
        contactPerson: this.formContactPerson.trim() || undefined,
        kgEstimate: Number(this.formKgEstimate) || 0,
        poojaFrequency: this.formPoojaFrequency,
        businessType: this.formBusinessType,
        description: this.formDescription.trim() || undefined,
      };

      await this.firebaseService.updateUserProfile(updated);
      this.isEditing.set(false);
      this.saveMessage.set('Profile successfully updated.');
    } catch (err: unknown) {
      console.error('Dashboard profile update error:', err);
      const code = (err as { code?: string })?.code;
      const msg = err instanceof Error ? err.message : 'Failed to update profile.';
      this.errorMessage.set(code && !msg.includes(code) ? `${code}: ${msg}` : msg);
    } finally {
      this.isSaving.set(false);
    }
  }

  public async handleSignOut(): Promise<void> {
    await this.firebaseService.signOutUser();
    this.closeDashboard.emit();
  }

  public async confirmDeleteAccount(): Promise<void> {
    this.isDeleting.set(true);
    this.errorMessage.set('');

    try {
      await this.firebaseService.deleteAccountAndListing();
      this.closeDashboard.emit();
    } catch (err: unknown) {
      console.error('Dashboard delete account error:', err);
      const code = (err as { code?: string })?.code;
      const msg = err instanceof Error ? err.message : 'Failed to delete account.';
      this.errorMessage.set(code && !msg.includes(code) ? `${code}: ${msg}` : msg);
      this.showDeleteConfirm.set(false);
    } finally {
      this.isDeleting.set(false);
    }
  }
}
