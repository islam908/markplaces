import { ReactNode, useEffect } from 'react';
import Header from './Header';
import GoogleOneTap from '@/components/GoogleOneTap';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
  hideHeader?: boolean;
}

const Layout = ({ children, hideHeader = false }: LayoutProps) => {
  // Reset any zoom/scroll state on mount to ensure consistent layout
  useEffect(() => {
    window.scrollTo(0, 0);
    // Force a reflow to recalculate layout after navigation
    document.documentElement.style.zoom = '';
  }, []);

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden w-full max-w-full">
      {!hideHeader && <Header />}
      <GoogleOneTap />
      <main className="flex-1 overflow-x-hidden">{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
