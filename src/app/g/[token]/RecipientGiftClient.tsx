'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DeletionRequestModal } from '@/components/DeletionRequestModal';
import { KeepsakeCard } from '@/components/KeepsakeCard';
import { SITE_CONFIG } from '@/config/site';
import { getStoredGiftByToken, markGiftOpened } from '@/lib/draft-store';
import { getOccasionOption, sanitizeDisplayHost } from '@/lib/format';
import type { GiftPhoto, StoredGift } from '@/types/gift';
import styles from './page.module.css';

export function RecipientGiftClient() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? '';

  const [gift, setGift] = useState<StoredGift | null>(null);
  const [notFoundState, setNotFoundState] = useState(false);
  const [host, setHost] = useState<string>(SITE_CONFIG.displayHost);
  const [showMessage, setShowMessage] = useState(true);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [downloadNote, setDownloadNote] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<GiftPhoto | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setHost(sanitizeDisplayHost());
      if (!token) return;
      const found = getStoredGiftByToken(token);
      if (!found) {
        setNotFoundState(true);
        return;
      }
      const updated = markGiftOpened(token) ?? found;
      setGift(updated);
    });
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto]);

  if (notFoundState) {
    return (
      <div className={styles.page}>
        <main className={styles.emptyState}>
          <h1 className={styles.emptyTitle}>We couldn&apos;t find this gift</h1>
          <p className={styles.emptySub}>
            This link may be from another browser during Step 1 local preview, or the gift may have
            been removed.
          </p>
          <div className={styles.emptyActions}>
            <Link href="/" className={styles.lightPillBtn}>
              Back to AHAVAH
            </Link>
            <Link href="/create" className={`${styles.bottomLink} text-link`}>
              Make a gift
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (!gift) {
    return (
      <div className={styles.page}>
        <main className={styles.emptyState}>
          <p className={styles.emptySub}>Opening your gift…</p>
        </main>
      </div>
    );
  }

  const isRomantic = gift.theme === 'romantic';
  const occasion = getOccasionOption(gift.occasion);
  const mainPhoto = gift.photos[0];
  const galleryPhotos = gift.photos.slice(0, 3);
  const tileColors = isRomantic
    ? ['#D96C85', '#F7E9E4', '#EACB83']
    : ['#C7B8DC', '#E98A75', '#F3D98B'];

  const handleDownloadClick = () => {
    setDownloadNote(true);
  };

  return (
    <div className={`${styles.page} ${isRomantic ? styles.romanticPage : ''}`}>
      <main className={styles.container}>
        <header className={styles.intro}>
          <h1 className={styles.title}>{gift.theirName}, this one&apos;s for you</h1>
          <p className={styles.subtitle}>
            From {gift.yourName}, {occasion.recipientPhrase}
          </p>
        </header>

        {galleryPhotos.length > 0 && (
          <section
            className={`${styles.gallery} ${
              galleryPhotos.length === 1
                ? styles.galleryOne
                : galleryPhotos.length === 2
                  ? styles.galleryTwo
                  : styles.galleryThree
            }`}
            aria-label="Gift photos"
          >
            {galleryPhotos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                className={styles.photoCard}
                style={{ backgroundColor: tileColors[index % tileColors.length] }}
                onClick={() => setLightboxPhoto(photo)}
                aria-label={`Open photo ${index + 1}`}
              >
                <img src={photo.src} alt={photo.alt} className={styles.photoImg} />
              </button>
            ))}
          </section>
        )}

        <section className={styles.letterSection} aria-label="Personal letter">
          <div className={styles.letterCard}>
            <p className={styles.letterText}>{gift.message}</p>
          </div>
        </section>

        {gift.surpriseNote.trim().length > 0 && (
          <section className={styles.surpriseSection} aria-label="Hidden surprise note">
            {!surpriseOpen ? (
              <button
                type="button"
                className={styles.surpriseBtn}
                onClick={() => setSurpriseOpen(true)}
              >
                Open your surprise
              </button>
            ) : (
              <div className={styles.surpriseCard}>
                <span className={styles.surpriseEyebrow}>A little extra note</span>
                <p className={styles.surpriseText}>{gift.surpriseNote}</p>
                <button
                  type="button"
                  className={`${styles.surpriseToggle} text-link`}
                  onClick={() => setSurpriseOpen(false)}
                >
                  Tuck back away
                </button>
              </div>
            )}
          </section>
        )}

        <hr className={styles.divider} />

        <section className={styles.keepsakeSection} aria-label="Your keepsake card">
          <div className={styles.keepsakeHeader}>
            <h2 className={styles.keepsakeTitle}>Your keepsake</h2>
            <p className={styles.keepsakeSub}>
              Choose what goes on the card before you share it.
            </p>

            <label className={styles.toggleLabel}>
              <input
                type="checkbox"
                checked={showMessage}
                onChange={(e) => setShowMessage(e.target.checked)}
                className={styles.checkbox}
              />
              <span>Show the message</span>
            </label>
          </div>

          <div className={styles.keepsakeWrap}>
            <KeepsakeCard
              theme={gift.theme}
              theirName={gift.theirName}
              headline={gift.headline}
              photoSrc={mainPhoto?.src}
              photoAlt={mainPhoto?.alt}
              message={gift.message}
              showMessage={showMessage}
              tags={gift.tags}
              occasionLabel={occasion.cardLabel}
              year={gift.year}
              siteHost={host}
            />
          </div>

          <div className={styles.keepsakeActions}>
            <button
              type="button"
              className={styles.lightPillBtn}
              onClick={handleDownloadClick}
            >
              Download keepsake
            </button>

            {downloadNote && (
              <p className={styles.downloadHint} role="status">
                1080 × 1350 PNG export is built in <strong>Step 3</strong>. For now, toggle
                &ldquo;Show the message&rdquo; to preview both card versions.
              </p>
            )}

            <Link href="/create" className={`${styles.bottomLink} text-link`}>
              Make one for someone else
            </Link>
          </div>
        </section>

        <footer className={styles.footer}>
          <Link href="/" className="text-link">
            Back to AHAVAH
          </Link>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            className={`${styles.footerBtn} text-link`}
            onClick={() => setShowDeleteModal(true)}
          >
            Ask to delete this gift
          </button>
        </footer>
      </main>

      {lightboxPhoto && (
        <div
          className={styles.lightboxBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Expanded photo"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            className={styles.lightboxClose}
            onClick={() => setLightboxPhoto(null)}
            aria-label="Close photo"
          >
            ×
          </button>
          <img
            src={lightboxPhoto.src}
            alt={lightboxPhoto.alt}
            className={styles.lightboxImg}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <DeletionRequestModal
        isOpen={showDeleteModal}
        defaultToken={`${host}/g/${gift.token}`}
        onClose={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
