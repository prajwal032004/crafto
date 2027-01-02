import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import Nav from '@/components/site/Nav'; import Footer from '@/components/site/Footer'; import Motion from '@/components/motion/Motion';
import './globals.css';
const head = Space_Grotesk({ subsets: ['latin'], variable: '--font-head', display: 'swap' });
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const text = 'Exploring the engineering, science and discoveries shaping humanity’s journey beyond our planet.';
export const metadata: Metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3200'), title: { default: 'ORBITAL. Beyond the limits of Earth.', template: '%s | ORBITAL' }, description: text, robots: process.env.NEXT_PUBLIC_BASE ? { index: false } : undefined, openGraph: { title: 'ORBITAL. Beyond the limits of Earth.', description: text, type: 'website', images: ['/img/limb.webp'] } };
export const viewport: Viewport = { themeColor: '#050608' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body><a className="skip" href="#main">Skip to content</a><Nav /><main id="main" tabIndex={-1} style={{ outline: 'none' }}>{children}</main><Footer /><Motion /></body>
    </html>
  );
}
