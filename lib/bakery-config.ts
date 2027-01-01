export type StatusMode = 'auto' | 'open' | 'closed';

export interface BakeryProfile {
  name: string;
  tagline: string;
  statusMode: StatusMode;
  openTime: string; // HH:MM 24h
  closeTime: string; // HH:MM 24h
  closedDays: number[]; // 0 = Sunday ... 6 = Saturday
  googleReviewUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  youtubeHandle: string;
  youtubeUrl: string;
  facebookUrl: string;
  whatsappNumber: string; // digits with country code preferred
  whatsappMessage: string;
  phoneNumber: string;
  address: string;
  googleMapsUrl: string;
  poweredBy: string;
  coverImage: string;
  logoImage: string;
}

export const STORAGE_KEY = 'sweet-crumbs-bakery-profile-v1';
export const REVIEW_STORAGE_KEY = 'sweet-crumbs-bakery-last-review-v1';

const OLD_DEFAULT_NAME = 'Sweet Crumbs Bakery';
const OLD_DEFAULT_LOGO = '/images/bakery-logo.jpg';
const OLD_DEFAULT_POWERED_BY = 'Sweet Crumbs';
const OLD_DEFAULT_WHATSAPP_MESSAGE =
  "Hi Sweet Crumbs Bakery! I'd love to ask about today's fresh bakes.";
const OLD_DEFAULT_GOOGLE_REVIEW_URL =
  'https://www.google.com/maps/search/?api=1&query=Sweet+Crumbs+Bakery';
const OLD_DEFAULT_INSTAGRAM_URL =
  'https://www.instagram.com/sweetcrumbsbakery/';
const OLD_DEFAULT_INSTAGRAM_HANDLE = '@sweetcrumbsbakery';
const OLD_DEFAULT_WHATSAPP_NUMBER = '15552345678';
const OLD_DEFAULT_PHONE_NUMBER = '+1 (555) 234-5678';
const OLD_DEFAULT_ADDRESS = '214 Maple Street, Artisan Quarter';
const OLD_DEFAULT_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=214+Maple+Street+Sweet+Crumbs+Bakery';

export const DEFAULT_PROFILE: BakeryProfile = {
  name: 'Rashmis Basket',
  tagline: 'Freshly baked with love ❤️',
  statusMode: 'open',
  openTime: '07:00',
  closeTime: '19:00',
  closedDays: [],
  googleReviewUrl:
    "https://www.google.com/search?q=rashmi%27s+basket+cakes+%26+cafe+kopargaon+reviews&oq=rashmi%27s+basket+cakes+%26+cafe+&gs_lcrp=EgZjaHJvbWUqCggDEAAYgAQYogQyBggAEEUYOTIICAEQABgWGB4yBwgCEAAY7wUyCggDEAAYgAQYogQyCggEEAAYogQYiQUyBwgFEAAY7wUyBwgGEAAY7wXSAQoyNDcxMGowajE1qAIIsAIB&sourceid=chrome&source=chrome.rb&ie=UTF-8#lrd=0x3bdc45605e599b5f:0x10e396bfda8b3dcb,1,,,,",
  instagramHandle: '@rashmisbasket',
  instagramUrl:
    'https://www.instagram.com/rashmisbasket?utm_source=ig_web_button_share_sheet&fqnt=ZDNlZDc0MzIxNw==',
  youtubeHandle: '@rashmisbasket',
  youtubeUrl: 'https://www.youtube.com/@rashmisbasket',
  facebookUrl:
    'https://www.facebook.com/profile.php?id=100063704687454&ref=PROFILE_EDIT_xav_ig_profile_page_web#',
  whatsappNumber: '918275281676',
  whatsappMessage: "Hi Rashmis Basket! I'd love to ask about today's fresh bakes.",
  phoneNumber: '+91 82752 81676',
  address:
    'Shop No. 4, Baba Arcadia, Ram Mandir Road, Vivekanand Nagar, Kopargaon, Maharashtra 423601',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Shop+No.+4,+Baba+Arcadia,+Ram+Mandir+Road,+Vivekanand+Nagar,+Kopargaon,+Maharashtra+423601',
  poweredBy: 'Rashmis Basket',
  coverImage: '/images/bakery-cover.jpg',
  logoImage: '/images/rashmis-basket-logo.jpg',
};

export interface SavedReviewDraft {
  rating: number;
  note: string;
  submittedAt: string;
}

export function sanitizeExternalUrl(url: string, fallback: string): string {
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function buildTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function buildWhatsAppHref(number: string, message: string): string {
  const digits = number.replace(/\D/g, '');
  if (!digits) return 'https://wa.me/';
  const encoded = encodeURIComponent(message.trim());
  return encoded ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/${digits}`;
}

export function formatTime12h(time24: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time24);
  if (!match) return time24;
  const hourNum = Number(match[1]);
  const minute = match[2];
  if (Number.isNaN(hourNum) || hourNum < 0 || hourNum > 23) return time24;
  const period = hourNum >= 12 ? 'PM' : 'AM';
  const displayHour = hourNum % 12 === 0 ? 12 : hourNum % 12;
  return `${displayHour}:${minute} ${period}`;
}

export function computeOpenStatus(profile: BakeryProfile): {
  isOpen: boolean;
  label: string;
  detail: string;
} {
  if (profile.statusMode === 'open') {
    return {
      isOpen: true,
      label: 'Open Today',
      detail: `${formatTime12h(profile.openTime)} – ${formatTime12h(profile.closeTime)}`,
    };
  }
  if (profile.statusMode === 'closed') {
    return {
      isOpen: false,
      label: 'Closed Now',
      detail: `Opens ${formatTime12h(profile.openTime)}`,
    };
  }

  const now = new Date();
  const day = now.getDay();
  if (profile.closedDays.includes(day)) {
    return {
      isOpen: false,
      label: 'Closed Today',
      detail: `Opens ${formatTime12h(profile.openTime)} tomorrow`,
    };
  }

  const [openH, openM] = profile.openTime.split(':').map(Number);
  const [closeH, closeM] = profile.closeTime.split(':').map(Number);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = (openH || 0) * 60 + (openM || 0);
  const closeMinutes = (closeH || 0) * 60 + (closeM || 0);

  if (nowMinutes >= openMinutes && nowMinutes < closeMinutes) {
    return {
      isOpen: true,
      label: 'Open Today',
      detail: `Until ${formatTime12h(profile.closeTime)}`,
    };
  }
  return {
    isOpen: false,
    label: 'Closed Now',
    detail: `Opens ${formatTime12h(profile.openTime)}`,
  };
}

export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function loadStoredProfile(): BakeryProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<BakeryProfile>;
    const name =
      !parsed.name || parsed.name === OLD_DEFAULT_NAME
        ? DEFAULT_PROFILE.name
        : parsed.name;
    const logoImage =
      !parsed.logoImage || parsed.logoImage === OLD_DEFAULT_LOGO
        ? DEFAULT_PROFILE.logoImage
        : parsed.logoImage;
    const poweredBy =
      !parsed.poweredBy || parsed.poweredBy === OLD_DEFAULT_POWERED_BY
        ? DEFAULT_PROFILE.poweredBy
        : parsed.poweredBy;
    const whatsappMessage =
      !parsed.whatsappMessage ||
      parsed.whatsappMessage === OLD_DEFAULT_WHATSAPP_MESSAGE
        ? DEFAULT_PROFILE.whatsappMessage
        : parsed.whatsappMessage;
    const googleReviewUrl =
      !parsed.googleReviewUrl ||
      parsed.googleReviewUrl === OLD_DEFAULT_GOOGLE_REVIEW_URL
        ? DEFAULT_PROFILE.googleReviewUrl
        : parsed.googleReviewUrl;
    const instagramUrl =
      !parsed.instagramUrl ||
      parsed.instagramUrl === OLD_DEFAULT_INSTAGRAM_URL
        ? DEFAULT_PROFILE.instagramUrl
        : parsed.instagramUrl;
    const instagramHandle =
      !parsed.instagramHandle ||
      parsed.instagramHandle === OLD_DEFAULT_INSTAGRAM_HANDLE
        ? DEFAULT_PROFILE.instagramHandle
        : parsed.instagramHandle;
    const whatsappNumber =
      !parsed.whatsappNumber ||
      parsed.whatsappNumber === OLD_DEFAULT_WHATSAPP_NUMBER
        ? DEFAULT_PROFILE.whatsappNumber
        : parsed.whatsappNumber;
    const phoneNumber =
      !parsed.phoneNumber || parsed.phoneNumber === OLD_DEFAULT_PHONE_NUMBER
        ? DEFAULT_PROFILE.phoneNumber
        : parsed.phoneNumber;
    const address =
      !parsed.address || parsed.address === OLD_DEFAULT_ADDRESS
        ? DEFAULT_PROFILE.address
        : parsed.address;
    const googleMapsUrl =
      !parsed.googleMapsUrl || parsed.googleMapsUrl === OLD_DEFAULT_MAPS_URL
        ? DEFAULT_PROFILE.googleMapsUrl
        : parsed.googleMapsUrl;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      name,
      logoImage,
      poweredBy,
      whatsappMessage,
      googleReviewUrl,
      instagramUrl,
      instagramHandle,
      whatsappNumber,
      phoneNumber,
      address,
      googleMapsUrl,
      closedDays: Array.isArray(parsed.closedDays)
        ? parsed.closedDays.filter((d): d is number => typeof d === 'number')
        : DEFAULT_PROFILE.closedDays,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveStoredProfile(profile: BakeryProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Storage quota or privacy mode fallback: fail silently
  }
}
