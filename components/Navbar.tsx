"use client";

import { useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const locale = useLocale();
  const pathname = usePathname();
  const nextLocale = locale === 'ar' ? 'en' : 'ar';
  const isRtl = locale === 'ar';

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Track mobile menu state

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: '/reciters', label: isRtl ? 'القراء' : 'Reciters' },
    { href: '/radio', label: isRtl ? 'الإذاعة' : 'Radio' },
    { href: '/videos', label: isRtl ? 'المرئيات' : 'Videos' },
    { href: '/hadith', label: isRtl ? 'الأحاديث' : 'Hadiths' },
  ];

  return (
    <>
      <nav
        className={`sticky top-0 z-[100] transition-all duration-500 ${
          isScrolled || isMenuOpen
            ? 'py-3 bg-white/80 backdrop-blur-2xl border-b border-slate-200/50 shadow-sm'
            : 'py-5 bg-transparent border-b border-transparent'
        }`}
      >
        <div className={`mx-auto flex max-w-7xl items-center justify-between px-6 ${isRtl ? 'flex-row-reverse' : ''}`}>

          {/* Logo Section */}
          <Link href="/" className="group flex items-center gap-2">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white font-black shadow-xl transition-all duration-500 group-hover:bg-emerald-600 group-hover:-rotate-12">
              Q
              <div className="absolute -inset-1 rounded-2xl bg-emerald-500 opacity-0 blur group-hover:opacity-30 transition-opacity"></div>
            </div>
            <span className="text-2xl font-black tracking-tighter text-slate-900">
              Quran<span className="text-emerald-600">Pro</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className={`hidden md:flex items-center gap-2 p-1 bg-slate-100/50 rounded-2xl border border-slate-200/50 ${isRtl ? 'flex-row-reverse' : ''}`}>
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-6 py-2 rounded-xl text-sm font-black transition-all duration-300 ${
                    isActive
                      ? 'bg-white text-emerald-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Side Actions */}
          <div className={`flex items-center gap-4 ${isRtl ? 'flex-row-reverse' : ''}`}>

            {/* Language Switcher Button (Desktop) */}
            <Link
              href={pathname}
              locale={nextLocale}
              className="hidden sm:flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-black text-slate-700 hover:border-emerald-500 hover:text-emerald-600 transition-all duration-300 shadow-xs"
            >
              <span className="text-lg">🌐</span>
              <span className="tracking-widest uppercase">{isRtl ? 'English' : 'العربية'}</span>
            </Link>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden h-11 w-11 rounded-2xl bg-slate-100 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-90"
              aria-label="Toggle Menu"
            >
              <span className={`w-6 h-0.5 bg-slate-800 rounded-full transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-slate-800 rounded-full transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-slate-800 rounded-full transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div
          className={`absolute top-full left-0 w-full bg-white/95 backdrop-blur-3xl border-b border-slate-200 transition-all duration-500 ease-in-out overflow-hidden md:hidden ${
            isMenuOpen ? 'max-h-[400px] opacity-100 shadow-xl' : 'max-h-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="flex flex-col p-6 gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-lg font-bold p-4 rounded-2xl transition-all ${
                  pathname === link.href ? 'bg-emerald-50 text-emerald-600' : 'text-slate-600 active:bg-slate-50'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Language Switcher (Mobile Only) */}
            <Link
              href={pathname}
              locale={nextLocale}
              className="flex items-center justify-between mt-4 p-4 rounded-2xl border border-slate-100 bg-slate-50 text-slate-900 font-bold"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">🌐</span>
                <span>{isRtl ? 'English' : 'اللغة العربية'}</span>
              </div>
              <span className="text-emerald-600">→</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Overlay for clicking outside to close */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-900/10 md:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
    </>
  );
}