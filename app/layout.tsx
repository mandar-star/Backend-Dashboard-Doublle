import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Doublle · Admin Dashboard',
  description: 'Live admin view of users and project briefs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
