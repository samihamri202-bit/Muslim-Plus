"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { Github, Globe, Twitter } from "lucide-react";

export default function Footer() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const year = new Date().getFullYear();

  const t = {
    library: isRtl ? "المكتبة" : "Library",

    reciters: isRtl ? "القراء" : "Reciters",
    hadith: isRtl ? "الأحاديث" : "Hadith",
    radio: isRtl ? "الإذاعة" : "Radio",

    rights: isRtl ? "جميع الحقوق محفوظة" : "All rights reserved",
    developedBy: isRtl ? "تم التطوير بواسطة" : "Developed by",

    description: isRtl
      ? "منصة رقمية متكاملة لنشر القرآن الكريم والسنة النبوية بتجربة حديثة وسريعة تساعد المسلمين حول العالم على الاستماع والتدبر."
      : "A modern digital platform focused on delivering Quran & Sunnah content with speed, elegance and a deeply spiritual experience.",
  };

  return (
    <footer className="relative mt-40 overflow-hidden border-t border-slate-200/80 bg-slate-50 pt-28 pb-14 dark:border-slate-800/60 dark:bg-slate-950">

      {/* Deep Glow Effects */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[140px] dark:bg-emerald-900/20"></div>
      <div className="pointer-events-none absolute right-0 bottom-0 -z-10 h-72 w-72 rounded-full bg-emerald-500/10 blur-[120px] dark:bg-emerald-800/10"></div>

      <div className="mx-auto max-w-7xl px-6">

        {/* Top Section */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-20 mb-24 ${
            isRtl ? "text-right direction-rtl" : "text-left"
          }`}
        >
          {/* Branding */}
          <div className="lg:col-span-7 space-y-8 flex flex-col items-center text-center ">
            <Link
              href="/"
              className={`group inline-flex items-center gap-4 ${
                isRtl ? "flex-row-reverse" : ""
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950 font-black text-xl shadow-lg shadow-emerald-900/20 transition-all duration-500 group-hover:scale-110 group-hover:-rotate-6">
                Q
              </div>

              <span className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                Quran<span className="text-emerald-500">Pro</span>
              </span>
            </Link>

            <p className="max-w-md text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
              {t.description}
            </p>

            {/* Social */}
            <div className="flex items-center justify-center lg:justify-start gap-4">
              {[
                { icon: <Github size={18} />, href: "https://github.com/mahmoudfalous" },
                { icon: <Twitter size={18} />, href: "https://x.com/falous_mahmoud" },
                { icon: <Globe size={18} />, href: "https://mahmoudfalous.tech" },
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl border border-slate-200 bg-white p-3 text-slate-500 shadow-sm transition-all duration-300 hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:shadow-emerald-900/20 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400"
                >
                  <span className="transition-colors group-hover:text-emerald-500 dark:group-hover:text-emerald-400">
                    {social.icon}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Library Links */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <h4 className="mb-7 text-xs font-extrabold tracking-[0.25em] text-slate-500 uppercase dark:text-slate-500">
              {t.library}
            </h4>

            <ul className="space-y-4 text-center text-sm font-medium text-slate-700 lg:text-right dark:text-slate-300">
              <li>
                <Link href="/reciters" className="transition-colors duration-200 hover:text-emerald-600 dark:hover:text-emerald-400">
                  {t.reciters}
                </Link>
              </li>
              <li>
                <Link href="/hadith" className="transition-colors duration-200 hover:text-emerald-600 dark:hover:text-emerald-400">
                  {t.hadith}
                </Link>
              </li>
              <li>
                <Link href="/radio" className="transition-colors duration-200 hover:text-emerald-600 dark:hover:text-emerald-400">
                  {t.radio}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-200 pt-10 dark:border-slate-800/60">
          <div className={`flex flex-col items-center justify-between gap-6 md:flex-row ${isRtl ? "md:flex-row-reverse" : ""}`}>

            <div className="text-center text-xs font-semibold tracking-widest text-slate-500 md:text-left dark:text-slate-500">
              © {year} QuranPro — {t.rights}
            </div>

            <div className={`flex items-center gap-4 ${isRtl ? "flex-row-reverse" : ""}`}>
              <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-500">
                {t.developedBy}
              </span>

              <a
                href="https://github.com/mahmoudfalous"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-full border border-slate-300 bg-white px-5 py-2.5 shadow-sm transition-all duration-300 hover:border-emerald-600 hover:bg-emerald-600 hover:shadow-emerald-900/30 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600"
              >
                <span className="text-lg text-emerald-600 transition-colors group-hover:text-white dark:text-emerald-400">⚡</span>
                <span className="text-xs font-bold tracking-wider text-slate-700 uppercase transition-colors group-hover:text-white dark:text-slate-300">
                  Mahmoud Mohamed
                </span>
              </a>
            </div>

          </div>
        </div>

      </div>
    </footer>
  );
}