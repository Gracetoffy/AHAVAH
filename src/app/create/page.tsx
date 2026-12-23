'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { OCCASIONS, SITE_CONFIG, THEME_META } from '@/config/site';
import { getEmptyDraft, loadDraft, saveDraft } from '@/lib/draft-store';
import { formatBytes } from '@/lib/format';
import { compressImageToDataUrl } from '@/lib/image-utils';
import type { GiftDraft, GiftPhoto, GiftTheme, OccasionValue } from '@/types/gift';
import styles from './page.module.css';

export default function CreateGiftPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<GiftDraft>(() => getEmptyDraft('friendship'));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const existing = loadDraft();
      if (existing) {
        setDraft(existing);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const isRomantic = draft.theme === 'romantic';
  const themeMeta = THEME_META[draft.theme];

  const handleThemeChange = (nextTheme: GiftTheme) => {
    setDraft((prev) => {
      const prevDefault = THEME_META[prev.theme].defaultHeadline;
      const shouldSwapHeadline = !prev.headline.trim() || prev.headline === prevDefault;
      return {
        ...prev,
        theme: nextTheme,
        headline: shouldSwapHeadline ? THEME_META[nextTheme].defaultHeadline : prev.headline,
      };
    });
  };

  const handlePhotoSelect = async (slotIndex: number, file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);
    setUploadingSlot(slotIndex);

    try {
      const compressed: GiftPhoto = await compressImageToDataUrl(file);
      setDraft((prev) => {
        const nextPhotos = [...prev.photos];
        if (slotIndex < nextPhotos.length) {
          nextPhotos[slotIndex] = compressed;
        } else {
          nextPhotos.push(compressed);
        }
        return { ...prev, photos: nextPhotos.slice(0, 3) };
      });
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not load that image.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const removePhoto = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const updateTag = (index: 0 | 1 | 2, value: string) => {
    setDraft((prev) => {
      const nextTags: [string, string, string] = [...prev.tags] as [string, string, string];
      nextTags[index] = value;
      return { ...prev, tags: nextTags };
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!draft.theirName.trim()) {
      setErrorMsg('Please enter their name.');
      return;
    }
    if (!draft.yourName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!draft.message.trim()) {
      setErrorMsg('Write a short message so the letter and keepsake card feel personal.');
      return;
    }

    const cleaned: GiftDraft = {
      ...draft,
      theirName: draft.theirName.trim(),
      yourName: draft.yourName.trim(),
      headline: draft.headline.trim() || THEME_META[draft.theme].defaultHeadline,
      message: draft.message.trim(),
      tags: [draft.tags[0].trim(), draft.tags[1].trim(), draft.tags[2].trim()],
      surpriseNote: draft.surpriseNote.trim(),
    };

    saveDraft(cleaned);
    router.push('/preview');
  };

  const slotLabels = ['Main photo', 'Photo 2 (optional)', 'Photo 3 (optional)'];

  return (
    <div className={`${styles.page} ${isRomantic ? styles.romanticPage : ''}`}>
      <main className={styles.container}>
        <div className={styles.topRow}>
          <Link href="/" className={`${styles.backLink} text-link`}>
            Back
          </Link>
        </div>

        <h1 className={styles.title}>Tell us about your person</h1>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.themeRow} role="radiogroup" aria-label="Gift theme">
            {(['friendship', 'romantic'] as GiftTheme[]).map((themeKey) => {
              const active = draft.theme === themeKey;
              return (
                <button
                  key={themeKey}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleThemeChange(themeKey)}
                  className={`${styles.themePill} ${active ? styles.themePillActive : ''}`}
                >
                  {THEME_META[themeKey].label}
                </button>
              );
            })}
          </div>

          <div className={styles.rowThree}>
            <label className={styles.field}>
              <span className={styles.label}>
                Their name
                <span className={styles.counter}>
                  {draft.theirName.length}/{SITE_CONFIG.limits.name}
                </span>
              </span>
              <input
                type="text"
                maxLength={SITE_CONFIG.limits.name}
                placeholder="Dara"
                value={draft.theirName}
                onChange={(e) => setDraft((prev) => ({ ...prev, theirName: e.target.value }))}
                className={styles.input}
                required
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>
                Your name
                <span className={styles.counter}>
                  {draft.yourName.length}/{SITE_CONFIG.limits.name}
                </span>
              </span>
              <input
                type="text"
                maxLength={SITE_CONFIG.limits.name}
                placeholder="Tomi"
                value={draft.yourName}
                onChange={(e) => setDraft((prev) => ({ ...prev, yourName: e.target.value }))}
                className={styles.input}
                required
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Occasion</span>
              <select
                value={draft.occasion}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    occasion: e.target.value as OccasionValue,
                  }))
                }
                className={styles.select}
              >
                {OCCASIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={styles.photoSection}>
            <div className={styles.photoHeader}>
              <span className={styles.label}>Main photo</span>
              <span className={styles.hint}>
                JPG, PNG, or WebP · Max {Math.round(SITE_CONFIG.maxUploadBytes / (1024 * 1024))} MB
                · Compressed automatically
              </span>
            </div>

            <div className={styles.photoGrid}>
              {[0, 1, 2].map((slotIndex) => {
                const photo = draft.photos[slotIndex];
                const isPrimary = slotIndex === 0;
                const isBusy = uploadingSlot === slotIndex;
                return (
                  <div
                    key={slotIndex}
                    className={`${styles.photoSlot} ${isPrimary ? styles.photoSlotPrimary : ''}`}
                  >
                    {photo ? (
                      <div className={styles.previewWrap}>
                        <img src={photo.src} alt={photo.alt} className={styles.previewImg} />
                        <button
                          type="button"
                          className={styles.removePhotoBtn}
                          onClick={() => removePhoto(slotIndex)}
                          aria-label={`Remove ${slotLabels[slotIndex]}`}
                        >
                          Remove
                        </button>
                        {photo.sizeBytes && (
                          <span className={styles.photoSize}>{formatBytes(photo.sizeBytes)}</span>
                        )}
                      </div>
                    ) : (
                      <label className={styles.uploadLabel}>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            void handlePhotoSelect(slotIndex, f);
                            e.target.value = '';
                          }}
                          className={styles.fileInput}
                        />
                        <span className={styles.uploadTitle}>
                          {isBusy ? 'Compressing…' : slotLabels[slotIndex]}
                        </span>
                        <span className={styles.uploadSub}>
                          {isPrimary ? 'Shown on keepsake card' : 'Shown in gift gallery'}
                        </span>
                      </label>
                    )}
                  </div>
                );
              })}
            </div>

            {photoError && (
              <p className={styles.errorText} role="alert">
                {photoError}
              </p>
            )}
          </div>

          <label className={styles.field}>
            <span className={styles.label}>
              Keepsake card headline
              <span className={styles.counter}>
                {draft.headline.length}/{SITE_CONFIG.limits.headline}
              </span>
            </span>
            <input
              type="text"
              maxLength={SITE_CONFIG.limits.headline}
              placeholder={themeMeta.defaultHeadline}
              value={draft.headline}
              onChange={(e) => setDraft((prev) => ({ ...prev, headline: e.target.value }))}
              className={styles.input}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              Your message
              <span className={styles.counter}>
                {draft.message.length}/{SITE_CONFIG.limits.message}
              </span>
            </span>
            <textarea
              rows={5}
              maxLength={SITE_CONFIG.limits.message}
              placeholder="Say the thing you never get round to saying."
              value={draft.message}
              onChange={(e) => setDraft((prev) => ({ ...prev, message: e.target.value }))}
              className={styles.textarea}
              required
            />
          </label>

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>
              Three things that are so you two (optional)
            </legend>
            <div className={styles.stackedInputs}>
              {([0, 1, 2] as const).map((idx) => (
                <div key={idx} className={styles.tagRow}>
                  <input
                    type="text"
                    maxLength={SITE_CONFIG.limits.tag}
                    placeholder={themeMeta.tagPlaceholders[idx]}
                    value={draft.tags[idx]}
                    onChange={(e) => updateTag(idx, e.target.value)}
                    className={styles.input}
                    aria-label={`Thing ${idx + 1}`}
                  />
                  <span className={styles.tagCounter}>
                    {draft.tags[idx].length}/{SITE_CONFIG.limits.tag}
                  </span>
                </div>
              ))}
            </div>
          </fieldset>

          <label className={styles.field}>
            <span className={styles.label}>
              Hidden surprise note (optional)
              <span className={styles.counter}>
                {draft.surpriseNote.length}/{SITE_CONFIG.limits.surpriseNote}
              </span>
            </span>
            <input
              type="text"
              maxLength={SITE_CONFIG.limits.surpriseNote}
              placeholder="Revealed at the end"
              value={draft.surpriseNote}
              onChange={(e) => setDraft((prev) => ({ ...prev, surpriseNote: e.target.value }))}
              className={styles.input}
            />
          </label>

          {errorMsg && (
            <p className={styles.errorText} role="alert">
              {errorMsg}
            </p>
          )}

          <div className={styles.submitRow}>
            <button type="submit" className={styles.primaryBtn}>
              Preview my gift
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
