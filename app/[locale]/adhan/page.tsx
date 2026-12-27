"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Bell, BellOff, MapPin,
  Settings2, Play, Square, Moon, Sun,
  Sunrise, Sunset, Image as ImageIcon
} from "lucide-react";

const BACKGROUNDS = [
  {
    id: "kaaba",
    name: "الكعبة المشرفة",
    url: "/jubair-hossain-WuIroq-Q1hY-unsplash.jpg",
  },
  {
    id: "madinah",
    name: "المسجد النبوي",
    url: "/haidan-zY26j3pA65Y-unsplash.jpg",
  },
  {
    id: "alaqsa",
    name: "المسجد الأقصى",
    url: "/yuval-zukerman-L6eC5CMAj-k-unsplash.jpg",
  },
];

const MUEZZINS = [
  {
    id: "makkah",
    name: "الأذان بصوت خاشع",
    location: "SamiQuran",
    url: "/a9.mp3",
  },
];

export default function AdhanPage() {
  const [selectedBg, setSelectedBg] = useState(BACKGROUNDS[0]);
  const [selectedMuezzin, setSelectedMuezzin] = useState(MUEZZINS[0]);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [adhanEnabled, setAdhanEnabled] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState("00:00");
  const [seconds, setSeconds] = useState("00");
  const [hijriDate, setHijriDate] = useState("");
  const [countdown, setCountdown] = useState("00:00:00");
  const [nextPrayerName, setNextPrayerName] = useState("العصر");
  const [nextPrayerTime, setNextPrayerTime] = useState("15:48");
  const [city, setCity] = useState("مكة المكرمة");
  const [audioError, setAudioError] = useState("");
  const [prayerTimes, setPrayerTimes] = useState([
    { key: "Fajr", name: "الفجر", time: "05:12", icon: <Sunrise className="w-4 h-4 text-amber-200" /> },
    { key: "Sunrise", name: "الشروق", time: "06:34", icon: <Sun className="w-4 h-4 text-orange-200" /> },
    { key: "Dhuhr", name: "الظهر", time: "12:25", icon: <Sun className="w-4 h-4 text-yellow-200" /> },
    { key: "Asr", name: "العصر", time: "15:48", icon: <Sun className="w-4 h-4 text-amber-200" /> },
    { key: "Maghrib", name: "المغرب", time: "18:16", icon: <Sunset className="w-4 h-4 text-rose-200" /> },
    { key: "Isha", name: "العشاء", time: "19:46", icon: <Moon className="w-4 h-4 text-indigo-200" /> },
  ]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastPlayedPrayerRef = useRef<string>("");

  useEffect(() => {
    const savedMuezzin = localStorage.getItem("selected_muezzin");
    if (savedMuezzin) {
      const found = MUEZZINS.find((m) => m.id === savedMuezzin);
      if (found) setSelectedMuezzin(found);
    }
    const savedBg = localStorage.getItem("selected_adhan_bg");
    if (savedBg) {
      const foundBg = BACKGROUNDS.find((b) => b.id === savedBg);
      if (foundBg) setSelectedBg(foundBg);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords;
            const res = await fetch(
              `${atob("aHR0cHM6Ly9hcGkuYWxhZGhhbi5jb20vdjEvdGltaW5ncw==")}?latitude=${latitude}&longitude=${longitude}&method=3`
            );
            const data = await res.json();
            if (data?.data?.timings) {
              const t = data.data.timings;
              const h = data.data.date?.hijri;
              if (h) setHijriDate(`${h.day} ${h.month.ar} ${h.year} هـ`);
              setCity(data.data.meta?.timezone?.split("/")[1]?.replace("_", " ") || "موقعك الحالي");
              setPrayerTimes([
                { key: "Fajr", name: "الفجر", time: t.Fajr.slice(0, 5), icon: <Sunrise className="w-4 h-4 text-amber-200" /> },
                { key: "Sunrise", name: "الشروق", time: t.Sunrise.slice(0, 5), icon: <Sun className="w-4 h-4 text-orange-200" /> },
                { key: "Dhuhr", name: "الظهر", time: t.Dhuhr.slice(0, 5), icon: <Sun className="w-4 h-4 text-yellow-200" /> },
                { key: "Asr", name: "العصر", time: t.Asr.slice(0, 5), icon: <Sun className="w-4 h-4 text-amber-200" /> },
                { key: "Maghrib", name: "المغرب", time: t.Maghrib.slice(0, 5), icon: <Sunset className="w-4 h-4 text-rose-200" /> },
                { key: "Isha", name: "العشاء", time: t.Isha.slice(0, 5), icon: <Moon className="w-4 h-4 text-indigo-200" /> },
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
        now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
      );
      setSeconds(String(now.getSeconds()).padStart(2, "0"));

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
      let upcomingTime = mainPrayers[0]?.time || "05:12";

      for (const p of mainPrayers) {
        const [h, m] = p.time.split(":").map(Number);
        const pDate = new Date(now);
        pDate.setHours(h, m, 0, 0);
        if (pDate > now) {
          targetDate = pDate;
          upcomingName = p.name;
          upcomingTime = p.time;
          break;
        }
      }

      if (!targetDate && mainPrayers.length > 0) {
        const [h, m] = mainPrayers[0].time.split(":").map(Number);
        targetDate = new Date(now);
        targetDate.setDate(targetDate.getDate() + 1);
        targetDate.setHours(h, m, 0, 0);
        upcomingName = mainPrayers[0].name;
        upcomingTime = mainPrayers[0].time;
      }

      if (targetDate) {
        setNextPrayerName(upcomingName);
        setNextPrayerTime(upcomingTime);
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
    <div dir="rtl" className="relative min-h-screen w-full overflow-x-hidden text-white font-sans">
      {/* خلفية المسجد واضحة ومشرقة */}
      <img
        src={selectedBg.url}
        alt={selectedBg.name}
        className="fixed inset-0 w-full h-full object-cover z-0 transition-all duration-700"
      />
      {/* تدرج خفيف جداً يحافظ على وضوح المسجد في المنتصف ويجعل النص الأبيض بارزاً في الأعلى */}
      <div className="fixed inset-0 bg-gradient-to-b from-black/50 via-black/15 to-black/75 z-0" />
      <audio ref={audioRef} playsInline onEnded={() => setIsPlayingTest(false)} />

      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-16 sm:pt-20 pb-24 flex flex-col justify-between min-h-screen gap-6">
        
        {/* ── 1. القسم العلوي العصري (أرقام كبيرة بلون أبيض ناصع شفاف وتحتها اسم الأذان) ── */}
        <header className="text-center pt-4 sm:pt-6">
          {/* الموقع والتاريخ الهجري */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-white/90 mb-4 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20">
            <span className="flex items-center gap-1 font-bold">
              <MapPin className="w-3.5 h-3.5 text-amber-300" />
              {city}
            </span>
            {hijriDate && (
              <>
                <span className="text-white/40">•</span>
                <span className="font-medium">{hijriDate}</span>
              </>
            )}
          </div>

          {/* الأرقام الكبيرة جداً في الأعلى بلون أبيض شفاف متدرج (مثل شاشة قفل الآيفون العصرية) */}
          <div className="flex items-baseline justify-center gap-1.5 select-none" dir="ltr">
            <span className="text-7xl sm:text-9xl font-black tracking-tight bg-gradient-to-b from-white via-white/95 to-white/55 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
              {currentTime}
            </span>
            <span className="text-xl sm:text-3xl font-bold text-white/60 font-mono">
              {seconds}
            </span>
          </div>

          {/* تحت الأرقام مباشرة: اسم الصلاة القادمة ووقتها والعد التنازلي */}
          <div className="mt-2 flex flex-col items-center gap-1.5">
            <p className="text-lg sm:text-2xl font-extrabold text-white/95 tracking-wide drop-shadow">
              أذان <span className="text-amber-300">{nextPrayerName}</span> • <span dir="ltr">{nextPrayerTime}</span>
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-xs sm:text-sm text-white/85">
              <span>المتبقي</span>
              <span dir="ltr" className="font-mono font-black text-amber-300 text-sm sm:text-base">
                {countdown}
              </span>
            </div>
          </div>
        </header>

        {/* ── 2. القسم السفلي الزجاجي الشفاف (مواقيت الصلوات + التحكم) ── */}
        <div className="space-y-4">
          {/* شريط الصلوات الخمس الزجاجي الشفاف */}
          <section className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
            {prayerTimes.map((prayer) => {
              const isNext = prayer.name === nextPrayerName;
              return (
                <div
                  key={prayer.key}
                  className={`rounded-2xl p-2.5 sm:p-4 text-center border backdrop-blur-md transition-all ${
                    isNext
                      ? "bg-white/25 border-white/60 shadow-[0_8px_30px_rgba(255,255,255,0.2)] scale-[1.03]"
                      : "bg-white/10 border-white/15 hover:bg-white/15"
                  }`}
                >
                  <div className="flex justify-center mb-1">{prayer.icon}</div>
                  <h3 className="text-xs sm:text-base font-bold text-white mb-0.5">{prayer.name}</h3>
                  <p dir="ltr" className="text-base sm:text-2xl font-black font-mono text-white">
                    {prayer.time}
                  </p>
                </div>
              );
            })}
          </section>

          {/* لوحة التحكم الزجاجية الشفافة (تبديل المساجد والصوت) */}
          <section className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-4 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* اختيار خلفية المسجد */}
            <div className="space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-white/90 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-300" />
                خلفية الحرم والمسجد
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {BACKGROUNDS.map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => {
                      setSelectedBg(bg);
                      localStorage.setItem("selected_adhan_bg", bg.id);
                    }}
                    className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold border transition-all cursor-pointer ${
                      selectedBg.id === bg.id
                        ? "bg-white text-black border-white shadow-md"
                        : "bg-black/25 text-white border-white/15 hover:bg-black/40"
                    }`}
                  >
                    {bg.name}
                  </button>
                ))}
              </div>

              {/* تفعيل الأذان التلقائي */}
              <div className="flex items-center justify-between pt-2 border-t border-white/15">
                <span className="text-xs font-bold text-white/90 flex items-center gap-1.5">
                  {adhanEnabled ? <Bell className="w-4 h-4 text-emerald-300" /> : <BellOff className="w-4 h-4 text-slate-300" />}
                  الأذان التلقائي عند دخول الوقت
                </span>
                <button
                  onClick={() => setAdhanEnabled(!adhanEnabled)}
                  aria-label="تبديل الأذان التلقائي"
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${adhanEnabled ? "bg-emerald-500" : "bg-black/40 border border-white/20"}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${adhanEnabled ? "-translate-x-5" : "translate-x-0"}`} />
                </button>
              </div>
            </div>

            {/* اختيار المؤذن وتجربة الصوت */}
            <div className="space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-white/90 flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-amber-300" />
                صوت المؤذن
              </h3>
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
                className="w-full p-2.5 rounded-xl bg-black/30 backdrop-blur-md border border-white/20 text-white font-bold text-xs sm:text-sm outline-none cursor-pointer"
              >
                {MUEZZINS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-slate-900 text-white">
                    {m.name} - {m.location}
                  </option>
                ))}
              </select>

              <button
                onClick={toggleTestAdhan}
                className={`w-full py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg ${
                  isPlayingTest
                    ? "bg-rose-600 text-white"
                    : "bg-white/90 hover:bg-white text-black"
                }`}
              >
                {isPlayingTest ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>إيقاف صوت الأذان</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>تجربة صوت الأذان الآن</span>
                  </>
                )}
              </button>

              {audioError && (
                <p className="text-xs text-rose-200 bg-rose-950/60 py-1.5 px-3 rounded-lg text-center font-bold">
                  {audioError}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}




      
