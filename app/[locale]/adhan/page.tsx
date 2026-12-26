"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Volume2, VolumeX, Bell, BellOff, Clock, MapPin,
  Settings2, Play, Square, Sparkles, Moon, Sun,
  Sunrise, Sunset, Compass
} from "lucide-react";

interface Muezzin {
  id: string;
  name: string;
  location: string;
  url: string;
}

const AUDIO_HOST = ["https:/", "https://islamcan.com", "audio", "adhan"].join("/");
const MAKKAH_BG = ["https:/", "https://unsplash.com", "photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1600&q=80"].join("/");

const MUEZZINS: Muezzin[] = [
  { id: "makkah", name: "الشيخ علي أحمد ملا", location: "المسجد الحرام - مكة المكرمة", url: `${AUDIO_HOST}/azan1.mp3` },
  { id: "madinah", name: "أذان المسجد النبوي", location: "المدينة المنورة", url: `${AUDIO_HOST}/azan2.mp3` },
  { id: "alaqsa", name: "أذان المسجد الأقصى", location: "القدس الشريف", url: `${AUDIO_HOST}/azan3.mp3` },
  { id: "mishary", name: "الشيخ مشاري راشد العفاسي", location: "الكويت", url: `${AUDIO_HOST}/azan15.mp3` },
  { id: "abdulbasit", name: "الشيخ عبد الباسط عبد الصمد", location: "مصر", url: `${AUDIO_HOST}/azan6.mp3` },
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
  const [countdown, setCountdown] = useState<string>("00:00:00");
  const [nextPrayerName, setNextPrayerName] = useState<string>("العصر");
  const [city, setCity] = useState<string>("مكة المكرمة");
  const [audioError, setAudioError] = useState<string>("");
  const [prayerTimes, setPrayerTimes] = useState<PrayerItem[]>([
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
    const savedId = localStorage.getItem("selected_muezzin");
    if (savedId) {
      const found = MUEZZINS.find((m) => m.id === savedId);
      if (found) setSelectedMuezzin(found);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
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
            const apiBase = ["https:/", "https://aladhan.com", "v1", "timings"].join("/");
            const res = await fetch(`${apiBase}?latitude=${latitude}&longitude=${longitude}&method=4`);
            const data = await res.json();
            if (data?.data?.timings) {
              const t = data.data.timings;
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
        now.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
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
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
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
          setAudioError("تعذر تشغيل الصوت، تأكد من اتصال الإنترنت أو إلغاء وضع الصامت في الهاتف.");
        });
    }
  };

  return (
    <div dir="rtl" className="relative min-h-screen w-full overflow-hidden text-white font-sans">
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${MAKKAH_BG}')` }}
      />
      <div className="fixed inset-0 bg-gradient-to-b from-black/80 via-black/75 to-black/95" />
      <audio ref={audioRef} playsInline onEnded={() => setIsPlayingTest(false)} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        <header className="relative rounded-3xl bg-black/50 border border-amber-500/30 p-6 sm:p-10 shadow-2xl text-center">
          <div className="inline-flex items-center gap-3 text-xs sm:text-sm text-amber-200 bg-white/10 px-4 py-1.5 rounded-full mb-4">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-400" />
              {city}
            </span>
            <span>|</span>
            <span className="flex items-center gap-1.5 font-mono">
              <Clock className="w-4 h-4 text-emerald-400" />
              {currentTime || "00:00:00"}
            </span>
          </div>

          <p className="text-slate-300 text-sm sm:text-base flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            المتبقي على أذان <span className="text-amber-400 font-bold text-lg">{nextPrayerName}</span>
          </p>

          <div dir="ltr" className="text-5xl sm:text-7xl font-black font-mono text-amber-300 py-3">
            {countdown}
          </div>

          <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 bg-black/40 px-4 py-2 rounded-2xl border border-amber-500/20">
            <Volume2 className="w-4 h-4 text-amber-400" />
            <span>المؤذن المختار:</span>
            <span className="font-bold text-white">{selectedMuezzin.name}</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-400" />
                مواقيت الصلاة اليومية
              </h2>
              <span className="text-xs text-slate-300">تحديث تلقائي حسب الموقع</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {prayerTimes.map((prayer) => {
                const isNext = prayer.name === nextPrayerName;
                return (
                  <div
                    key={prayer.key}
                    className={`relative rounded-3xl p-6 border ${
                      isNext
                        ? "bg-amber-500/25 border-amber-400"
                        : "bg-black/55 border-amber-500/20"
                    }`}
                  >
                    {isNext && (
                      <span className="absolute top-3 left-3 text-[10px] font-bold bg-amber-400 text-black px-2.5 py-0.5 rounded-full">
                        الصلاة القادمة
                      </span>
                    )}
                    <div className="mb-4">{prayer.icon}</div>
                    <h3 className="text-lg font-bold text-slate-100">{prayer.name}</h3>
                    <p dir="ltr" className="text-3xl font-extrabold font-mono text-right text-amber-300">
                      {prayer.time}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="lg:col-span-4 rounded-3xl bg-black/60 border border-amber-500/30 p-6 space-y-6">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
              <Settings2 className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-white text-base">لوحة التحكم بالمؤذن</h3>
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
                className="w-full p-3.5 rounded-2xl bg-slate-900 border border-amber-500/30 text-white font-bold text-sm outline-none"
              >
                {MUEZZINS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.location})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={toggleTestAdhan}
              className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer ${
                isPlayingTest ? "bg-rose-500 text-white" : "bg-amber-500 text-black"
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

            {audioError && <p className="text-xs text-rose-400 text-center font-bold">{audioError}</p>}

            <div className="space-y-2 bg-black/40 p-4 rounded-2xl border border-white/10">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  {volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
                  مستوى صوت الأذان
                </span>
                <span className="font-mono font-bold text-amber-400">{Math.round(volume * 100)}%</span>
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

            <div className="flex items-center justify-between bg-black/40 p-4 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3">
                {adhanEnabled ? <Bell className="w-5 h-5 text-emerald-400" /> : <BellOff className="w-5 h-5 text-slate-400" />}
                <div>
                  <p className="text-sm font-bold text-white">تنبيه الأذان التلقائي</p>
                  <p className="text-[11px] text-slate-400">{adhanEnabled ? "مفعّل عند دخول الوقت" : "متوقف حالياً"}</p>
                </div>
              </div>
              <button
                onClick={() => setAdhanEnabled(!adhanEnabled)}
                className={`w-12 h-6 rounded-full p-1 cursor-pointer ${adhanEnabled ? "bg-emerald-500" : "bg-slate-700"}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${adhanEnabled ? "-translate-x-6" : "translate-x-0"}`} />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}



      
