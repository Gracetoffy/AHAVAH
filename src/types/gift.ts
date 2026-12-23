export type GiftTheme = 'friendship' | 'romantic';

export type OccasionValue =
  | 'birthday'
  | 'valentines'
  | 'anniversary'
  | 'graduation'
  | 'just-because';

export interface OccasionOption {
  value: OccasionValue;
  label: string;
  recipientPhrase: string;
  cardLabel: string;
}

export interface GiftPhoto {
  id: string;
  src: string;
  alt: string;
  sizeBytes?: number;
}

export interface GiftDraft {
  theme: GiftTheme;
  theirName: string;
  yourName: string;
  occasion: OccasionValue;
  headline: string;
  message: string;
  tags: [string, string, string];
  surpriseNote: string;
  photos: GiftPhoto[];
  senderEmail: string;
}

export interface StoredGift extends GiftDraft {
  token: string;
  createdAt: string;
  year: number;
  openedAt: string | null;
  priceNgn: number;
  isDemo?: boolean;
}
