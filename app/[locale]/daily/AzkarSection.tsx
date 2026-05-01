"use client";

import { useState, useEffect } from "react";
import { getAzkar, getPrayerTimes, Zikr } from "@/lib/api";
import { Loader2, HeartHandshake, ChevronRight, ChevronLeft, CheckCircle2 } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

// Helper to get a storage key for the next prayer period.
// We compute the next upcoming prayer (e.g. 'maghrib') and attach the date of that prayer
// so keys look like `2026-4-1_maghrib` when Maghrib is the next prayer.
const getCurrentPrayerKey = (prayerTimes: Record<string, string> | null | undefined): string => {
  const now = new Date();

  if (!prayerTimes) {
    const date = new Date();
    const dateStr = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    return `${dateStr}_default`;
  }

  const prayers = [
    { name: 'fajr', time: prayerTimes.Fajr || prayerTimes.fajr },
    { name: 'dhuhr', time: prayerTimes.Dhuhr || prayerTimes.dhuhr },
    { name: 'asr', time: prayerTimes.Asr || prayerTimes.asr },
    { name: 'maghrib', time: prayerTimes.Maghrib || prayerTimes.maghrib },
    { name: 'isha', time: prayerTimes.Isha || prayerTimes.isha },
  ];

  // Helper to parse a time string into a Date on a given base date
  const parseToDate = (timeStr: string | undefined, base: Date): Date | null => {
    if (!timeStr) return null;
    const raw = String(timeStr).trim();
    const isPM = /pm/i.test(raw);
    const isAM = /am/i.test(raw);
    const parts = raw.replace(/[^0-9:]/g, '').split(':');
    if (parts.length < 2) return null;
    let hh = parseInt(parts[0], 10);
    const mm = parseInt(parts[1], 10);
    if (isNaN(hh) || isNaN(mm)) return null;
    if (isPM && hh < 12) hh += 12;
    if (isAM && hh === 12) hh = 0;
    const d = new Date(base);
    d.setHours(hh, mm, 0, 0);
    return d;
  };

  // Find the first prayer whose time is > now (upcoming today)
  for (const p of prayers) {
    const pd = parseToDate(p.time, new Date());
    if (!pd) continue;
    if (pd.getTime() > now.getTime()) {
      const dateStr = `${pd.getFullYear()}-${pd.getMonth() + 1}-${pd.getDate()}`;
      return `${dateStr}_${p.name}`;
    }
  }

  // If none found (all today's prayers passed), use Fajr time for tomorrow if available
  const fajr = prayers.find((p) => p.name === 'fajr');
  if (fajr && fajr.time) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const pd = parseToDate(fajr.time, tomorrow);
    if (pd) {
      const dateStr = `${pd.getFullYear()}-${pd.getMonth() + 1}-${pd.getDate()}`;
      return `${dateStr}_fajr`;
    }
  }

  // Fallback: tomorrow with fajr label
  const fallback = new Date();
  fallback.setDate(fallback.getDate() + 1);
  const dateStr = `${fallback.getFullYear()}-${fallback.getMonth() + 1}-${fallback.getDate()}`;
  return `${dateStr}_fajr`;
};

export default function AzkarSection({ isRtl }: { isRtl: boolean }) {
  // Routing Hooks for URL Sync
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("cat");

  const [azkarData, setAzkarData] = useState<Record<string, Zikr[]>>({});
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [azkarLoading, setAzkarLoading] = useState(true);
  const [prayerTimes, setPrayerTimes] = useState<Record<string, string> | null>(null);
  const [currentPrayerKey, setCurrentPrayerKey] = useState<string>("");

  // Fetch Prayer Times based on user's location
  useEffect(() => {
    const fetchPrayerTimes = async () => {
      try {
        // Get user's geolocation
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;
              const apiRes = await getPrayerTimes(latitude, longitude);
              // The prayer API returns an envelope like { code: 200, data: { times: { Fajr: '04:xx', ... }, ... } }
              // Normalize to the times object so getCurrentPrayerKey can read Fajr/Dhuhr/etc.
              const times = apiRes?.data?.times || apiRes?.times || apiRes || null;
              if (times) {
                setPrayerTimes(times);
                const key = getCurrentPrayerKey(times);
                setCurrentPrayerKey(key);
              }
            },
            (error) => {
              console.warn("Geolocation error, using default prayer times:", error);
              // You can set a default location or handle gracefully
            }
          );
        }
      } catch (error) {
        console.error("Error fetching prayer times:", error);
      }
    };

    fetchPrayerTimes();
    // Update prayer key every minute to catch prayer time changes
    const interval = setInterval(() => {
      if (prayerTimes) {
        const key = getCurrentPrayerKey(prayerTimes);
        setCurrentPrayerKey(key);
      }
    }, 60000); // check every minute

    return () => clearInterval(interval);
  }, [prayerTimes]);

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

  // If the active category is the post-Salam azkar and we later obtain a prayer-based key,
  // prefer the prayer-based storage key. This will migrate any existing date-based entry
  // into the prayer-based key to avoid having duplicate/conflicting keys like:
  // - quranpro_azkar_أذكار بعد السلام من الصلاة المفروضة_2026-4-1
  // - quranpro_azkar_أذكار بعد السلام من الصلاة المفروضة_2026-5-1_maghrib
  // Migration strategy:
  // 1) If prayer-based key exists in localStorage, load it and set counts.
  // 2) Otherwise, if a date-based key exists (created earlier), move it to the prayer-based key
  //    and remove the old date-based key.
  useEffect(() => {
    const migratePostSalamKey = () => {
      const category = 'أذكار بعد السلام من الصلاة المفروضة';
      if (activeCategory !== category) return;
      if (!azkarData || !Array.isArray(azkarData[category])) return;
      if (!currentPrayerKey) return; // nothing to migrate yet

      const prayerStorageKey = `quranpro_azkar_${category}_${currentPrayerKey}`;

      // Build today's date key with consistent month formatting
      const today = new Date();
      const dateStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
      const dateStorageKey = `quranpro_azkar_${category}_${dateStr}`;

      try {
        const prayerStored = localStorage.getItem(prayerStorageKey);
        if (prayerStored) {
          // Prayer-based data already exists — use it
          const parsed = JSON.parse(prayerStored);
          if (parsed && parsed.data) setCounts(parsed.data);
          return;
        }

        const dateStored = localStorage.getItem(dateStorageKey);
        if (dateStored) {
          // Migrate date-based storage into prayer-based storage so we only have one canonical key
          localStorage.setItem(prayerStorageKey, dateStored);
          try {
            localStorage.removeItem(dateStorageKey);
          } catch (e) {
            // not critical if remove fails on some browsers (e.g., storage restrictions)
            console.warn('Unable to remove old date-based azkar storage key', dateStorageKey, e);
          }
          const parsed = JSON.parse(dateStored);
          if (parsed && parsed.data) setCounts(parsed.data);
        }
      } catch (e) {
        console.error('Error migrating azkar storage keys', e);
      }
    };

    migratePostSalamKey();
    // Re-run whenever the prayer-based key, azkar data, or active category changes
  }, [currentPrayerKey, azkarData, activeCategory]);

  const initializeCounts = (azkarList: Zikr[], category: string, prayerKey?: string) => {
    // Only use prayer-time reset for "أذكار بعد السلام من الصلاة المفروضة"
    // All other categories reset daily at midnight
    const isPostSalamAzkar = category === 'أذكار بعد السلام من الصلاة المفروضة';
    
    let storageKey: string;
    if (isPostSalamAzkar && prayerKey) {
      // Prayer-time based reset for post-Salam azkar
      storageKey = `quranpro_azkar_${category}_${prayerKey}`;
    } else {
      // Daily reset (date-based) for all other categories
      const date = new Date();
      // Use getMonth() + 1 to keep the same human-readable month format used elsewhere
      const dateStr = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
      storageKey = `quranpro_azkar_${category}_${dateStr}`;
    }
    
    const storedData = localStorage.getItem(storageKey);

    let parsed = null;
    try {
      if (storedData) parsed = JSON.parse(storedData);
    } catch (e) {
      console.error("Error parsing local storage data", e);
    }

    // If we have stored data for this period, use it; otherwise, initialize fresh
    if (parsed && parsed.data) {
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
      localStorage.setItem(storageKey, JSON.stringify({ data: initialCounts }));
    }
  };

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    initializeCounts(azkarData[cat], cat, currentPrayerKey);

    const params = new URLSearchParams(searchParams.toString());
    params.set("cat", cat);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTap = (index: number) => {
    if (counts[index] > 0) {
      const newCounts = { ...counts, [index]: counts[index] - 1 };
      setCounts(newCounts);

      // Use the same logic as initializeCounts for storage key
      const isPostSalamAzkar = activeCategory === 'أذكار بعد السلام من الصلاة المفروضة';
      let storageKey: string;
      if (isPostSalamAzkar && currentPrayerKey) {
        // Prayer-time based reset for post-Salam azkar
        storageKey = `quranpro_azkar_${activeCategory}_${currentPrayerKey}`;
      } else {
        // Daily reset (date-based) for all other categories
        const date = new Date();
        // Keep month format consistent: getMonth() + 1
        const dateStr = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
        storageKey = `quranpro_azkar_${activeCategory}_${dateStr}`;
      }
      
      localStorage.setItem(storageKey, JSON.stringify({ data: newCounts }));
    }
  };

  return (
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
  );
}
