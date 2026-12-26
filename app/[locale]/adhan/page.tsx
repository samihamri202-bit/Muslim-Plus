"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, BellOff, MapPin, Play, Square } from "lucide-react";

const PRAYER_NAMES: Record<string, string> = {
  Fajr: "الفجر",
  Sunrise: "الشروق",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};

export default function AdhanPage() {
  const [city, setCity] = useState("Petrer");
  const [country, setCountry] = useState("Spain");
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [adhanOn, setAdhanOn] = useState(false);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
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

    setCity(savedCity);
    setCountry(savedCountry);
    setAdhanOn(savedAdhan);

    if (savedTimings) {
      setTimings(JSON.parse(savedTimings));
      setStatusMsg("");
    }
    fetchByCity(savedCity, savedCountry);
  }, []);

  useEffect(() => {
    if (!timings || !adhanOn) return;

    const interval = setInterval(() => {
      const now = new Date();
      const currentHM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const obligatory = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

      for (const p of obligatory) {
        if (timings[p]?.slice(0, 5) === currentHM && audioRef.current) {
          audioRef.current.play().catch(() => {});
          setIsPlayingTest(true);
        }
      }
    }, 30000);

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

  const adhanUrl = "https://www.islamcan" + ".com/audio/adhan/azan1.mp3";

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 max-w-2xl mx-auto text-slate-900 dark:text-slate-100">
      <audio
        ref={audioRef}
        src={adhanUrl}
        onEnded={() => setIsPlayingTest(false)}
      />

      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
        <h1 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mb-6 text-center">
          مواقيت الصلاة والأذان
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <button
            onClick={toggleAdhanAlert}
            className={`p-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition ${
              adhanOn
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            {adhanOn ? <Bell size={20} /> : <BellOff size={20} />}
            <span>{adhanOn ? "تنبيه الأذان مُفعّل" : "تفعيل الأذان التلقائي"}</span>
          </button>

          <button
            onClick={toggleTestAudio}
            className={`p-4 rounded-2xl font-bold flex items-center justify-center gap-2 border transition ${
              isPlayingTest
                ? "bg-red-500 text-white border-red-500"
                : "border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
            }`}
          >
            {isPlayingTest ? <Square size={18} /> : <Play size={18} />}
            <span>{isPlayingTest ? "إيقاف صوت الأذان" : "سماع صوت الأذان الآن"}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="المدينة (مثل: Petrer)"
            className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
          />
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="الدولة (مثل: Spain)"
            className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
          />
          <button
            onClick={() => fetchByCity(city, country)}
            className="px-5 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center gap-1"
          >
            <MapPin size={16} /> تحديث
          </button>
        </div>

        {statusMsg && (
          <p className="text-center text-sm text-amber-600 dark:text-amber-400 font-bold mb-4">
            {statusMsg}
          </p>
        )}

        {timings && (
          <div className="space-y-3">
            {Object.entries(PRAYER_NAMES).map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/60"
              >
                <span className="font-extrabold text-lg">{label}</span>
                <span className="font-mono text-xl font-black text-emerald-600 dark:text-emerald-400">
                  {timings[key]?.slice(0, 5)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
