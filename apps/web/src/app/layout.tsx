import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FANLINK AFRICA | Your Match. Your City. Your Experience.',
  description: 'Discover accommodation, transport, food and experiences across East Africa.',
  applicationName: 'FANLINK AFRICA',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
