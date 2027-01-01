import type { Metadata } from 'next';
import { Lato, Poppins, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';

const lato = Lato({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--font-lato',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-spline-sans-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Rashmis Basket',
  description:
    'Freshly baked with love — leave a Google review, follow on Instagram, chat on WhatsApp, call, or get directions to Rashmis Basket.',
  openGraph: {
    title: 'Rashmis Basket',
    description:
      'Freshly baked with love — leave a Google review, follow on Instagram, chat on WhatsApp, call, or get directions to Rashmis Basket.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rashmis Basket',
    description:
      'Freshly baked with love — leave a Google review, follow on Instagram, chat on WhatsApp, call, or get directions to Rashmis Basket.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${lato.variable} ${poppins.variable} ${splineSansMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-light-background text-light-on-background font-body antialiased selection:bg-light-secondary-container selection:text-light-on-secondary-container"
      >
        {children}
      </body>
    </html>
  );
}
