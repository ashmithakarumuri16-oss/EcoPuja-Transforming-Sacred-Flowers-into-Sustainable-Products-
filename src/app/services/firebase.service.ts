import { Injectable, inject, PLATFORM_ID, signal, computed } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  Auth,
  User,
  browserLocalPersistence,
  setPersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  deleteUser,
} from 'firebase/auth';
import {
  getFirestore,
  Firestore,
  doc,
  getDoc,
  getDocFromServer,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot,
  writeBatch,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import {
  UserProfile,
  DirectoryMember,
  MemberContact,
  UserRole,
  formatHouseholdInitials,
  getAllowedContactRoles,
  toTitleCase,
} from '../models/models';
import firebaseConfig from '../../../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface ActiveUser {
  uid: string;
  email: string;
  displayName: string;
  provider: 'google' | 'password';
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface CodedError extends Error {
  code?: string;
}

/**
 * Deeply strips all undefined keys and nested undefined properties from an object,
 * ensuring strict compatibility with Firestore writes while preserving FieldValue sentinels.
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as unknown as T;
  }
  if (Array.isArray(data)) {
    return data
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (typeof data === 'object' && !(data instanceof Date)) {
    // Preserve Firestore FieldValue / Timestamp objects intact
    const proto = Object.getPrototypeOf(data);
    if (proto !== Object.prototype && proto !== null) {
      return data;
    }
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      if (value !== undefined) {
        result[key] = sanitizeForFirestore(value);
      }
    }
    return result as T;
  }
  return data;
}

@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
  private platformId = inject(PLATFORM_ID);
  public isBrowser = isPlatformBrowser(this.platformId);

  private app: FirebaseApp | null = null;
  public auth: Auth | null = null;
  public db: Firestore | null = null;

  // Auth & Profile Signals
  public currentUser = signal<User | null>(null);
  public currentProfile = signal<UserProfile | null>(null);
  public isAuthLoading = signal<boolean>(true);
  public justRegisteredBanner = signal<boolean>(false);

  public isAuthenticated = computed(() => !!this.currentUser());

  public activeUser = computed<ActiveUser | null>(() => {
    const fbUser = this.currentUser();
    if (!fbUser) return null;
    const isGoogle = fbUser.providerData?.some((p) => p.providerId === 'google.com');
    return {
      uid: fbUser.uid,
      email: fbUser.email || '',
      displayName: fbUser.displayName || 'EcoPuja Member',
      provider: isGoogle ? 'google' : 'password',
    };
  });

  // Live Firestore Signals (no local-only or in-memory registration arrays)
  public directoryMembers = signal<DirectoryMember[]>([]);
  public contactsMap = signal<Record<string, MemberContact>>({});
  public isDirectoryLoading = signal<boolean>(true);
  public directoryError = signal<string | null>(null);

  // Live Counts from Firestore directory collection
  public realMembersCount = computed(() => this.directoryMembers().length);
  public realTemplesCount = computed(
    () => this.directoryMembers().filter((m) => m.role === 'temple').length
  );
  public realHouseholdsCount = computed(
    () => this.directoryMembers().filter((m) => m.role === 'household').length
  );
  public realVendorsCount = computed(
    () => this.directoryMembers().filter((m) => m.role === 'vendor').length
  );

  // Pilot targets: 5 temples, 25 households, 5 vendors
  public readonly TARGET_TEMPLES = 5;
  public readonly TARGET_HOUSEHOLDS = 25;
  public readonly TARGET_VENDORS = 5;

  private directoryUnsub: Unsubscribe | null = null;
  private contactsUnsub: Unsubscribe | null = null;
  private existingDirCreatedAt: unknown = null;
  private existingContactCreatedAt: unknown = null;

  constructor() {
    if (this.isBrowser) {
      void this.initFirebase();
    } else {
      this.isAuthLoading.set(false);
      this.isDirectoryLoading.set(false);
    }
  }

  private async initFirebase(): Promise<void> {
    try {
      if (!getApps().length) {
        this.app = initializeApp(firebaseConfig);
      } else {
        this.app = getApp();
      }

      this.auth = getAuth(this.app);
      const databaseId = firebaseConfig.firestoreDatabaseId || undefined;
      this.db = databaseId ? getFirestore(this.app, databaseId) : getFirestore(this.app);

      try {
        await setPersistence(this.auth, browserLocalPersistence);
      } catch (persistenceErr) {
        console.error('Firebase Auth persistence error:', persistenceErr);
      }

      // Single onAuthStateChanged listener at app root
      onAuthStateChanged(this.auth, async (user) => {
        this.currentUser.set(user);
        if (user) {
          try {
            const profile = await this.loadUserProfile(user.uid);
            if (profile?.role) {
              this.listenToContacts(profile.role);
            } else {
              this.clearFirestoreContactsListener();
              this.currentProfile.set(null);
            }
          } catch (err) {
            console.error('Error loading member profile on auth change:', err);
            this.clearFirestoreContactsListener();
            this.currentProfile.set(null);
          }
        } else {
          this.clearFirestoreContactsListener();
          this.currentProfile.set(null);
          this.existingDirCreatedAt = null;
          this.existingContactCreatedAt = null;
        }
        this.isAuthLoading.set(false);
      });

      // Live Firestore public directory listener
      this.listenToDirectory();
      void this.testConnection();
    } catch (error) {
      console.error('Firebase initialization error:', error);
      this.directoryError.set('Could not load members. Tap to retry');
      this.isAuthLoading.set(false);
      this.isDirectoryLoading.set(false);
    }
  }

  private async testConnection(): Promise<void> {
    if (!this.db) return;
    try {
      await getDocFromServer(doc(this.db, 'test', 'connection'));
    } catch (error) {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error('Please check your Firebase configuration.');
      }
    }
  }

  private formatFirebaseError(err: unknown, fallbackMessage: string): CodedError {
    const code = (err as { code?: string })?.code || '';
    const rawMsg = err instanceof Error ? err.message : String(err || fallbackMessage);
    console.error('Firebase error:', code || 'unknown-code', rawMsg, err);

    let friendly = rawMsg || fallbackMessage;
    switch (code) {
      case 'auth/operation-not-allowed':
        friendly =
          'Email/Password sign-in is disabled in Firebase Console (auth/operation-not-allowed). Enable Email/Password under Authentication → Sign-in method, or use Google Sign-In.';
        break;
      case 'auth/email-already-in-use':
        friendly = 'An account with this email already exists (auth/email-already-in-use). Please sign in instead.';
        break;
      case 'auth/invalid-email':
        friendly = 'Please enter a valid email address (auth/invalid-email).';
        break;
      case 'auth/weak-password':
        friendly = 'Password is too weak. Please use at least 6 characters (auth/weak-password).';
        break;
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        friendly = `Incorrect email or password (${code}). Please check your credentials and try again.`;
        break;
      case 'auth/too-many-requests':
        friendly = 'Too many attempts. Please wait a moment and try again (auth/too-many-requests).';
        break;
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        friendly = `Google sign-in popup was closed before completion (${code}).`;
        break;
      case 'auth/popup-blocked':
        friendly = 'Popup was blocked by your browser. Please allow popups and try again (auth/popup-blocked).';
        break;
      case 'auth/network-request-failed':
        friendly = 'Network error. Please check your internet connection and try again (auth/network-request-failed).';
        break;
      default:
        if (code && !friendly.includes(code)) {
          friendly = `${code}: ${friendly}`;
        }
        break;
    }

    const out: CodedError = new Error(friendly);
    if (code) {
      out.code = code;
    }
    return out;
  }

  private handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
    const code = (error as { code?: string })?.code || '';
    const rawMsg = error instanceof Error ? error.message : String(error);
    const errInfo: FirestoreErrorInfo = {
      error: rawMsg,
      operationType,
      path,
      authInfo: {
        userId: this.auth?.currentUser?.uid,
        email: this.auth?.currentUser?.email,
        emailVerified: this.auth?.currentUser?.emailVerified,
        isAnonymous: this.auth?.currentUser?.isAnonymous,
        tenantId: this.auth?.currentUser?.tenantId,
        providerInfo:
          this.auth?.currentUser?.providerData?.map((provider) => ({
            providerId: provider.providerId,
            email: provider.email,
          })) || [],
      },
    };
    console.error('Firestore Error:', code || operationType, JSON.stringify(errInfo));
    const readable = code && !rawMsg.includes(code) ? `${code}: ${rawMsg}` : rawMsg;
    const out: CodedError = new Error(readable);
    if (code) out.code = code;
    throw out;
  }

  public retryLoadDirectory(): void {
    this.directoryError.set(null);
    this.isDirectoryLoading.set(true);
    this.listenToDirectory();
  }

  private listenToDirectory(): void {
    if (!this.db) return;
    if (this.directoryUnsub) {
      this.directoryUnsub();
      this.directoryUnsub = null;
    }
    try {
      const dirCol = collection(this.db, 'directory');
      this.directoryUnsub = onSnapshot(
        dirCol,
        (snapshot) => {
          const members: DirectoryMember[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const role = data['role'] as UserRole;
            const rawName = String(data['displayName'] || data['name'] || 'EcoPuja Member').trim();
            const rawKg =
              data['kgEstimate'] !== undefined
                ? Number(data['kgEstimate'])
                : data['wasteAmountKg'] !== undefined
                ? Number(data['wasteAmountKg'])
                : NaN;

            members.push({
              id: docSnap.id,
              userId: docSnap.id,
              role,
              displayName: role === 'household' ? formatHouseholdInitials(rawName) : rawName,
              area: toTitleCase(String(data['area'] || '')),
              city: toTitleCase(String(data['city'] || '')),
              state: toTitleCase(String(data['state'] || '')),
              kgEstimate: Number.isFinite(rawKg) && rawKg > 0 ? rawKg : undefined,
              poojaFrequency: data['poojaFrequency'],
              businessType: data['businessType'],
              description: data['description'],
            });
          });
          this.directoryMembers.set(members);
          this.directoryError.set(null);
          this.isDirectoryLoading.set(false);
        },
        (error) => {
          console.error('Directory snapshot listener error:', error);
          this.directoryMembers.set([]);
          this.directoryError.set('Could not load members. Tap to retry');
          this.isDirectoryLoading.set(false);
        }
      );
    } catch (e) {
      console.error('Directory snapshot setup failure:', e);
      this.directoryMembers.set([]);
      this.directoryError.set('Could not load members. Tap to retry');
      this.isDirectoryLoading.set(false);
    }
  }

  private clearFirestoreContactsListener(): void {
    this.contactsMap.set({});
    if (this.contactsUnsub) {
      this.contactsUnsub();
      this.contactsUnsub = null;
    }
  }

  /**
   * Listen to the Firestore contacts collection ONLY when signed in with a role,
   * strictly filtered by where('role', 'in', allowedRoles) to match Firestore rules.
   */
  private listenToContacts(myRole: UserRole | null | undefined): void {
    if (!this.db || !this.currentUser()) return;
    this.clearFirestoreContactsListener();

    const allowedRoles = getAllowedContactRoles(myRole);
    if (allowedRoles.length === 0) {
      return;
    }

    try {
      const contactsQuery = query(
        collection(this.db, 'contacts'),
        where('role', 'in', allowedRoles)
      );
      this.contactsUnsub = onSnapshot(
        contactsQuery,
        (snapshot) => {
          const map: Record<string, MemberContact> = {};
          snapshot.forEach((d) => {
            const data = d.data();
            map[d.id] = {
              userId: d.id,
              role: (data['role'] as UserRole) || 'household',
              fullName: String(data['fullName'] || '').trim(),
              phone: String(data['phone'] || '').trim(),
              email: String(data['email'] || '').trim(),
              address: String(data['address'] || '').trim(),
              contactPerson: data['contactPerson'] ? String(data['contactPerson']).trim() : undefined,
            };
          });
          const ownProfile = this.currentProfile();
          if (ownProfile) {
            map[ownProfile.uid] = {
              userId: ownProfile.uid,
              role: ownProfile.role,
              fullName: ownProfile.fullName,
              phone: ownProfile.phone,
              email: ownProfile.email,
              address: ownProfile.address,
              contactPerson: ownProfile.contactPerson,
            };
          }
          this.contactsMap.set(map);
        },
        (error) => {
          console.error('Contacts snapshot listener error:', error);
        }
      );
    } catch (err) {
      console.error('Error listening to contacts collection:', err);
    }
  }

  /**
   * Reads both directory/{uid} and contacts/{uid} from Firestore without modifying any document.
   * Returns null if directory/{uid} does not exist yet.
   */
  public async loadUserProfile(uid: string): Promise<UserProfile | null> {
    if (!this.db) return null;
    try {
      const [dirSnap, contactSnap] = await Promise.all([
        getDoc(doc(this.db, 'directory', uid)),
        getDoc(doc(this.db, 'contacts', uid)),
      ]);

      if (!dirSnap.exists()) {
        this.existingDirCreatedAt = null;
        this.existingContactCreatedAt = null;
        this.currentProfile.set(null);
        return null;
      }

      const dirData = dirSnap.data();
      const contactData = contactSnap.exists() ? contactSnap.data() : {};
      this.existingDirCreatedAt = dirData['createdAt'] ?? null;
      this.existingContactCreatedAt = contactData['createdAt'] ?? null;

      const role = dirData['role'] as UserRole;
      const resolvedFullName = String(
        contactData['fullName'] ||
          dirData['name'] ||
          dirData['displayName'] ||
          this.currentUser()?.displayName ||
          'EcoPuja Member'
      ).trim();

      const rawKg =
        dirData['kgEstimate'] !== undefined
          ? Number(dirData['kgEstimate'])
          : Number(dirData['wasteAmountKg']);

      const profile: UserProfile = {
        uid,
        fullName: resolvedFullName,
        role,
        area: toTitleCase(String(dirData['area'] || '')),
        city: toTitleCase(String(dirData['city'] || '')),
        state: toTitleCase(String(dirData['state'] || '')),
        kgEstimate: Number.isFinite(rawKg) && rawKg > 0 ? rawKg : 0,
        poojaFrequency: dirData['poojaFrequency'],
        businessType: dirData['businessType'],
        description: dirData['description'],
        phone: String(contactData['phone'] || '').trim(),
        email: String(contactData['email'] || this.currentUser()?.email || '').trim(),
        address: String(contactData['address'] || '').trim(),
        contactPerson: contactData['contactPerson']
          ? String(contactData['contactPerson']).trim()
          : undefined,
      };
      this.currentProfile.set(profile);

      // Ensure member's own contact is always present in contactsMap
      this.contactsMap.update((curr) => ({
        ...curr,
        [uid]: {
          userId: uid,
          role: profile.role,
          fullName: profile.fullName,
          phone: profile.phone,
          email: profile.email,
          address: profile.address,
          contactPerson: profile.contactPerson,
        },
      }));

      return profile;
    } catch (error) {
      this.handleFirestoreError(error, OperationType.GET, `directory/${uid}`);
    }
  }

  /**
   * Single unified save function used by BOTH Email/Password sign-up and Google sign-in (and profile edits).
   * Atomically writes directory/{uid} and contacts/{uid} via writeBatch with serverTimestamp(),
   * then reads both documents back from Firestore to verify they exist.
   */
  public async saveMemberProfile(
    user: User,
    details: Omit<UserProfile, 'uid'>
  ): Promise<UserProfile> {
    if (!this.db) {
      throw new Error('Firestore database is not ready yet. Please refresh and try again.');
    }
    if (!user?.uid) {
      throw new Error('Authentication session missing. Please sign in and retry.');
    }

    const uid = user.uid;
    const role: UserRole = details.role;
    const fullNameClean = String(details.fullName || user.displayName || 'EcoPuja Member').trim();
    const displayName =
      role === 'household'
        ? formatHouseholdInitials(fullNameClean)
        : fullNameClean;

    const areaClean = toTitleCase(String(details.area || ''));
    const cityClean = toTitleCase(String(details.city || '')) || 'Local Area';
    const stateClean = toTitleCase(String(details.state || '')) || 'Local State';
    const kgVal = Number(details.kgEstimate) || 0;
    const emailClean = String(details.email || user.email || '').trim();
    const phoneClean = String(details.phone || '').trim();
    const addressClean = String(details.address || '').trim();

    const dirRef = doc(this.db, 'directory', uid);
    const contactRef = doc(this.db, 'contacts', uid);

    const directoryEntry: Record<string, unknown> = {
      role: String(role),
      displayName: String(displayName),
      area: String(areaClean),
      city: String(cityClean),
      state: String(stateClean),
      kgEstimate: kgVal,
      createdAt: this.existingDirCreatedAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (role === 'household' && details.poojaFrequency) {
      directoryEntry['poojaFrequency'] = String(details.poojaFrequency);
    }
    if (role === 'vendor') {
      if (details.businessType) {
        directoryEntry['businessType'] = String(details.businessType);
      }
      if (details.description && String(details.description).trim()) {
        directoryEntry['description'] = String(details.description).trim();
      }
    }

    const contactsEntry: Record<string, unknown> = {
      role: String(role),
      fullName: String(fullNameClean),
      phone: phoneClean,
      email: emailClean,
      address: addressClean,
      createdAt: this.existingContactCreatedAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (details.contactPerson && String(details.contactPerson).trim()) {
      contactsEntry['contactPerson'] = String(details.contactPerson).trim();
    }

    try {
      const batch = writeBatch(this.db);
      batch.set(dirRef, sanitizeForFirestore(directoryEntry));
      batch.set(contactRef, sanitizeForFirestore(contactsEntry));
      await batch.commit();

      // Read both documents back from Firestore server to confirm they exist
      const [dirConfirm, contactConfirm] = await Promise.all([
        getDocFromServer(dirRef),
        getDocFromServer(contactRef),
      ]);

      if (!dirConfirm.exists() || !contactConfirm.exists()) {
        throw new Error('Could not verify saved profile documents in Firestore.');
      }

      this.existingDirCreatedAt = dirConfirm.data()['createdAt'] ?? this.existingDirCreatedAt;
      this.existingContactCreatedAt = contactConfirm.data()['createdAt'] ?? this.existingContactCreatedAt;

      const savedProfile: UserProfile = {
        uid,
        fullName: fullNameClean,
        role,
        email: emailClean,
        phone: phoneClean,
        area: areaClean,
        city: cityClean,
        state: stateClean,
        address: addressClean,
        kgEstimate: kgVal,
        contactPerson: details.contactPerson?.trim() || undefined,
        poojaFrequency: role === 'household' ? details.poojaFrequency : undefined,
        businessType: role === 'vendor' ? details.businessType : undefined,
        description: role === 'vendor' ? details.description?.trim() || undefined : undefined,
      };

      this.currentProfile.set(savedProfile);
      this.contactsMap.update((curr) => ({
        ...curr,
        [uid]: {
          userId: uid,
          role: savedProfile.role,
          fullName: savedProfile.fullName,
          phone: savedProfile.phone,
          email: savedProfile.email,
          address: savedProfile.address,
          contactPerson: savedProfile.contactPerson,
        },
      }));
      this.listenToContacts(role);

      return savedProfile;
    } catch (err: unknown) {
      this.handleFirestoreError(err, OperationType.WRITE, `directory/${uid} & contacts/${uid}`);
    }
  }

  // ================= Email/Password Authentication =================

  public async signUpWithEmailAndPassword(
    details: Omit<UserProfile, 'uid'>,
    password: string,
    accountName?: string
  ): Promise<UserProfile> {
    if (!this.auth || !this.db) {
      throw new Error('Firebase service is not ready yet. Please try again.');
    }

    let user: User;
    try {
      const cred = await createUserWithEmailAndPassword(this.auth, details.email.trim(), password);
      user = cred.user;
      this.currentUser.set(user);
      const display = (accountName || details.fullName || '').trim();
      if (display) {
        await updateProfile(user, { displayName: display }).catch((err) =>
          console.warn('Could not set displayName on Auth user:', err)
        );
      }
    } catch (authErr: unknown) {
      throw this.formatFirebaseError(authErr, 'Failed to create email/password account.');
    }

    const resolvedDetails: Omit<UserProfile, 'uid'> = {
      ...details,
      fullName: (details.fullName && details.fullName.trim()) || user.displayName || 'EcoPuja Member',
      email: (details.email && details.email.trim()) || user.email || '',
    };

    const saved = await this.saveMemberProfile(user, resolvedDetails);
    this.justRegisteredBanner.set(true);
    return saved;
  }

  public async signInWithEmail(email: string, password: string): Promise<UserProfile | null> {
    if (!this.auth) {
      throw new Error('Authentication service is not ready yet. Please try again.');
    }

    try {
      const cred = await signInWithEmailAndPassword(this.auth, email.trim(), password);
      this.currentUser.set(cred.user);
      this.justRegisteredBanner.set(false);
      const profile = await this.loadUserProfile(cred.user.uid);
      if (profile?.role) {
        this.listenToContacts(profile.role);
      }
      return profile;
    } catch (err: unknown) {
      throw this.formatFirebaseError(err, 'Invalid email or password.');
    }
  }

  // ================= Google Authentication & Profile Completion =================

  public async signInWithGoogle(): Promise<{ user: User; profile: UserProfile | null }> {
    if (!this.auth) {
      throw new Error('Authentication service is not ready yet. Please try again.');
    }
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(this.auth, provider);
      this.currentUser.set(cred.user);
      this.justRegisteredBanner.set(false);
      const profile = await this.loadUserProfile(cred.user.uid);
      if (profile?.role) {
        this.listenToContacts(profile.role);
      }
      return { user: cred.user, profile };
    } catch (err: unknown) {
      throw this.formatFirebaseError(err, 'Google sign-in could not be completed.');
    }
  }

  public async signUpUserWithGoogle(
    details: Omit<UserProfile, 'uid'>,
    googleUser?: User
  ): Promise<UserProfile> {
    if (!this.auth || !this.db) {
      throw new Error('Firebase service is not ready yet. Please try again.');
    }

    let user = googleUser || this.currentUser();
    if (!user) {
      try {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        const cred = await signInWithPopup(this.auth, provider);
        user = cred.user;
        this.currentUser.set(user);
      } catch (err: unknown) {
        throw this.formatFirebaseError(err, 'Google sign-in could not be completed.');
      }
    }

    const resolvedDetails: Omit<UserProfile, 'uid'> = {
      ...details,
      fullName: (details.fullName && details.fullName.trim()) || user.displayName || 'EcoPuja Member',
      email: (details.email && details.email.trim()) || user.email || '',
    };

    const saved = await this.saveMemberProfile(user, resolvedDetails);
    this.justRegisteredBanner.set(true);
    return saved;
  }

  public async completeCurrentUserProfile(details: Omit<UserProfile, 'uid'>): Promise<UserProfile> {
    const user = this.auth?.currentUser || this.currentUser();
    if (!user) {
      throw new Error('No signed-in user session found. Please sign in again.');
    }
    const resolvedDetails: Omit<UserProfile, 'uid'> = {
      ...details,
      fullName: (details.fullName && details.fullName.trim()) || user.displayName || 'EcoPuja Member',
      email: (details.email && details.email.trim()) || user.email || '',
    };
    const saved = await this.saveMemberProfile(user, resolvedDetails);
    this.justRegisteredBanner.set(true);
    return saved;
  }

  public async resetPassword(email: string): Promise<void> {
    if (!this.auth) {
      throw new Error('Authentication service is not ready yet.');
    }
    try {
      await sendPasswordResetEmail(this.auth, email.trim());
    } catch (err: unknown) {
      throw this.formatFirebaseError(err, 'Unable to send password reset email.');
    }
  }

  public async signOutUser(): Promise<void> {
    this.clearFirestoreContactsListener();
    if (this.auth?.currentUser) {
      await signOut(this.auth).catch((err) => console.error('Sign-out error:', err));
    }
    this.currentProfile.set(null);
    this.currentUser.set(null);
    this.existingDirCreatedAt = null;
    this.existingContactCreatedAt = null;
    this.justRegisteredBanner.set(false);
  }

  public async updateUserProfile(updated: Partial<UserProfile>): Promise<void> {
    const curr = this.currentProfile();
    const user = this.auth?.currentUser || this.currentUser();
    if (!curr || !user) {
      throw new Error('You must be signed in to update your profile.');
    }

    const merged: Omit<UserProfile, 'uid'> = {
      fullName: updated.fullName ?? curr.fullName,
      role: curr.role,
      email: updated.email ?? curr.email,
      phone: updated.phone ?? curr.phone,
      area: updated.area ?? curr.area,
      city: updated.city ?? curr.city,
      state: updated.state ?? curr.state,
      address: updated.address ?? curr.address,
      contactPerson: updated.contactPerson !== undefined ? updated.contactPerson : curr.contactPerson,
      kgEstimate: updated.kgEstimate !== undefined ? updated.kgEstimate : curr.kgEstimate,
      poojaFrequency: updated.poojaFrequency ?? curr.poojaFrequency,
      businessType: updated.businessType ?? curr.businessType,
      description: updated.description !== undefined ? updated.description : curr.description,
    };

    await this.saveMemberProfile(user, merged);
  }

  /**
   * Explicit user-initiated account deletion from Dashboard.
   */
  public async deleteAccountAndListing(): Promise<void> {
    const user = this.auth?.currentUser || this.currentUser();
    if (!user || !this.db) throw new Error('No signed-in user');
    const uid = user.uid;

    try {
      await Promise.all([
        deleteDoc(doc(this.db, 'directory', uid)),
        deleteDoc(doc(this.db, 'contacts', uid)),
      ]);
      await deleteUser(user);

      this.currentProfile.set(null);
      this.currentUser.set(null);
      this.clearFirestoreContactsListener();
      this.existingDirCreatedAt = null;
      this.existingContactCreatedAt = null;
      this.justRegisteredBanner.set(false);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/requires-recent-login') {
        throw this.formatFirebaseError(
          err,
          'Security verification required: Please sign out, sign in again, and retry deleting your account.'
        );
      }
      this.handleFirestoreError(err, OperationType.DELETE, `directory/${uid}`);
    }
  }
}
