"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  BookOpen, Mic, Radio, Video, ScrollText, 
  Sparkles, HeartHandshake, CircleDot, CheckCircle2, 
  Clock, X, Globe, Undo2, Menu, Disc
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  // اكتشاف الهاتف أو الحاسوب
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  const isAr = !pathname?.startsWith("/en");
  const langPrefix = isAr ? "/ar" : "/en";
  const toggleLangHref = isAr 
    ? pathname?.replace("/ar", "/en") || "/en" 
    : pathname?.replace("/en", "/ar") || "/ar";

  const navItems = [
    { name: isAr ? "المصحف الشريف" : "Holy Quran", href: `${langPrefix}`, icon: BookOpen },
    { name: isAr ? "القراء" : "Reciters", href: `${langPrefix}/reciters`, icon: Mic },
    { name: isAr ? "الإذاعة المباشرة" : "Live Radio", href: `${langPrefix}/radio`, icon: Radio },
    { name: isAr ? "أناشيد وقصائد" : "Nasheeds & Poems", href: `${langPrefix}/nasheed`, icon: Disc, isDisc: true },
    { name: isAr ? "المرئيات" : "Videos", href: `${langPrefix}/videos`, icon: Video },
    { name: isAr ? "الأحاديث النبوية" : "Hadith", href: `${langPrefix}/hadith`, icon: ScrollText },
    { name: isAr ? "الأذكار" : "Azkar", href: `${langPrefix}/daily`, icon: Sparkles },
    { name: isAr ? "السبحة والاستغفار" : "Tasbih", href: `${langPrefix}/tasbih`, icon: CircleDot },
    { name: isAr ? "التسميع الذكي" : "Recitation Test", href: `${langPrefix}/tasmee`, icon: CheckCircle2 },
    { name: isAr ? "مواقيت الأذان" : "Prayer & Adhan", href: `${langPrefix}/adhan`, icon: Clock },
    { name: isAr ? "صدقة جارية" : "Sadaqah", href: `${langPrefix}/sadaqah`, icon: HeartHandshake },
  ];

  // =========================================================================
  // 1. تصميم الهاتف فقط (أيقونات صغيرة ومضغوطة للشاشة الصغيرة)
  // =========================================================================
  if (isMobile) {
    return (
      <>
        {/* الشريط العلوي للهاتف */}
        <div className="fixed top-2.5 left-2.5 right-2.5 z-30 flex items-center justify-between pointer-events-none">
          <Link 
            href={langPrefix} 
            className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-sm border border-[#D4AF37]/30 shadow-md"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-[#08080A] font-black text-xs">
              س
            </div>
            <span className="font-extrabold text-xs bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent">
              {isAr ? "سامي للقرآن" : "SamiQuran"}
            </span>
          </Link>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              onClick={() => router.back()}
              aria-label={isAr ? "رجوع" : "Back"}
              className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm border border-[#D4AF37]/40 text-[#F3E5AB] flex items-center justify-center shadow-md cursor-pointer"
            >
              <Undo2 size={14} />
            </button>

            <Link
              href={toggleLangHref}
              className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm border border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center text-[10px] font-black shadow-md"
            >
              {isAr ? "EN" : "ع"}
            </Link>
          </div>
        </div>

        {/* زر القائمة العائم للهاتف */}
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            aria-label={isAr ? "فتح القائمة" : "Open Menu"}
            className={`fixed bottom-5 ${isAr ? "right-3" : "left-3"} z-40 w-11 h-11 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#8A6208] p-[1.5px] shadow-xl cursor-pointer`}
          >
            <div className="w-full h-full rounded-full bg-[#0A0A0D]/90 backdrop-blur-md flex flex-col items-center justify-center text-[#F3E5AB]">
              <Menu size={16} className="text-[#D4AF37]" />
              <span className="text-[7px] font-bold text-[#F3E5AB]">
                {isAr ? "القائمة" : "Menu"}
              </span>
            </div>
          </button>
        )}

        {isOpen && (
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1.5px]"
          />
        )}

        {/* القائمة الجانبية للهاتف */}
        <aside
          dir={isAr ? "rtl" : "ltr"}
          className={`fixed top-0 ${isAr ? "right-0 border-l" : "left-0 border-r"} z-50 h-screen w-64 bg-[#0A0A0D]/90 backdrop-blur-md border-[#D4AF37]/35 p-3.5 flex flex-col justify-between shadow-2xl transition-transform duration-300
          ${isOpen ? "translate-x-0" : isAr ? "translate-x-full" : "-translate-x-full"}`}
        >
          <div>
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#D4AF37]/25">
              <Link href={langPrefix} onClick={() => setIsOpen(false)} className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-[#08080A] font-black text-sm">
                  س
                </div>
                <div>
                  <h2 className="font-extrabold text-sm text-[#F3E5AB]">
                    {isAr ? "سامي للقرآن" : "SamiQuran"}
                  </h2>
                  <p className="text-[9px] text-[#D4AF37]/80">
                    {isAr ? "تلاوة • أذكار • تدبر" : "Quran • Azkar • Reflect"}
                  </p>
                </div>
              </Link>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full bg-[#16161C]/80 border border-[#D4AF37]/30 text-[#F3E5AB] cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-150px)] pl-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-[#D4AF37]/30 to-[#AA7C11]/15 text-[#F3E5AB] border border-[#D4AF37]"
                        : "text-gray-200 hover:text-[#F3E5AB] hover:bg-white/10"
                    }`}
                  >
                    <Icon
                      size={15}
                      className={`${isActive ? "text-[#F3E5AB]" : "text-[#D4AF37]"} ${
                        item.isDisc ? "animate-[spin_6s_linear_infinite]" : ""
                      }`}
                    />
                    <span className="text-xs font-semibold">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex gap-1.5 pt-2 border-t border-[#D4AF37]/20">
            <button
              onClick={() => { setIsOpen(false); router.back(); }}
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-[#141418]/85 border border-[#D4AF37]/35 text-[#F3E5AB] font-bold text-[11px] cursor-pointer"
            >
              <Undo2 size={13} />
              <span>{isAr ? "رجوع" : "Back"}</span>
            </button>

            <Link
              href={toggleLangHref}
              onClick={() => setIsOpen(false)}
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-[#141418]/85 border border-[#D4AF37]/35 text-[#D4AF37] font-bold text-[11px]"
            >
              <Globe size={13} />
              <span>{isAr ? "English" : "عربي"}</span>
            </Link>
          </div>
        </aside>
      </>
    );
  }

  // =========================================================================
  // 2. تصميم الحاسوب فقط
  // =========================================================================
  return (
    <>
      <div className="fixed top-4 left-4 right-4 z-30 flex items-center justify-between pointer-events-none">
        <Link 
          href={langPrefix} 
          className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-sm border border-[#D4AF37]/30 shadow-lg hover:bg-black/40 transition-all"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-[#08080A] font-black text-base">
            س
          </div>
          <span className="font-extrabold text-sm sm:text-base bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent">
            {isAr ? "سامي للقرآن" : "SamiQuran"}
          </span>
        </Link>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            onClick={() => router.back()}
            aria-label={isAr ? "رجوع" : "Back"}
            className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm border border-[#D4AF37]/40 text-[#F3E5AB] hover:bg-[#D4AF37] hover:text-[#08080A] flex items-center justify-center shadow-lg transition-all cursor-pointer"
          >
            <Undo2 size={18} />
          </button>

          <Link
            href={toggleLangHref}
            className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#08080A] flex items-center justify-center text-xs font-black shadow-lg transition-all"
          >
            {isAr ? "EN" : "ع"}
          </Link>
        </div>
      </div>

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label={isAr ? "فتح القائمة" : "Open Menu"}
          className={`fixed top-1/2 -translate-y-1/2 ${isAr ? "right-3" : "left-3"} z-40 w-14 h-14 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#8A6208] p-[2px] shadow-2xl hover:scale-105 transition-all cursor-pointer`}
        >
          <div className="w-full h-full rounded-full bg-[#0A0A0D]/80 backdrop-blur-md flex flex-col items-center justify-center text-[#F3E5AB]">
            <Menu size={20} className="text-[#D4AF37]" />
            <span className="text-[9px] font-bold text-[#F3E5AB] mt-0.5">
              {isAr ? "القائمة" : "Menu"}
            </span>
          </div>
        </button>
      )}

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1.5px]"
        />
      )}

      <aside
        dir={isAr ? "rtl" : "ltr"}
        className={`fixed top-0 ${isAr ? "right-0 border-l" : "left-0 border-r"} z-50 h-screen w-72 sm:w-80 bg-[#0A0A0D]/75 backdrop-blur-md border-[#D4AF37]/35 p-5 flex flex-col justify-between shadow-2xl transition-transform duration-300
        ${isOpen ? "translate-x-0" : isAr ? "translate-x-full" : "-translate-x-full"}`}
      >
        <div>
          <div className="flex items-center justify-between mb-5 pb-3.5 border-b border-[#D4AF37]/25">
            <Link href={langPrefix} onClick={() => setIsOpen(false)} className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-[#08080A] font-black text-lg">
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

            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-full bg-[#16161C]/80 border border-[#D4AF37]/30 text-[#F3E5AB] hover:bg-[#D4AF37] hover:text-[#08080A] cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-195px)] pl-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3.5 px-4 py-2.5 rounded-2xl font-medium transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#D4AF37]/30 to-[#AA7C11]/15 text-[#F3E5AB] border border-[#D4AF37]"
                      : "text-gray-200 hover:text-[#F3E5AB] hover:bg-white/10"
                  }`}
                >
                  <Icon
                    size={19}
                    className={`${isActive ? "text-[#F3E5AB]" : "text-[#D4AF37]"} ${
                      item.isDisc ? "animate-[spin_6s_linear_infinite]" : ""
                    }`}
                  />
                  <span className="text-sm font-semibold">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex gap-2 pt-3 border-t border-[#D4AF37]/20">
          <button
            onClick={() => { setIsOpen(false); router.back(); }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#141418]/85 border border-[#D4AF37]/35 text-[#F3E5AB] font-bold text-xs cursor-pointer"
          >
            <Undo2 size={15} />
            <span>{isAr ? "رجوع" : "Back"}</span>
          </button>

          <Link
            href={toggleLangHref}
            onClick={() => setIsOpen(false)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#141418]/85 border border-[#D4AF37]/35 text-[#D4AF37] font-bold text-xs"
          >
            <Globe size={15} />
            <span>{isAr ? "English" : "عربي"}</span>
          </Link>
        </div>
      </aside>
    </>
  );
}


