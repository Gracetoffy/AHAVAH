'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DeletionRequestModal } from '@/components/DeletionRequestModal';
import { KeepsakeCard } from '@/components/KeepsakeCard';
import { DEMO_GIFT_TOKENS, SITE_CONFIG } from '@/config/site';
import { formatNgn } from '@/lib/format';
import type { GiftTheme } from '@/types/gift';
import styles from './page.module.css';

export function LandingClient() {
  const [heroTheme, setHeroTheme] = useState<GiftTheme>('friendship');
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const isRomantic = heroTheme === 'romantic';

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark}>
          {SITE_CONFIG.name}
        </Link>
        <Link href="/create" className={`${styles.headerLink} text-link`}>
          Make a gift
        </Link>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1 className={styles.headline}>
              Make your person a gift they&apos;ll want to post.
            </h1>
            <p className={styles.subtitle}>
              Your photos and your words become a private page and a keepsake card. For best
              friends, birthdays and Valentine&apos;s.
            </p>
            <div className={styles.ctaRow}>
              <Link href="/create" className={styles.primaryBtn}>
                Start for free
              </Link>
              <p className={styles.priceNote}>
                Preview first. Pay {formatNgn()} only when you send.
              </p>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.cardTilt}>
              <KeepsakeCard
                theme={heroTheme}
                theirName="Dara"
                headline={
                  isRomantic ? 'Still my favourite hello' : 'My favourite person to gist with'
                }
                photoSrc={isRomantic ? '/images/romantic-hero.jpg' : '/images/friends-hero.jpg'}
                photoAlt={
                  isRomantic
                    ? 'Young couple walking together at sunset'
                    : 'Two best friends laughing together at a campus cafe'
                }
                tags={isRomantic ? ['Long walks', 'Our song'] : ['Night reading', 'Cafeteria runs']}
                occasionLabel={isRomantic ? "Valentine's" : 'Birthday'}
                year={2027}
                siteHost={SITE_CONFIG.displayHost}
                variant="hero"
              />
            </div>

            <div className={styles.themeSwitch} role="tablist" aria-label="Preview card theme">
              <button
                type="button"
                role="tab"
                aria-selected={!isRomantic}
                className={`${styles.themeChip} ${!isRomantic ? styles.themeChipActive : ''}`}
                onClick={() => setHeroTheme('friendship')}
              >
                Friendship
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRomantic}
                className={`${styles.themeChip} ${isRomantic ? styles.themeChipRomantic : ''}`}
                onClick={() => setHeroTheme('romantic')}
              >
                Romantic
              </button>
            </div>
          </div>
        </section>

        <section className={styles.steps} aria-label="How AHAVAH works">
          <article className={`${styles.stepCard} ${styles.stepGold}`}>
            <h2 className={styles.stepTitle}>1. Add photos and words</h2>
            <p className={styles.stepDesc}>A few minutes on your laptop.</p>
          </article>

          <article className={`${styles.stepCard} ${styles.stepLavender}`}>
            <h2 className={styles.stepTitle}>2. See it, then pay</h2>
            <p className={styles.stepDesc}>Check the page and card before spending a naira.</p>
          </article>

          <article className={`${styles.stepCard} ${styles.stepBlush}`}>
            <h2 className={styles.stepTitle}>3. Send the link</h2>
            <p className={styles.stepDesc}>Only people with your link can open it.</p>
          </article>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerLinks}>
          <Link href={`/g/${DEMO_GIFT_TOKENS.friendship}`} className="text-link">
            Sample Friendship gift
          </Link>
          <span aria-hidden="true" className={styles.dot}>·</span>
          <Link href={`/g/${DEMO_GIFT_TOKENS.romantic}`} className="text-link">
            Sample Romantic gift
          </Link>
          <span aria-hidden="true" className={styles.dot}>·</span>
          <button
            type="button"
            className={`${styles.footerBtn} text-link`}
            onClick={() => setShowDeleteModal(true)}
          >
            Ask to delete a gift
          </button>
        </div>
        <p className={styles.footerNote}>Step 1 preview · Sample screens with fake data</p>
      </footer>

      <DeletionRequestModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
