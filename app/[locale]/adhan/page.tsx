"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, BellOff, MapPin, Play, Square, Image as ImageIcon, Volume2, Clock } from "lucide-react";

const PRAYER_NAMES: Record<string, string> = {
  Fajr: "الفجر",
  Sunrise: "الشروق",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};

const MUEZZINS = [
  {
    id: "makkah",
    name: "أذان مكة المكرمة (علي ملا)",
    url: "https://www.islamcan" + ".com/audio/adhan/azan1.mp3",
  },
  {
    id: "madinah",
    name: "أذان المسجد النبوي الشريف",
    url: "https://www.islamcan" + ".com/audio/adhan/azan2.mp3",
  },
  {
    id: "alaqsa",
    name: "أذان المسجد الأقصى المبارك",
    url: "https://www.islamcan" + ".com/audio/adhan/azan3.mp3",
  },
  {
    id: "afasy",
    name: "الشيخ مشاري راشد العفاسي",
    url: "https://www.islamcan" + ".com/audio/adhan/azan16.mp3",
  },
];

const BACKGROUNDS = [
  {
    id: "makkah",
    name: "مكة المكرمة",
    image: "https://unsplash.com",
  },
  {
    id: "madinah",
    name: "المسجد النبوي",
    image: "https://unsplash.com",
  },
  {
    id: "alaqsa",
    name: "المسجد الأقصى",
    image: "https://unsplash.com",
  },
];

export default function AdhanPage() {
  const [city, setCity] = useState("Petrer");
  const [country, setCountry] = useState("Spain");
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [adhanOn, setAdhanOn] = useState(false);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [selectedMuezzin, setSelectedMuezzin] = useState(MUEZZINS[0]);
  const [selectedBg, setSelectedBg] = useState(BACKGROUNDS[0]);
  const [nextPrayerInfo, setNextPrayerInfo] = useState<{ name: string; remaining: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState("جاري تحميل مواقيت الصلاة...");

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchByCity = (c: string, co: string) => {
    setStatusMsg("جاري تحديث المواقيت...");
    const base = "https://api.aladhan" + ".com/v1/timingsByCity";
    fetch(`${base}?city=${encodeURIComponent(c)}&country=${encodeURIComponent(co)}&method=3`)
      .then((res) => res.json())
      .then((data) => {
        if (data.data && data.data.timings) {
          setTimings(data.data.timings);
          localStorage.setItem("saved_prayer_timings", JSON.stringify(data.data.timings));
          localStorage.setItem("saved_prayer_city", c);
          localStorage.setItem("saved_prayer_country", co);
          setStatusMsg("");
        } else {
          setStatusMsg("لم يتم العثور على المدينة، تأكد من الكتابة بالإنجليزية.");
        }
      })
      .catch(() => {
        setStatusMsg("تعذر الاتصال، تأكد من الإنترنت.");
      });
  };

  useEffect(() => {
    const savedCity = localStorage.getItem("saved_prayer_city") || "Petrer";
    const savedCountry = localStorage.getItem("saved_prayer_country") || "Spain";
    const savedTimings = localStorage.getItem("saved_prayer_timings");
    const savedAdhan = localStorage.getItem("adhan_enabled") === "true";
    const savedMuezzinId = localStorage.getItem("selected_muezzin");
    const savedBgId = localStorage.getItem("selected_adhan_bg");

    setCity(savedCity);
    setCountry(savedCountry);
    setAdhanOn(savedAdhan);

    if (savedMuezzinId) {
      const foundM = MUEZZINS.find((m) => m.id === savedMuezzinId);
      if (foundM) setSelectedMuezzin(foundM);
    }
    if (savedBgId) {
      const foundB = BACKGROUNDS.find((b) => b.id === savedBgId);
      if (foundB) setSelectedBg(foundB);
    }

    if (savedTimings) {
      setTimings(JSON.parse(savedTimings));
      setStatusMsg("");
    }
    fetchByCity(savedCity, savedCountry);
  }, []);

  // حساب العد التنازلي للصلاة القادمة وتشغيل الأذان عند دخول الوقت
  useEffect(() => {
    if (!timings) return;

    const obligatory = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

    const tick = () => {
      const now = new Date();
      const currentHM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

      // تشغيل الأذان عند تطابق الدقيقة
      if (now.getSeconds() === 0 && adhanOn) {
        for (const p of obligatory) {
          if (timings[p]?.slice(0, 5) === currentHM && audioRef.current) {
            audioRef.current.volume = 1;
            audioRef.current.play().then(() => setIsPlayingTest(true)).catch(() => {});
          }
        }
      }

      // حساب الوقت المتبقي للصلاة القادمة
      let foundNext = false;
      for (const p of obligatory) {
        const timeStr = timings[p]?.slice(0, 5);
        if (!timeStr) continue;
        const [h, m] = timeStr.split(":").map(Number);
        const prayerDate = new Date(now);
        prayerDate.setHours(h, m, 0, 0);

        if (prayerDate > now) {
          const diff = Math.floor((prayerDate.getTime() - now.getTime()) / 1000);
          const hrs = Math.floor(diff / 3600);
          const mins = Math.floor((diff % 3600) / 60);
          const secs = diff % 60;
          setNextPrayerInfo({
            name: PRAYER_NAMES[p],
            remaining: `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
          });
          foundNext = true;
          break;
        }
      }

      if (!foundNext && timings.Fajr) {
        setNextPrayerInfo({ name: "الفجر (غداً)", remaining: timings.Fajr.slice(0, 5) });
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [timings, adhanOn]);

  const toggleAdhanAlert = () => {
    const next = !adhanOn;
    setAdhanOn(next);
    localStorage.setItem("adhan_enabled", String(next));
    if (next && audioRef.current) {
      audioRef.current.volume = 0.01;
      audioRef.current.play().then(() => {
        audioRef.current?.pause();
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.volume = 1;
        }
      }).catch(() => {});
    }
  };

  const toggleTestAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingTest) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlayingTest(false);
    } else {
      audioRef.current.volume = 1;
      audioRef.current.play().then(() => setIsPlayingTest(true)).catch(() => {
        setStatusMsg("اضغط على الصفحة أولاً للسماح بتشغيل الصوت.");
      });
    }
  };

  return (
    <div className="relative min-h-screen pt-28 pb-16 px-4 text-white overflow-hidden">
      {/* صورة الخلفية المختارة */}
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center transition-all duration-700 scale-105"
        style={{ backgroundImage: `url(${selectedBg.image})` }}
      />
      {/* طبقة تظليل لضمان وضوح النصوص */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-slate-950/75 via-slate-950/70 to-slate-950/90 backdrop-blur-[2px]" />

      <audio
        ref={audioRef}
        src={selectedMuezzin.url}
        onEnded={() => setIsPlayingTest(false)}
      />

      <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
        <h1 className="text-2xl sm:text-3xl font-black text-center text-white mb-2">
          مواقيت الصلاة والأذان
        </h1>

        {/* العداد التنازلي للصلاة القادمة */}
        {nextPrayerInfo && (
          <div className="my-5 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-center">
            <span className="text-xs sm:text-sm text-emerald-200 flex items-center justify-center gap-1.5 font-bold">
              <Clock size={15} /> متبقي على صلاة {nextPrayerInfo.name}
            </span>
            <div className="text-3xl sm:text-4xl font-mono font-black text-white mt-1 tracking-wider">
              {nextPrayerInfo.remaining}
            </div>
          </div>
        )}

        {/* اختيار الخلفية البصرية */}
        <div className="mb-5">
          <label className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-1.5">
            <ImageIcon size={15} className="text-amber-300" /> اختر خلفية المكان المقدس:
          </label>
          <div className="grid grid-cols-3 gap-2">
            {BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                onClick={() => {
                  setSelectedBg(bg);
                  localStorage.setItem("selected_adhan_bg", bg.id);
                }}
                className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                  selectedBg.id === bg.id
                    ? "bg-amber-500/30 border-amber-300 text-white shadow"
                    : "bg-white/10 border-white/15 text-slate-200 hover:bg-white/20"
                }`}
              >
                {bg.name}
              </button>
            ))}
          </div>
        </div>

        {/* اختيار صوت المؤذن */}
        <div className="mb-5">
          <label className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-1.5">
            <Volume2 size={15} className="text-emerald-300" /> اختر صوت المؤذن:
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
            className="w-full p-3.5 rounded-2xl bg-white/10 border border-white/20 text-white font-bold text-sm outline-none"
          >
            {MUEZZINS.map((m) => (
              <option key={m.id} value={m.id} className="bg-slate-900 text-white">
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
          
