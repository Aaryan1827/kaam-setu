import type { Metadata } from 'next';
import { Inter, Noto_Sans_Devanagari, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { RoleProvider } from '@/lib/role-context';
import { CompareProvider } from '@/lib/compare-context';
import { StoreProvider } from '@/lib/store';
import { AppShell } from '@/components/AppShell';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
});

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-devanagari',
});

export const metadata: Metadata = {
  title: 'KAAM-SETU | Har Hunar Ki Pehchaan. Har Worker Ko Kaam.',
  description:
    'Digital identity, scannable Worker ID cards, before-and-after proof of work, and local jobs for India’s skilled workforce.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${devanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 font-sans text-slate-900">
        <RoleProvider>
          <CompareProvider>
            <StoreProvider>
              <AppShell>{children}</AppShell>
            </StoreProvider>
          </CompareProvider>
        </RoleProvider>
      </body>
    </html>
  );
}
