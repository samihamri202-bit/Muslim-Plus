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

  useEffect(() => {
    const savedId = localStorage.getItem("selected_muezzin");
    if (savedId) {
      const found = MUEZZINS.find((m) => m.id === savedId);
      if (found) setSelectedMuezzin(found);
    }
  }, []);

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
          } catch {}
        },
        () => {}
      );
    }
  }, []);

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
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat scale-105 transition-transform duration-1000"
        style={{
          backgroundImage: `url('https://unsplash.com')`,
        }}
      />
      <div className="fixed inset-0 bg-gradient-to-b from-slate-950/85 via-slate-900/75 to-slate-950/95 backdrop-blur-[2px]" />

      <audio
        ref={audioRef}
        onEnded={() => setIsPlayingTest(false)}
        preload="none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        <header className="relative rounded-3xl bg-white/[0.06] border border-white/15 backdrop-blur-xl p-6 sm:p-10 shadow-2xl overflow-hidden">
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col items-center text-center gap-4">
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

            <div className="space-y-1 mt-2">
              <p className="text-slate-300 text-sm sm:text-base flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                المتبقي على أذان <span className="text-amber-400 font-bold text-lg">{nextPrayerName}</span>
              </p>

              <div
                dir="ltr"
                className="text-5xl sm:text-7xl md:text-8xl font-black tracking-wider font-mono bg-gradient-to-b from-white via-amber-100 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_10px_25px_rgba(251,191,36,0.25)] py-2"
              >
                {countdown}
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2 text-xs sm:text-sm text-slate-300 bg-black/30 px-4 py-2 rounded-2xl border border-white/10">
              <Volume2 className="w-4 h-4 text-amber-400" />
              <span>المؤذن المختار:</span>
              <span className="font-bold text-white">{selectedMuezzin.name}</span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-400" />
                مواقيت الصلاة اليومية
              </h2>
              <span className="text-xs text-slate-400">تحديث تلقائي حسب الموقع</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {prayerTimes.map((prayer) => {
                const isNext = prayer.name === nextPrayerName;
                return (
                  <div
                    key={prayer.key}
                                        className={`group relative rounded-3xl p-6 transition-all duration-300 border backdrop-blur-xl overflow-hidden ${
                      isNext
                        ? "bg-gradient-to-br from-amber-500/25 via-amber-500/10 to-slate-900/60 border-amber-400/60 shadow-[0_0_35px_rgba(251,191,36,0.2)] scale-[1.02]"
                        : "bg-white/[0.05] hover:bg-white/[0.1] border-white/10 hover:border-white/25 hover:-translate-y-1"
                    }`}
                  >
                    {isNext && (
                      <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full shadow">
                        الصلاة القادمة
                      </span>
                    )}

                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 rounded-2xl bg-white/10 border border-white/10 group-hover:scale-110 transition-transform">
                        {prayer.icon}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-slate-100">{prayer.name}</h3>
                      <p
                        dir="ltr"
                        className={`text-3xl font-extrabold font-mono tracking-tight text-right ${
                          isNext ? "text-amber-300" : "text-white"
                        }`}
                      >
                        {prayer.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="lg:col-span-4 rounded-3xl bg-white/[0.07] border border-white/15 backdrop-blur-xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                <Settings2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">لوحة التحكم بالمؤذن</h3>
                <p className="text-xs text-slate-400">تخصيص الصوت والتنبيهات</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                اختر صوت المؤذن
              </label>
              <select
                value={selectedMuezzin.id}
                onChange={(e) => {
                  const found = MUEZZINS.find((m) => m.id === e.target.value);
                  if (found) {
                    setSelectedMuezzin(found);
                    localStorage.setItem("selected_muezzin", found.id);
                    if (isPlayingTest && audioRef.current) {
                      audioRef.current.pause();
                      setIsPlayingTest(false);
                    }
                  }
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-900/80 border border-white/20 text-white font-bold text-sm outline-none focus:border-amber-400 transition-colors"
              >
                {MUEZZINS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-slate-900 text-white">
                    {m.name} ({m.location})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={toggleTestAdhan}
              className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                isPlayingTest
                  ? "bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/25"
                  : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/25"
              }`}
            >
              {isPlayingTest ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  إيقاف تجربة الأذان
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  استماع وتجربة الأذان
                </>
              )}
            </button>

            <div className="space-y-2 bg-black/25 p-4 rounded-2xl border border-white/10">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  {volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-amber-400" />
                  )}
                  مستوى صوت الأذان
                </span>
                <span className="font-mono font-bold text-amber-400">
                  {Math.round(volume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-white/20 rounded-lg"
              />
            </div>

            <div className="flex items-center justify-between bg-black/25 p-4 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3">
                {adhanEnabled ? (
                  <Bell className="w-5 h-5 text-emerald-400" />
                ) : (
                  <BellOff className="w-5 h-5 text-slate-400" />
                )}
                <div>
                  <p className="text-sm font-bold text-white">تنبيه الأذان التلقائي</p>
                  <p className="text-[11px] text-slate-400">
                    {adhanEnabled ? "مفعّل عند دخول الوقت" : "متوقف حالياً"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAdhanEnabled(!adhanEnabled)}
                className={`w-12 h-6 rounded-full transition-colors p-1 ${
                  adhanEnabled ? "bg-emerald-500" : "bg-slate-700"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    adhanEnabled ? "-translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

