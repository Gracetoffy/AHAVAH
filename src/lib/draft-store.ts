import { DEMO_GIFT_TOKENS, SITE_CONFIG, THEME_META } from '@/config/site';
import { generateGiftToken } from '@/lib/format';
import type { GiftDraft, StoredGift } from '@/types/gift';

const DRAFT_KEY = 'ahavah_draft_v1';
const GIFTS_KEY = 'ahavah_demo_gifts_v1';
const LATEST_TOKEN_KEY = 'ahavah_latest_token_v1';

export const DEMO_GIFTS: Record<string, StoredGift> = {
  [DEMO_GIFT_TOKENS.friendship]: {
    token: DEMO_GIFT_TOKENS.friendship,
    theme: 'friendship',
    theirName: 'Dara',
    yourName: 'Tomi',
    occasion: 'birthday',
    headline: 'My favourite person to gist with',
    message: 'You make the long days shorter. Thank you for always saving me a seat.',
    tags: ['Night reading', 'Cafeteria runs', 'Inside jokes'],
    surpriseNote: 'I already booked our table for Friday evening after your last paper — treat is on me.',
    photos: [
      { id: 'demo-f-1', src: '/images/friends-hero.jpg', alt: 'Laughing together at the campus cafe' },
      { id: 'demo-f-2', src: '/images/cafe-moment.jpg', alt: 'Iced coffee and birthday postcard' },
      { id: 'demo-f-3', src: '/images/night-study.jpg', alt: 'Late night reading desk with two mugs' },
    ],
    senderEmail: 'tomi@example.com',
    createdAt: '2026-12-22T10:00:00.000Z',
    year: 2027,
    openedAt: null,
    priceNgn: SITE_CONFIG.priceNgn,
    isDemo: true,
  },
  [DEMO_GIFT_TOKENS.romantic]: {
    token: DEMO_GIFT_TOKENS.romantic,
    theme: 'romantic',
    theirName: 'Dara',
    yourName: 'Tomi',
    occasion: 'valentines',
    headline: 'Still my favourite hello',
    message: 'Every ordinary day is better with you in it.',
    tags: ['Long walks', 'Our song', 'Silly voices'],
    surpriseNote: 'Meet me by the botanical garden gate at 5pm on Saturday — I packed the playlist and pastries.',
    photos: [
      { id: 'demo-r-1', src: '/images/romantic-hero.jpg', alt: 'Walking together at golden hour' },
      { id: 'demo-r-2', src: '/images/cafe-moment.jpg', alt: 'Iced coffee and postcard afternoon' },
      { id: 'demo-r-3', src: '/images/night-study.jpg', alt: 'Quiet evening lamp and two mugs' },
    ],
    senderEmail: 'tomi@example.com',
    createdAt: '2026-12-22T10:00:00.000Z',
    year: 2027,
    openedAt: null,
    priceNgn: SITE_CONFIG.priceNgn,
    isDemo: true,
  },
};

export function getEmptyDraft(theme: GiftDraft['theme'] = 'friendship'): GiftDraft {
  return {
    theme,
    theirName: '',
    yourName: '',
    occasion: theme === 'romantic' ? 'valentines' : 'birthday',
    headline: THEME_META[theme].defaultHeadline,
    message: '',
    tags: ['', '', ''],
    surpriseNote: '',
    photos: [],
    senderEmail: '',
  };
}

export function loadDraft(): GiftDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GiftDraft;
  } catch {
    return null;
  }
}

export function saveDraft(draft: GiftDraft): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

function loadStoredMap(): Record<string, StoredGift> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(GIFTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, StoredGift>;
  } catch {
    return {};
  }
}

function saveStoredMap(map: Record<string, StoredGift>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GIFTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in Step 1 demo mode.
  }
}

export function createDemoGiftFromDraft(draft: GiftDraft): StoredGift {
  const token = generateGiftToken();
  const gift: StoredGift = {
    ...draft,
    token,
    createdAt: new Date().toISOString(),
    year: new Date().getFullYear() + (draft.occasion === 'valentines' ? 1 : 0),
    openedAt: null,
    priceNgn: SITE_CONFIG.priceNgn,
  };

  const map = loadStoredMap();
  map[token] = gift;
  saveStoredMap(map);

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LATEST_TOKEN_KEY, token);
    } catch {
      // Ignore storage errors
    }
  }
  return gift;
}

export function getStoredGiftByToken(token: string): StoredGift | null {
  const map = loadStoredMap();
  if (map[token]) return map[token];
  if (DEMO_GIFTS[token]) return DEMO_GIFTS[token];
  return null;
}

export function getLatestDemoGift(): StoredGift {
  if (typeof window !== 'undefined') {
    try {
      const latestToken = window.localStorage.getItem(LATEST_TOKEN_KEY);
      if (latestToken) {
        const found = getStoredGiftByToken(latestToken);
        if (found) return found;
      }
    } catch {
      // Ignore storage errors
    }
  }
  return DEMO_GIFTS[DEMO_GIFT_TOKENS.friendship];
}

export function markGiftOpened(token: string): StoredGift | null {
  if (DEMO_GIFTS[token]) {
    // Don't permanently mutate static sample gift opened state across visits.
    return { ...DEMO_GIFTS[token], openedAt: new Date().toISOString() };
  }
  const map = loadStoredMap();
  const gift = map[token];
  if (!gift) return null;
  if (!gift.openedAt) {
    gift.openedAt = new Date().toISOString();
    map[token] = gift;
    saveStoredMap(map);
  }
  return gift;
}
