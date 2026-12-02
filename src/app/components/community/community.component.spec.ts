import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { CommunityComponent } from './community.component';
import { DashboardComponent } from '../dashboard/dashboard.component';
import { AuthModalComponent } from '../auth-modal/auth-modal.component';
import { FirebaseService, ActiveUser } from '../../services/firebase.service';
import { DirectoryMember, MemberContact, UserProfile, toTitleCase } from '../../models/models';

class MockFirebaseService {
  public isAuthenticated = signal<boolean>(false);
  public isAuthLoading = signal<boolean>(false);
  public justRegisteredBanner = signal<boolean>(false);
  public currentUser = signal<{ uid: string; email?: string | null; displayName?: string | null; providerData?: { providerId: string }[] } | null>(null);
  public activeUser = signal<ActiveUser | null>(null);
  public currentProfile = signal<UserProfile | null>(null);
  public directoryMembers = signal<DirectoryMember[]>([]);
  public contactsMap = signal<Record<string, MemberContact>>({});
  public isDirectoryLoading = signal<boolean>(false);
  public directoryError = signal<string | null>(null);
  public retryCalled = 0;

  public signUpCalls: { details: Omit<UserProfile, 'uid'>; password: string; accountName?: string }[] = [];
  public completeProfileCalls: Omit<UserProfile, 'uid'>[] = [];
  public signUpImpl: (
    details: Omit<UserProfile, 'uid'>,
    password: string,
    accountName?: string
  ) => Promise<UserProfile> = async (details) => ({ uid: 'new-uid', ...details });
  public completeProfileImpl: (details: Omit<UserProfile, 'uid'>) => Promise<UserProfile> = async (details) => ({
    uid: 'curr-uid',
    ...details,
  });
  public signInWithGoogleImpl: () => Promise<{ user: unknown; profile: UserProfile | null }> = async () => ({
    user: { uid: 'google-uid', email: 'google@example.com', displayName: 'Google User', providerData: [{ providerId: 'google.com' }] },
    profile: null,
  });

  public retryLoadDirectory(): void {
    this.retryCalled += 1;
  }

  public signUpWithEmailAndPassword(
    details: Omit<UserProfile, 'uid'>,
    password: string,
    accountName?: string
  ): Promise<UserProfile> {
    this.signUpCalls.push({ details, password, accountName });
    return this.signUpImpl(details, password, accountName);
  }

  public completeCurrentUserProfile(details: Omit<UserProfile, 'uid'>): Promise<UserProfile> {
    this.completeProfileCalls.push(details);
    return this.completeProfileImpl(details);
  }

  public signInWithGoogle(): Promise<{ user: unknown; profile: UserProfile | null }> {
    return this.signInWithGoogleImpl();
  }

  public signUpUserWithGoogle(details: Omit<UserProfile, 'uid'>): Promise<UserProfile> {
    return this.completeProfileImpl(details);
  }

  public signInWithEmail(): Promise<UserProfile | null> {
    return Promise.resolve(null);
  }

  public resetPassword(): Promise<void> {
    return Promise.resolve();
  }

  public updateUserProfile(): Promise<void> {
    return Promise.resolve();
  }
  public signOutUser(): Promise<void> {
    this.currentUser.set(null);
    this.currentProfile.set(null);
    this.isAuthenticated.set(false);
    return Promise.resolve();
  }
  public deleteAccountAndListing(): Promise<void> {
    return Promise.resolve();
  }
}

const SAMPLE_MEMBERS: DirectoryMember[] = [
  {
    id: 'temple-1',
    userId: 'temple-1',
    role: 'temple',
    displayName: 'Sri Kanaka Durga Temple',
    area: 'Indrakeeladri',
    city: 'Vijayawada',
    state: 'Andhra Pradesh',
    kgEstimate: 40,
  },
  {
    id: 'hh-1',
    userId: 'hh-1',
    role: 'household',
    displayName: 'K. R.',
    area: 'Vadlapudi',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    kgEstimate: 2,
    poojaFrequency: 'Daily',
  },
  {
    id: 'vendor-1',
    userId: 'vendor-1',
    role: 'vendor',
    displayName: 'Marigold Craft Co',
    area: 'Gajuwaka',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    kgEstimate: 75,
    businessType: 'Agarbathi Maker',
  },
];

const CONTACTS_BY_UID: Record<string, MemberContact> = {
  'temple-1': {
    userId: 'temple-1',
    role: 'temple',
    fullName: 'Sri Kanaka Durga Temple',
    phone: '9876543210',
    email: 'temple1@example.com',
    address: 'Hill Road, Indrakeeladri',
    contactPerson: 'Trust Secretary',
  },
  'hh-1': {
    userId: 'hh-1',
    role: 'household',
    fullName: 'Karumuri Ramya',
    phone: '9876543211',
    email: 'ramya@example.com',
    address: '45 Lotus Street, Vadlapudi',
  },
  'vendor-1': {
    userId: 'vendor-1',
    role: 'vendor',
    fullName: 'Marigold Craft Co',
    phone: '9876543212',
    email: 'vendor1@example.com',
    address: 'Plot 9, Auto Nagar, Gajuwaka',
    contactPerson: 'Suresh',
  },
};

describe('CommunityComponent, DashboardComponent & AuthModalComponent', () => {
  let mockFirebase: MockFirebaseService;

  beforeEach(async () => {
    mockFirebase = new MockFirebaseService();
    mockFirebase.directoryMembers.set(SAMPLE_MEMBERS);

    await TestBed.configureTestingModule({
      imports: [CommunityComponent, DashboardComponent, AuthModalComponent],
      providers: [{ provide: FirebaseService, useValue: mockFirebase }],
    }).compileComponents();
  });

  it('shows all 3 tabs, household initials + area only in Title Case, and locked contact message when signed out', () => {
    const fixture = TestBed.createComponent(CommunityComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('#tab-temples-btn')).toBeTruthy();
    expect(el.querySelector('#tab-households-btn')).toBeTruthy();
    expect(el.querySelector('#tab-vendors-btn')).toBeTruthy();
    expect(el.textContent).toContain('Sign in to view contact details');
    expect(el.textContent).not.toContain('Demo');
    expect(el.textContent).not.toContain('temple1@example.com');

    fixture.componentInstance.activeTab.set('households');
    fixture.detectChanges();

    expect(el.textContent).toContain('K. R., Vadlapudi');
    expect(el.textContent).not.toContain('Karumuri Ramya');
    expect(el.textContent).not.toContain('ramya@example.com');
    expect(el.textContent).not.toContain('9876543211');

    expect(toTitleCase('  vadlapudi  ')).toBe('Vadlapudi');
    expect(toTitleCase('andhra pradesh')).toBe('Andhra Pradesh');
  });

  it('shows empty state and error retry state cleanly without fake data', () => {
    mockFirebase.directoryMembers.set([]);
    const fixture = TestBed.createComponent(CommunityComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('No members from this area yet. Be the first to join.');

    mockFirebase.directoryError.set('Network failure');
    fixture.detectChanges();
    const retryBtn = el.querySelector('#directory-retry-btn') as HTMLButtonElement | null;
    expect(retryBtn).toBeTruthy();
    expect(retryBtn?.textContent).toContain('Could not load members. Tap to retry');
    retryBtn?.click();
    expect(mockFirebase.retryCalled).toBe(1);
  });

  it('restricts signed-in Temple to Vendors tab only, marks own card You, and shows vendor contact links', () => {
    mockFirebase.isAuthenticated.set(true);
    mockFirebase.activeUser.set({
      uid: 'temple-1',
      email: 'temple1@example.com',
      displayName: 'Sri Kanaka Durga Temple',
      provider: 'password',
    });
    mockFirebase.currentProfile.set({
      uid: 'temple-1',
      fullName: 'Sri Kanaka Durga Temple',
      role: 'temple',
      email: 'temple1@example.com',
      phone: '9876543210',
      area: 'Indrakeeladri',
      city: 'Vijayawada',
      state: 'Andhra Pradesh',
      address: 'Hill Road, Indrakeeladri',
      kgEstimate: 40,
    });
    mockFirebase.contactsMap.set({
      'temple-1': CONTACTS_BY_UID['temple-1'],
      'vendor-1': CONTACTS_BY_UID['vendor-1'],
    });

    const fixture = TestBed.createComponent(CommunityComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('#tab-temples-btn')).toBeNull();
    expect(el.querySelector('#tab-households-btn')).toBeNull();
    expect(el.querySelector('#tab-vendors-btn')).toBeTruthy();
    expect(el.querySelector('#own-directory-card')?.textContent).toContain('You');

    const telLink = el.querySelector('a[href="tel:9876543212"]');
    const mailLink = el.querySelector('a[href="mailto:vendor1@example.com"]');
    expect(telLink).toBeTruthy();
    expect(mailLink).toBeTruthy();
    expect(el.textContent).not.toContain('Karumuri Ramya');
  });

  it('restricts signed-in Household to Temples and Vendors tabs only', () => {
    mockFirebase.isAuthenticated.set(true);
    mockFirebase.activeUser.set({
      uid: 'hh-1',
      email: 'ramya@example.com',
      displayName: 'Karumuri Ramya',
      provider: 'password',
    });
    mockFirebase.currentProfile.set({
      uid: 'hh-1',
      fullName: 'Karumuri Ramya',
      role: 'household',
      email: 'ramya@example.com',
      phone: '9876543211',
      area: 'Vadlapudi',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      address: '45 Lotus Street, Vadlapudi',
      kgEstimate: 2,
    });
    mockFirebase.contactsMap.set({
      'hh-1': CONTACTS_BY_UID['hh-1'],
      'temple-1': CONTACTS_BY_UID['temple-1'],
      'vendor-1': CONTACTS_BY_UID['vendor-1'],
    });

    const fixture = TestBed.createComponent(CommunityComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('#tab-temples-btn')).toBeTruthy();
    expect(el.querySelector('#tab-households-btn')).toBeNull();
    expect(el.querySelector('#tab-vendors-btn')).toBeTruthy();
    expect(el.querySelector('#own-directory-card')?.textContent).toContain('You');
    expect(el.querySelector('a[href="tel:9876543210"]')).toBeTruthy();
  });

  it('restricts signed-in Vendor to Temples and Households tabs and displays household full contact info', () => {
    mockFirebase.isAuthenticated.set(true);
    mockFirebase.activeUser.set({
      uid: 'vendor-1',
      email: 'vendor1@example.com',
      displayName: 'Marigold Craft Co',
      provider: 'password',
    });
    mockFirebase.currentProfile.set({
      uid: 'vendor-1',
      fullName: 'Marigold Craft Co',
      role: 'vendor',
      email: 'vendor1@example.com',
      phone: '9876543212',
      area: 'Gajuwaka',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      address: 'Plot 9, Auto Nagar, Gajuwaka',
      kgEstimate: 75,
    });
    mockFirebase.contactsMap.set({
      'vendor-1': CONTACTS_BY_UID['vendor-1'],
      'temple-1': CONTACTS_BY_UID['temple-1'],
      'hh-1': CONTACTS_BY_UID['hh-1'],
    });

    const fixture = TestBed.createComponent(CommunityComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('#tab-temples-btn')).toBeTruthy();
    expect(el.querySelector('#tab-households-btn')).toBeTruthy();
    expect(el.querySelector('#tab-vendors-btn')).toBeNull();

    fixture.componentInstance.activeTab.set('households');
    fixture.detectChanges();

    expect(el.textContent).toContain('Karumuri Ramya');
    expect(el.textContent).toContain('45 Lotus Street, Vadlapudi');
    expect(el.querySelector('a[href="tel:9876543211"]')).toBeTruthy();
    expect(el.querySelector('a[href="mailto:ramya@example.com"]')).toBeTruthy();
  });

  it('displays exact role-specific privacy note in DashboardComponent', () => {
    const roles: { role: 'temple' | 'household' | 'vendor'; expected: string }[] = [
      {
        role: 'temple',
        expected: 'Your contact details are visible to signed-in households and vendors.',
      },
      {
        role: 'household',
        expected: 'Your contact details are visible only to signed-in vendors.',
      },
      {
        role: 'vendor',
        expected: 'Your contact details are visible to signed-in temples and households.',
      },
    ];

    for (const tc of roles) {
      mockFirebase.currentProfile.set({
        uid: 'u1',
        fullName: 'Test Member',
        role: tc.role,
        email: 'member@example.com',
        phone: '9876543210',
        area: 'Vadlapudi',
        city: 'Visakhapatnam',
        state: 'Andhra Pradesh',
        address: '10 Main Road',
        kgEstimate: 5,
      });
      const fixture = TestBed.createComponent(DashboardComponent);
      fixture.detectChanges();
      const note = (fixture.nativeElement as HTMLElement).querySelector('#member-privacy-note');
      expect(note?.textContent?.trim()).toBe(tc.expected);
    }
  });

  it('shows "Thank you for joining EcoPuja" only after manual registration save succeeds and handles Retry when save fails while signed in', async () => {
    const fixture = TestBed.createComponent(AuthModalComponent);
    fixture.componentInstance.initialMode = 'signup';
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.selectedRole = 'temple';
    comp.fullName = 'Anand Sharma';
    comp.email = 'anand@example.com';
    comp.password = 'Secret123';
    comp.confirmPassword = 'Secret123';
    comp.phone = '9876543210';
    comp.area = 'vadlapudi';
    comp.city = 'visakhapatnam';
    comp.state = 'andhra pradesh';
    comp.templeName = 'Sri Vinayaka Temple';
    comp.contactPerson = 'Anand';
    comp.address = '10 Temple Road';
    comp.wastePerDayKg = 15;
    comp.termsAgreed = true;

    // Simulate createUserWithEmailAndPassword succeeding, then saveMemberProfile throwing
    mockFirebase.signUpImpl = async () => {
      mockFirebase.currentUser.set({ uid: 'u-temple', email: 'anand@example.com' });
      const err = new Error('Missing or insufficient permissions') as Error & { code?: string };
      err.code = 'permission-denied';
      throw err;
    };

    await comp.handleSignUpSubmit();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#signup-thankyou-view')).toBeNull();
    expect(el.querySelector('#complete-profile-retry-view')).toBeTruthy();
    expect(el.querySelector('#complete-profile-error')?.textContent).toContain('permission-denied');
    expect(el.querySelector('#complete-profile-error')?.textContent).toContain('Missing or insufficient permissions');

    // Now click Retry and let save succeed
    mockFirebase.completeProfileImpl = async (details) => ({ uid: 'u-temple', ...details });
    const retryBtn = el.querySelector('#retry-save-profile-btn') as HTMLButtonElement;
    retryBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(mockFirebase.completeProfileCalls.length).toBe(1);
    expect(el.querySelector('#complete-profile-retry-view')).toBeNull();
    expect(el.querySelector('#signup-thankyou-view')?.textContent).toContain('Thank you for joining EcoPuja');
    comp.ngOnDestroy();
  });

  it('routes Google user without directory/{uid} to the 3-step form without password fields', async () => {
    const fixture = TestBed.createComponent(AuthModalComponent);
    fixture.componentInstance.initialMode = 'signin';
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    mockFirebase.signInWithGoogleImpl = async () => {
      const gUser = {
        uid: 'g-1',
        email: 'guser@example.com',
        displayName: 'Gita Rao',
        providerData: [{ providerId: 'google.com' }],
      };
      mockFirebase.currentUser.set(gUser);
      return { user: gUser, profile: null };
    };

    await comp.handleGoogleSignIn();
    fixture.detectChanges();

    expect(comp.mode()).toBe('signup');
    expect(comp.step()).toBe(1);
    comp.goToStep2();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#signup-password')).toBeNull();
    expect(el.querySelector('#signup-confirmpass')).toBeNull();
    expect(el.querySelector('#signup-fullname')).toBeTruthy();

    comp.selectedRole = 'household';
    comp.phone = '9876543210';
    comp.area = 'vadlapudi';
    comp.city = 'visakhapatnam';
    comp.state = 'andhra pradesh';
    comp.goToStep3();
    fixture.detectChanges();

    comp.address = '12 Lotus Lane';
    comp.wastePerWeekKg = 2;
    comp.termsAgreed = true;

    await comp.handleSignUpSubmit();
    fixture.detectChanges();

    expect(mockFirebase.completeProfileCalls.length).toBe(1);
    expect(el.querySelector('#signup-thankyou-view')?.textContent).toContain('Thank you for joining EcoPuja');
    comp.ngOnDestroy();
  });
});
