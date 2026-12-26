"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Clock,
  MapPin,
  Settings2,
  Play,
  Square,
  Sparkles,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Compass,
} from "lucide-react";

interface Muezzin {
  id: string;
  name: string;
  location: string;
  url: string;
}

const MUEZZINS: Muezzin[] = [
  {
    id: "makkah",
    name: "الشيخ علي أحمد ملا",
    location: "المسجد الحرام - مكة المكرمة",
    url: "https://islamcan.com",
  },
  {
    id: "madinah",
    name: "الشيخ عصام بخاري",
    location: "المسجد النبوي - المدينة المنورة",
    url: "https://islamcan.com",
  },
  {
    id: "alaqsa",
    name: "أذان المسجد الأقصى",
    location: "القدس الشريف",
    url: "https://islamcan.com",
  },
  {
    id: "mishary",
    name: "الشيخ مشاري راشد العفاسي",
    location: "الكويت",
    url: "https://islamcan.com",
  },
  {
    id: "abdulbasit",
    name: "الشيخ عبد الباسط عبد الصمد",
    location: "مصر",
    url: "https://islamcan.com",
  },
];

interface PrayerItem {
  key: string;
  name: string;
  time: string;
  icon: React.ReactNode;
}

export default function AdhanPage() {
  const [selectedMuezzin, setSelectedMuezzin] = useState<Muezzin>(MUEZZINS[0]);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [adhanEnabled, setAdhanEnabled] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [countdown, setCountdown] = useState<string>("01:24:35");
  const [nextPrayerName, setNextPrayerName] = useState<string>("العصر");
  const [city, setCity] = useState<string>("مكة المكرمة");
  const [prayerTimes, setPrayerTimes] = useState<PrayerItem[]>([
    { key: "Fajr", name: "الفجر", time: "05:12", icon: <Sunrise className="w-5 h-5 text-amber-300" /> },
    { key: "Sunrise", name: "الشروق", time: "06:34", icon: <Sun className="w-5 h-5 text-orange-300" /> },
    { key: "Dhuhr", name: "الظهر", time: "12:25", icon: <Sun className="w-5 h-5 text-yellow-400" /> },
    { key: "Asr", name: "العصر", time: "15:48", icon: <Sun className="w-5 h-5 text-amber-400" /> },
    { key: "Maghrib", name: "المغرب", time: "18:16", icon: <Sunset className="w-5 h-5 text-rose-400" /> },
    { key: "Isha", name: "العشاء", time: "19:46", icon: <Moon className="w-5 h-5 text-indigo-300" /> },
  ]);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // استرجاع إعدادات المؤذن المحفوظة
  useEffect(() => {
    const savedId = localStorage.getItem("selected_muezzin");
    if (savedId) {
      const found = MUEZZINS.find((m) => m.id === savedId);
      if (found) setSelectedMuezzin(found);
    }
  }, []);

  // جلب مواقيت الصلاة الحقيقية حسب موقع المستخدم (مع قيمة افتراضية عند التعذر)
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords;
            const res = await fetch(
              `https://aladhan.com{latitude}&longitude=${longitude}&method=4`
            );
            const data = await res.json();
            if (data?.data?.timings) {
              const t = data.data.timings;
              setCity(data.data.meta?.timezone?.split("/")[1]?.replace("_", " ") || "موقعك الحالي");
              setPrayerTimes([
                { key: "Fajr", name: "الفجر", time: t.Fajr, icon: <Sunrise className="w-5 h-5 text-amber-300" /> },
                { key: "Sunrise", name: "الشروق", time: t.Sunrise, icon: <Sun className="w-5 h-5 text-orange-300" /> },
                { key: "Dhuhr", name: "الظهر", time: t.Dhuhr, icon: <Sun className="w-5 h-5 text-yellow-400" /> },
                { key: "Asr", name: "العصر", time: t.Asr, icon: <Sun className="w-5 h-5 text-amber-400" /> },
                { key: "Maghrib", name: "المغرب", time: t.Maghrib, icon: <Sunset className="w-5 h-5 text-rose-400" /> },
                { key: "Isha", name: "العشاء", time: t.Isha, icon: <Moon className="w-5 h-5 text-indigo-300" /> },
              ]);
            }
          } catch {
            // الإبقاء على الأوقات الافتراضية في حال عدم توفر الإنترنت
          }
        },
        () => {}
      );
    }
  }, []);

  // تحديث الساعة الرقمية والعد التنازلي للصلاة القادمة كل ثانية
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("ar-EG", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );

      // حساب الوقت المتبقي للصلاة القادمة
      const mainPrayers = prayerTimes.filter((p) => p.key !== "Sunrise");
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
  }, [prayerTimes]);

  // التحكم في مستوى الصوت
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const toggleTestAdhan = () => {
    if (!audioRef.current) return;
    if (isPlayingTest) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlayingTest(false);
    } else {
      audioRef.current.src = selectedMuezzin.url;
      audioRef.current.play().catch(() => {});
      setIsPlayingTest(true);
    }
  };

  return (
    <div
      dir="rtl"
      className="relative min-h-screen w-full overflow-hidden text-white font-sans selection:bg-amber-500/30"
    >
      {/* خلفية المسجد الفخمة مع تأثير التكبير البطيء وطبقة التعتيم */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat scale-105 transition-transform duration-1000"
        style={{
          backgroundImage: `url('https://unsplash.com')`,
        }}
      />
      <div className="fixed inset-0 bg-gradient-to-b from-slate-950/85 via-slate-900/75 to-slate-950/95 backdrop-blur-[2px]" />

      {/* عنصر الصوت المخفي */}
      <audio
        ref={audioRef}
        onEnded={() => setIsPlayingTest(false)}
        preload="none"
      />

      {/* المحتوى الرئيسي */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        
        {/* القسم العلوي: الساعة والأرقام الفخمة من الأعلى */}
        <header className="relative rounded-3xl bg-white/[0.06] border border-white/15 backdrop-blur-xl p-6 sm:p-10 shadow-2xl overflow-hidden">
          {/* إضاءة ذهبية خافتة في الخلفية */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col items-center text-center gap-4">
            {/* شارة الموقع والوقت الحالي */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-amber-200/90 bg-white/10 border border-white/10 px-4 py-1.5 rounded-full">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-400" />
                {city}
              </span>
              <span className="opacity-40">|</span>
              <span className="flex items-center gap-1.5 font-mono">
                <Clock className="w-4 h-4 text-emerald-400" />
                {currentTime || "00:00:00"}
              </span>
            </div>

            {/* عنوان الصلاة القادمة */}
            <div className="space-y-1 mt-2">
              <p className="text-slate-300 text-sm sm:text-base flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                المتبقي على أذان <span className="text-amber-400 font-bold text-lg">{nextPrayerName}</span>
              </p>

              {/* الأرقام الضخمة للعد التنازلي */}
              <div
                dir="ltr"
                className="text-5xl sm:text-7xl md:text-8xl font-black tracking-wider font-mono bg-gradient-to-b from-white via-amber-100 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_10px_25px_rgba(251,191,36,0.25)] py-2"
              >
                {countdown}
              </div>
            </div>

            {/* شريط معلومات المؤذن الحالي */}
            <div className="mt-2 flex items-center gap-2 text-xs sm:text-sm text-slate-300 bg-black/30 px-4 py-2 rounded-2xl border border-white/10">
              <Volume2 className="w-4 h-4 text-amber-400" />
              <span>المؤذن المختار:</span>
              <span className="font-bold text-white">{selectedMuezzin.name}</span>
            </div>
          </div>
        </header>

