"use client";

import { useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const locale = useLocale();
  const pathname = usePathname();
  const nextLocale = locale === 'ar' ? 'en' : 'ar';
  const isRtl = locale === 'ar';

  // State to track scroll for a "floating" effect
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '/reciters', label: isRtl ? 'القراء' : 'Reciters' },
    { href: '/radio', label: isRtl ? 'الإذاعة' : 'Radio' },
    { href: '/videos', label: isRtl ? 'المرئيات' : 'Videos' },
  ];

  return (
    <nav
      className={`sticky top-0 z-[100] transition-all duration-500 ${
        isScrolled
          ? 'py-3 bg-white/70 backdrop-blur-2xl border-b border-slate-200/50 shadow-sm'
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

          {/* Language Switcher Button */}
          <Link
            href={pathname}
            locale={nextLocale}
            className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-black text-slate-700 hover:border-emerald-500 hover:text-emerald-600 transition-all duration-300 shadow-xs"
          >
            <span className="text-lg group-hover:rotate-180 transition-transform duration-700">🌐</span>
            <span className="tracking-widest uppercase">{isRtl ? 'English' : 'العربية'}</span>
          </Link>

          {/* Mobile Menu Trigger (Simplified) */}
          <button className="md:hidden h-10 w-10 rounded-xl bg-slate-100 flex flex-col items-center justify-center gap-1">
            <span className="w-5 h-0.5 bg-slate-600 rounded-full"></span>
            <span className="w-5 h-0.5 bg-slate-600 rounded-full"></span>
          </button>
        </div>
      </div>
    </nav>
  );
}