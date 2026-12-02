import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FirebaseService } from '../../services/firebase.service';
import {
  DirectoryMember,
  MemberContact,
  canRoleSeeContact,
  formatHouseholdInitials,
  toTitleCase,
} from '../../models/models';
import { IconComponent } from '../icon/icon.component';
import { BotanicalArtComponent } from '../botanical-art/botanical-art.component';

type DirectoryTab = 'temples' | 'households' | 'vendors';

@Component({
  selector: 'app-community',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent, BotanicalArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="community"
      class="relative py-20 sm:py-28 bg-[#E6F0E3] text-[#1B2A21] overflow-hidden"
    >
      <!-- Corner Botanical Art -->
      <div class="absolute top-10 left-4 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="leaves" className="w-48 h-48" [sway]="true"></app-botanical-art>
      </div>
      <div class="absolute bottom-20 right-4 hidden lg:block opacity-15 pointer-events-none">
        <app-botanical-art type="lotus" className="w-44 h-44"></app-botanical-art>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <!-- Section Header -->
        <div class="max-w-3xl mx-auto text-center mb-12">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 text-[#14532D] text-xs font-bold uppercase tracking-widest ring-1 ring-[#14532D]/15 mb-4 shadow-sm backdrop-blur-xs">
            <app-icon name="marigold" size="14" className="text-[#F59E0B]"></app-icon>
            <span>Verified Network Directory</span>
          </div>
          <h2 id="community-heading" class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#14532D] tracking-tight leading-tight">
            Our <span class="bg-gradient-to-r from-[#F59E0B] to-[#F97316] bg-clip-text text-transparent">Registered Community</span>
          </h2>
          <p class="mt-4 text-base sm:text-lg text-[#1B2A21]/80 leading-relaxed">
            Connecting sacred shrines, mindful households, and artisanal upcycling vendors across India in a unified circular supply chain.
          </p>
        </div>

        <!-- Own Directory Card ("You") shown when signed in -->
        @if (ownMemberCard(); as own) {
          <div id="own-directory-card-wrapper" class="max-w-3xl mx-auto mb-10">
            <div
              id="own-directory-card"
              class="eco-card bg-white p-6 rounded-2xl border-2 border-[#2E8B57]/50 shadow-[0_8px_20px_-4px_rgba(20,83,45,0.1)]"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div class="flex items-center gap-2">
                  <div class="w-9 h-9 rounded-xl bg-emerald-100 text-[#14532D] flex items-center justify-center shrink-0">
                    <app-icon [name]="own.role" size="18"></app-icon>
                  </div>
                  <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#14532D] border border-emerald-200 capitalize">
                    {{ own.role }}
                  </span>
                  @if (own.role === 'vendor' && own.businessType) {
                    <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E6F0E3] text-[#14532D] border border-emerald-300/40">
                      {{ own.businessType }}
                    </span>
                  }
                </div>
                <span class="text-[11px] font-bold px-3 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white shadow-xs">
                  You
                </span>
              </div>

              <h3 class="font-display text-xl font-bold text-[#14532D] mb-1">
                {{ formatCardTitle(own) }}
              </h3>

              <div class="flex items-center gap-1.5 text-xs text-stone-500 mb-3">
                <app-icon name="map-pin" size="14" className="text-stone-400"></app-icon>
                <span>{{ formatLocation(own) }}</span>
              </div>

              @if (own.kgEstimate && own.kgEstimate > 0) {
                <div class="p-2.5 rounded-xl bg-[#E6F0E3]/60 border border-emerald-300/40 text-xs font-semibold text-[#14532D] mb-3">
                  {{ formatKgLine(own) }}
                </div>
              }

              @if (getContact(own.userId); as ownContact) {
                <div class="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-700">
                  @if (ownContact.fullName) {
                    <div class="flex items-center gap-2">
                      <span class="text-stone-400 font-medium shrink-0">Full Name:</span>
                      <span class="font-semibold text-stone-900">{{ ownContact.fullName }}</span>
                    </div>
                  }
                  @if (ownContact.address) {
                    <div class="flex items-start gap-2">
                      <span class="text-stone-400 font-medium shrink-0">Address:</span>
                      <span class="font-medium text-stone-900">{{ ownContact.address }}</span>
                    </div>
                  }
                  @if (ownContact.phone) {
                    <div class="flex items-center gap-2">
                      <span class="text-stone-400 font-medium shrink-0">Phone:</span>
                      <a [href]="'tel:' + ownContact.phone" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1">
                        <app-icon name="phone" size="12"></app-icon>
                        <span>{{ ownContact.phone }}</span>
                      </a>
                    </div>
                  }
                  @if (ownContact.email) {
                    <div class="flex items-center gap-2">
                      <span class="text-stone-400 font-medium shrink-0">Email:</span>
                      <a [href]="'mailto:' + ownContact.email" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1 truncate">
                        <app-icon name="mail" size="12"></app-icon>
                        <span class="truncate">{{ ownContact.email }}</span>
                      </a>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        }

        <!-- Directory Tab Navigation (Only allowed tabs shown after sign-in) -->
        <div class="flex justify-center mb-8">
          <div class="inline-flex p-1.5 rounded-full bg-white/85 border border-[#14532D]/10 shadow-sm backdrop-blur-md max-w-full overflow-x-auto">
            @if (isTabVisible('temples')) {
              <button
                id="tab-temples-btn"
                type="button"
                (click)="activeTab.set('temples')"
                class="px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-2 whitespace-nowrap cursor-pointer"
                [class]="activeTab() === 'temples'
                  ? 'bg-[#14532D] text-white shadow-md'
                  : 'text-[#1B2A21]/75 hover:text-[#14532D] hover:bg-stone-100/50'"
              >
                <app-icon name="temple" size="16"></app-icon>
                <span>Registered Temples</span>
                <span
                  class="text-xs px-2 py-0.5 rounded-full font-bold"
                  [class]="activeTab() === 'temples' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-[#14532D]'"
                >
                  {{ filteredTemples().length }}
                </span>
              </button>
            }

            @if (isTabVisible('households')) {
              <button
                id="tab-households-btn"
                type="button"
                (click)="activeTab.set('households')"
                class="px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-2 whitespace-nowrap cursor-pointer"
                [class]="activeTab() === 'households'
                  ? 'bg-[#14532D] text-white shadow-md'
                  : 'text-[#1B2A21]/75 hover:text-[#14532D] hover:bg-stone-100/50'"
              >
                <app-icon name="household" size="16"></app-icon>
                <span>Registered Households</span>
                <span
                  class="text-xs px-2 py-0.5 rounded-full font-bold"
                  [class]="activeTab() === 'households' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-[#14532D]'"
                >
                  {{ filteredHouseholds().length }}
                </span>
              </button>
            }

            @if (isTabVisible('vendors')) {
              <button
                id="tab-vendors-btn"
                type="button"
                (click)="activeTab.set('vendors')"
                class="px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-2 whitespace-nowrap cursor-pointer"
                [class]="activeTab() === 'vendors'
                  ? 'bg-[#14532D] text-white shadow-md'
                  : 'text-[#1B2A21]/75 hover:text-[#14532D] hover:bg-stone-100/50'"
              >
                <app-icon name="vendor" size="16"></app-icon>
                <span>Partner Vendors</span>
                <span
                  class="text-xs px-2 py-0.5 rounded-full font-bold"
                  [class]="activeTab() === 'vendors' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-[#14532D]'"
                >
                  {{ filteredVendors().length }}
                </span>
              </button>
            }
          </div>
        </div>

        <!-- Filter Controls: Search Box, City Filter, Vendor Business-Type Filter -->
        <div id="directory-filter-bar" class="mb-10 p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm max-w-5xl mx-auto">
          <div
            class="grid grid-cols-1 sm:grid-cols-2 gap-4"
            [class.lg:grid-cols-3]="activeTab() === 'vendors'"
          >
            <!-- Search Input -->
            <div class="relative">
              <app-icon name="search" size="16" className="absolute left-3.5 top-3.5 text-stone-400"></app-icon>
              <input
                id="directory-search-input"
                type="text"
                [ngModel]="searchQuery()"
                (ngModelChange)="searchQuery.set($event)"
                aria-label="Search directory"
                placeholder="Search by name, area, or city..."
                class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/40 focus:bg-white"
              />
            </div>

            <!-- City Filter -->
            <div>
              <select
                id="directory-city-filter"
                [ngModel]="selectedCity()"
                (ngModelChange)="selectedCity.set($event)"
                aria-label="Filter by city"
                class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/40 focus:bg-white"
              >
                <option value="">All Cities</option>
                @for (city of availableCities(); track city) {
                  <option [value]="city">{{ city }}</option>
                }
              </select>
            </div>

            <!-- Vendor Business Type Filter (shown for vendors tab) -->
            @if (activeTab() === 'vendors') {
              <div>
                <select
                  id="vendor-category-filter"
                  [ngModel]="selectedCategory()"
                  (ngModelChange)="selectedCategory.set($event)"
                  aria-label="Filter vendors by business type"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#2E8B57]/40 focus:bg-white"
                >
                  <option value="">All Business Types</option>
                  <option value="Agarbathi Maker">Agarbathi Makers</option>
                  <option value="Perfume Maker">Perfume Makers</option>
                  <option value="Compost Maker">Compost Makers</option>
                  <option value="Natural Dye Producer">Natural Dye Producers</option>
                  <option value="Candle Maker">Candle Makers</option>
                </select>
              </div>
            }
          </div>

          @if (searchQuery() || selectedCity() || (activeTab() === 'vendors' && selectedCategory())) {
            <div class="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
              <span>Active filters applied</span>
              <button
                type="button"
                (click)="resetFilters()"
                class="text-[#14532D] font-semibold underline hover:text-[#2E8B57] cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          }
        </div>

        <!-- Directory Loading / Error State -->
        @if (firebaseService.isDirectoryLoading()) {
          <div class="p-12 text-center bg-white rounded-2xl border border-stone-200 max-w-lg mx-auto">
            <div class="w-8 h-8 border-3 border-[#14532D] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p class="text-stone-600 text-sm">Loading community members...</p>
          </div>
        } @else if (firebaseService.directoryError()) {
          <div class="p-12 text-center bg-white rounded-2xl border border-red-200 max-w-lg mx-auto">
            <button
              id="directory-retry-btn"
              type="button"
              (click)="firebaseService.retryLoadDirectory()"
              class="inline-flex flex-col items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-900 cursor-pointer"
            >
              <app-icon name="alert-triangle" size="24" className="text-red-600"></app-icon>
              <span>Could not load members. Tap to retry</span>
            </button>
          </div>
        } @else {

          <!-- ================= TAB 1: Registered Temples ================= -->
          @if (activeTab() === 'temples' && isTabVisible('temples')) {
            @if (filteredTemples().length === 0) {
              <div class="p-12 text-center bg-white rounded-2xl border border-stone-200 max-w-lg mx-auto">
                <p class="text-stone-600 text-sm font-medium">No members from this area yet. Be the first to join.</p>
                @if (searchQuery() || selectedCity()) {
                  <button
                    type="button"
                    (click)="resetFilters()"
                    class="mt-3 text-xs font-semibold text-[#14532D] underline cursor-pointer"
                  >
                    Reset all filters
                  </button>
                }
              </div>
            } @else {
              <div id="temples-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                @for (temple of filteredTemples(); track temple.id) {
                  <div class="eco-card bg-white p-6 rounded-2xl border border-stone-200/80 shadow-[0_8px_20px_-4px_rgba(20,83,45,0.06)] hover:border-[#2E8B57]/60 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-2 mb-3">
                        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-100 text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-200/60">
                          <app-icon name="temple" size="20"></app-icon>
                        </div>
                        <div class="flex items-center gap-1.5">
                          @if (isOwnCard(temple.userId)) {
                            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white">
                              You
                            </span>
                          }
                          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#14532D] border border-emerald-200">
                            Temple
                          </span>
                        </div>
                      </div>

                      <!-- Temple Display Name -->
                      <h3 class="font-display text-xl font-bold text-[#14532D] mb-1.5">
                        {{ formatCardTitle(temple) }}
                      </h3>

                      <!-- Area, City and State -->
                      <div class="flex items-center gap-1.5 text-xs text-stone-500 mb-3">
                        <app-icon name="map-pin" size="14" className="text-stone-400"></app-icon>
                        <span>{{ formatLocation(temple) }}</span>
                      </div>

                      <!-- kg Estimate (if given) -->
                      @if (temple.kgEstimate && temple.kgEstimate > 0) {
                        <div class="p-3 rounded-xl bg-[#E6F0E3]/60 border border-emerald-300/40 text-xs font-semibold text-[#14532D] mb-4">
                          {{ formatKgLine(temple) }}
                        </div>
                      }

                      <!-- Contact Details / Locked Row -->
                      @if (!canSeeContactDetails(temple)) {
                        <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs text-stone-700 space-y-2">
                          <div class="flex items-center gap-1.5 text-amber-900 font-semibold">
                            <app-icon name="lock" size="14" className="text-amber-700"></app-icon>
                            <span>Sign in to view contact details</span>
                          </div>
                          @if (!isSignedIn()) {
                            <button
                              type="button"
                              (click)="openPortal.emit('signin')"
                              class="w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-xs font-bold shadow-xs hover:shadow-sm cursor-pointer transition-all"
                            >
                              Sign In
                            </button>
                          }
                        </div>
                      } @else {
                        @let contact = getContact(temple.userId);
                        <div class="pt-3 border-t border-stone-100 space-y-2 text-xs text-stone-700">
                          @if (contact?.fullName) {
                            <div class="flex items-start gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Full Name:</span>
                              <span class="font-semibold text-stone-900">{{ contact?.fullName }}</span>
                            </div>
                          }
                          @if (contact?.contactPerson) {
                            <div class="flex items-center gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Contact:</span>
                              <span class="font-medium text-stone-900">{{ contact?.contactPerson }}</span>
                            </div>
                          }
                          @if (contact?.address) {
                            <div class="flex items-start gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Address:</span>
                              <span class="font-medium text-stone-900">{{ contact?.address }}</span>
                            </div>
                          }
                          @if (contact?.phone) {
                            <div class="flex items-center gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Phone:</span>
                              <a [href]="'tel:' + contact?.phone" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1">
                                <app-icon name="phone" size="12"></app-icon>
                                <span>{{ contact?.phone }}</span>
                              </a>
                            </div>
                          }
                          @if (contact?.email) {
                            <div class="flex items-center gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Email:</span>
                              <a [href]="'mailto:' + contact?.email" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1 truncate">
                                <app-icon name="mail" size="12"></app-icon>
                                <span class="truncate">{{ contact?.email }}</span>
                              </a>
                            </div>
                          }
                        </div>
                      }

                    </div>
                  </div>
                }
              </div>
            }
          }

          <!-- ================= TAB 2: Registered Households ================= -->
          @if (activeTab() === 'households' && isTabVisible('households')) {
            @if (filteredHouseholds().length === 0) {
              <div class="p-12 text-center bg-white rounded-2xl border border-stone-200 max-w-lg mx-auto">
                <p class="text-stone-600 text-sm font-medium">No members from this area yet. Be the first to join.</p>
                @if (searchQuery() || selectedCity()) {
                  <button
                    type="button"
                    (click)="resetFilters()"
                    class="mt-3 text-xs font-semibold text-[#14532D] underline cursor-pointer"
                  >
                    Reset all filters
                  </button>
                }
              </div>
            } @else {
              <div id="households-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                @for (hh of filteredHouseholds(); track hh.id) {
                  <div class="eco-card bg-white p-6 rounded-2xl border border-stone-200/80 shadow-[0_8px_20px_-4px_rgba(20,83,45,0.06)] hover:border-[#2E8B57]/60 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-2 mb-3">
                        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-50 to-orange-100 text-[#B45309] flex items-center justify-center shrink-0 border border-amber-200/60">
                          <app-icon name="household" size="20"></app-icon>
                        </div>
                        <div class="flex items-center gap-1.5">
                          @if (isOwnCard(hh.userId)) {
                            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white">
                              You
                            </span>
                          }
                          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#14532D] border border-emerald-200">
                            Household
                          </span>
                        </div>
                      </div>

                      <!-- Household Initials & Area only on public header (e.g. "K. R., Vadlapudi") -->
                      <h3 class="font-display text-xl font-bold text-[#14532D] mb-1.5">
                        {{ formatCardTitle(hh) }}
                      </h3>

                      <!-- Area, City and State -->
                      <div class="flex items-center gap-1.5 text-xs text-stone-500 mb-3">
                        <app-icon name="map-pin" size="14" className="text-stone-400"></app-icon>
                        <span>{{ formatLocation(hh) }}</span>
                      </div>

                      <!-- kg Estimate (if given) -->
                      @if (hh.kgEstimate && hh.kgEstimate > 0) {
                        <div class="p-3 rounded-xl bg-[#FFF9EF] border border-amber-200/60 text-xs font-semibold text-[#14532D] mb-4">
                          {{ formatKgLine(hh) }}
                        </div>
                      }

                      <!-- Contact Details / Locked Row -->
                      @if (!canSeeContactDetails(hh)) {
                        <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs text-stone-700 space-y-2">
                          <div class="flex items-center gap-1.5 text-amber-900 font-semibold">
                            <app-icon name="lock" size="14" className="text-amber-700"></app-icon>
                            <span>Sign in to view contact details</span>
                          </div>
                          @if (!isSignedIn()) {
                            <button
                              type="button"
                              (click)="openPortal.emit('signin')"
                              class="w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-xs font-bold shadow-xs hover:shadow-sm cursor-pointer transition-all"
                            >
                              Sign In
                            </button>
                          }
                        </div>
                      } @else {
                        @let contact = getContact(hh.userId);
                        <div class="pt-3 border-t border-stone-100 space-y-2 text-xs text-stone-700">
                          @if (contact?.fullName) {
                            <div class="flex items-start gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Full Name:</span>
                              <span class="font-semibold text-stone-900">{{ contact?.fullName }}</span>
                            </div>
                          }
                          @if (contact?.address) {
                            <div class="flex items-start gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Address:</span>
                              <span class="font-medium text-stone-900">{{ contact?.address }}</span>
                            </div>
                          }
                          @if (contact?.phone) {
                            <div class="flex items-center gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Phone:</span>
                              <a [href]="'tel:' + contact?.phone" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1">
                                <app-icon name="phone" size="12"></app-icon>
                                <span>{{ contact?.phone }}</span>
                              </a>
                            </div>
                          }
                          @if (contact?.email) {
                            <div class="flex items-center gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Email:</span>
                              <a [href]="'mailto:' + contact?.email" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1 truncate">
                                <app-icon name="mail" size="12"></app-icon>
                                <span class="truncate">{{ contact?.email }}</span>
                              </a>
                            </div>
                          }
                        </div>
                      }

                    </div>
                  </div>
                }
              </div>
            }
          }

          <!-- ================= TAB 3: Partner Vendors ================= -->
          @if (activeTab() === 'vendors' && isTabVisible('vendors')) {
            @if (filteredVendors().length === 0) {
              <div class="p-12 text-center bg-white rounded-2xl border border-stone-200 max-w-lg mx-auto">
                <p class="text-stone-600 text-sm font-medium">No members from this area yet. Be the first to join.</p>
                @if (searchQuery() || selectedCity() || selectedCategory()) {
                  <button
                    type="button"
                    (click)="resetFilters()"
                    class="mt-3 text-xs font-semibold text-[#14532D] underline cursor-pointer"
                  >
                    Reset all filters
                  </button>
                }
              </div>
            } @else {
              <div id="vendors-grid" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                @for (vendor of filteredVendors(); track vendor.id) {
                  <div class="eco-card bg-white p-6 sm:p-7 rounded-2xl border border-stone-200/80 shadow-[0_8px_20px_-4px_rgba(20,83,45,0.06)] hover:border-[#2E8B57]/60 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <div class="flex items-center gap-2 mb-2">
                            <span class="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-[#E6F0E3] text-[#14532D] border border-emerald-300/40">
                              {{ vendor.businessType || 'Eco Recycler' }}
                            </span>
                            <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-[#14532D] border border-emerald-200">
                              Vendor
                            </span>
                          </div>
                          <h3 class="font-display text-xl font-bold text-[#14532D]">
                            {{ formatCardTitle(vendor) }}
                          </h3>
                        </div>
                        @if (isOwnCard(vendor.userId)) {
                          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white">
                            You
                          </span>
                        }
                      </div>

                      <!-- Area, City and State -->
                      <div class="flex items-center gap-1.5 text-xs text-stone-500 mb-3">
                        <app-icon name="map-pin" size="14" className="text-stone-400"></app-icon>
                        <span>{{ formatLocation(vendor) }}</span>
                      </div>

                      <!-- Collection Capacity Line (if given) -->
                      @if (vendor.kgEstimate && vendor.kgEstimate > 0) {
                        <div class="p-3 rounded-xl bg-[#FFF9EF] text-xs font-semibold text-[#14532D] flex items-center justify-between mb-4 border border-amber-200/50">
                          <span class="text-stone-600 font-medium">Capacity:</span>
                          <span>{{ formatKgLine(vendor) }}</span>
                        </div>
                      }

                      <!-- Contact Details / Locked Row -->
                      @if (!canSeeContactDetails(vendor)) {
                        <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs text-stone-700 space-y-2">
                          <div class="flex items-center gap-1.5 text-amber-900 font-semibold">
                            <app-icon name="lock" size="14" className="text-amber-700"></app-icon>
                            <span>Sign in to view contact details</span>
                          </div>
                          @if (!isSignedIn()) {
                            <button
                              type="button"
                              (click)="openPortal.emit('signin')"
                              class="w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-xs font-bold shadow-xs hover:shadow-sm cursor-pointer transition-all"
                            >
                              Sign In
                            </button>
                          }
                        </div>
                      } @else {
                        @let contact = getContact(vendor.userId);
                        <div class="pt-3 border-t border-stone-100 space-y-2 text-xs text-stone-700">
                          @if (contact?.fullName) {
                            <div class="flex items-start gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Full Name:</span>
                              <span class="font-semibold text-stone-900">{{ contact?.fullName }}</span>
                            </div>
                          }
                          @if (contact?.contactPerson) {
                            <div class="flex items-center gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Contact:</span>
                              <span class="font-medium text-stone-900">{{ contact?.contactPerson }}</span>
                            </div>
                          }
                          @if (contact?.address) {
                            <div class="flex items-start gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Address:</span>
                              <span class="font-medium text-stone-900">{{ contact?.address }}</span>
                            </div>
                          }
                          @if (contact?.phone) {
                            <div class="flex items-center gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Phone:</span>
                              <a [href]="'tel:' + contact?.phone" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1">
                                <app-icon name="phone" size="12"></app-icon>
                                <span>{{ contact?.phone }}</span>
                              </a>
                            </div>
                          }
                          @if (contact?.email) {
                            <div class="flex items-center gap-2">
                              <span class="text-stone-400 font-medium shrink-0">Email:</span>
                              <a [href]="'mailto:' + contact?.email" class="font-semibold text-[#14532D] hover:underline flex items-center gap-1 truncate">
                                <app-icon name="mail" size="12"></app-icon>
                                <span class="truncate">{{ contact?.email }}</span>
                              </a>
                            </div>
                          }
                        </div>
                      }

                    </div>
                  </div>
                }
              </div>
            }
          }

        }

        <!-- Bottom CTA: Join Network with Vibrant Gradient Card & Marigold Button -->
        <div
          id="community-join-cta"
          class="mt-20 text-center p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#14532D] via-[#1E5D38] to-[#0D381E] text-white shadow-2xl max-w-4xl mx-auto border border-emerald-500/20 relative overflow-hidden"
        >
          <div class="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#F59E0B]/10 pointer-events-none blur-2xl"></div>
          <div class="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-[#2E8B57]/20 pointer-events-none blur-2xl"></div>

          <div class="relative z-10">
            <h3 class="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              Want to be listed here? <span class="bg-gradient-to-r from-[#F59E0B] to-[#F97316] bg-clip-text text-transparent">Join the EcoPuja network</span>
            </h3>
            <p class="text-emerald-100/90 text-sm sm:text-base max-w-2xl mx-auto mb-8 leading-relaxed">
              Whether you are a temple trust managing daily blooms, a household seeking mindful disposal, or an eco-vendor in search of natural petals, register through our single Member Portal.
            </p>
            <button
              id="community-join-btn"
              type="button"
              (click)="openPortal.emit('signup')"
              class="group inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white font-semibold text-base shadow-lg shadow-amber-500/30 hover:shadow-[0_0_25px_rgba(245,158,11,0.5)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <span>Register in Member Portal</span>
              <app-icon name="arrow-right" size="18" className="group-hover:translate-x-1 transition-transform"></app-icon>
            </button>
          </div>
        </div>

      </div>

      <!-- Wave Transition into Lotus Blush (#FDE8EF) About Section -->
      <div class="relative z-10 w-full overflow-hidden leading-none select-none pointer-events-none -mb-1 mt-16 sm:mt-24">
        <svg
          viewBox="0 0 1440 70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="w-full h-8 sm:h-14 md:h-16 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 30C360 0 720 60 1080 20C1200 6 1320 6 1440 25V70H0V30Z"
            fill="#FDE8EF"
          />
        </svg>
      </div>

    </section>
  `,
})
export class CommunityComponent {
  public firebaseService = inject(FirebaseService);

  @Output() openPortal = new EventEmitter<'signin' | 'signup'>();

  public activeTab = signal<DirectoryTab>('temples');
  public searchQuery = signal<string>('');
  public selectedCity = signal<string>('');
  public selectedCategory = signal<string>('');

  public isSignedIn = computed(() => this.firebaseService.isAuthenticated());
  public currentUserRole = computed(() => this.firebaseService.currentProfile()?.role ?? null);
  public currentUid = computed(
    () => this.firebaseService.currentProfile()?.uid || this.firebaseService.activeUser()?.uid || null
  );

  // Role-gated visible tabs when signed in; all tabs shown when signed out
  public visibleTabs = computed<DirectoryTab[]>(() => {
    if (!this.isSignedIn() || !this.currentUserRole()) {
      return ['temples', 'households', 'vendors'];
    }
    switch (this.currentUserRole()) {
      case 'temple':
        return ['vendors'];
      case 'household':
        return ['temples', 'vendors'];
      case 'vendor':
        return ['temples', 'households'];
      default:
        return ['temples', 'households', 'vendors'];
    }
  });

  // Member's own card (shown with "You" badge)
  public ownMemberCard = computed<DirectoryMember | null>(() => {
    const uid = this.currentUid();
    const profile = this.firebaseService.currentProfile();
    if (!this.isSignedIn() || !uid || !profile) return null;

    const fromDir = this.firebaseService.directoryMembers().find((m) => m.userId === uid || m.id === uid);
    if (fromDir) return fromDir;

    return {
      id: uid,
      userId: uid,
      role: profile.role,
      displayName:
        profile.role === 'household'
          ? formatHouseholdInitials(profile.fullName)
          : profile.fullName,
      area: profile.area,
      city: profile.city,
      state: profile.state,
      kgEstimate: profile.kgEstimate > 0 ? profile.kgEstimate : undefined,
      poojaFrequency: profile.poojaFrequency,
      businessType: profile.businessType,
      description: profile.description,
    };
  });

  public displayTemples = computed(() =>
    this.firebaseService.directoryMembers().filter((m) => m.role === 'temple')
  );

  public displayHouseholds = computed(() =>
    this.firebaseService.directoryMembers().filter((m) => m.role === 'household')
  );

  public displayVendors = computed(() =>
    this.firebaseService.directoryMembers().filter((m) => m.role === 'vendor')
  );

  public availableCities = computed(() => {
    const list =
      this.activeTab() === 'temples'
        ? this.displayTemples()
        : this.activeTab() === 'households'
        ? this.displayHouseholds()
        : this.displayVendors();

    const cities = new Set<string>();
    list.forEach((item) => {
      if (item.city) cities.add(item.city);
    });
    return Array.from(cities).sort();
  });

  public filteredTemples = computed(() => {
    let list = this.displayTemples();
    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        (t) =>
          t.displayName.toLowerCase().includes(q) ||
          t.area.toLowerCase().includes(q) ||
          t.city.toLowerCase().includes(q) ||
          t.state.toLowerCase().includes(q)
      );
    }
    const city = this.selectedCity();
    if (city) {
      list = list.filter((t) => t.city.toLowerCase() === city.toLowerCase());
    }
    return list;
  });

  public filteredHouseholds = computed(() => {
    let list = this.displayHouseholds();
    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        (h) =>
          h.displayName.toLowerCase().includes(q) ||
          h.area.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q) ||
          h.state.toLowerCase().includes(q)
      );
    }
    const city = this.selectedCity();
    if (city) {
      list = list.filter((h) => h.city.toLowerCase() === city.toLowerCase());
    }
    return list;
  });

  public filteredVendors = computed(() => {
    let list = this.displayVendors();
    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        (v) =>
          v.displayName.toLowerCase().includes(q) ||
          v.area.toLowerCase().includes(q) ||
          v.city.toLowerCase().includes(q) ||
          v.state.toLowerCase().includes(q) ||
          (v.businessType && v.businessType.toLowerCase().includes(q))
      );
    }
    const city = this.selectedCity();
    if (city) {
      list = list.filter((v) => v.city.toLowerCase() === city.toLowerCase());
    }
    const cat = this.selectedCategory();
    if (cat) {
      list = list.filter((v) => v.businessType === cat);
    }
    return list;
  });

  constructor() {
    effect(() => {
      const allowed = this.visibleTabs();
      if (!allowed.includes(this.activeTab())) {
        this.activeTab.set(allowed[0]);
        this.selectedCity.set('');
        this.selectedCategory.set('');
      }
    });
  }

  public isTabVisible(tab: DirectoryTab): boolean {
    return this.visibleTabs().includes(tab);
  }

  public isOwnCard(userId: string): boolean {
    const uid = this.currentUid();
    return Boolean(uid && userId === uid);
  }

  public canSeeContactDetails(member: DirectoryMember): boolean {
    if (!this.isSignedIn()) return false;
    if (this.isOwnCard(member.userId)) return true;
    return canRoleSeeContact(this.currentUserRole(), member.role);
  }

  public formatCardTitle(member: DirectoryMember): string {
    if (member.role === 'household') {
      const initials = formatHouseholdInitials(member.displayName);
      const area = toTitleCase(member.area);
      return area ? `${initials}, ${area}` : initials;
    }
    return member.displayName;
  }

  public formatLocation(member: DirectoryMember): string {
    return [toTitleCase(member.area), toTitleCase(member.city), toTitleCase(member.state)]
      .filter(Boolean)
      .join(', ');
  }

  public formatKgLine(member: DirectoryMember): string {
    const kg = member.kgEstimate || 0;
    if (member.role === 'temple') return `Approx. ${kg} kg of flowers per day`;
    if (member.role === 'household') return `Approx. ${kg} kg of flowers per week`;
    return `Can collect up to ${kg} kg per day`;
  }

  public getContact(userId: string): MemberContact | undefined {
    return this.firebaseService.contactsMap()[userId];
  }

  public resetFilters(): void {
    this.searchQuery.set('');
    this.selectedCity.set('');
    this.selectedCategory.set('');
  }
}
