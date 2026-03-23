"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { Github, Globe, Twitter } from "lucide-react";

const SOCIALS = [
  { icon: Github, href: "https://github.com/mahmoudfalous", labelEn: "GitHub", labelAr: "GitHub" },
  { icon: Twitter, href: "https://x.com/falous_mahmoud", labelEn: "Twitter", labelAr: "تويتر" },
  { icon: Globe, href: "https://mahmoudfalous.tech", labelEn: "Portfolio", labelAr: "الموقع" },
];

const NAV = [
  { href: "/mushaf", en: "Mushaf", ar: "المصحف" },
  { href: "/reciters", en: "Reciters", ar: "القراء" },
  { href: "/radio", en: "Radio", ar: "الإذاعة" },
  { href: "/videos", en: "Videos", ar: "المرئيات" },
  { href: "/hadith", en: "Hadith", ar: "الأحاديث" },
  { href: "/daily", en: "Daily", ar: "يومي" },
];

export default function Footer() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const year = new Date().getFullYear();

  const label = (en: string, ar: string) => (isRtl ? ar : en);

  return (
    <footer className="relative mt-32 overflow-hidden border-t border-slate-200/60 bg-white dark:border-slate-800/50 dark:bg-slate-950" dir={isRtl ? 'rtl' : 'ltr'}>

      {/* Decorative Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-emerald-500/8 blur-[120px] dark:bg-emerald-600/10" />

      <div className="mx-auto max-w-7xl px-6 py-20">

        {/* 2-Column Main Grid */}
        <div className="grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-12 lg:gap-24">

          {/* Column 1: Brand & Description */}
          <div className="flex flex-col gap-6">
            <Link href="/" className="group inline-flex w-fit items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 font-black text-white shadow-lg transition-all duration-500 group-hover:bg-emerald-600 group-hover:-rotate-6 dark:bg-slate-100 dark:text-slate-900 dark:group-hover:bg-emerald-500 dark:group-hover:text-white">
                Q
                <div className="absolute -inset-1 rounded-2xl bg-emerald-500 opacity-0 blur transition-opacity group-hover:opacity-30" />
              </div>
              <span className="text-2xl font-black tracking-tighter text-slate-900 dark:text-slate-100">
                Quran<span className="text-emerald-600 dark:text-emerald-400">Pro</span>
              </span>
            </Link>

            <p className="max-w-md text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              {label(
                "A modern platform delivering Quran & Sunnah content with speed, elegance, and a deeply spiritual experience.",
                "منصة رقمية متكاملة لنشر القرآن الكريم والسنة النبوية بتجربة حديثة وسريعة تساعد المسلمين حول العالم على الاستماع والتدبر."
              )}
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 mt-2">
              {SOCIALS.map(({ icon: Icon, href, labelEn, labelAr }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label(labelEn, labelAr)}
                  className="group flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400 shadow-xs transition-all duration-300 hover:border-emerald-500/30 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500 dark:hover:border-emerald-600/40 dark:hover:bg-emerald-900/20 dark:hover:text-emerald-400 active:scale-95"
                >
                  <Icon size={18} strokeWidth={2} />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Navigation Links & Platform Status */}
          <div className="flex flex-col gap-10 md:ps-8 lg:ps-16">

            {/* Library Links - Displayed as a 2-column mini grid */}
            <div>
              <p className="mb-6 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 dark:text-slate-500">
                {label("Library", "المكتبة")}
              </p>
              <ul className="grid grid-cols-2 gap-x-8 gap-y-4">
                {NAV.map(({ href, en, ar }) => (
                  <li key={href}>
                    <Link
                      href={href as any}
                      className="text-sm font-bold text-slate-600 transition-colors duration-200 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
                    >
                      {label(en, ar)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Status Indicator */}
            <div>
              <p className="mb-4 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 dark:text-slate-500">
                {label("Platform Status", "حالة المنصة")}
              </p>
              <div className="inline-flex items-center gap-2.5 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-900/20">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
                  {label("All Systems Operational", "تعمل بكفاءة")}
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* Divider */}
        <div className="my-12 border-t border-slate-100 dark:border-slate-800/70" />

        {/* Bottom Section */}
        <div className={`flex flex-col items-center justify-between gap-6 sm:flex-row ${isRtl ? 'sm:flex-row-reverse' : ''}`}>

          <p className="text-[11px] font-bold tracking-widest text-slate-400 uppercase dark:text-slate-500">
            © {year} QuranPro — {label("All rights reserved", "جميع الحقوق محفوظة.")}
          </p>

          <div className={`flex flex-wrap items-center gap-3 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <span className="hidden sm:inline-block text-[10px] font-bold tracking-widest text-slate-400 uppercase dark:text-slate-500">
              {label("Developed by", "تم التطوير بواسطة")}
            </span>

            <a
              href="https://mahmoudfalous.tech"
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 shadow-xs transition-all duration-300 hover:border-emerald-500 hover:bg-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600 active:scale-95 ${isRtl ? 'flex-row-reverse' : ''}`}
            >
              <span className="text-sm text-emerald-600 transition-colors group-hover:text-white dark:text-emerald-400">
                ✦
              </span>
              <span className="text-[11px] font-black tracking-wider text-slate-700 uppercase transition-colors group-hover:text-white dark:text-slate-200">
                {label("Mahmoud Mohamed", "محمود محمد")}
              </span>
            </a>

            <a
              href="https://abdokhairy.tech"
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 shadow-xs transition-all duration-300 hover:border-emerald-500 hover:bg-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600 active:scale-95 ${isRtl ? 'flex-row-reverse' : ''}`}
            >
              <span className="text-sm text-emerald-600 transition-colors group-hover:text-white dark:text-emerald-400">
                ✦
              </span>
              <span className="text-[11px] font-black tracking-wider text-slate-700 uppercase transition-colors group-hover:text-white dark:text-slate-200">
                {label("Abdulrahman", "عبدالرحمن")}
              </span>
            </a>
          </div>

        </div>
      </div>
    </footer>
  );
}