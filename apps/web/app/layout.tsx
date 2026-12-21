import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { BadgeProvider } from '@/components/BadgeProvider';
import { CartProvider } from '@/components/CartProvider';
import { ChatWidget } from '@/components/ChatWidget';
import { PageTransition } from '@/components/PageTransition';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { PwaRegister } from '@/components/PwaRegister';
import { MobileExperience } from '@/components/MobileExperience';
import { PullToRefresh } from '@/components/PullToRefresh';
import { NotificationPrompt } from '@/components/NotificationPrompt';
import { InstallPrompt } from '@/components/InstallPrompt';
import { MobileCategoryTabs } from '@/components/MobileCategoryTabs';
import { PublicRealtime } from '@/components/PublicRealtime';
import './globals.css';

export const metadata: Metadata = {
  title: 'MF Business — Téléphones originaux à Kinshasa | Maison Forlife Business',
  description:
    'iPhone, Samsung Galaxy, Google Pixel, Huawei, Xiaomi, Honor et Oppo : des téléphones originaux, garantis 12 mois et livrés à Kinshasa. Paiement à la livraison.',
  applicationName: 'MF Business',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'MF Business' },
  icons: {
    icon: '/favicon.png',
    apple: '/icons/apple-touch-icon.png',
  },
  openGraph: {
    title: 'MF Business — La tech, avec soin.',
    description:
      'Téléphones originaux choisis avec soin. Livraison 24–48 h à Kinshasa, garantie 12 mois.',
    type: 'website',
    locale: 'fr_CD',
  },
};

export const viewport: Viewport = {
  themeColor: '#0f0f0f',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__mfInstallPrompt=e;window.dispatchEvent(new CustomEvent('mf-install-available'));});",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Bodoni+Moda:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Aller au contenu
        </a>
        <CartProvider>
          <BadgeProvider>
            <Header />
            <MobileCategoryTabs />
            <PageTransition>{children}</PageTransition>
            <Footer />
            <BottomNav />
            <ChatWidget />
            <PublicRealtime />
          </BadgeProvider>
        </CartProvider>
        <PwaRegister />
        <MobileExperience />
        <PullToRefresh />
        <NotificationPrompt />
        <InstallPrompt />
      </body>
    </html>
  );
}
