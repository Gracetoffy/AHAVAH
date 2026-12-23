import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'A private gift for you — AHAVAH',
  description: 'A private AHAVAH gift page.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function GiftTokenLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
