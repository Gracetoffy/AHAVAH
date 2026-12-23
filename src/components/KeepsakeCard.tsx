'use client';

import type { GiftTheme } from '@/types/gift';
import styles from './KeepsakeCard.module.css';

interface KeepsakeCardProps {
  theme: GiftTheme;
  theirName: string;
  headline: string;
  photoSrc?: string;
  photoAlt?: string;
  message?: string;
  showMessage?: boolean;
  tags?: string[];
  occasionLabel: string;
  year: number;
  siteHost: string;
  watermarked?: boolean;
  variant?: 'full' | 'hero';
  className?: string;
}

export function KeepsakeCard({
  theme,
  theirName,
  headline,
  photoSrc,
  photoAlt,
  message,
  showMessage = true,
  tags = [],
  occasionLabel,
  year,
  siteHost,
  watermarked = false,
  variant = 'full',
  className = '',
}: KeepsakeCardProps) {
  const safeName = (theirName || 'Your person').trim().toUpperCase();
  const cleanTags = tags.map((t) => t.trim()).filter(Boolean).slice(0, 3);
  const trimmedMessage = (message ?? '').trim();
  const shouldShowMessage = showMessage && trimmedMessage.length > 0 && variant === 'full';
  const isRomantic = theme === 'romantic';

  return (
    <article
      className={[
        styles.card,
        isRomantic ? styles.romantic : styles.friendship,
        variant === 'hero' ? styles.heroVariant : styles.fullVariant,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={`${isRomantic ? 'Romantic' : 'Friendship'} keepsake card for ${safeName}`}
    >
      <div className={styles.inner}>
        <p className={styles.eyebrow}>AHAVAH · FOR {safeName}</p>

        <h3 className={styles.headline}>{headline.trim() || (isRomantic ? 'Still my favourite hello' : 'My favourite person to gist with')}</h3>

        <div className={styles.photoStage}>
          <div className={styles.photoFrame}>
            {photoSrc ? (
              <img
                src={photoSrc}
                alt={photoAlt || `Main memory photo for ${theirName || 'your person'}`}
                className={styles.photo}
              />
            ) : (
              <span className={styles.photoPlaceholder}>
                {variant === 'hero' ? 'Sample photo' : 'Your photo'}
              </span>
            )}
          </div>

          {watermarked && (
            <div className={styles.watermarkBand} aria-hidden="true">
              <span>PREVIEW ONLY</span>
            </div>
          )}
        </div>

        {shouldShowMessage && (
          <p className={styles.message}>{trimmedMessage}</p>
        )}

        {cleanTags.length > 0 && (
          isRomantic ? (
            <div className={styles.romanticTags}>
              {cleanTags.map((tag, index) => (
                <span key={`${tag}-${index}`} className={styles.romanticTag}>
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <div className={styles.friendshipTags}>
              {cleanTags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className={`${styles.pill} ${
                    index === 0 ? styles.pillGold : index === 1 ? styles.pillCoral : styles.pillLavender
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>
          )
        )}

        {variant === 'full' && (
          <footer className={styles.footer}>
            <span className={styles.meta}>
              {occasionLabel} · {year}
            </span>
            <span className={styles.credit}>Make yours: {siteHost}</span>
          </footer>
        )}
      </div>
    </article>
  );
}
