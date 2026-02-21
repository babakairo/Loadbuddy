import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: {
    template: '%s | Loadbuddy',
    default: 'Loadbuddy — Zimbabwe Logistics Marketplace',
  },
  description: 'Connect shippers with transporters across Zimbabwe. Post loads, bid, and track deliveries.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
