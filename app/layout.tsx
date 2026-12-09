import React from 'react';
import type { Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/components/AuthProvider';
import { BottomNav } from '@/components/BottomNav';
import { OnboardingTour } from '@/components/OnboardingTour';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';

export const metadata = {
  title: 'Oja Worker Portal',
  description: 'Manage your jobs and earnings on Oja',
  manifest: '/manifest.json',
};

export const viewport: Viewport = { themeColor: '#028090', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            {children}
            <BottomNav />
            <OnboardingTour />
          </AuthProvider>
          <ServiceWorkerRegister />
        </ThemeProvider>
      </body>
    </html>
  );
}
