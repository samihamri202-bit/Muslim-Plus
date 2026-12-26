"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { useState, useEffect } from "react";
import { Languages, ChevronRight, ChevronLeft } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import LuxuryEnhancer from "./LuxuryEnhancer";
export default function Navbar() {
  const locale = useLocale();
  const pathname = usePathname();
  const nextLocale = locale === "ar" ? "en" : "ar";
  const isRtl = locale === "ar";

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  // 🔥 تمت إضافة رابط "صدقة جارية" هنا في نهاية القائمة
  const navLinks = [
    { href: "/mushaf", label: isRtl ? "المصحف" : "Mushaf" },
    { href: "/reciters", label: isRtl ? "القراء" : "Reciters" },
    { href: "/radio", label: isRtl ? "الإذاعة" : "Radio" },
    { href: "/videos", label: isRtl ? "المرئيات" : "Videos" },
    { href: "/hadith", label: isRtl ? "الأحاديث" : "Hadiths" },
        { href: "/daily", label: isRtl ? "يومي" : "Daily" },
    { href: "/sadaqah", label: isRtl ? "صدقة جارية" : "Sadaqah" }, // <-- السطر الجديد
    { href: "/tasbih", label: isRtl ? "السبحة" : "Tasbih" },
     { href: "/hifz", label: isRtl ? "التسميع" : "Hifz" },
    { href: "/adhan", label: isRtl ? "الأذان" : "Adhan" },
  ];
  return (
    <><LuxuryEnhancer />
      <nav className="sticky top-4 z-50 pointer-events-none">
        <div
          className={`pointer-events-auto mx-auto max-w-6xl px-4 transition-all duration-500 ${isScrolled
            ? "bg-white/80 dark:bg-slate-950/80 backdrop-blur-2xl shadow-xl shadow-slate-200/20 dark:shadow-black/40 border border-slate-200/50 dark:border-slate-800/60"
            : "bg-white/40 dark:bg-slate-950/40 backdrop-blur-md border border-transparent"
          } rounded-3xl mx-4 sm:mx-auto`}
        >
          <div
            className={`flex items-center justify-between py-3 ${isRtl ? "flex-row-reverse" : ""
            }`}
          >
                        {/* Logo */}
            <Link
              href="/"
              onClick={closeMenu}
              className={`group flex items-center gap-3 ${isRtl ? "flex-row-reverse" : ""
              }`}
            >
              <div className="h-11 w-11 rounded-2xl bg-linear-to-br from-emerald-500 to-emerald-700 text-white flex items-center justify-center font-black text-xl shadow-lg group-hover:shadow-emerald-500/30 group-hover:scale-105 transition-all duration-300">
                {isRtl ? "م" : "M"}
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {isRtl ? (
                  <>
                    مسلم <span className="text-emerald-600 dark:text-emerald-400">برو</span>
                  </>
                ) : (
                  <>
                    Muslim<span className="text-emerald-600 dark:text-emerald-400">Pro</span>
                  </>
                )}
              </span>
            </Link>


            {/* Desktop Links */}
            <div
              className={`hidden lg:flex items-center gap-1.5 relative ${isRtl ? "flex-row-reverse" : ""
              }`}
            >
              {navLinks.map((link) => {
                // To keep the active state working nicely even for subpages like /sadaqah/token
                const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className={`relative px-4 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${active
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    {active && (
                      <span className="absolute inset-0 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl -z-10" />
                    )}
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Actions (Desktop & Mobile Trigger) */}
            <div
              className={`flex items-center gap-3 ${isRtl ? "flex-row-reverse" : ""
              }`}
            >
              <div className="hidden lg:block">
                <ThemeToggle />
              </div>

              {/* Language Switcher (Desktop) */}
              <Link
                href={pathname}
                locale={nextLocale}
                className="hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-xs font-bold hover:border-emerald-500 dark:hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:shadow-sm transition-all active:scale-95"
              >
                <Languages size={16} />
                <span className="mt-0.5">{isRtl ? "English" : "العربية"}</span>
              </Link>

              {/* Animated Mobile Hamburger Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden relative h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center gap-[5px] active:scale-95 transition-all"
                aria-label="Toggle Menu"
              >
                <span className={`block h-[2px] w-5 rounded-full bg-slate-700 dark:bg-slate-300 transition-all duration-300 ${isMenuOpen ? "rotate-45 translate-y-[7px]" : ""}`} />
                <span className={`block h-[2px] w-5 rounded-full bg-slate-700 dark:bg-slate-300 transition-all duration-300 ${isMenuOpen ? "opacity-0" : ""}`} />
                <span className={`block h-[2px] w-5 rounded-full bg-slate-700 dark:bg-slate-300 transition-all duration-300 ${isMenuOpen ? "-rotate-45 -translate-y-[7px]" : ""}`} />
              </button>
            </div>
          </div>
        </div>

        {/* --- Mobile App Drawer --- */}
        <div
          className={`pointer-events-auto lg:hidden absolute left-4 right-4 top-20 rounded-[32px] border border-slate-200/60 dark:border-slate-700/60 bg-white/95 dark:bg-slate-900/95 shadow-2xl backdrop-blur-2xl transition-all duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] origin-top ${isMenuOpen
            ? "opacity-100 scale-y-100 translate-y-0"
            : "opacity-0 scale-y-95 -translate-y-4 pointer-events-none"
          }`}
        >
          <div className="p-3 flex flex-col gap-1.5">
            {navLinks.map((link) => {
              // Same active logic for mobile
              const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={`flex items-center justify-between p-4 rounded-2xl font-bold transition-all active:scale-[0.98] ${isRtl ? "flex-row-reverse" : ""
                  } ${active
                    ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <span className="text-base">{link.label}</span>
                  {active && (
                    isRtl ? <ChevronLeft size={18} /> : <ChevronRight size={18} />
                  )}
                </Link>
              );
            })}

            <div className="h-px w-full bg-slate-100 dark:bg-slate-800/80 my-2" />

            {/* Mobile Bottom Actions (Theme + Language Grid) */}
            <div className={`grid grid-cols-2 gap-3 ${isRtl ? 'direction-rtl' : ''}`}>
              <ThemeToggle />

              <Link
                href={pathname}
                locale={nextLocale}
                onClick={closeMenu}
                className={`flex items-center justify-center gap-2 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-slate-700 dark:text-slate-200 font-bold active:bg-slate-100 dark:active:bg-slate-800 transition-colors ${isRtl ? 'flex-row-reverse' : ''}`}
              >
                <Languages size={18} className="text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm mt-0.5">{isRtl ? "English" : "العربية"}</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Backdrop Overlay for Mobile Menu */}
      <div
        className={`fixed inset-0 bg-slate-900/20 dark:bg-black/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMenu}
      />
    </>
  );
}
