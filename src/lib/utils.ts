import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(val: number | string | undefined | null): string {
  if (val === undefined || val === null || val === '') return '0';
  const num = typeof val === 'string' ? parseFloat(val) : val;
  if (isNaN(num)) return '0';
  return num.toLocaleString('en-IN');
}

export const GURURAJ_PHONE = '9686763186';
export const GURURAJ_EMAIL = 'rajagurujp@gmail.com';
export const GURURAJ_ENGLISH_NAME = 'Gururaj JP';

export const PRANESH_PHONE = '9845901902';
export const PRANESH_CANONICAL_EMAIL = 'jpranesh1954@gmail.com';
export const PRANESH_LEGACY_EMAIL = 'praneshrao1954@gmail.com';
export const PRANESH_CANONICAL_NAME = 'Pranesh Rao J';
export const PRANESH_CANONICAL_UID = 'hkyUFqkelMVqYbQ27jfpTkN29LC3';
export const PRANESH_LEGACY_UID = 'imp5eagibVcvtfD5qleX4ISC1Nj2';
export const PRANESH_ADDRESS = 'Mathura,Tumkur';

/**
 * Checks whether an entity (profile, contribution, loan, payment, etc.) corresponds to Pranesh Rao J.
 */
export function isPraneshMember(
  data?: { phoneNumber?: string; phone?: string; email?: string; userEmail?: string; displayName?: string; userName?: string; uid?: string; userId?: string; id?: string } | null,
  rawPhone?: string | null,
  rawEmail?: string | null,
  rawName?: string | null,
  rawUid?: string | null
): boolean {
  const email = String(rawEmail || data?.email || data?.userEmail || '').trim().toLowerCase();
  if (email === PRANESH_CANONICAL_EMAIL || email === PRANESH_LEGACY_EMAIL) return true;
  if (email.includes('pranesh')) return true;

  const uid = String(rawUid || data?.uid || data?.userId || (data as any)?.id || '');
  if (uid === PRANESH_CANONICAL_UID || uid === PRANESH_LEGACY_UID) return true;

  const name = String(rawName || data?.displayName || data?.userName || '').trim().toLowerCase();
  if (
    name === 'pranesh rao j' || 
    name === 'pranesh rao' || 
    name === 'praneshrao1954' || 
    name === 'praneshrao' || 
    name === 'pranesh' ||
    name.includes('pranesh')
  ) {
    return true;
  }

  const phone = String(rawPhone || data?.phoneNumber || (data as any)?.phone || '').replace(/\D/g, '');
  if (phone.endsWith(PRANESH_PHONE)) return true;

  return false;
}

/**
 * Checks whether a user profile, phone number, email, or display name corresponds to Gururaj JP.
 */
export function isGururajMember(
  data?: { phoneNumber?: string; phone?: string; email?: string; userEmail?: string; displayName?: string } | null,
  rawPhone?: string | null,
  rawEmail?: string | null,
  rawName?: string | null
): boolean {
  const phone = String(rawPhone || data?.phoneNumber || (data as any)?.phone || '').replace(/\D/g, '');
  if (phone.endsWith(GURURAJ_PHONE)) return true;

  const email = String(rawEmail || data?.email || data?.userEmail || '').trim().toLowerCase();
  if (email === GURURAJ_EMAIL || email.includes('rajaguru')) return true;

  const name = String(rawName || data?.displayName || '');
  if (
    /[\u0C80-\u0CFF]/.test(name) &&
    (name.includes('ಗುರುರಾಜ') || name.includes('ಕಮಲಾಪುರ') || name.includes('ಆರ್ಯದಾಸ'))
  ) {
    return true;
  }
  // Check for corrupted ASCII symbols from non-Unicode font encodings
  if (name.includes('†') && (name.includes('°') || name.includes('Í') || name.includes('—'))) {
    return true;
  }
  return false;
}

/**
 * Resolves safe English display name for members, specifically ensuring phone 9686763186,
 * email rajagurujp@gmail.com, or Kannada/corrupted characters map to "Gururaj JP",
 * and ensuring Pranesh Rao's name is always "Pranesh Rao J".
 */
export function getSafeMemberDisplayName(
  displayNameOrUser?: string | { displayName?: string; phoneNumber?: string; phone?: string; email?: string; uid?: string; id?: string } | null,
  phoneNumber?: string | null,
  email?: string | null
): string {
  if (!displayNameOrUser) {
    if (phoneNumber || email) {
      if (isPraneshMember(null, phoneNumber, email, null)) {
        return PRANESH_CANONICAL_NAME;
      }
      if (isGururajMember(null, phoneNumber, email, null)) {
        return GURURAJ_ENGLISH_NAME;
      }
    }
    return '';
  }
  if (typeof displayNameOrUser === 'object') {
    const user = displayNameOrUser as any;
    if (isPraneshMember(user)) {
      return PRANESH_CANONICAL_NAME;
    }
    if (isGururajMember(user)) {
      return GURURAJ_ENGLISH_NAME;
    }
    const name = user.displayName || user.email || '';
    if (typeof name === 'string' && name.includes('†') && name.includes('°')) {
      return GURURAJ_ENGLISH_NAME;
    }
    return name;
  }
  const displayName = String(displayNameOrUser);
  if (isPraneshMember(null, phoneNumber, email, displayName)) {
    return PRANESH_CANONICAL_NAME;
  }
  if (isGururajMember(null, phoneNumber, email, displayName)) {
    return GURURAJ_ENGLISH_NAME;
  }
  if (displayName.includes('†') && displayName.includes('°')) {
    return GURURAJ_ENGLISH_NAME;
  }
  return displayName;
}

/**
 * Sanitizes a UserProfile object to ensure Gururaj JP and Pranesh Rao J are correctly structured and canonical.
 */
export function sanitizeUserProfile<T extends { displayName?: string; phoneNumber?: string; email?: string; [key: string]: any }>(user: T): T {
  if (isPraneshMember(user)) {
    return {
      ...user,
      id: PRANESH_CANONICAL_UID,
      uid: PRANESH_CANONICAL_UID,
      displayName: PRANESH_CANONICAL_NAME,
      email: PRANESH_CANONICAL_EMAIL,
      phoneNumber: user.phoneNumber && user.phoneNumber.replace(/\D/g, '').endsWith(PRANESH_PHONE) ? user.phoneNumber : PRANESH_PHONE,
      address: user.address || PRANESH_ADDRESS
    };
  }
  if (isGururajMember(user)) {
    return {
      ...user,
      displayName: GURURAJ_ENGLISH_NAME,
      phoneNumber: user.phoneNumber && user.phoneNumber.replace(/\D/g, '').endsWith(GURURAJ_PHONE) ? user.phoneNumber : GURURAJ_PHONE,
      email: user.email || GURURAJ_EMAIL
    };
  }
  return user;
}

export function sanitizeContribution<T extends { userEmail?: string; userName?: string; userId?: string; [key: string]: any }>(c: T): T {
  if (isPraneshMember(c)) {
    return {
      ...c,
      userId: PRANESH_CANONICAL_UID,
      userEmail: PRANESH_CANONICAL_EMAIL,
      userName: PRANESH_CANONICAL_NAME
    };
  }
  return c;
}

export function sanitizeLoan<T extends { userEmail?: string; userName?: string; userId?: string; [key: string]: any }>(l: T): T {
  if (isPraneshMember(l)) {
    return {
      ...l,
      userId: PRANESH_CANONICAL_UID,
      userEmail: PRANESH_CANONICAL_EMAIL,
      userName: PRANESH_CANONICAL_NAME,
      phoneNumber: PRANESH_PHONE
    };
  }
  return l;
}

export function sanitizeLoanPayment<T extends { userEmail?: string; userName?: string; userId?: string; [key: string]: any }>(p: T): T {
  if (isPraneshMember(p)) {
    return {
      ...p,
      userId: PRANESH_CANONICAL_UID,
      userEmail: PRANESH_CANONICAL_EMAIL,
      userName: PRANESH_CANONICAL_NAME
    };
  }
  return p;
}

export function getAppAvailableYears(): number[] {
  const startYear = 2026;
  const currentYear = new Date().getFullYear();
  const maxYear = Math.max(2028, currentYear + 2);
  const years: number[] = [];
  for (let y = startYear; y <= maxYear; y++) {
    years.push(y);
  }
  return years;
}

/**
 * Normalizes phone numbers to standard 10-digit format for accurate unique counts.
 */
export function normalizePhoneNumber(phone?: string | null): string {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

/**
 * Normalizes email address for deduplication and consistent matching.
 */
export function normalizeEmailAddress(email?: string | null): string {
  if (!email) return '';
  const trimmed = String(email).trim().toLowerCase();
  if (!trimmed || trimmed === '-' || trimmed === 'n/a' || trimmed === 'nil' || trimmed === 'none' || trimmed === 'no-email') {
    return '';
  }
  return trimmed;
}

/**
 * Parses a member joinDate string into numeric year, month (1-12), and day (1-31).
 * Supports YYYY-MM-DD (including ISO timestamps), DD-MM-YYYY, and DD/MM/YYYY.
 */
export function parseJoinDateParts(joinDate?: string | null): { year: number; month: number; day: number } | null {
  if (!joinDate) return null;
  const trimmed = String(joinDate).trim();
  if (!trimmed) return null;

  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (year >= 2000 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { year, month, day };
    }
  }

  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch) {
    const first = Number(dmyMatch[1]);
    const second = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (year >= 2000) {
      if (second >= 1 && second <= 12 && first >= 1 && first <= 31) {
        return { year, month: second, day: first };
      }
      if (first >= 1 && first <= 12 && second >= 1 && second <= 31) {
        return { year, month: first, day: second };
      }
    }
  }

  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    return {
      year: parsed.getFullYear(),
      month: parsed.getMonth() + 1,
      day: parsed.getDate(),
    };
  }

  return null;
}

/**
 * Determines the first month & year from which a member's monthly contributions start.
 * Rule: Members added post Dec 10th (Dec 11–31 of any year) start contributions from Jan of the next year.
 * Members added between Jan and Dec 10 start contributions from Jan of their joining year.
 */
export function getMemberContributionStart(joinDate?: string | null): { startMonth: number; startYear: number } {
  const parts = parseJoinDateParts(joinDate);
  if (!parts) {
    return { startMonth: 1, startYear: 2026 };
  }
  if (parts.month === 12 && parts.day > 10) {
    return { startMonth: 1, startYear: parts.year + 1 };
  }
  return { startMonth: 1, startYear: parts.year };
}

/**
 * Returns true if a member's monthly contribution obligation is active for (targetMonth, targetYear).
 */
export function isContributionDueForMemberInMonth(
  user: { joinDate?: string | null } | null | undefined,
  targetMonth: number,
  targetYear: number
): boolean {
  const { startMonth, startYear } = getMemberContributionStart(user?.joinDate);
  return targetYear > startYear || (targetYear === startYear && targetMonth >= startMonth);
}

/**
 * Normalizes a member display name for comparison / duplicate detection
 * without altering the stored display string.
 */
export function normalizeMemberName(name?: string | null): string {
  if (!name) return '';
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/**
 * Returns the canonical unique identifier for a member (preferring Firebase UID,
 * then Firestore document ID, then normalized email).
 */
export function getMemberIdentifier(
  u?: { uid?: string | null; id?: string | null; email?: string | null } | null
): string {
  if (!u) return '';
  if (u.uid && String(u.uid).trim()) return String(u.uid).trim();
  if (u.id && String(u.id).trim()) return String(u.id).trim();
  return normalizeEmailAddress(u.email);
}

/**
 * Computes the set of normalized emails that are shared by 2 or more distinct members.
 */
export function getSharedEmailSet(
  allUsers: Array<{ email?: string | null }> = []
): Set<string> {
  const counts = new Map<string, number>();
  allUsers.forEach(u => {
    const email = normalizeEmailAddress(u?.email);
    if (!email) return;
    counts.set(email, (counts.get(email) || 0) + 1);
  });
  const shared = new Set<string>();
  counts.forEach((count, email) => {
    if (count > 1) shared.add(email);
  });
  return shared;
}

type MatchableMember = {
  uid?: string | null;
  id?: string | null;
  userId?: string | null;
  email?: string | null;
  userEmail?: string | null;
  displayName?: string | null;
  userName?: string | null;
  phoneNumber?: string | null;
  joinDate?: string | null;
};

type MatchableRecord = {
  userId?: string | null;
  userEmail?: string | null;
  email?: string | null;
  userName?: string | null;
  displayName?: string | null;
  phoneNumber?: string | null;
  year?: any;
  month?: any;
  timestamp?: any;
};

function getNumericJoinDateRank(joinDate?: string | null): number {
  const parts = parseJoinDateParts(joinDate);
  if (!parts) return 20260101;
  return parts.year * 10000 + parts.month * 100 + parts.day;
}

/**
 * Finds the exact member from allUsers that owns a contribution, loan, or payment record,
 * safely disambiguating members who share the same email or mobile number.
 */
export function findMemberForRecord<T extends MatchableMember>(
  record?: MatchableRecord | null,
  allUsers: T[] = []
): T | undefined {
  if (!record || !allUsers || allUsers.length === 0) return undefined;

  if (isPraneshMember(record as any)) {
    const pranesh = allUsers.find(u => isPraneshMember(u as any));
    if (pranesh) return pranesh;
  }

  const recId = record.userId ? String(record.userId).trim() : '';
  if (recId && !recId.includes('@')) {
    const byId = allUsers.find(u => (u.uid && u.uid === recId) || (u.id && u.id === recId));
    if (byId) return byId;
  }

  const recEmail = normalizeEmailAddress(record.userEmail || record.email);
  const recName = normalizeMemberName(record.userName || record.displayName);

  if (recEmail) {
    const emailMatches = allUsers.filter(u => normalizeEmailAddress(u.email) === recEmail);
    if (emailMatches.length === 1) {
      return emailMatches[0];
    }
    if (emailMatches.length > 1) {
      if (recName) {
        const nameMatch = emailMatches.find(
          u => normalizeMemberName(getSafeMemberDisplayName(u, u.phoneNumber, u.email) || u.displayName) === recName ||
               normalizeMemberName(u.displayName) === recName
        );
        if (nameMatch) return nameMatch;
      }
      // If recId wasn't a matched doc id (e.g. a sibling record without userName), avoid false match if recId belongs elsewhere;
      // otherwise return the earliest-joined / authenticated matching member for pure legacy email-only records.
      if (!recId || recId.includes('@')) {
        const sortedMatches = [...emailMatches].sort((a, b) => {
          const aHasUid = a.uid && !String(a.uid).includes('@') ? 0 : 1;
          const bHasUid = b.uid && !String(b.uid).includes('@') ? 0 : 1;
          if (aHasUid !== bHasUid) return aHasUid - bHasUid;
          const aStart = getMemberContributionStart(a.joinDate).startYear;
          const bStart = getMemberContributionStart(b.joinDate).startYear;
          if (aStart !== bStart) return aStart - bStart;
          return getNumericJoinDateRank(a.joinDate) - getNumericJoinDateRank(b.joinDate);
        });
        return sortedMatches[0];
      }
    }
  }

  if (recName) {
    const byName = allUsers.find(
      u => normalizeMemberName(u.displayName) === recName ||
           normalizeMemberName(getSafeMemberDisplayName(u, u.phoneNumber, u.email)) === recName
    );
    if (byName) return byName;
  }

  return undefined;
}

/**
 * Determines whether a record (contribution, loan, payment) belongs to targetUser.
 * When allUsers is provided (or siblings share an email), disambiguates via uid/docId and userName
 * so family members sharing the same email or mobile remain isolated.
 */
export function isRecordMatchMember(
  record?: MatchableRecord | null,
  targetUser?: MatchableMember | null,
  allUsers: MatchableMember[] = []
): boolean {
  if (!record || !targetUser) return false;

  if (isPraneshMember(record as any) && isPraneshMember(targetUser as any)) {
    return true;
  }

  const fallbackTargetId = targetUser.userId && !String(targetUser.userId).includes('@') ? String(targetUser.userId).trim() : '';
  const targetUid = targetUser.uid ? String(targetUser.uid).trim() : fallbackTargetId;
  const targetDocId = targetUser.id ? String(targetUser.id).trim() : fallbackTargetId;
  const recId = record.userId ? String(record.userId).trim() : '';

  // 1. Direct unique ID match
  if (recId && !recId.includes('@')) {
    if ((targetUid && recId === targetUid) || (targetDocId && recId === targetDocId)) {
      return true;
    }
    // If record explicitly references a different known member ID, never match another sibling by email
    if (allUsers.length > 0) {
      const ownerById = allUsers.find(u => (u.uid && u.uid === recId) || (u.id && u.id === recId));
      if (ownerById) {
        return false;
      }
    }
  }

  const targetEmail = normalizeEmailAddress(targetUser.email || targetUser.userEmail);
  const recEmail = normalizeEmailAddress(record.userEmail || record.email);
  const targetName = normalizeMemberName(targetUser.displayName || targetUser.userName);
  const recName = normalizeMemberName(record.userName || record.displayName);

  // If record has no email at all, check email-in-userId legacy fallback
  if (!recEmail && recId && recId.includes('@') && normalizeEmailAddress(recId) === targetEmail) {
    // Handle below under same email rule
  } else if (!targetEmail || recEmail !== targetEmail) {
    return false;
  }

  // Same email: check if multiple members share this email
  const sameEmailUsers = allUsers.filter(u => normalizeEmailAddress(u.email) === targetEmail);
  const isSharedEmail = sameEmailUsers.length > 1;

  if (isSharedEmail) {
    // If record has a non-email userId and targetUser has a different uid/id, reject when target already has an ID
    if (recId && !recId.includes('@') && (targetUid || targetDocId)) {
      return false;
    }
    // Disambiguate using recorded userName when present
    if (recName && targetName) {
      return recName === targetName;
    }
    // Legacy email-only record with no userName and no non-email userId: attribute only to primary/earliest member
    const sortedSameEmail = [...sameEmailUsers].sort((a, b) => {
      const aHasUid = a.uid && !String(a.uid).includes('@') ? 0 : 1;
      const bHasUid = b.uid && !String(b.uid).includes('@') ? 0 : 1;
      if (aHasUid !== bHasUid) return aHasUid - bHasUid;
      const aStart = getMemberContributionStart(a.joinDate).startYear;
      const bStart = getMemberContributionStart(b.joinDate).startYear;
      if (aStart !== bStart) return aStart - bStart;
      return getNumericJoinDateRank(a.joinDate) - getNumericJoinDateRank(b.joinDate);
    });
    const targetKey = getMemberIdentifier(targetUser);
    const firstKey = getMemberIdentifier(sortedSameEmail[0]);
    if (!(targetKey && firstKey && targetKey === firstKey)) {
      return false;
    }
  }

  // Even when only one active member currently holds this email (e.g. legacy deleted/stale member or pre-sync cache):
  // 1) Never steal a record carrying a distinct non-email member ID when targetUser has its own ID
  if (recId && !recId.includes('@') && (targetUid || targetDocId) && recId !== targetUid && recId !== targetDocId) {
    return false;
  }

  // 2) Never attribute a record labeled for a different member name to a newly added / distinct member
  if (recName && targetName && recName !== targetName && !isGururajMember(targetUser as any)) {
    return false;
  }

  // 3) For members whose contribution start year is later than the record's year (e.g. post-Dec 10 member starting Jan next year),
  // never attribute prior-year email-only records unless explicitly matched by ID above or exact name.
  const recYear = resolveRecordYear(record);
  if (recYear > 0 && targetUser.joinDate) {
    const { startYear } = getMemberContributionStart(targetUser.joinDate);
    if (recYear < startYear && (!recName || !targetName || recName !== targetName)) {
      return false;
    }
  }

  return true;
}

/**
 * Normalizes raw Excel header names so case, spacing, punctuation, or trailing spaces
 * never cause columns like "Phone Number" or "Date of Joining" to be missed.
 */
function normalizeExcelHeaderKey(key: string): string {
  return String(key || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_.\-/]+/g, ' ');
}

export function normalizeExcelRow(row: Record<string, any>): Record<string, any> {
  const map: Record<string, any> = {};
  if (!row || typeof row !== 'object') return map;
  Object.keys(row).forEach(k => {
    const norm = normalizeExcelHeaderKey(k);
    if (norm && !(norm in map)) {
      map[norm] = row[k];
    }
    const compact = norm.replace(/\s+/g, '');
    if (compact && !(compact in map)) {
      map[compact] = row[k];
    }
  });
  return map;
}

export function getExcelCell(normalizedRow: Record<string, any>, aliases: string[]): any {
  for (const alias of aliases) {
    const norm = normalizeExcelHeaderKey(alias);
    if (norm in normalizedRow && normalizedRow[norm] !== undefined && normalizedRow[norm] !== null && String(normalizedRow[norm]).trim() !== '') {
      return normalizedRow[norm];
    }
    const compact = norm.replace(/\s+/g, '');
    if (compact in normalizedRow && normalizedRow[compact] !== undefined && normalizedRow[compact] !== null && String(normalizedRow[compact]).trim() !== '') {
      return normalizedRow[compact];
    }
  }
  return '';
}

export function formatExcelPhoneValue(raw: any): string {
  if (raw === undefined || raw === null || raw === '') return '';
  if (typeof raw === 'number') {
    if (!isFinite(raw)) return '';
    return String(Math.trunc(raw));
  }
  return String(raw).trim();
}

export interface LoanDisbursalBreakdown {
  modeLabel: 'Online' | 'Cash' | 'Cash + Online' | null;
  isSplit: boolean;
  cashAmount: number;
  onlineAmount: number;
  formattedMode: string;
  compactBreakdown: string;
}

export function getLoanDisbursalBreakdown(
  loan: {
    amount?: number;
    approvedAmount?: number;
    paymentMode?: string | null;
    paymentMethod?: string | null;
    disbursalMode?: string | null;
    cashAmount?: number | null;
    onlineAmount?: number | null;
  },
  inferredMode?: 'Online' | 'Cash' | 'Cash + Online' | null
): LoanDisbursalBreakdown {
  const total = Math.max(0, Number(loan.approvedAmount ?? loan.amount ?? 0) || 0);
  const rawMode = (loan.paymentMode || loan.paymentMethod || loan.disbursalMode || inferredMode || '').trim();
  const lowerMode = rawMode.toLowerCase();

  const hasExplicitCash = typeof loan.cashAmount === 'number' && !Number.isNaN(loan.cashAmount) && loan.cashAmount > 0;
  const hasExplicitOnline = typeof loan.onlineAmount === 'number' && !Number.isNaN(loan.onlineAmount) && loan.onlineAmount > 0;

  if (hasExplicitCash && hasExplicitOnline) {
    const cashAmount = Math.round(Number(loan.cashAmount));
    const onlineAmount = Math.round(Number(loan.onlineAmount));
    const compactBreakdown = `Cash ₹${cashAmount.toLocaleString('en-IN')} + Online ₹${onlineAmount.toLocaleString('en-IN')}`;
    return {
      modeLabel: 'Cash + Online',
      isSplit: true,
      cashAmount,
      onlineAmount,
      formattedMode: `Cash + Online (${compactBreakdown})`,
      compactBreakdown,
    };
  }

  if (lowerMode === 'cash' || (hasExplicitCash && !hasExplicitOnline)) {
    const cashAmount = hasExplicitCash ? Math.round(Number(loan.cashAmount)) : total;
    return {
      modeLabel: 'Cash',
      isSplit: false,
      cashAmount,
      onlineAmount: 0,
      formattedMode: 'Cash',
      compactBreakdown: '',
    };
  }

  if (lowerMode === 'online' || (hasExplicitOnline && !hasExplicitCash)) {
    const onlineAmount = hasExplicitOnline ? Math.round(Number(loan.onlineAmount)) : total;
    return {
      modeLabel: 'Online',
      isSplit: false,
      cashAmount: 0,
      onlineAmount,
      formattedMode: 'Online',
      compactBreakdown: '',
    };
  }

  if (lowerMode.includes('cash') && lowerMode.includes('online')) {
    const cashAmount = Math.max(0, Math.round(Number(loan.cashAmount) || 0));
    const onlineAmount = Math.max(0, Math.round(Number(loan.onlineAmount) || 0));
    const compactBreakdown =
      cashAmount > 0 || onlineAmount > 0
        ? `Cash ₹${cashAmount.toLocaleString('en-IN')} + Online ₹${onlineAmount.toLocaleString('en-IN')}`
        : '';
    return {
      modeLabel: 'Cash + Online',
      isSplit: true,
      cashAmount,
      onlineAmount,
      formattedMode: compactBreakdown ? `Cash + Online (${compactBreakdown})` : 'Cash + Online',
      compactBreakdown,
    };
  }

  return {
    modeLabel: null,
    isSplit: false,
    cashAmount: 0,
    onlineAmount: total,
    formattedMode: '-',
    compactBreakdown: '',
  };
}

export function inferLoanPaymentMode(
  loan: {
    cashAmount?: number | null;
    onlineAmount?: number | null;
    paymentMode?: 'Online' | 'Cash' | 'Cash + Online' | null;
    userId?: string | null;
    userEmail?: string | null;
    userName?: string | null;
    [key: string]: any;
  },
  users: MatchableMember[]
): 'Online' | 'Cash' | 'Cash + Online' | null {
  if ((loan.cashAmount || 0) > 0 && (loan.onlineAmount || 0) > 0) return 'Cash + Online';
  if (loan.paymentMode) return loan.paymentMode;
  const targetUser = findMemberForRecord(loan, users);
  const name = (targetUser?.displayName || loan.userName || loan.userEmail || '').toLowerCase().replace(/\s/g, '');
  if (name.includes('shreenidhi') || name.includes('prasad')) {
    return 'Online';
  }
  return null;
}

export const LIQUID_POOL_CALIBRATION_VERSION = '2026-12-14-cash30875-online12500';
export const LIQUID_POOL_BASELINE_CASH = 30875;
export const LIQUID_POOL_BASELINE_ONLINE = 12500;

export interface LiquidPoolCalibration {
  cashOffset: number;
  onlineOffset: number;
  version: string;
}

export interface FinancialPoolStats {
  totalSavings: number;
  totalCollected: number;
  availableBalance: number;
  outstandingPrincipal: number;
  totalInterest: number;
  totalLoanIssued: number;
  totalLoanPaid: number;
  contribCash: number;
  contribCashCount: number;
  contribOnline: number;
  contribOnlineCount: number;
  loanPrincipalCash: number;
  loanPrincipalOnline: number;
  loanInterestCash: number;
  loanInterestOnline: number;
  loanRepayCash: number;
  loanRepayOnline: number;
  loansDisbursedCash: number;
  loansDisbursedOnline: number;
  rawCashBalance: number;
  rawOnlineBalance: number;
  cashBalance: number;
  onlineBalance: number;
  paidContributionsCount: number;
  paidLoanPaymentsCount: number;
  approvedOrPaidLoansCount: number;
  approvedLoansCount: number;
}

function resolveRecordYear(record: { year?: any; timestamp?: any }): number {
  const numYear = Number(record?.year);
  if (Number.isFinite(numYear) && numYear > 0) return numYear;
  if (record?.timestamp && typeof record.timestamp.toDate === 'function') {
    const dt = record.timestamp.toDate();
    if (dt instanceof Date && !isNaN(dt.getTime())) {
      return dt.getFullYear();
    }
  }
  return 0;
}

export function filterValidLoanPayments<T extends { month?: any; year?: any; amount?: any; interest?: any }>(payments: T[]): T[] {
  return payments.filter(p => {
    const isApr2026 = Number(p.month) === 4 && Number(p.year) === 2026;
    const amt = Number(p.amount) || 0;
    const intr = Number(p.interest) || 0;
    const total = amt + intr;
    const isTestPayment = isApr2026 && (total === 20100 || amt === 20100 || amt === 20000);
    return !isTestPayment;
  });
}

export function computeFinancialPoolStats(params: {
  contributions: Array<{
    status?: string;
    year?: any;
    timestamp?: any;
    amount?: any;
    paymentMethod?: string | null;
    paymentMode?: string | null;
  }>;
  loanPayments: Array<{
    loanId?: string;
    status?: string;
    year?: any;
    timestamp?: any;
    amount?: any;
    interest?: any;
    paymentMethod?: string | null;
    paymentMode?: string | null;
  }>;
  loans: Array<{
    id?: string;
    status?: string;
    amount?: any;
    approvedAmount?: any;
    paymentMode?: string | null;
    paymentMethod?: string | null;
    disbursalMode?: string | null;
    cashAmount?: number | null;
    onlineAmount?: number | null;
    [key: string]: any;
  }>;
  calibration?: LiquidPoolCalibration | null;
  inferLoanMode?: (loan: any) => 'Online' | 'Cash' | 'Cash + Online' | null;
}): FinancialPoolStats {
  const { contributions, loanPayments, loans, calibration, inferLoanMode } = params;

  const paidContributions = contributions.filter(
    c => c.status === 'paid' && resolveRecordYear(c) >= 2026
  );

  const approvedOrPaidLoans = loans.filter(
    l => l.status === 'approved' || l.status === 'paid'
  );
  const activeLoanIds = new Set(approvedOrPaidLoans.map(l => l.id).filter(Boolean));
  const paidLoanPayments = loanPayments.filter(
    p => p.status === 'paid' && p.loanId && activeLoanIds.has(p.loanId) && resolveRecordYear(p) >= 2026
  );

  const totalCollected = paidContributions.reduce((acc, c) => acc + (Number(c.amount) || 0), 0);
  const totalInterest = paidLoanPayments.reduce((acc, p) => acc + (Number(p.interest) || 0), 0);
  const totalPrincipalPaid = paidLoanPayments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

  const approvedLoans = loans.filter(l => l.status === 'approved');
  const outstandingPrincipal = approvedLoans.reduce((acc, l) => {
    const payments = paidLoanPayments.filter(p => p.loanId === l.id);
    const paidOfThisLoan = payments.reduce((pAcc, p) => pAcc + (Number(p.amount) || 0), 0);
    const loanPrincipal = Number(l.approvedAmount ?? l.amount ?? 0) || 0;
    return acc + Math.max(0, loanPrincipal - paidOfThisLoan);
  }, 0);

  const totalSavings = totalCollected + totalInterest;
  const availableBalance = Math.max(0, totalSavings - outstandingPrincipal);

  let contribCash = 0;
  let contribCashCount = 0;
  let contribOnline = 0;
  let contribOnlineCount = 0;
  paidContributions.forEach(c => {
    const amt = Number(c.amount) || 0;
    const mode = String(c.paymentMethod || c.paymentMode || 'online').trim().toLowerCase();
    if (mode === 'cash') {
      contribCash += amt;
      contribCashCount += 1;
    } else {
      contribOnline += amt;
      contribOnlineCount += 1;
    }
  });

  let loanPrincipalCash = 0;
  let loanPrincipalOnline = 0;
  let loanInterestCash = 0;
  let loanInterestOnline = 0;
  paidLoanPayments.forEach(p => {
    const principal = Number(p.amount) || 0;
    const interest = Number(p.interest) || 0;
    const mode = String(p.paymentMode || p.paymentMethod || 'Online').trim().toLowerCase();
    if (mode === 'cash') {
      loanPrincipalCash += principal;
      loanInterestCash += interest;
    } else {
      loanPrincipalOnline += principal;
      loanInterestOnline += interest;
    }
  });

  const loanRepayCash = loanPrincipalCash + loanInterestCash;
  const loanRepayOnline = loanPrincipalOnline + loanInterestOnline;

  let loansDisbursedCash = 0;
  let loansDisbursedOnline = 0;
  let totalLoanIssued = 0;
  approvedOrPaidLoans.forEach(l => {
    const breakdown = getLoanDisbursalBreakdown(l, inferLoanMode ? inferLoanMode(l) : undefined);
    loansDisbursedCash += breakdown.cashAmount;
    loansDisbursedOnline += breakdown.onlineAmount;
    totalLoanIssued += Number(l.approvedAmount ?? l.amount ?? 0) || 0;
  });

  const rawCashBalance = (contribCash + loanRepayCash) - loansDisbursedCash;
  const rawOnlineBalance = (contribOnline + loanRepayOnline) - loansDisbursedOnline;

  const cashBalance = calibration
    ? rawCashBalance + (Number(calibration.cashOffset) || 0)
    : LIQUID_POOL_BASELINE_CASH;
  const onlineBalance = calibration
    ? rawOnlineBalance + (Number(calibration.onlineOffset) || 0)
    : LIQUID_POOL_BASELINE_ONLINE;

  return {
    totalSavings,
    totalCollected,
    availableBalance,
    outstandingPrincipal,
    totalInterest,
    totalLoanIssued,
    totalLoanPaid: totalPrincipalPaid,
    contribCash,
    contribCashCount,
    contribOnline,
    contribOnlineCount,
    loanPrincipalCash,
    loanPrincipalOnline,
    loanInterestCash,
    loanInterestOnline,
    loanRepayCash,
    loanRepayOnline,
    loansDisbursedCash,
    loansDisbursedOnline,
    rawCashBalance,
    rawOnlineBalance,
    cashBalance,
    onlineBalance,
    paidContributionsCount: paidContributions.length,
    paidLoanPaymentsCount: paidLoanPayments.length,
    approvedOrPaidLoansCount: approvedOrPaidLoans.length,
    approvedLoansCount: approvedLoans.length,
  };
}

