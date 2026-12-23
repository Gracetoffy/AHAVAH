'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DeletionRequestModal } from '@/components/DeletionRequestModal';
import { SITE_CONFIG } from '@/config/site';
import { getLatestDemoGift } from '@/lib/draft-store';
import { formatOpenedTimestamp, sanitizeDisplayHost } from '@/lib/format';
import type { StoredGift } from '@/types/gift';
import styles from './page.module.css';

export default function ReadyPage() {
  const [gift, setGift] = useState<StoredGift | null>(null);
  const [host, setHost] = useState<string>(SITE_CONFIG.displayHost);
  const [copied, setCopied] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setHost(sanitizeDisplayHost());
      setGift(getLatestDemoGift());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const token = gift?.token ?? 'demo-friendship-dara';
  const displayLink = `${host}/g/${token}`;
  const isRomantic = gift?.theme === 'romantic';

  const handleCopy = async () => {
    const fullUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/g/${token}`
        : `https://${displayLink}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={`${styles.page} ${isRomantic ? styles.romanticPage : ''}`}>
      <main className={styles.card}>
        <h1 className={styles.title}>Your gift is ready</h1>
        <p className={styles.subtitle}>
          Send this link to your person. We&apos;ve also emailed it to you.
        </p>

        <div className={styles.linkBox} title={displayLink}>
          <span className={styles.linkText}>{displayLink}</span>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.primaryBtn} onClick={handleCopy}>
            {copied ? 'Link copied' : 'Copy link'}
          </button>
          <Link href={`/g/${token}`} className={`${styles.seeLink} text-link`}>
            See what they see
          </Link>
        </div>

        <p className={styles.status}>
          <span
            className={`${styles.statusDot} ${gift?.openedAt ? styles.statusDotOpened : ''}`}
            aria-hidden="true"
          />
          Opened: {formatOpenedTimestamp(gift?.openedAt ?? null)}
        </p>

        <div className={styles.secondaryRow}>
          <Link href="/create" className={`${styles.secondaryLink} text-link`}>
            Make another gift
          </Link>
          <span aria-hidden="true" className={styles.dot}>·</span>
          <button
            type="button"
            className={`${styles.secondaryBtn} text-link`}
            onClick={() => setShowDeleteModal(true)}
          >
            Ask to delete this gift
          </button>
        </div>
      </main>

      <DeletionRequestModal
        isOpen={showDeleteModal}
        defaultToken={displayLink}
        defaultEmail={gift?.senderEmail ?? ''}
        onClose={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
