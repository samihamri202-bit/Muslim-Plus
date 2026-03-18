"use client";

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useAudio } from '@/context/AudioContext';
import { getTadabor, TadaborItem } from '@/lib/api';

export default function TadaborPage() {
  const { locale } = useParams();
  const [suraId, setSuraId] = useState<number>(1); // Default to Al-Fatihah
  const [reflections, setReflections] = useState<TadaborItem[]>([]);
  const [loading, setLoading] = useState(true);

  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();
  const isRtl = locale === 'ar';

  // Generate a list of 114 Surahs for the selector
  const surahsList = Array.from({ length: 114 }, (_, i) => i + 1);

  useEffect(() => {
    const fetchReflections = async () => {
      setLoading(true);
      try {
        const data = await getTadabor(suraId, locale as string);
        // The API might return undefined if no tadabor exists for that surah
        setReflections(data || []);
      } catch (err) {
        console.error("Error fetching tadabor:", err);
      } finally {
        setLoading(false);
      }
    };

    void fetchReflections();
  }, [suraId, locale]);

  // Create a playlist array for the AudioContext so it plays continuously
  const playlist = useMemo(() => {
    return reflections.map((item) => ({
      name: `${item.sora_name} - ${item.reciter_name}`,
      url: item.audio_url!,
    }));
  }, [reflections]);

  return (
    <main className="min-h-screen bg-slate-50 pb-32 dark:bg-slate-950">
      {/* 1. Header Section */}
      <div className="relative z-10 border-b border-slate-200/50 bg-white pt-16 pb-12 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-4xl px-6">
          <div className={`flex flex-col items-center text-center space-y-4`}>
            <div className={`flex items-center gap-2`}>
              <span className="h-1 w-8 bg-emerald-600 rounded-full"></span>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                {isRtl ? 'تأملات قرآنية' : 'Quranic Reflections'}
              </span>
              <span className="h-1 w-8 bg-emerald-600 rounded-full"></span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {isRtl ? 'تدبر آيات الله' : 'Tadabor Feed'}
            </h1>

            <p className="text-slate-500 dark:text-slate-300 font-medium max-w-xl mx-auto">
              {isRtl
                ? 'تصفح تأملات وخواطر إيمانية مصورة ومسموعة لمساعدتك على فهم وتدبر القرآن الكريم.'
                : 'Browse visual and audio reflections to help you understand and contemplate the Holy Quran.'}
            </p>

            {/* Surah Selector */}
            <div className="mt-8 relative max-w-xs mx-auto w-full">
              <select
                value={suraId}
                onChange={(e) => setSuraId(Number(e.target.value))}
                className={`w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold py-4 px-6 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none shadow-sm cursor-pointer ${isRtl ? 'text-right' : 'text-left'}`}
              >
                {surahsList.map(num => (
                  <option key={num} value={num}>
                    {isRtl ? `سورة رقم ${num}` : `Surah ${num}`}
                  </option>
                ))}
              </select>
              <div className={`absolute top-1/2 -translate-y-1/2 pointer-events-none text-emerald-600 ${isRtl ? 'left-6' : 'right-6'}`}>
                ▼
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Tadabor Feed */}
      <div className="mx-auto max-w-3xl px-6 mt-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : reflections.length > 0 ? (
          <div className="space-y-12">
            {reflections.map((item, index) => {
              const isActive = currentTrack?.url === item.audio_url;
              const isActuallyPlaying = isActive && isPlaying;

              return (
                <article
                  key={item.id}
                  className={`bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden border transition-all duration-500 shadow-lg ${
                    isActive ? 'border-emerald-400 ring-4 ring-emerald-500/10' : 'border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-600/60 hover:shadow-xl'
                  }`}
                >
                  {/* Image Section */}
                  <div className="relative aspect-[4/3] sm:aspect-[16/9] w-full bg-slate-100 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 overflow-hidden group">
                    <img
                      src={item.image_url.replace('http://', 'https://')}
                      alt="Tadabor reflection"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

                    {/* Floating Audio Play Button */}
                    <button
                      onClick={() => {
                        if (isActuallyPlaying) pauseTrack();
                        else if (isActive && !isPlaying) resumeTrack();
                        else playTrack({ name: `${item.sora_name} - ${item.reciter_name}`, url: item.audio_url! }, index, playlist);
                      }}
                      className={`absolute bottom-6 ${isRtl ? 'left-6' : 'right-6'} h-16 w-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl z-20 ${
                        isActuallyPlaying
                          ? 'bg-emerald-900 text-white scale-110'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white hover:scale-105'
                      }`}
                    >
                      {isActuallyPlaying ? (
                        <div className="flex gap-1 items-end h-4">
                          <div className="w-1 bg-white rounded-full animate-bounce"></div>
                          <div className="w-1 bg-white rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        </div>
                      ) : (
                        <span className={`text-2xl ${isRtl ? 'mr-1' : 'ml-1'}`}>▶</span>
                      )}
                    </button>
                  </div>

                  {/* Text & Metadata Section */}
                  <div className={`p-8 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <div className={`flex flex-wrap items-center gap-3 mb-6 ${isRtl ? 'flex-row-reverse' : ''}`}>
                      <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-black uppercase tracking-widest rounded-lg border border-emerald-100 dark:border-emerald-700/40">
                        {item.sora_name}
                      </span>
                      <span className="px-3 py-1 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700">
                        {item.reciter_name}
                      </span>
                      <span className="px-3 py-1 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700">
                        {item.rewaya_name}
                      </span>
                    </div>

                    {/* The Reflection Text (Always RTL because it's Arabic Tafsir text) */}
                    <p
                      dir="rtl"
                      className="text-xl sm:text-2xl font-medium text-slate-800 dark:text-slate-200 leading-relaxed sm:leading-loose text-right"
                    >
                      {item.text}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-32 bg-white dark:bg-slate-900 rounded-[40px] border border-dashed border-slate-200 dark:border-slate-700">
            <span className="text-5xl block mb-6 opacity-50">🍃</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-2">
              {isRtl ? 'لا توجد تأملات حالياً' : 'No reflections available'}
            </h3>
            <p className="text-slate-500 dark:text-slate-300 font-medium text-lg">
              {isRtl ? 'اختر سورة أخرى من القائمة بالأعلى' : 'Please select another Surah from the list above'}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}