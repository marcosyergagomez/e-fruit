import type { Metadata } from 'next';
import { Fraunces, Source_Sans_3 } from 'next/font/google';
import { CartProvider } from '@/components/cart-provider';
import { FruteroChat } from '@/components/frutero-chat';
import { LocaleProvider } from '@/components/locale-provider';
import './globals.css';

const display = Fraunces({
  variable: '--font-display',
  subsets: ['latin'],
});

const sans = Source_Sans_3({
  variable: '--font-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'e-fruit',
  description: 'Demo ecommerce de frutería para portfolio y demos con clientes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${display.variable} ${sans.variable} antialiased`}>
        <LocaleProvider>
          <CartProvider>
            {children}
            <FruteroChat />
          </CartProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
