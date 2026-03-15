"use client";

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';

export default function Footer() {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-slate-100 bg-white pt-20 pb-10 overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-64 bg-linear-to-t from-emerald-50/50 to-transparent -z-10"></div>

      <div className="mx-auto max-w-7xl px-6">
        <div className={`flex flex-col lg:flex-row justify-between gap-16 ${isRtl ? 'lg:flex-row-reverse text-right' : 'text-left'}`}>

          {/* Brand Section */}
          <div className="max-w-sm">
            <Link href="/" className="group flex items-center gap-2 mb-6 justify-start">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white font-black text-xs transition-transform group-hover:-rotate-12">
                Q
              </div>
              <span className="text-xl font-black tracking-tight text-slate-900">
                Quran<span className="text-emerald-600">Pro</span>
              </span>
            </Link>
            <p className="text-slate-500 text-sm leading-loose font-medium">
              {isRtl
                ? 'منصة رقمية مخصصة لتيسير الوصول إلى كتاب الله عز وجل للجميع، في كل مكان، وبأعلى معايير الجودة التقنية.'
                : 'A premium digital platform dedicated to making the words of Allah accessible to everyone, everywhere, with the highest technical standards.'}
            </p>
          </div>

          {/* Clean Navigation Links */}
          <div className={`flex gap-12 lg:gap-24 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <div>
              <h4 className="text-slate-900 font-black text-xs uppercase tracking-widest mb-6">{isRtl ? 'المنصة' : 'Platform'}</h4>
              <ul className="space-y-4 text-sm font-bold text-slate-500">
                <li><Link href="/reciters" className="hover:text-emerald-600 transition-colors">{isRtl ? 'القراء' : 'Reciters'}</Link></li>
                <li><Link href="/radio" className="hover:text-emerald-600 transition-colors">{isRtl ? 'الإذاعة' : 'Radio'}</Link></li>
                <li><Link href="/videos" className="hover:text-emerald-600 transition-colors">{isRtl ? 'المرئيات' : 'Videos'}</Link></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar with Developer Signature */}
        <div className="mt-20 pt-8 border-t border-slate-100">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            <div>
              © {year} QuranPro. {isRtl ? 'جميع الحقوق محفوظة' : 'All Rights Reserved.'}
            </div>

            {/* Developer Credit */}
            <div className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
              <span>{isRtl ? 'تم التطوير بواسطة' : 'Developed by'}</span>
              <a
                href="https://github.com/mahmoudfalous"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-100 text-slate-900 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all duration-300"
              >
                <span className="text-emerald-600 group-hover:text-white transition-colors">⚡</span>
                <span>Mahmoud Mohamed</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}