"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  BookOpen, Mic, Radio, Video, ScrollText, 
  Sparkles, HeartHandshake, CircleDot, CheckCircle2, 
  Clock, Menu, X, Globe 
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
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
      {/* شريط علوي رفيع للهواتف فقط */}
      <header className="lg:hidden sticky top-0 z-50 flex items-center justify-between px-5 py-4 bg-[#08080A]/90 backdrop-blur-xl border-b border-[#D4AF37]/25">
        <Link href={langPrefix} className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-[#08080A] font-extrabold text-xl shadow-[0_0_15px_rgba(212,175,55,0.4)]">
            س
          </div>
          <span className="font-bold text-lg bg-gradient-to-r from-[#F3E5AB] to-[#D4AF37] bg-clip-text text-transparent">
            {isAr ? "سامي للقرآن" : "SamiQuran"}
          </span>
        </Link>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2.5 rounded-xl bg-[#121216] border border-[#D4AF37]/40 text-[#D4AF37] active:scale-90 transition-all shadow-[0_0_15px_rgba(212,175,55,0.15)]"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* القائمة الجانبية الفخمة (تظهر دائماً على الكمبيوتر وتُفتح بالزر على الهاتف) */}
      <aside
        dir={isAr ? "rtl" : "ltr"}
        className={`fixed top-0 ${isAr ? "right-0 border-l" : "left-0 border-r"} z-40 h-screen w-72 bg-[#0A0A0D]/95 backdrop-blur-2xl border-[#D4AF37]/25 p-5 flex flex-col justify-between transition-transform duration-300 ease-out
        ${isOpen ? "translate-x-0" : isAr ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div>
          {/* شعار المنصة */}
          <Link href={langPrefix} onClick={() => setIsOpen(false)} className="flex items-center gap-3.5 mb-8 p-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-[#08080A] font-black text-2xl shadow-[0_0_25px_rgba(212,175,55,0.45)]">
              س
            </div>
            <div>
              <h1 className="font-extrabold text-xl bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent">
                {isAr ? "سامي للقرآن" : "SamiQuran"}
              </h1>
              <p className="text-xs text-[#D4AF37]/70 mt-0.5">
                {isAr ? "منصة القرآن والسنة" : "Quran & Sunnah"}
              </p>
            </div>
          </Link>

          {/* روابط الأقسام بتأثير جوهري عند النقر */}
          <nav className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-210px)] pr-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`group relative flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium transition-all duration-300 overflow-hidden active:scale-95
                    ${
                      isActive
                        ? "bg-gradient-to-r from-[#D4AF37]/25 to-[#AA7C11]/10 text-[#F3E5AB] border border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.25)]"
                        : "text-gray-300 hover:text-[#F3E5AB] hover:bg-[#16161C] border border-transparent hover:border-[#D4AF37]/30"
                    }`}
                >
                  {/* خط ذهبي مضيء بجانب العنصر النشط */}
                  {isActive && (
                    <span className={`absolute ${isAr ? "right-0" : "left-0"} top-2 bottom-2 w-1 rounded-full bg-[#F3E5AB] shadow-[0_0_10px_#F3E5AB]`} />
                  )}

                  <Icon
                    size={20}
                    className={`transition-transform duration-300 group-hover:scale-110 ${
                      isActive ? "text-[#F3E5AB] drop-shadow-[0_0_8px_rgba(243,229,171,0.8)]" : "text-[#D4AF37]/80"
                    }`}
                  />
                  <span className="text-sm font-semibold">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* زر تغيير اللغة في أسفل القائمة */}
        <Link
          href={toggleLangHref}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#141418] border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#08080A] font-bold text-sm transition-all active:scale-95"
        >
          <Globe size={18} />
          <span>{isAr ? "English Interface" : "الواجهة العربية"}</span>
        </Link>
      </aside>

      {/* خلفية معتمة عند فتح القائمة في الهاتف */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}
    </>
  );
}
