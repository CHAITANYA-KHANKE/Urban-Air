import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aeriq — A little awareness. A healthier every day.',
  description: 'Your thoughtful, everyday air-quality companion. Understand your air, plan your day, and build healthier habits.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
