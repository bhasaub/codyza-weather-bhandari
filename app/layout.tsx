import './extended.css';
import './globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Codyza Weather',
  description: 'Global weather intelligence',
  icons: { icon: { url: '/weather_app_logo.jpeg', type: 'image/jpeg' } },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
