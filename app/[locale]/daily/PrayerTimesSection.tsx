"use client";

import { useState, useEffect } from "react";
import { getPrayerTimes } from "@/lib/api";
import { MapPin, Loader2, Clock, Calendar, Moon, Sun } from "lucide-react";

export default function PrayerTimesSection({ isRtl }: { isRtl: boolean }) {
  // States
  const [prayerData, setPrayerData] = useState<any>(null);
  const [prayerLoading, setPrayerLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Countdown States
  const [nextPrayerId, setNextPrayerId] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string | null>(null);

  // 1. Fetch Prayer Times
  useEffect(() => {
    const fetchPrayers = async (lat: number, lon: number) => {
      const result = await getPrayerTimes(lat, lon);
      if (result?.code === 200) setPrayerData(result.data);
      else setLocationError(isRtl ? "فشل جلب المواقيت" : "Failed to load times");
      setPrayerLoading(false);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => fetchPrayers(position.coords.latitude, position.coords.longitude),
        (err) => {
          fetchPrayers(31.0857543, 30.7471969);
          setLocationError(isRtl ? "تم استخدام الموقع الافتراضي" : "Using default location");
        }
      );
    } else {
      fetchPrayers(31.0857543, 30.7471969);
    }
  }, [isRtl]);

  // 2. Prayer Countdown Logic
  useEffect(() => {
    if (!prayerData) return;

    const orderedPrayers = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

    const updateCountdown = () => {
      const now = new Date();
      let upcomingId: string | null = null;
      let upcomingDate: Date | null = null;

      for (const pId of orderedPrayers) {
        const timeStr = prayerData.times[pId];
        if (!timeStr) continue;

        // Parse HH:MM robustly
        let [hours, minutes] = timeStr.replace(/[^0-9:]/g, '').split(':').map(Number);
        if (timeStr.toLowerCase().includes('pm') && hours !== 12) hours += 12;
        if (timeStr.toLowerCase().includes('am') && hours === 12) hours = 0;

        const prayerDate = new Date();
        prayerDate.setHours(hours, minutes, 0, 0);

        if (prayerDate > now) {
          upcomingId = pId;
          upcomingDate = prayerDate;
          break;
        }
      }

      // If all prayers today have passed, set next prayer to Fajr tomorrow
      if (!upcomingDate || !upcomingId) {
        upcomingId = orderedPrayers[0];
        const timeStr = prayerData.times[upcomingId];
        let [hours, minutes] = timeStr.replace(/[^0-9:]/g, '').split(':').map(Number);

        upcomingDate = new Date();
        upcomingDate.setDate(upcomingDate.getDate() + 1); // Add 1 day
        upcomingDate.setHours(hours, minutes, 0, 0);
      }

      setNextPrayerId(upcomingId);


      if (!upcomingDate) return;

      // Calculate Difference
      const diff = upcomingDate.getTime() - now.getTime();
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);

      setTimeRemaining(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
    };

    updateCountdown(); // Run immediately
    const intervalId = setInterval(updateCountdown, 1000); // Update every second

    return () => clearInterval(intervalId); // Cleanup
  }, [prayerData]);

  const prayersList = prayerData ? [
    { id: "Fajr", name: isRtl ? "الفجر" : "Fajr", time: prayerData.times.Fajr, icon: <Moon size={20} /> },
    { id: "Sunrise", name: isRtl ? "الشروق" : "Sunrise", time: prayerData.times.Sunrise, icon: <Sun size={20} /> },
    { id: "Dhuhr", name: isRtl ? "الظهر" : "Dhuhr", time: prayerData.times.Dhuhr, icon: <Sun size={20} /> },
    { id: "Asr", name: isRtl ? "العصر" : "Asr", time: prayerData.times.Asr, icon: <Sun size={20} /> },
    { id: "Maghrib", name: isRtl ? "المغرب" : "Maghrib", time: prayerData.times.Maghrib, icon: <Moon size={20} /> },
    { id: "Isha", name: isRtl ? "العشاء" : "Isha", time: prayerData.times.Isha, icon: <Moon size={20} /> },
  ] : [];

  return (
    <section>
      <div className="flex items-center gap-3 mb-8">
        <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
          <Clock size={20} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">{isRtl ? 'مواقيت الصلاة' : 'Prayer Times'}</h2>
      </div>

      {prayerLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-500" size={32} /></div>
      ) : prayerData ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] p-8 shadow-sm">
          <div className={`flex flex-col md:flex-row justify-between items-center gap-6 mb-10 pb-8 border-b border-slate-50 dark:border-slate-800/50 ${isRtl ? 'md:flex-row-reverse' : ''}`}>

            {/* 1. Date Block */}
            <div className={`flex items-center gap-4 ${isRtl ? 'flex-row-reverse' : ''}`}>
              <div className="h-14 w-14 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl flex items-center justify-center shadow-lg shrink-0">
                <Calendar size={24} />
              </div>
              <div className={isRtl ? 'text-right' : 'text-left'}>
                <p className="text-xl font-black text-slate-900 dark:text-slate-100">
                  {prayerData.date.hijri.day} {prayerData.date.hijri.month[isRtl ? 'ar' : 'en']} {prayerData.date.hijri.year}
                </p>
                <p className="text-slate-400 dark:text-slate-500 text-sm font-bold">{prayerData.date.readable}</p>
              </div>
            </div>

            {/* 2. Interactive Countdown Block */}
            {timeRemaining && (
              <div className="flex flex-col items-center justify-center px-8 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 rounded-2xl shadow-inner">
                <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-1">
                  {isRtl ? 'متبقي على الصلاة القادمة' : 'Time until next prayer'}
                </span>
                <span className="text-3xl font-black text-emerald-700 dark:text-emerald-400 font-mono tracking-tight" dir="ltr">
                  {timeRemaining}
                </span>
              </div>
            )}

            {/* 3. Location Block */}
            <div className={`flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-700 dark:text-slate-400 font-bold text-sm ${isRtl ? 'flex-row-reverse' : ''}`}>
              <MapPin size={16} />
              <span>{prayerData.timezone.name.split('/')[1]?.replace('_', ' ') || 'Local Time'}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {prayersList.map((prayer, idx) => {
              const isActivePrayer = prayer.id === nextPrayerId;

              return (
                <div
                  key={idx}
                  className={`relative p-5 text-center transition-all duration-300 group rounded-2xl border ${
                    isActivePrayer
                      ? 'bg-emerald-500 dark:bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 border-transparent scale-105 z-10'
                      : 'bg-slate-50/50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-200 dark:hover:border-emerald-800'
                  }`}
                >
                  {/* Active Pulse Indicator */}
                  {isActivePrayer && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
                       <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                       <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-200 border-2 border-white dark:border-emerald-800"></span>
                     </span>
                  )}

                  <div className={`flex justify-center mb-3 transition-colors ${isActivePrayer ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500 group-hover:text-emerald-500 dark:group-hover:text-emerald-400'}`}>
                    {prayer.icon}
                  </div>
                  <h3 className={`text-sm font-black mb-1 ${isActivePrayer ? 'text-white' : 'text-slate-600 dark:text-slate-400'}`}>{prayer.name}</h3>
                  <p className={`text-xl font-black tracking-tighter ${isActivePrayer ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>{prayer.time}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
