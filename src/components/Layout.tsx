import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, Lock } from 'lucide-react';
import { fetchSettings } from '../lib/api';
import { Settings } from '../types';

export default function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const location = useLocation();

  useEffect(() => {
    fetchSettings().then(setSettings).catch(console.error);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const siteTitle = settings?.siteTitle || 'Assam-Guwahati Teer Result';
  const themeColor = settings?.themeColor || '#b91c1c';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">
      <header className="text-white shadow-md sticky top-0 z-50" style={{ backgroundColor: themeColor }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo Section */}
            <div className="flex-shrink-0">
              <Link to="/" className="flex items-center">
                {settings?.logoUrl ? (
                  <img 
                    src={settings.logoUrl} 
                    alt={siteTitle} 
                    className="h-auto w-28 md:w-36 object-contain rounded shadow-sm" 
                  />
                ) : (
                  <span className="font-bold text-xl tracking-tight">{siteTitle}</span>
                )}
              </Link>
            </div>

            {/* Desktop Navigation - Centered Links */}
            <nav className="hidden md:flex flex-1 justify-center items-center space-x-6 lg:space-x-8 px-4">
              <Link to="/" className="hover:text-gray-200 transition-colors font-medium whitespace-nowrap">Home</Link>
              <Link to="/assam-guwahati-teer-previous-results" className="hover:text-gray-200 transition-colors font-medium whitespace-nowrap">Previous Results</Link>
              <Link to="/assam-guwahati-teer-common-number" className="hover:text-gray-200 transition-colors font-medium whitespace-nowrap">Common Numbers</Link>
              <Link to="/about" className="hover:text-gray-200 transition-colors font-medium whitespace-nowrap">About</Link>
            </nav>

            {/* Admin Section - Right Aligned */}
            <div className="hidden md:flex items-center flex-shrink-0">
              <Link to="/admin" className="bg-white/20 hover:bg-white/30 p-2 rounded-md transition-colors flex items-center justify-center" aria-label="Admin Login">
                <Lock className="w-5 h-5" />
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md hover:bg-black/10 focus:outline-none"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white text-gray-900 shadow-lg absolute w-full border-b border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link to="/" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-100">Home</Link>
              <Link to="/assam-guwahati-teer-previous-results" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-100">Previous Results</Link>
              <Link to="/assam-guwahati-teer-common-number" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-100">Common Numbers</Link>
              <Link to="/about" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-100">About</Link>
              <div className="border-t border-gray-200 pt-2 mt-2">
                <Link to="/admin" className="flex items-center px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50">
                  <Lock className="w-5 h-5 mr-3" />
                  Admin Login
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-gray-900 text-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-gray-400">
            {settings?.footerText || `© ${new Date().getFullYear()} ${siteTitle}. All rights reserved.`}
          </p>
          <p className="text-xs text-gray-500 mt-2 max-w-2xl mx-auto">
            Disclaimer: This website is for informational purposes only. We do not promote or encourage gambling. Teer is a traditional game played in Assam, India.
          </p>
        </div>
      </footer>
    </div>
  );
}
