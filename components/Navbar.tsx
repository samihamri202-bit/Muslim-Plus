  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );

      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const mainPrayers = prayerTimes.filter((p) => p.key !== "Sunrise");

      if (adhanEnabled && now.getSeconds() === 0) {
        const matchedPrayer = mainPrayers.find((p) => p.time === nowHHMM);
        const playKey = `${matchedPrayer?.key}-${nowHHMM}`;
        if (matchedPrayer && lastPlayedPrayerRef.current !== playKey && audioRef.current) {
          lastPlayedPrayerRef.current = playKey;
          audioRef.current.src = selectedMuezzin.url;
          audioRef.current.play().then(() => setIsPlayingTest(true)).catch(() => {});
        }
      }

      let targetDate: Date | null = null;
      let upcomingName = "الفجر";

      for (const p of mainPrayers) {
        const [h, m] = p.time.split(":").map(Number);
        const pDate = new Date(now);
        pDate.setHours(h, m, 0, 0);
        if (pDate > now) {
          targetDate = pDate;
          upcomingName = p.name;
          break;
        }
      }

      if (!targetDate && mainPrayers.length > 0) {
        const [h, m] = mainPrayers[0].time.split(":").map(Number);
        targetDate = new Date(now);
        targetDate.setDate(targetDate.getDate() + 1);
        targetDate.setHours(h, m, 0, 0);
        upcomingName = mainPrayers[0].name;
      }

      if (targetDate) {
        setNextPrayerName(upcomingName);
        const diff = Math.max(0, Math.floor((targetDate.getTime() - now.getTime()) / 1000));
        const hrs = String(Math.floor(diff / 3600)).padStart(2, "0");
        const mins = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
        const secs = String(diff % 60).padStart(2, "0");
        setCountdown(`${hrs}:${mins}:${secs}`);
      }
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, [prayerTimes, adhanEnabled, selectedMuezzin]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const toggleTestAdhan = () => {
    if (!audioRef.current) return;
    setAudioError("");
    if (isPlayingTest) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlayingTest(false);
    } else {
      audioRef.current.src = selectedMuezzin.url;
      audioRef.current.load();
      audioRef.current
        .play()
        .then(() => setIsPlayingTest(true))
        .catch(() => {
          setIsPlayingTest(false);
          setAudioError("تعذر تشغيل الصوت، تأكد من إلغاء وضع الصامت في الهاتف.");
        });
    }
  };

  return (
    <div dir="rtl" className="relative min-h-screen w-full overflow-hidden text-white font-sans flex flex-col justify-between">
      {/* خلفية الكعبة / المسجد واضحة تمامًا */}
      <img
        src={selectedBg.url}
        alt={selectedBg.name}
        className="fixed inset-0 w-full h-full object-cover z-0 transition-opacity duration-700"
      />
      {/* تعتيم خفيف جدًا في الأطراف فقط لإبراز صورة المسجد */}
      <div className="fixed inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/65 z-0" />
      <audio ref={audioRef} playsInline onEnded={() => setIsPlayingTest(false)} />

      {/* زر عائم لفتح قائمة إعدادات الأذان والخلفية */}
      <button
        onClick={() => setIsSettingsOpen(true)}
        aria-label="إعدادات الأذان والخلفية"
        className="fixed bottom-24 left-4 z-30 flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/45 backdrop-blur-md border border-[#D4AF37]/50 text-[#F3E5AB] hover:bg-[#D4AF37] hover:text-black text-xs font-bold shadow-xl transition-all cursor-pointer"
      >
        <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
        <span>تخصيص الأذان والخلفية</span>
      </button>

      {/* المحتوى الرئيسي الشفاف فوق صورة المسجد */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 pt-20 pb-8 flex-1 flex flex-col justify-between gap-6">
        {/* شاشة ساعة المسجد الشفافة */}
        <header className="rounded-3xl bg-black/25 backdrop-blur-[3px] border border-white/20 p-6 sm:p-8 shadow-2xl text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-amber-100 mb-3">
            <span className="flex items-center gap-1.5 bg-black/35 px-3.5 py-1 rounded-full border border-white/15">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              {city}
            </span>
            {hijriDate && (
              <span className="bg-black/35 px-3.5 py-1 rounded-full border border-white/15">
                {hijriDate}
              </span>
            )}
          </div>

          {/* الساعة الرقمية الكبيرة */}
          <div
            dir="ltr"
            className="text-6xl sm:text-8xl font-black font-mono tracking-widest text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] my-1"
          >
            {currentTime}
          </div>

          {/* العد التنازلي للصلاة القادمة */}
          <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-3 mt-3 px-5 py-2.5 rounded-2xl bg-black/35 backdrop-blur-sm border border-amber-400/40">
            <span className="text-xs sm:text-sm text-amber-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              المتبقي لأذان <strong className="text-amber-300 text-base">{nextPrayerName}</strong>
            </span>
            <span dir="ltr" className="text-xl sm:text-2xl font-black font-mono text-amber-300 drop-shadow">
              {countdown}
            </span>
          </div>
        </header>

        {/* شريط الصلوات الخمس الزجاجي الشفاف في الأسفل */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {prayerTimes.map((prayer) => {
            const isNext = prayer.name === nextPrayerName;
            return (
              <div
                key={prayer.key}
                className={`rounded-2xl p-3.5 text-center border backdrop-blur-sm transition-all ${
                  isNext
                    ? "bg-amber-500/35 border-amber-300 scale-105 shadow-[0_0_20px_rgba(212,175,55,0.4)]"
                    : "bg-black/30 border-white/20"
                }`}
              >
                <div className="flex justify-center mb-1.5">{prayer.icon}</div>
                <h3 className="text-sm font-bold text-white drop-shadow">{prayer.name}</h3>
                <p dir="ltr" className="text-xl sm:text-2xl font-black font-mono text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                  {prayer.time}
                </p>
                {isNext && (
                  <span className="inline-block mt-1 text-[9px] font-bold bg-amber-400 text-black px-2 py-0.5 rounded-full">
                    القادمة
                  </span>
                )}
              </div>
            );
          })}
        </section>
      </div>

      {/* القائمة الجانبية المنبثقة لتغيير الخلفية والمؤذن */}
      {isSettingsOpen && (
        <div
          onClick={() => setIsSettingsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
        />
      )}

      <aside
        dir="rtl"
        className={`fixed top-0 left-0 z-50 h-screen w-80 bg-[#0A0A0D]/85 backdrop-blur-md border-r border-[#D4AF37]/40 p-6 flex flex-col justify-between shadow-2xl transition-transform duration-300 ${
          isSettingsOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-[#D4AF37]" />
              <h3 className="font-bold text-[#F3E5AB] text-base">إعدادات شاشة الأذان</h3>
            </div>
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-[#D4AF37] hover:text-black transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* تغيير خلفية المسجد */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4" />
              اختر خلفية الشاشة
            </label>
            <div className="grid grid-cols-1 gap-2">
              {BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => {
                    setSelectedBg(bg);
                    localStorage.setItem("selected_adhan_bg", bg.id);
                  }}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold border text-right transition-all cursor-pointer ${
                    selectedBg.id === bg.id
                      ? "bg-[#D4AF37] text-black border-[#F3E5AB]"
                      : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>

          {/* اختيار المؤذن */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-amber-300 block">
              صوت المؤذن
            </label>
            <select
              value={selectedMuezzin.id}
              onChange={(e) => {
                const found = MUEZZINS.find((m) => m.id === e.target.value);
                if (found) {
                  setSelectedMuezzin(found);
                  localStorage.setItem("selected_muezzin", found.id);
                }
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
                  <Icon size={19} className={isActive ? "text-[#F3E5AB]" : "text-[#D4AF37]"} />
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

