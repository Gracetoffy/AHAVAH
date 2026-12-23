'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { KeepsakeCard } from '@/components/KeepsakeCard';
import { DEMO_GIFT_TOKENS, SITE_CONFIG } from '@/config/site';
import {
  DEMO_GIFTS,
  createDemoGiftFromDraft,
  loadDraft,
  saveDraft,
} from '@/lib/draft-store';
import { formatNgn, getOccasionOption, sanitizeDisplayHost } from '@/lib/format';
import type { GiftDraft } from '@/types/gift';
import styles from './page.module.css';

export default function PreviewPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<GiftDraft>(() => {
    const sample = DEMO_GIFTS[DEMO_GIFT_TOKENS.friendship];
    return {
      theme: sample.theme,
      theirName: sample.theirName,
      yourName: sample.yourName,
      occasion: sample.occasion,
      headline: sample.headline,
      message: sample.message,
      tags: sample.tags,
      surpriseNote: sample.surpriseNote,
      photos: sample.photos,
      senderEmail: '',
    };
  });
  const [isSample, setIsSample] = useState(true);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [showPagePreview, setShowPagePreview] = useState(false);
  const [host, setHost] = useState<string>(SITE_CONFIG.displayHost);
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setHost(sanitizeDisplayHost());
      setCurrentYear(new Date().getFullYear());
      const saved = loadDraft();
      if (saved) {
        setDraft(saved);
        setEmail(saved.senderEmail || '');
        setIsSample(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!showPagePreview) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowPagePreview(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPagePreview]);

  const occasion = getOccasionOption(draft.occasion);
  const isRomantic = draft.theme === 'romantic';
  const mainPhoto = draft.photos[0];
  const displayYear = currentYear + (draft.occasion === 'valentines' ? 1 : 0);

  const handlePayDemo = (event: React.FormEvent) => {
    event.preventDefault();
    setEmailError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address so we can send your gift link.');
      return;
    }

    const updatedDraft: GiftDraft = {
      ...draft,
      senderEmail: trimmedEmail,
    };

    saveDraft(updatedDraft);
    createDemoGiftFromDraft(updatedDraft);
    router.push('/ready');
  };

  return (
    <div className={`${styles.page} ${isRomantic ? styles.romanticPage : ''}`}>
      <main className={styles.container}>
        <div className={styles.topRow}>
          <Link href="/create" className={`${styles.editLink} text-link`}>
            Edit my gift
          </Link>
          {isSample && (
            <span className={styles.samplePill}>Showing sample draft</span>
          )}
        </div>

        <div className={styles.grid}>
          <section className={styles.leftCol}>
            <h1 className={styles.title}>Here&apos;s what they&apos;ll get</h1>
            <p className={styles.subtitle}>
              A private page with your photos, letter and surprise, plus this keepsake card without
              the watermark.
            </p>

            <form onSubmit={handlePayDemo} className={styles.checkoutCard} noValidate>
              <div className={styles.priceRow}>
                <span className={styles.itemName}>One gift</span>
                <span className={styles.price}>{formatNgn()}</span>
              </div>

              <label className={styles.field}>
                <span className={styles.label}>Your email, for your link</span>
                <input
                  type="email"
                  required
                  value={email}
                  maxLength={SITE_CONFIG.limits.email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={styles.input}
                />
              </label>

              {emailError && (
                <p className={styles.errorText} role="alert">
                  {emailError}
                </p>
              )}

              <button type="submit" className={styles.payBtn}>
                Pay {formatNgn()}
              </button>

              <p className={styles.paymentNote}>
                Card, bank transfer &amp; USSD via Paystack. Step 1 demo — no charge is made.
              </p>
            </form>

            <button
              type="button"
              className={`${styles.previewPageLink} text-link`}
              onClick={() => setShowPagePreview(true)}
            >
              Preview the full gift page (watermarked)
            </button>
          </section>

          <section className={styles.rightCol} aria-label="Watermarked keepsake card preview">
            <div className={styles.cardWrap}>
              <KeepsakeCard
                theme={draft.theme}
                theirName={draft.theirName}
                headline={draft.headline}
                photoSrc={mainPhoto?.src}
                photoAlt={mainPhoto?.alt}
                message={draft.message}
                showMessage
                tags={draft.tags}
                occasionLabel={occasion.cardLabel}
                year={displayYear}
                siteHost={host}
                watermarked
              />
            </div>
          </section>
        </div>
      </main>

      {showPagePreview && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Watermarked recipient page preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPagePreview(false);
          }}
        >
          <div
            className={`${styles.modalSheet} ${
              isRomantic ? styles.modalRomantic : styles.modalFriendship
            }`}
          >
            <div className={styles.modalHeader}>
              <span className={styles.modalTag}>PREVIEW ONLY · WATERMARKED</span>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setShowPagePreview(false)}
              >
                Close
              </button>
            </div>

            <div className={styles.modalContent}>
              <h2 className={styles.modalTitle}>
                {draft.theirName || 'Your person'}, this one&apos;s for you
              </h2>
              <p className={styles.modalSub}>
                From {draft.yourName || 'you'}, {occasion.recipientPhrase}
              </p>

              {draft.photos.length > 0 && (
                <div className={styles.modalPhotos}>
                  {draft.photos.slice(0, 3).map((photo) => (
                    <div key={photo.id} className={styles.modalPhotoWrap}>
                      <img src={photo.src} alt={photo.alt} className={styles.modalPhoto} />
                    </div>
                  ))}
                </div>
              )}

              <div className={styles.modalLetter}>
                <p>{draft.message}</p>
              </div>

              {draft.surpriseNote && (
                <p className={styles.modalSurpriseNote}>
                  Hidden surprise note included (revealed when they tap &ldquo;Open your
                  surprise&rdquo;).
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
