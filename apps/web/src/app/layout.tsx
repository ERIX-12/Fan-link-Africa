import type { Metadata, Viewport } from 'next';
import { PwaControls } from '@/components/pwa-controls';
import { WhatsAppSupport } from '@/components/whatsapp-support';
import './globals.css';

export const metadata: Metadata = {
  title: 'FANLINK AFRICA | Your Match. Your City. Your Experience.',
  description: 'Discover accommodation, transport, food and experiences across East Africa.',
  applicationName: 'FANLINK AFRICA',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'FANLINK' },
  icons: { icon: [{ url: '/icons/icon-192.png', type: 'image/png' }], apple: [{ url: '/icons/icon-192.svg', type: 'image/svg+xml' }] },
};

export const viewport: Viewport = { themeColor: '#143d31', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}<PwaControls /><WhatsAppSupport /></body>
    </html>
  );
}
