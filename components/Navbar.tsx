"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  BookOpen, Mic, Radio, Video, ScrollText, 
  Sparkles, HeartHandshake, CircleDot, CheckCircle2, 
  Clock, X, Globe, Undo2, Menu
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const isAr = !pathname?.startsWith("/en");
  const langPrefix = isAr ? "/ar" : "/en";
  const toggleLangHref = isAr 
    ? pathname?.replace("/ar", "/en") || "/en" 
    : pathname?.replace("/en", "/ar") || "/ar";

  const navItems = [
    { name: isAr ? "المصحف الشريف" : "Holy Quran", href: `${langPrefix}`, icon: BookOpen },
    { name: isAr ? "القراء" : "Reciters", href: `${langPrefix}/reciters`, icon: Mic },
    { name: isAr ? "الإذاعة المباشرة" : "Live Radio", href: `${langPrefix}/radio`, icon: Radio },
    { name: isAr ? "المرئيات" : "Videos", href: `${langPrefix}/videos`, icon: Video },
    { name: isAr ? "الأحاديث النبوية" : "Hadith", href: `${langPrefix}/hadith`, icon: ScrollText },
    { name: isAr ? "الأذكار" : "Azkar", href: `${langPrefix}/daily`, icon: Sparkles },
    { name: isAr ? "السبحة والاستغفار" : "Tasbih", href: `${langPrefix}/tasbih`, icon: CircleDot },
    { name: isAr ? "التسميع الذكي" : "Recitation Test", href: `${langPrefix}/tasmee`, icon: CheckCircle2 },
    { name: isAr ? "مواقيت الأذان" : "Prayer & Adhan", href: `${langPrefix}/adhan`, icon: Clock },
    { name: isAr ? "صدقة جارية" : "Sadaqah", href: `${langPrefix}/sadaqah`, icon: HeartHandshake },
  ];

  return (
    <>
      {/* شريط علوي رفيع وشفاف للشعار وزر الرجوع */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-5 py-3 bg-[#08080A]/65 backdrop-blur-md border-b border-[#D4AF37]/20">
        <Link href={langPrefix} className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-[#08080A] font-black text-lg shadow-[0_0_15px_rgba(212,175,55,0.4)]">
            س
          </div>
          <span className="font-extrabold text-lg bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent">
            {isAr ? "سامي للقرآن" : "SamiQuran"}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* زر الرجوع للصفحة السابقة أينما كنت */}
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#141418]/80 border border-[#D4AF37]/30 text-[#F3E5AB] hover:border-[#F3E5AB] text-xs font-bold transition-all active:scale-90 cursor-pointer"
          >
            <Undo2 size={15} className="text-[#D4AF37]" />
            <span>{isAr ? "رجوع" : "Back"}</span>
          </button>

          {/* زر اللغة */}
          <Link
            href={toggleLangHref}
            className="px-3 py-1.5 rounded-full bg-[#141418]/80 border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#08080A] text-xs font-bold transition-all active:scale-90"
          >
            {isAr ? "EN" : "عربي"}
          </Link>
        </div>
      </header>

      {/* الدائرة الذهبية الجوهرية الثابتة في الجانب (واضحة للجميع لفتح القائمة) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label={isAr ? "فتح القائمة" : "Open Menu"}
          className={`fixed top-1/2 -translate-y-1/2 ${isAr ? "right-3" : "left-3"} z-40 w-14 h-14 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#8A6208] p-[2px] shadow-[0_0_25px_rgba(212,175,55,0.5)] hover:scale-105 hover:shadow-[0_0_35px_rgba(243,229,171,0.85)] active:scale-95 transition-all duration-300 cursor-pointer`}
        >
          <div className="w-full h-full rounded-full bg-[#0A0A0D]/85 backdrop-blur-md flex flex-col items-center justify-center text-[#F3E5AB]">
            <Menu size={20} className="text-[#D4AF37]" />
            <span className="text-[9px] font-bold text-[#F3E5AB] mt-0.5">
              {isAr ? "القائمة" : "Menu"}
            </span>
          </div>
        </button>
      )}

      {/* طبقة شفافة خفيفة تُظهر ما أسفل القائمة بوضوح */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1.5px] transition-opacity duration-300"
        />
      )}

      {/* القائمة الجانبية الشفافة التي تظهر وتُطوى بضغطة زر */}
      <aside
        dir={isAr ? "rtl" : "ltr"}
        className={`fixed top-0 ${isAr ? "right-0 border-l" : "left-0 border-r"} z-50 h-screen w-72 sm:w-80 bg-[#0A0A0D]/75 backdrop-blur-md border-[#D4AF37]/35 p-5 flex flex-col justify-between shadow-[0_0_40px_rgba(0,0,0,0.75)] transition-transform duration-300 ease-out
        ${isOpen ? "translate-x-0" : isAr ? "translate-x-full" : "-translate-x-full"}`}
      >
        <div>
          {/* رأس القائمة */}
          <div className="flex items-center justify-between mb-5 pb-3.5 border-b border-[#D4AF37]/25">
            <Link href={langPrefix} onClick={() => setIsOpen(false)} className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-[#08080A] font-black text-lg shadow-[0_0_15px_rgba(212,175,55,0.4)]">
                س
              </div>
              <div>
                <h2 className="font-extrabold text-base text-[#F3E5AB]">
                  {isAr ? "سامي للقرآن" : "SamiQuran"}
                </h2>
                <p className="text-[11px] text-[#D4AF37]/80">
                  {isAr ? "تلاوة • أذكار • تدبر" : "Quran • Azkar • Reflect"}
                </p>
              </div>
            </Link>

            {/* زر إغلاق القائمة وإعادتها للجانب */}
            <button
              onClick={() => setIsOpen(false)}
              title={isAr ? "طي القائمة" : "Close Menu"}
              className="p-2 rounded-full bg-[#16161C]/80 border border-[#D4AF37]/30 text-[#F3E5AB] hover:bg-[#D4AF37] hover:text-[#08080A] transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* روابط الأقسام */}
          <nav className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-195px)] pl-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`group relative flex items-center gap-3.5 px-4 py-2.5 rounded-2xl font-medium transition-all duration-300 active:scale-95
                    ${
                      isActive
                        ? "bg-gradient-to-r from-[#D4AF37]/30 to-[#AA7C11]/15 text-[#F3E5AB] border border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                        : "text-gray-200 hover:text-[#F3E5AB] hover:bg-white/10 border border-transparent hover:border-[#D4AF37]/35"
                    }`}
                >
                  <Icon
                    size={19}
                    className={`transition-transform duration-300 group-hover:scale-110 ${
                      isActive ? "text-[#F3E5AB]" : "text-[#D4AF37]"
                    }`}
                  />
                  <span className="text-sm font-semibold">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* أزرار سفلية سريعة: رجوع + تغيير اللغة */}
        <div className="flex gap-2 pt-3 border-t border-[#D4AF37]/20">
          <button
            onClick={() => {
              setIsOpen(false);
              router.back();
            }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#141418]/85 border border-[#D4AF37]/35 text-[#F3E5AB] hover:bg-[#D4AF37] hover:text-[#08080A] font-bold text-xs transition-all active:scale-95 cursor-pointer"
          >
            <Undo2 size={15} />
            <span>{isAr ? "رجوع" : "Back"}</span>
          </button>

          <Link
            href={toggleLangHref}
            onClick={() => setIsOpen(false)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#141418]/85 border border-[#D4AF37]/35 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#08080A] font-bold text-xs transition-all active:scale-95"
          >
            <Globe size={15} />
            <span>{isAr ? "English" : "عربي"}</span>
          </Link>
        </div>
      </aside>
    </>
  );
}

