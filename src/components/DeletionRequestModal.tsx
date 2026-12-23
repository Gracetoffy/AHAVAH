'use client';

import { useEffect, useState } from 'react';
import styles from './DeletionRequestModal.module.css';

interface DeletionRequestModalProps {
  isOpen: boolean;
  defaultToken?: string;
  defaultEmail?: string;
  onClose: () => void;
}

export function DeletionRequestModal({
  isOpen,
  defaultToken = '',
  defaultEmail = '',
  onClose,
}: DeletionRequestModalProps) {
  if (!isOpen) return null;

  return (
    <DeletionRequestDialog
      key={`${defaultEmail}-${defaultToken}`}
      defaultToken={defaultToken}
      defaultEmail={defaultEmail}
      onClose={onClose}
    />
  );
}

function DeletionRequestDialog({
  defaultToken,
  defaultEmail,
  onClose,
}: Omit<DeletionRequestModalProps, 'isOpen'>) {
  const [email, setEmail] = useState(defaultEmail ?? '');
  const [giftLinkOrToken, setGiftLinkOrToken] = useState(defaultToken ?? '');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="deletion-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.dialog}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close deletion request dialog"
        >
          ×
        </button>

        {submitted ? (
          <div className={styles.success}>
            <h2 id="deletion-modal-title" className={styles.title}>
              Request noted
            </h2>
            <p className={styles.copy}>
              In Step 1 this is a local demo preview. Once Supabase is connected in Step 2, your
              request will queue the gift and its private photos for permanent deletion within 48
              hours.
            </p>
            <button type="button" className={styles.primaryBtn} onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <h2 id="deletion-modal-title" className={styles.title}>
              Ask to delete a gift
            </h2>
            <p className={styles.copy}>
              Enter the sender email and gift link so we can verify ownership and take down the page
              and photos.
            </p>

            <label className={styles.field}>
              <span className={styles.label}>Email used to send the gift</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={styles.input}
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Gift link or token</span>
              <input
                type="text"
                required
                value={giftLinkOrToken}
                onChange={(e) => setGiftLinkOrToken(e.target.value)}
                placeholder="ahavah.app/g/..."
                className={styles.input}
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Note (optional)</span>
              <textarea
                rows={2}
                maxLength={240}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Anything we should know"
                className={styles.textarea}
              />
            </label>

            <div className={styles.actions}>
              <button type="submit" className={styles.primaryBtn}>
                Send deletion request
              </button>
              <button type="button" className={styles.ghostBtn} onClick={onClose}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
