import { Suspense } from 'react';
import { RecipientGiftClient } from './RecipientGiftClient';

export default function GiftTokenPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: '#39243F',
            color: '#FFF9EF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-body)',
          }}
        >
          Opening your gift…
        </div>
      }
    >
      <RecipientGiftClient />
    </Suspense>
  );
}
