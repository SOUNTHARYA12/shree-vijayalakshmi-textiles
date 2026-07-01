import { Inter, Playfair_Display, Cormorant_Garamond } from 'next/font/google';
import '../styles/globals.css';
import { Toaster } from 'react-hot-toast';
import AuthProvider from '../components/auth/AuthProvider';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });
const cormorant = Cormorant_Garamond({
  weight: ['300', '400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-cormorant'
});

export const metadata = {
  title: {
    default: 'Shree Vijayalakshmi Textiles - Premium Sarees & Ethnic Wear',
    template: '%s | Shree Vijayalakshmi Textiles'
  },
  description: 'Discover exquisite Kanchipuram silk, Banarasi, Patola, and bridal sarees at Shree Vijayalakshmi Textiles. Authentic quality, heritage craft, modern elegance.',
  keywords: ['sarees', 'silk sarees', 'Kanchipuram', 'Banarasi', 'bridal sarees', 'ethnic wear', 'Tamil Nadu'],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'Shree Vijayalakshmi Textiles',
  },
  robots: { index: true, follow: true },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${cormorant.variable}`}>
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#7B1C2E',
                color: '#fff',
                fontFamily: 'Inter, sans-serif',
                borderRadius: '8px',
                padding: '12px 20px',
              },
              success: {
                style: { background: '#2d6a4f' },
                iconTheme: { primary: '#fde68a', secondary: '#2d6a4f' }
              },
              error: {
                style: { background: '#7B1C2E' }
              }
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
