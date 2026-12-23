import type { GiftTheme, OccasionOption } from '@/types/gift';

export const SITE_CONFIG = {
  name: 'AHAVAH',
  displayHost: 'ahavah.app',
  priceNgn: 3000,
  currencySymbol: '₦',
  maxUploadBytes: 8 * 1024 * 1024, // 8 MB raw cap before compression
  maxCompressedDimension: 1400,
  acceptedImageTypes: ['image/jpeg', 'image/png', 'image/webp'] as const,
  limits: {
    name: 24,
    headline: 48,
    message: 280,
    tag: 24,
    surpriseNote: 160,
    email: 120,
  },
} as const;

export const OCCASIONS: OccasionOption[] = [
  { value: 'birthday', label: 'Birthday', recipientPhrase: 'for your birthday', cardLabel: 'Birthday' },
  { value: 'valentines', label: "Valentine's", recipientPhrase: "for Valentine's", cardLabel: "Valentine's" },
  { value: 'anniversary', label: 'Anniversary', recipientPhrase: 'for our anniversary', cardLabel: 'Anniversary' },
  { value: 'graduation', label: 'Graduation', recipientPhrase: 'for your graduation', cardLabel: 'Graduation' },
  { value: 'just-because', label: 'Just because', recipientPhrase: 'just because', cardLabel: 'Just because' },
];

export const THEME_META: Record<
  GiftTheme,
  {
    label: string;
    defaultHeadline: string;
    tagPlaceholders: [string, string, string];
    bgDark: string;
    accentPrimary: string;
    accentSecondary: string;
    accentSoft: string;
    cream: string;
  }
> = {
  friendship: {
    label: 'Friendship',
    defaultHeadline: 'My favourite person to gist with',
    tagPlaceholders: ['Night reading', 'Cafeteria runs', 'That one inside joke'],
    bgDark: '#39243F',
    accentPrimary: '#F3D98B',
    accentSecondary: '#E98A75',
    accentSoft: '#C7B8DC',
    cream: '#FFF9EF',
  },
  romantic: {
    label: 'Romantic',
    defaultHeadline: 'Still my favourite hello',
    tagPlaceholders: ['Long walks', 'Our song', 'Silly voices'],
    bgDark: '#481C32',
    accentPrimary: '#EACB83',
    accentSecondary: '#D96C85',
    accentSoft: '#F7E9E4',
    cream: '#FFF9EF',
  },
};

export const DEMO_GIFT_TOKENS = {
  friendship: 'demo-friendship-dara',
  romantic: 'demo-romantic-dara',
} as const;
