"use client";

import { useState, useEffect, use } from "react";
import { getPrayerTimes, getAzkar, Zikr } from "@/lib/api";
import { MapPin, Loader2, Clock, Calendar, Moon, Sun, CheckCircle2, ChevronRight, ChevronLeft, HeartHandshake } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

interface PageProps {
  params: Promise<{ locale: string }>;
}

// Helper to get today's date as a simple string (e.g., "2026-03-22")
const getTodayString = () => {
  const date = new Date();
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

export default function DailyPage({ params }: PageProps) {
  const { locale } = use(params);
  const isRtl = locale === 'ar';

  // Routing Hooks for URL Sync
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("cat");

  // States
  const [prayerData, setPrayerData] = useState<any>(null);
  const [prayerLoading, setPrayerLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Countdown States
  const [nextPrayerId, setNextPrayerId] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string | null>(null);

  const [azkarData, setAzkarData] = useState<Record<string, Zikr[]>>({});
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [azkarLoading, setAzkarLoading] = useState(true);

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
  // 3. Fetch Azkar
  useEffect(() => {
    const fetchAzkarData = async () => {
      try {
        const data = await getAzkar();
        if (data["stop"]) delete data["stop"];

        const cleanData: Record<string, Zikr[]> = {};
        for (const key in data) {
          if (Array.isArray(data[key])) {
            cleanData[key] = data[key].flat();
          } else {
            cleanData[key] = data[key];
          }
        }

        const cats = Object.keys(cleanData);
        setAzkarData(cleanData);
        setCategories(cats);

        if (cats.length > 0) {
          const initialCat = urlCategory && cats.includes(urlCategory) ? urlCategory : cats[0];
          setActiveCategory(initialCat);
          initializeCounts(cleanData[initialCat], initialCat);

          if (!urlCategory) {
            const params = new URLSearchParams(searchParams.toString());
            params.set("cat", cats[0]);
            router.replace(`${pathname}?${params.toString()}`, { scroll: false });
          }
        }
      } catch (error) {
        console.error("Error formatting Azkar data:", error);
      } finally {
        setAzkarLoading(false);
      }
    };
    fetchAzkarData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeCounts = (azkarList: Zikr[], category: string) => {
    const storageKey = `quranpro_azkar_${category}`;
    const storedData = localStorage.getItem(storageKey);
    const today = getTodayString();

    let parsed = null;
    try {
      if (storedData) parsed = JSON.parse(storedData);
    } catch (e) {
      console.error("Error parsing local storage data", e);
    }

    if (parsed && parsed.date === today && parsed.data) {
      setCounts(parsed.data);
    } else {
      const initialCounts: Record<number, number> = {};
      if (Array.isArray(azkarList)) {
        azkarList.forEach((zikr, idx) => {
          const num = parseInt(zikr?.count);
          initialCounts[idx] = isNaN(num) ? 1 : num;
        });
      }
      setCounts(initialCounts);
      localStorage.setItem(storageKey, JSON.stringify({ date: today, data: initialCounts }));
    }
  };

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    initializeCounts(azkarData[cat], cat);

    const params = new URLSearchParams(searchParams.toString());
    params.set("cat", cat);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTap = (index: number) => {
    if (counts[index] > 0) {
      const newCounts = { ...counts, [index]: counts[index] - 1 };
      setCounts(newCounts);

      const today = getTodayString();
      localStorage.setItem(`quranpro_azkar_${activeCategory}`, JSON.stringify({ date: today, data: newCounts }));
    }
  };

  const prayersList = prayerData ? [
    { id: "Fajr", name: isRtl ? "الفجر" : "Fajr", time: prayerData.times.Fajr, icon: <Moon size={20} /> },
    { id: "Sunrise", name: isRtl ? "الشروق" : "Sunrise", time: prayerData.times.Sunrise, icon: <Sun size={20} /> },
    { id: "Dhuhr", name: isRtl ? "الظهر" : "Dhuhr", time: prayerData.times.Dhuhr, icon: <Sun size={20} /> },
    { id: "Asr", name: isRtl ? "العصر" : "Asr", time: prayerData.times.Asr, icon: <Sun size={20} /> },
    { id: "Maghrib", name: isRtl ? "المغرب" : "Maghrib", time: prayerData.times.Maghrib, icon: <Moon size={20} /> },
    { id: "Isha", name: isRtl ? "العشاء" : "Isha", time: prayerData.times.Isha, icon: <Moon size={20} /> },
  ] : [];

  return (
    <div className="min-h-screen bg-[#FDFCF9] dark:bg-slate-950 py-12 px-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto space-y-16">

        {/* --- SECTION 1: PRAYER TIMES --- */}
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

        {/* --- SECTION 2: AZKAR & SUPPLICATIONS --- */}
        <section>
          <div className="flex items-center gap-3 mb-6 md:mb-8">
            <div className="h-10 w-10 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center">
              <HeartHandshake size={20} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">{isRtl ? 'حصن المسلم' : 'Daily Azkar'}</h2>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            {/* MOBILE ONLY: Horizontal Tabs */}
            <div className="md:hidden relative border-b border-slate-200/60 dark:border-slate-800/60 mb-2">
              {azkarLoading ? (
                <div className="flex gap-4 py-4 overflow-hidden">
                  {[1,2,3].map(i => <div key={i} className="h-10 w-28 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-full" />)}
                </div>
              ) : (
                <div className="flex overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] gap-2 pb-4 -mx-6 px-6">
                  {categories.map((cat) => (
                    <button
                      key={`mob-${cat}`}
                      onClick={() => handleCategoryChange(cat)}
                      className={`shrink-0 px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 ${
                        activeCategory === cat
                          ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20 dark:bg-amber-600'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* DESKTOP ONLY: Vertical Sidebar */}
            <div className="hidden md:block w-80 shrink-0">
              <div className="sticky top-24 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] p-4 shadow-sm">
                <div className="flex flex-col gap-2">
                  {azkarLoading ? (
                    <div className="flex justify-center py-10"><Loader2 className="animate-spin text-amber-500" /></div>
                  ) : categories.map((cat) => (
                    <button
                      key={`desk-${cat}`}
                      onClick={() => handleCategoryChange(cat)}
                      className={`flex items-center justify-between px-5 py-4 rounded-2xl font-bold transition-all text-sm ${
                        activeCategory === cat
                          ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-800/50'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-transparent'
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      {activeCategory === cat && (isRtl ? <ChevronLeft size={16}/> : <ChevronRight size={16}/>)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* MAIN AZKAR CONTENT */}
            <div className="flex-1 space-y-6">
              {azkarLoading ? (
                <div className="flex justify-center py-32"><Loader2 className="animate-spin text-amber-500" size={40} /></div>
              ) : (
                <>
                  {Array.isArray(azkarData[activeCategory]) && azkarData[activeCategory].map((zikr, index) => {
                    if (zikr?.category === 'stop') return null;

                    const isComplete = counts[index] === 0;
                    const totalCount = parseInt(zikr?.count) || 1;
                    const progress = isComplete ? 100 : ((totalCount - counts[index]) / totalCount) * 100;

                    // 🧹 دالة تنظيف صارمة
                    const rawContent = zikr?.content || "";
                    const cleanContent = typeof rawContent === 'string'
                      ? rawContent.replace(/\\n/g, " ").replace(/[\[\]']/g, "").replace(/,/g, " ").replace(/;/g, "").replace(/"/g, "").replace(/\s+/g, " ").trim()
                      : "";

                    if (!cleanContent) return null;

                    return (
                      <div
                        key={index}
                        onClick={() => handleTap(index)}
                        className={`relative overflow-hidden bg-white dark:bg-slate-900 border rounded-[32px] p-6 md:p-10 transition-all duration-300 cursor-pointer select-none ${
                          isComplete
                            ? 'border-emerald-200 dark:border-emerald-800 shadow-md shadow-emerald-500/10 opacity-60'
                            : 'border-slate-100 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700/60 hover:shadow-xl dark:hover:shadow-amber-900/10'
                        }`}
                      >
                        {/* Progress Bar Background */}
                        <div
                          className="absolute top-0 bottom-0 bg-emerald-50/40 dark:bg-emerald-900/20 transition-all duration-300 ease-out -z-10"
                          style={{ width: `${progress}%`, right: isRtl ? 0 : 'auto', left: isRtl ? 'auto' : 0 }}
                        />

                        <div className="flex flex-col items-center text-center mb-8">
                          <p className="text-2xl md:text-3xl lg:text-4xl font-black text-slate-800 dark:text-slate-200 leading-[1.8] font-arabic">
                            {cleanContent}
                          </p>
                        </div>

                        {zikr?.description && (
                          <div className="max-w-2xl mx-auto bg-amber-50/50 dark:bg-amber-900/20 border border-amber-100/50 dark:border-amber-800/30 rounded-2xl p-4 mb-8 text-center">
                            <p className="text-amber-700 dark:text-amber-400 text-sm font-bold leading-relaxed">{zikr.description}</p>
                          </div>
                        )}

                        {/* Interactive Counter Footer */}
                        <div className="flex items-center justify-center pt-6 border-t border-slate-100/80 dark:border-slate-800">
                          {isComplete ? (
                            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-black">
                              <CheckCircle2 size={24} />
                              <span>{isRtl ? 'اكتمل' : 'Completed'}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-4">
                              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                                {isRtl ? 'مرات التكرار' : 'Remaining'}
                              </span>
                              <div className="h-12 w-20 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center text-lg font-black shadow-lg">
                                {counts[index]}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}