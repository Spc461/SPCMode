import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { SpcModeProvider } from '@/context/spc-mode-context';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'SPCMode - Scroll. Push. Conquer.',
  description: 'An app that gamifies your screen time, requiring push-ups to unlock scrolling on short-video platforms.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#2E3A40',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <SpcModeProvider>
          {children}
          <Toaster />
        </SpcModeProvider>
      </body>
    </html>
  );
}
