import type { Metadata, Viewport } from 'next';
import { Forum, Instrument_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const display = Forum({ weight: '400', subsets: ['latin'], variable: '--display', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin'], variable: '--text', display: 'swap' });
const title = 'AUREL, a 78 metre motor yacht', description = 'Walk the decks of AUREL, a 78 metre motor yacht, choose her finish, then take the helm and sail her between six islands.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100'), title, description,
  ...(process.env.NEXT_PUBLIC_CONCEPT ? { robots: { index: false, follow: false } } : {}),
  openGraph: { title, description, type: 'website', images: [{ url: '/share.jpg', width: 1200, height: 630, alt: 'AUREL at sea in early light' }] }, twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#07121f', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning><body>{children}</body></html>;
}
