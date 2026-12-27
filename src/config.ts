// Central wedding configuration — every component reads from here.

export const WEDDING = {
  bride: {
    firstName: 'Darsha',
    fullName: 'Darsha Perera',
    parents: 'Daughter of Mr. M.A.W. Perera & Mrs. P.S. Wijedasa',
  },
  groom: {
    firstName: 'Lahiru',
    fullName: 'Lahiru Shaminda',
    parents: 'Son of the Late M.T.S. Perera & the Late A.N.P.P. Pigera',
  },
  date: new Date('2027-03-11T09:00:00'),
  dateLong: 'Thursday, 11 March 2027',
  dateDots: '11 . 03 . 2027',
  dateFooter: 'March 11, 2027',
  monthYear: 'March 2027',
  startTime: '09:00 AM',
  endTime: '04:00 PM',
  venue: 'Hotel Seagate',
  venueCity: 'Kaluthara',
  mapQuery: 'Hotel Seagate Kalutara Sri Lanka',
  rsvpContacts: [
    { name: 'Darsha', phone: '077 959 1624', tel: '+94779591624' },
    { name: 'Lahiru', phone: '075 913 3528', tel: '+94759133528' },
  ],
};

// Google Apps Script Web App URL (see code.ts). Paste your deployment URL here,
// or set VITE_GOOGLE_APPS_SCRIPT_URL in a .env file / Vercel env vars.
export const GOOGLE_SCRIPT_URL: string =
  import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL ||
  'https://script.google.com/macros/s/AKfycbxCLkcwgkKq5J2ntdT5tzmTlwWiqmJwWdZGp_4vChDK698kT73TUaHbD9pgDlJl1KTU/exec';

/** Send a row to the Google Sheet. `sheet` is "RSVP" or "Wishes". */
export async function submitToSheet(sheet: 'RSVP' | 'Wishes', data: Record<string, string>) {
  if (!GOOGLE_SCRIPT_URL.startsWith('https://')) {
    throw new Error('Google Apps Script URL is not configured in src/config.ts');
  }
  const body = new URLSearchParams({ sheet, ...data });
  await fetch(GOOGLE_SCRIPT_URL, { method: 'POST', mode: 'no-cors', body });
}

// ---------- Guest personalisation ----------

export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;
export type Prefix = (typeof PREFIXES)[number];

/** Combine prefix + name. "Dear" adds nothing (the greeting already says Dear). */
export function buildDisplayName(prefix: Prefix, name: string): string {
  const n = name.trim().replace(/\s+/g, ' ');
  if (!n) return '';
  switch (prefix) {
    case 'Family':
      return `${n} and Family`;
    case 'Dear':
      return n;
    default:
      return `${prefix} ${n}`;
  }
}

/** URL-safe path segment. Dots are encoded too so dev servers don't treat it as a file. */
export function encodeGuestSegment(displayName: string): string {
  return encodeURIComponent(displayName).replace(/\./g, '%2E');
}

export function buildInviteLink(displayName: string, baseUrl = window.location.origin): string {
  return `${baseUrl.replace(/\/+$/, '')}/${encodeGuestSegment(displayName)}`;
}

/** Read the guest display name from `/{guestName}` (or legacy `?prefix=&name=`). */
export function getGuestDisplayName(): string {
  const params = new URLSearchParams(window.location.search);
  const legacyName = params.get('name');
  if (legacyName) {
    const legacyPrefix = params.get('prefix');
    return [legacyPrefix, legacyName].filter(Boolean).join(' ').trim();
  }

  const segment = window.location.pathname.split('/').filter(Boolean)[0] || '';
  if (!segment || segment.toLowerCase() === 'admin') return '';
  try {
    return decodeURIComponent(segment).trim().slice(0, 120);
  } catch {
    return '';
  }
}

export function buildInviteMessage(displayName: string, link: string): string {
  return `Dear ${displayName} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${WEDDING.groom.firstName} & ${WEDDING.bride.firstName}`;
}
