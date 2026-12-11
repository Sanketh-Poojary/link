import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Link Manager — Pratheek',
  description: 'Fast, minimal link management and redirection',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
