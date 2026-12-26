"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Volume2, VolumeX, Bell, BellOff, Clock, MapPin,
  Settings2, Play, Square, Sparkles, Moon, Sun,
  Sunrise, Sunset, Image as ImageIcon
} from "lucide-react";

const P = "https://";

const BACKGROUNDS = [
  {
    id: "kaaba",
    name: "الكعبة المشرفة",
    url: P + "https://unsplash.com",
  },
  {
    id: "madinah",
    name: "المسجد النبوي",
    url: P + "https://unsplash.com",
  },
  {
    id: "alaqsa",
    name: "المسجد الأقصى",
    url: P + "https://unsplash.com",
  },
];

const MUEZZINS = [
  {
    id: "makkah",
    name: "الشيخ علي أحمد ملا",
    location: "المسجد الحرام",
    url: P + "https://blubrry.com",
  },
  {
    id: "madinah",
    name: "أذان المسجد النبوي",
    location: "المدينة المنورة",
    url: P + "https://blubrry.com",
  },
  {
    id: "alaqsa",
    name: "أذان المسجد الأقصى",
    location: "القدس الشريف",
    url: P + "https://blubrry.com",
  },
  {
    id: "mishary",
    name: "مشاري راشد العفاسي",
    location: "الكويت",
    url: P + "https://blubrry.com",
  },
  {
    id: "abdulbasit",
    name: "عبد الباسط عبد الصمد",
    location: "مصر",
    url: P + "https://blubrry.com",
  },
];

export default function AdhanPage() {
  const [selectedBg, setSelectedBg] = useState(BACKGROUNDS[0]);
  const [selectedMuezzin, setSelectedMuezzin] = useState(MUEZZINS[0]);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [adhanEnabled, setAdhanEnabled] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState("00:00:00");
  const [hijriDate, setHijriDate] = useState("");
  const [countdown, setCountdown] = useState("00:00:00");
  const [nextPrayerName, setNextPrayerName] = useState("العصر");
  const [city, setCity] = useState("مكة المكرمة");
  const [audioError, setAudioError] = useState("");
  const [prayerTimes, setPrayerTimes] = useState([
    { key: "Fajr", name: "الفجر", time: "05:12", icon: <Sunrise className="w-5 h-5 text-amber-300" /> },
    { key: "Sunrise", name: "الشروق", time: "06:34", icon: <Sun className="w-5 h-5 text-orange-300" /> },
    { key: "Dhuhr", name: "الظهر", time: "12:25", icon: <Sun className="w-5 h-5 text-yellow-400" /> },
    { key: "Asr", name: "العصر", time: "15:48", icon: <Sun className="w-5 h-5 text-amber-400" /> },
    { key: "Maghrib", name: "المغرب", time: "18:16", icon: <Sunset className="w-5 h-5 text-rose-400" /> },
    { key: "Isha", name: "العشاء", time: "19:46", icon: <Moon className="w-5 h-5 text-indigo-300" /> },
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
              P + `https://aladhan.com{latitude}&longitude=${longitude}&method=4`
            );
            const data = await res.json();
            if (data?.data?.timings) {
              const t = data.data.timings;
              const h = data.data.date?.hijri;
              if (h) setHijriDate(`${h.day} ${h.month.ar} ${h.year} هـ`);
              setCity(data.data.meta?.timezone?.split("/")[1]?.replace("_", " ") || "موقعك الحالي");
              setPrayerTimes([
                { key: "Fajr", name: "الفجر", time: t.Fajr.slice(0, 5), icon: <Sunrise className="w-5 h-5 text-amber-300" /> },
                { key: "Sunrise", name: "الشروق", time: t.Sunrise.slice(0, 5), icon: <Sun className="w-5 h-5 text-orange-300" /> },
                { key: "Dhuhr", name: "الظهر", time: t.Dhuhr.slice(0, 5), icon: <Sun className="w-5 h-5 text-yellow-400" /> },
                { key: "Asr", name: "العصر", time: t.Asr.slice(0, 5), icon: <Sun className="w-5 h-5 text-amber-400" /> },
                { key: "Maghrib", name: "المغرب", time: t.Maghrib.slice(0, 5), icon: <Sunset className="w-5 h-5 text-rose-400" /> },
                { key: "Isha", name: "العشاء", time: t.Isha.slice(0, 5), icon: <Moon className="w-5 h-5 text-indigo-300" /> },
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
    <div dir="rtl" className="relative min-h-screen w-full overflow-hidden text-white font-sans">
      {/* خلفية المسجد / الكعبة المشرفة */}
      <img
        src={selectedBg.url}
        alt={selectedBg.name}
        className="fixed inset-0 w-full h-full object-cover z-0 transition-opacity duration-700"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/90 z-0" />
      <audio ref={audioRef} playsInline onEnded={() => setIsPlayingTest(false)} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 flex flex-col gap-6">
        {/* شاشة ساعة المسجد الرئيسية */}
        <header className="rounded-3xl bg-black/55 backdrop-blur-md border border-amber-400/40 p-6 sm:p-10 shadow-2xl text-center">
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-amber-200 mb-4">
            <span className="flex items-center gap-1.5 bg-black/50 px-4 py-1.5 rounded-full border border-amber-500/30">
              <MapPin className="w-4 h-4 text-amber-400" />
              {city}
            </span>
            {hijriDate && (
              <span className="bg-black/50 px-4 py-1.5 rounded-full border border-amber-500/30">
                {hijriDate}
              </span>
            )}
          </div>

          {/* الساعة الرقمية الكبيرة (مثل شاشة المسجد) */}
          <div
            dir="ltr"
            className="text-6xl sm:text-8xl font-black font-mono tracking-widest text-white drop-shadow-[0_0_25px_rgba(212,175,55,0.6)] my-2"
          >
            {currentTime}
          </div>

          {/* العد التنازلي للصلاة القادمة */}
          <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-4 mt-3 px-6 py-3 rounded-2xl bg-amber-500/20 border border-amber-400/50">
            <span className="text-sm sm:text-base text-amber-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              المتبقي لأذان <strong className="text-amber-300 text-lg">{nextPrayerName}</strong>
            </span>
            <span dir="ltr" className="text-2xl sm:text-3xl font-black font-mono text-amber-300">
              {countdown}
            </span>
          </div>
        </header>

        {/* شريط الصلوات الخمس (تصميم شاشة المسجد) */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {prayerTimes.map((prayer) => {
            const isNext = prayer.name === nextPrayerName;
            return (
              <div
                key={prayer.key}
                className={`rounded-2xl p-4 text-center border backdrop-blur-md transition-all ${
                  isNext
                    ? "bg-gradient-to-b from-amber-500/40 to-amber-900/50 border-amber-300 scale-105 shadow-[0_0_25px_rgba(212,175,55,0.4)]"
                    : "bg-black/60 border-white/15"
                }`}
              >
                <div className="flex justify-center mb-2">{prayer.icon}</div>
                <h3 className="text-base font-bold text-white mb-1">{prayer.name}</h3>
                <p dir="ltr" className="text-2xl font-black font-mono text-amber-300">
                  {prayer.time}
                </p>
                {isNext && (
                  <span className="inline-block mt-1.5 text-[10px] font-bold bg-amber-400 text-black px-2 py-0.5 rounded-full">
                    القادمة
                  </span>
                )}
              </div>
            );
          })}
        </section>

        {/* لوحة تغيير خلفية المسجد والصوت */}
        <section className="rounded-3xl bg-black/65 backdrop-blur-md border border-amber-500/30 p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* اختيار خلفية الشاشة */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              تغيير خلفية شاشة الأذان (مثل شاشات المساجد)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => {
                    setSelectedBg(bg);
                    localStorage.setItem("selected_adhan_bg", bg.id);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedBg.id === bg.id
                      ? "bg-amber-500 text-black border-amber-300"
                      : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>

            {/* تنبيه الأذان ومستوى الصوت */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                {adhanEnabled ? <Bell className="w-4 h-4 text-emerald-400" /> : <BellOff className="w-4 h-4 text-slate-400" />}
                الأذان التلقائي عند دخول الوقت
              </span>
              <button
                onClick={() => setAdhanEnabled(!adhanEnabled)}
                className={`w-12 h-6 rounded-full p-1 cursor-pointer ${adhanEnabled ? "bg-emerald-500" : "bg-slate-700"}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${adhanEnabled ? "-translate-x-6" : "translate-x-0"}`} />
              </button>
            </div>
          </div>

          {/* اختيار المؤذن وتشغيل الصوت */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <Settings2 className="w-4 h-4" />
              اختيار صوت المؤذن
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
              className="w-full p-3 rounded-xl bg-slate-900 border border-amber-500/40 text-white font-bold text-sm outline-none"
            >
              {MUEZZINS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} - {m.location}
                </option>
              ))}
            </select>

            <button
              onClick={toggleTestAdhan}
              className={`w-full py-3 px-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer ${
                isPlayingTest ? "bg-rose-600 text-white" : "bg-amber-500 text-black"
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
                  <span>استماع وتجربة الأذان الآن</span>
                </>
              )}
            </button>

            {audioError && (
              <p className="text-xs text-rose-400 text-center font-bold">
                {audioError}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
const P = "https://";

const BACKGROUNDS = [
  { id: "kaaba", name: "الكعبة المشرفة", url: P + "https://unsplash.com" },
  { id: "madinah", name: "المسجد النبوي", url: P + "https://unsplash.com" },
  { id: "alaqsa", name: "المسجد الأقصى", url: P + "https://unsplash.com" },
];

const MUEZZINS = [
  { id: "makkah", name: "الشيخ علي أحمد ملا", location: "المسجد الحرام", url: P + "https://blubrry.com" },
  { id: "madinah", name: "أذان المسجد النبوي", location: "المدينة المنورة", url: P + "https://blubrry.com" },
  { id: "alaqsa", name: "أذان المسجد الأقصى", location: "القدس الشريف", url: P + "https://blubrry.com" },
  { id: "mishary", name: "مشاري راشد العفاسي", location: "الكويت", url: P + "https://blubrry.com" },
  { id: "abdulbasit", name: "عبد الباسط عبد الصمد", location: "مصر", url: P + "https://blubrry.com" },
];




      
