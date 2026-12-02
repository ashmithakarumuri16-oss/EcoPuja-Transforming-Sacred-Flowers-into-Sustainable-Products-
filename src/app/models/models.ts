export type UserRole = 'temple' | 'household' | 'vendor';

export type PoojaFrequency = 'Daily' | 'Weekly' | 'Occasional';

export type VendorBusinessType =
  | 'Agarbathi Maker'
  | 'Perfume Maker'
  | 'Compost Maker'
  | 'Natural Dye Producer'
  | 'Candle Maker';

/**
 * Formats a household member's full name into initials only (e.g., "Karumuri Ramya" -> "K. R.").
 * Public household cards never reveal the full name.
 */
export function formatHouseholdInitials(fullName: string): string {
  const cleaned = (fullName || '').trim();
  if (!cleaned) return 'M.';
  const parts = cleaned
    .split(/\s+/)
    .map((part) => part.match(/\p{L}/u)?.[0] ?? '')
    .filter(Boolean);
  if (parts.length === 0) return 'M.';
  return parts.map((letter) => `${letter.toUpperCase()}.`).join(' ');
}

/**
 * Formats locality, city, and state values cleanly in Title Case.
 */
export function toTitleCase(value: string): string {
  const cleaned = (value || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((word) =>
      word
        .split('-')
        .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ''))
        .join('-')
    )
    .join(' ');
}

/**
 * Contact visibility matrix:
 * - Temple -> Vendors only
 * - Household -> Temples and Vendors
 * - Vendor -> Temples and Households
 * - Not signed in -> nobody
 */
export function getAllowedContactRoles(role: UserRole | null | undefined): UserRole[] {
  switch (role) {
    case 'temple':
      return ['vendor'];
    case 'household':
      return ['temple', 'vendor'];
    case 'vendor':
      return ['temple', 'household'];
    default:
      return [];
  }
}

export function canRoleSeeContact(
  viewerRole: UserRole | null | undefined,
  targetRole: UserRole | null | undefined
): boolean {
  if (!viewerRole || !targetRole) return false;
  return getAllowedContactRoles(viewerRole).includes(targetRole);
}

/**
 * Public-safe directory listing stored in Firestore collection 'directory/{uid}'
 * Read-accessible to anyone. Households store initials only in displayName.
 */
export interface DirectoryMember {
  id: string;
  userId: string;
  role: UserRole;
  displayName: string; // Temple/business name, or initials for households (e.g. "K. R.")
  area: string;
  city: string;
  state: string;
  kgEstimate?: number; // Daily kg (temple), weekly kg (household), or capacity kg/day (vendor)
  poojaFrequency?: PoojaFrequency;
  businessType?: VendorBusinessType;
  description?: string;
}

/**
 * Contact information stored in Firestore collection 'contacts/{uid}'
 * Readable only by owner or signed-in members whose role passes canSee().
 */
export interface MemberContact {
  userId: string;
  role: UserRole;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  contactPerson?: string; // for temples & vendors
}

/**
 * Unified user profile used in the member portal
 * Reads and writes both 'directory/{uid}' and 'contacts/{uid}'
 */
export interface UserProfile {
  uid: string;
  fullName: string;
  role: UserRole;
  email: string;
  phone: string;
  area: string;
  city: string;
  state: string;
  address: string;
  contactPerson?: string;
  kgEstimate: number;
  poojaFrequency?: PoojaFrequency;
  businessType?: VendorBusinessType;
  description?: string;
}

export interface ReuseIdea {
  id: string;
  title: string;
  shortDescription: string;
  image: string;
  imageAlt: string;
  icon: string;
  duration: string;
  difficulty: 'Easy' | 'Moderate' | 'Advanced' | 'Advanced (handles lye)';
  suitableFor: string;
  practicalDetails: string;
  fullExplanation: string;
  steps: string[];
  benefits: string[];
}
