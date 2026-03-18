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
    <footer className="relative mt-40 border-t border-slate-800/60 bg-slate-950 pt-28 pb-14 overflow-hidden">

      {/* Deep Glow Effects */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-emerald-900/20 blur-[140px] rounded-full -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-emerald-800/10 blur-[120px] rounded-full -z-10 pointer-events-none"></div>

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

              <span className="text-3xl font-black tracking-tight text-white">
                Quran<span className="text-emerald-500">Pro</span>
              </span>
            </Link>

            <p className="text-slate-400 leading-relaxed max-w-md text-[15px]">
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
                  className="group p-3 rounded-xl border border-slate-800 bg-slate-900/50 text-slate-400 shadow-sm hover:shadow-emerald-900/20 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all duration-300"
                >
                  <span className="group-hover:text-emerald-400 transition-colors">
                    {social.icon}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Library Links */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <h4 className="text-slate-500 font-extrabold text-xs uppercase tracking-[0.25em] mb-7">
              {t.library}
            </h4>

            <ul className="space-y-4 text-sm font-medium text-slate-300 text-center lg:text-right">
              <li>
                <Link href="/reciters" className="hover:text-emerald-400 transition-colors duration-200">
                  {t.reciters}
                </Link>
              </li>
              <li>
                <Link href="/hadith" className="hover:text-emerald-400 transition-colors duration-200">
                  {t.hadith}
                </Link>
              </li>
              <li>
                <Link href="/radio" className="hover:text-emerald-400 transition-colors duration-200">
                  {t.radio}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-800/60 pt-10">
          <div className={`flex flex-col md:flex-row justify-between items-center gap-6 ${isRtl ? "md:flex-row-reverse" : ""}`}>

            <div className="text-xs font-semibold tracking-widest text-slate-500 text-center md:text-left">
              © {year} QuranPro — {t.rights}
            </div>

            <div className={`flex items-center gap-4 ${isRtl ? "flex-row-reverse" : ""}`}>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {t.developedBy}
              </span>

              <a
                href="https://github.com/mahmoudfalous"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 px-5 py-2.5 rounded-full bg-slate-900 border border-slate-800 shadow-sm hover:shadow-emerald-900/30 hover:bg-emerald-600 hover:border-emerald-600 transition-all duration-300"
              >
                <span className="text-emerald-400 group-hover:text-white text-lg transition-colors">⚡</span>
                <span className="text-xs font-bold tracking-wider text-slate-300 group-hover:text-white uppercase transition-colors">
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