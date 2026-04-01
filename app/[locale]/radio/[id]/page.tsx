"use client";

import { useEffect, useState } from 'react';
import { useAudio } from '../../../../context/AudioContext'; // Adjust path as needed
import { getRadios, Radio } from '../../../../lib/api'; // Adjust path as needed
import { useParams, useRouter } from 'next/navigation';
import { Headphones, Play, Pause, ArrowLeft, ArrowRight, Radio as RadioIcon } from 'lucide-react';

export default function SingleRadioPage() {
  const { locale, id } = useParams();
  const router = useRouter();
  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();

  const [radio, setRadio] = useState<Radio | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSingleRadio() {
      try {
        const data = await getRadios(locale as string);
        const foundRadio = data.find((r) => r.id.toString() === id);
        setRadio(foundRadio || null);
      } catch (error) {
        console.error("Error fetching radio:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchSingleRadio();
  }, [locale, id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!radio) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-center px-6">
        <RadioIcon className="h-16 w-16 text-slate-300 dark:text-slate-700 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          {locale === 'ar' ? 'لم يتم العثور على الإذاعة' : 'Station Not Found'}
        </h2>
        <button
          onClick={() => router.push(`/${locale}/radios`)} // <-- Updated redirect here
          className="mt-6 px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors"
        >
          {locale === 'ar' ? 'العودة للقائمة' : 'Back to List'}
        </button>
      </div>
    );
  }

  const isRtl = locale === 'ar';
  const isThisTrack = currentTrack?.url === radio.url;
  const isThisPlaying = isThisTrack && isPlaying;

  const togglePlay = () => {
    if (isThisPlaying) {
      pauseTrack();
    } else if (isThisTrack && !isPlaying) {
      resumeTrack();
    } else {
      // Create a single-item playlist for this specific view
      playTrack(
        { name: radio.name, url: radio.url, id: radio.id, radioId: radio.id },
        0,
        [{ name: radio.name, url: radio.url, id: radio.id, radioId: radio.id }]
      );
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-12 pb-40">
      <div className="mx-auto max-w-3xl px-6">

        {/* Top Navigation */}
        <button
          onClick={() => router.push(`/${locale}/radio`)}
          className={`flex items-center gap-2 text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 font-medium transition-colors mb-8 ${isRtl ? 'flex-row-reverse' : ''}`}
        >
          {isRtl ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
          <span>{isRtl ? 'العودة للإذاعات' : 'Back to Stations'}</span>
        </button>

        {/* Player Card */}
        <div className={`relative overflow-hidden rounded-[40px] border transition-all duration-700 p-8 md:p-12
          ${isThisPlaying
          ? 'bg-white dark:bg-slate-900 border-emerald-500/30 shadow-[0_20px_60px_rgba(16,185,129,0.1)] ring-1 ring-emerald-500/50'
          : 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800 shadow-xl'
        }`}
        >
          {/* Animated Background Rings (Visible only when playing) */}
          {isThisPlaying && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none overflow-hidden rounded-[40px]">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] aspect-square rounded-full border border-emerald-500/10 animate-[ping_3s_linear_infinite]"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] aspect-square rounded-full border border-emerald-500/20 animate-[ping_2s_linear_infinite]"></div>
            </div>
          )}

          <div className="relative z-10 flex flex-col items-center text-center">

            {/* Live Indicator */}
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border mb-10 transition-colors 
              ${isThisPlaying ? 'bg-emerald-500 border-emerald-400 shadow-lg shadow-emerald-500/20' : 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-100 dark:border-emerald-700/40'}`}>
              <span className={`h-2 w-2 rounded-full ${isThisPlaying ? 'bg-white' : 'bg-emerald-500'} animate-pulse`}></span>
              <span className={`text-xs font-black uppercase tracking-widest ${isThisPlaying ? 'text-white' : 'text-emerald-700 dark:text-emerald-300'}`}>
                {isThisPlaying ? (isRtl ? 'يعمل الآن' : 'Now Playing') : (isRtl ? 'بث مباشر' : 'Live Stream')}
              </span>
            </div>

            {/* Main Icon / Visualizer */}
            <div className={`flex h-32 w-32 md:h-40 md:w-40 items-center justify-center rounded-full shadow-inner mb-8 transition-all duration-700 
              ${isThisPlaying
              ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-white scale-110 shadow-[0_0_40px_rgba(16,185,129,0.4)]'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
            }`}
            >
              {isThisPlaying ? (
                <div className="flex gap-2 items-end h-10">
                  <div className="w-2 h-6 bg-white rounded-full animate-[bounce_0.9s_infinite]"></div>
                  <div className="w-2 h-10 bg-white rounded-full animate-[bounce_1.1s_infinite]"></div>
                  <div className="w-2 h-8 bg-white rounded-full animate-[bounce_0.8s_infinite]"></div>
                  <div className="w-2 h-5 bg-white rounded-full animate-[bounce_1.2s_infinite]"></div>
                </div>
              ) : (
                <Headphones size={48} strokeWidth={1.5} />
              )}
            </div>

            {/* Station Info */}
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
              {radio.name}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium mb-12 max-w-md">
              {isRtl
                ? 'استمع إلى البث المباشر لهذه المحطة الإذاعية بجودة عالية.'
                : 'Listen to the live stream of this radio station in high quality.'}
            </p>

            {/* Massive Play/Pause Button */}
            <button
              onClick={togglePlay}
              className={`group relative flex h-20 w-20 md:h-24 md:w-24 items-center justify-center rounded-full transition-all duration-300 active:scale-90
                ${isThisPlaying
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl'
                : 'bg-emerald-600 text-white hover:bg-emerald-500 hover:scale-105 shadow-[0_20px_40px_rgba(16,185,129,0.3)]'
              }`}
            >
              {isThisPlaying ? (
                <Pause size={32} fill="currentColor" className="transition-transform group-hover:scale-90" />
              ) : (
                <Play size={36} fill="currentColor" className="ml-2 transition-transform group-hover:scale-110" />
              )}
            </button>

          </div>
        </div>
      </div>
    </main>
  );
}