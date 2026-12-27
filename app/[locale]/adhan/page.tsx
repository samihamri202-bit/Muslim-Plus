"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  Bell, BellOff, MapPin, Navigation,
  Settings2, Play, Square, Moon, Sun,
  Sunrise, Sunset, Image as ImageIcon
} from "lucide-react";

const BACKGROUNDS = [
  {
    id: "kaaba",
    nameAr: "الكعبة المشرفة",
    nameEn: "Holy Kaaba",
    url: "/jubair-hossain-WuIroq-Q1hY-unsplash.jpg",
  },
  {
    id: "madinah",
    nameAr: "المسجد النبوي",
    nameEn: "Prophet's Mosque",
    url: "/haidan-zY26j3pA65Y-unsplash.jpg",
  },
  {
    id: "alaqsa",
    nameAr: "المسجد الأقصى",
    nameEn: "Al-Aqsa Mosque",
    url: "/yuval-zukerman-L6eC5CMAj-k-unsplash.jpg",
  },
];

const MUEZZINS = [
  {
    id: "makkah",
    nameAr: "الأذان بصوت خاشع",
    nameEn: "Reverent Adhan Voice",
    location: "SamiQuran",
    url: "/a9.mp3",
  },
];

export default function AdhanPage() {
  const pathname = usePathname();
  const isEn = pathname?.startsWith("/en");

  const [selectedBg, setSelectedBg] = useState(BACKGROUNDS[0]);
  const [selectedMuezzin, setSelectedMuezzin] = useState(MUEZZINS[0]);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [adhanEnabled, setAdhanEnabled] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState("00:00");
  const [seconds, setSeconds] = useState("00");
  const [hijriDate, setHijriDate] = useState("");
  const [countdown, setCountdown] = useState("00:00:00");
  const [nextPrayerKey, setNextPrayerKey] = useState("Asr");
  const [nextPrayerTime, setNextPrayerTime] = useState("15:48");
  const [city, setCity] = useState(isEn ? "Makkah" : "مكة المكرمة");
  const [isLocating, setIsLocating] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [prayerTimes, setPrayerTimes] = useState([
    { key: "Fajr", nameAr: "الفجر", nameEn: "Fajr", time: "05:12", icon: <Sunrise className="w-4 h-4 text-amber-200" /> },
    { key: "Sunrise", nameAr: "الشروق", nameEn: "Sunrise", time: "06:34", icon: <Sun className="w-4 h-4 text-orange-200" /> },
    { key: "Dhuhr", nameAr: "الظهر", nameEn: "Dhuhr", time: "12:25", icon: <Sun className="w-4 h-4 text-yellow-200" /> },
    { key: "Asr", nameAr: "العصر", nameEn: "Asr", time: "15:48", icon: <Sun className="w-4 h-4 text-amber-200" /> },
    { key: "Maghrib", nameAr: "المغرب", nameEn: "Maghrib", time: "18:16", icon: <Sunset className="w-4 h-4 text-rose-200" /> },
    { key: "Isha", nameAr: "العشاء", nameEn: "Isha", time: "19:46", icon: <Moon className="w-4 h-4 text-indigo-200" /> },
  ]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastPlayedPrayerRef = useRef<string>("");

  const detectExactLocation = () => {
    if (!("geolocation" in navigator)) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;

          try {
            const langCode = isEn ? "en" : "ar";
            const geoHost = atob("aHR0cHM6Ly9hcGkuYmlnZGF0YWNsb3VkLm5ldC9kYXRhL3JldmVyc2UtZ2VvY29kZS1jbGllbnQ=");
            const geoRes = await fetch(`${geoHost}?latitude=${latitude}&longitude=${longitude}&localityLanguage=${langCode}`);
            const geoData = await geoRes.json();
            const exactCity = geoData.city || geoData.locality || geoData.principalSubdivision;
            if (exactCity) setCity(exactCity);
          } catch {}

          const apiBase = atob("aHR0cHM6Ly9hcGkuYWxhZGhhbi5jb20vdjEvdGltaW5ncw==");
          const res = await fetch(`${apiBase}?latitude=${latitude}&longitude=${longitude}&method=3`);
          const data = await res.json();
          if (data?.data?.timings) {
            const t = data.data.timings;
            const h = data.data.date?.hijri;
            if (h) {
              setHijriDate(
                isEn
                  ? `${h.day} ${h.month.en} ${h.year} AH`
                  : `${h.day} ${h.month.ar} ${h.year} هـ`
              );
            }
            setPrayerTimes([
              { key: "Fajr", nameAr: "الفجر", nameEn: "Fajr", time: t.Fajr.slice(0, 5), icon: <Sunrise className="w-4 h-4 text-amber-200" /> },
              { key: "Sunrise", nameAr: "الشروق", nameEn: "Sunrise", time: t.Sunrise.slice(0, 5), icon: <Sun className="w-4 h-4 text-orange-200" /> },
              { key: "Dhuhr", nameAr: "الظهر", nameEn: "Dhuhr", time: t.Dhuhr.slice(0, 5), icon: <Sun className="w-4 h-4 text-yellow-200" /> },
              { key: "Asr", nameAr: "العصر", nameEn: "Asr", time: t.Asr.slice(0, 5), icon: <Sun className="w-4 h-4 text-amber-200" /> },
              { key: "Maghrib", nameAr: "المغرب", nameEn: "Maghrib", time: t.Maghrib.slice(0, 5), icon: <Sunset className="w-4 h-4 text-rose-200" /> },
              { key: "Isha", nameAr: "العشاء", nameEn: "Isha", time: t.Isha.slice(0, 5), icon: <Moon className="w-4 h-4 text-indigo-200" /> },
            ]);
          }
        } catch {} finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  useEffect(() => {
    setCity(isEn ? "Makkah" : "مكة المكرمة");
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

    detectExactLocation();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, [isEn]);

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
      let upcomingKey = "Fajr";
      let upcomingTime = mainPrayers[0]?.time || "05:12";

      for (const p of mainPrayers) {
        const [h, m] = p.time.split(":").map(Number);
        const pDate = new Date(now);
        pDate.setHours(h, m, 0, 0);
        if (pDate > now) {
          targetDate = pDate;
          upcomingKey = p.key;
          upcomingTime = p.time;
          break;
        }
      }

      if (!targetDate && mainPrayers.length > 0) {
        const [h, m] = mainPrayers[0].time.split(":").map(Number);
        targetDate = new Date(now);
        targetDate.setDate(targetDate.getDate() + 1);
        targetDate.setHours(h, m, 0, 0);
        upcomingKey = mainPrayers[0].key;
        upcomingTime = mainPrayers[0].time;
      }

      if (targetDate) {
        setNextPrayerKey(upcomingKey);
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
          setAudioError(
            isEn
              ? "Unable to play audio. Please ensure your device is not on silent mode."
              : "تعذر تشغيل الصوت، تأكد من إلغاء وضع الصامت في الهاتف."
          );
        });
    }
  };

  const currentNextPrayerObj = prayerTimes.find((p) => p.key === nextPrayerKey) || prayerTimes[0];
  const nextPrayerDisplayName = isEn ? currentNextPrayerObj.nameEn : currentNextPrayerObj.nameAr;

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="relative min-h-screen w-full overflow-x-hidden text-white font-sans">
      <img
        src={selectedBg.url}
        alt={isEn ? selectedBg.nameEn : selectedBg.nameAr}
        className="fixed inset-0 w-full h-full object-cover z-0 transition-all duration-700"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-black/50 via-black/15 to-black/75 z-0" />
      <audio ref={audioRef} playsInline onEnded={() => setIsPlayingTest(false)} />

      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-16 sm:pt-20 pb-24 flex flex-col justify-between min-h-screen gap-6">
        
        {/* ── القسم العلوي العصري ── */}
        <header className="text-center pt-4 sm:pt-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-white/95 mb-4 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/25 shadow-sm">
            <span className="flex items-center gap-1 font-bold">
              <MapPin className="w-3.5 h-3.5 text-amber-300" />
              {city}
            </span>
            <button
              onClick={detectExactLocation}
              title={isEn ? "Detect exact GPS location" : "تحديد موقعي الدقيق GPS"}
              className="p-1 rounded-full bg-white/15 hover:bg-white/30 text-white transition cursor-pointer"
            >
              <Navigation className={`w-3 h-3 ${isLocating ? "animate-spin text-amber-300" : ""}`} />
            </button>
            {hijriDate && (
              <>
                <span className="text-white/40">•</span>
                <span className="font-medium text-white/90">{hijriDate}</span>
              </>
            )}
          </div>

          <div className="flex items-baseline justify-center gap-1.5 select-none" dir="ltr">
            <span className="text-7xl sm:text-9xl font-black tracking-tight text-white/80 drop-shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
              {currentTime}
            </span>
            <span className="text-xl sm:text-3xl font-bold text-white/60 font-mono">
              {seconds}
            </span>
          </div>

          <div className="mt-2 flex flex-col items-center gap-1.5">
            <p className="text-lg sm:text-2xl font-extrabold text-white/95 tracking-wide drop-shadow">
              {isEn ? (
                <>
                  <span className="text-amber-300">{nextPrayerDisplayName}</span> Adhan • <span dir="ltr">{nextPrayerTime}</span>
                </>
              ) : (
                <>
                  أذان <span className="text-amber-300">{nextPrayerDisplayName}</span> • <span dir="ltr">{nextPrayerTime}</span>
                </>
              )}
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-xs sm:text-sm text-white/85">
              <span>{isEn ? "Remaining" : "المتبقي"}</span>
              <span dir="ltr" className="font-mono font-black text-amber-300 text-sm sm:text-base">
                {countdown}
              </span>
            </div>
          </div>
        </header>

        {/* ── القسم السفلي الزجاجي الشفاف ── */}
        <div className="space-y-4">
          <section className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
            {prayerTimes.map((prayer) => {
              const isNext = prayer.key === nextPrayerKey;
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
                  <h3 className="text-xs sm:text-base font-bold text-white mb-0.5">
                    {isEn ? prayer.nameEn : prayer.nameAr}
                  </h3>
                  <p dir="ltr" className="text-base sm:text-2xl font-black font-mono text-white">
                    {prayer.time}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-4 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-white/90 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-300" />
                {isEn ? "Mosque & Haram Background" : "خلفية الحرم والمسجد"}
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
                    {isEn ? bg.nameEn : bg.nameAr}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/15">
                <span className="text-xs font-bold text-white/90 flex items-center gap-1.5">
                  {adhanEnabled ? (
                    <Bell className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <BellOff className="w-4 h-4 text-slate-300" />
                  )}
                  {isEn ? "Auto Adhan at Prayer Time" : "الأذان التلقائي عند دخول الوقت"}
                </span>
                <button
                  onClick={() => setAdhanEnabled(!adhanEnabled)}
                  aria-label="Toggle Auto Adhan"
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                    adhanEnabled ? "bg-emerald-500" : "bg-black/40 border border-white/20"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      adhanEnabled ? (isEn ? "translate-x-5" : "-translate-x-5") : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-white/90 flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-amber-300" />
                {isEn ? "Muezzin Voice" : "صوت المؤذن"}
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
                    {isEn ? m.nameEn : m.nameAr} - {m.location}
                  </option>
                ))}
              </select>

              <button
                onClick={toggleTestAdhan}
                className={`w-full py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 backdrop-blur-md border transition-all duration-300 cursor-pointer shadow-lg ${
                  isPlayingTest
                    ? "bg-rose-500/35 border-rose-400/70 text-rose-100"
                    : "bg-white/10 hover:bg-white/20 border-white/25 text-white"
                }`}
              >
                {isPlayingTest ? (
                  <>
                    <Square className="w-4 h-4 fill-current text-rose-300" />
                    <span>{isEn ? "Stop Adhan Audio" : "إيقاف صوت الأذان"}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current text-white" />
                    <span>{isEn ? "Listen & Test Adhan Now" : "استماع وتجربة الأذان الآن"}</span>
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






      
