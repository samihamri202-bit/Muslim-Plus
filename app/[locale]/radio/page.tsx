"use client";

import { useEffect, useState, useMemo } from 'react';
import { useAudio } from '../../../context/AudioContext';
import { getRadios, Radio } from '../../../lib/api';
import { useParams, useRouter } from 'next/navigation'; // 1. Imported useRouter
import { Headphones, Play, Pause } from 'lucide-react';

export default function RadioPage() {
  const { locale } = useParams();
  const router = useRouter(); // 2. Initialized router
  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();
  const [radios, setRadios] = useState<Radio[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getRadios(locale as string);
        setRadios(data);
      } catch (error) {
        console.error("Error fetching radios:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [locale]);

  const filteredRadios = useMemo(() => {
    return radios.filter((radio) =>
      radio.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, radios]);

  // FIX: Create a proper playlist for the AudioContext
  const radioPlaylist = useMemo(() => {
    return filteredRadios.map(r => ({
      id: r.id,
      radioId: r.id,
      name: r.name,
      url: r.url
    }));
  }, [filteredRadios]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-slate-950">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  const isRtl = locale === 'ar';

  return (
    <main className="min-h-screen bg-slate-50 pb-40 dark:bg-slate-950">
      {/* Header Section */}
      <div className="mb-12 border-b border-slate-200/60 bg-white pt-12 pb-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-8 ${isRtl ? 'lg:flex-row-reverse' : ''}`}>
            <div className={`space-y-2 ${isRtl ? 'text-right' : 'text-left'}`}>
              <div className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="h-1 w-8 bg-emerald-600 rounded-full"></span>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                  {isRtl ? 'البث المباشر' : 'Live Streaming'}
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                {isRtl ? 'إذاعات القرآن' : 'Quran Stations'}
              </h1>
              <p className="text-slate-500 dark:text-slate-300 font-medium">
                {radios.length} {isRtl ? 'محطة إذاعية متاحة' : 'stations available'}
              </p>
            </div>

            {/* Premium Search Bar */}
            <div className="relative w-full lg:w-[400px]">
              <input
                type="text"
                placeholder={isRtl ? "ابحث عن قارئ أو إذاعة..." : "Search by reciter or station..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full ${isRtl ? 'text-right pr-6 pl-12' : 'pl-12 pr-6'} py-4 bg-slate-50 dark:bg-slate-800 border border-transparent dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all shadow-inner text-slate-900 dark:text-slate-100 font-medium`}
              />
              <div className={`absolute ${isRtl ? 'left-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500`}>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredRadios.map((radio, index) => {
            const isThisTrack = currentTrack?.url === radio.url;
            const isThisPlaying = isThisTrack && isPlaying;

            return (
              <div
                key={radio.id}
                onClick={() => router.push(`/${locale}/radio/${radio.id}`)} // 3. Added onClick redirect here
                className={`group cursor-pointer relative overflow-hidden rounded-[32px] border p-6 transition-all duration-500 
                  ${isThisPlaying
                  ? 'bg-white dark:bg-slate-900 border-emerald-500 shadow-[0_20px_50px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500 scale-[1.02]'
                  : 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-700 hover:shadow-xl hover:border-emerald-200 dark:hover:border-emerald-600/60'
                }`}
              >
                <div className="relative z-10">
                  <div className={`flex items-start justify-between mb-8 ${isRtl ? 'flex-row-reverse' : ''}`}>
                    <div className={`flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm transition-all duration-700 
                      ${isThisPlaying
                      ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 text-white '
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/30 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'
                    }`}
                    >
                      {isThisPlaying ? (
                        <div className="flex gap-1 items-end h-5">
                          <div className="w-1.5 h-3 bg-white rounded-full animate-[bounce_1s_infinite]"></div>
                          <div className="w-1.5 h-4 bg-white rounded-full animate-[bounce_1.2s_infinite]"></div>
                          <div className="w-1.5 h-2 bg-white rounded-full animate-[bounce_0.8s_infinite]"></div>
                        </div>
                      ) : (
                        <Headphones />
                      )}
                    </div>

                    {/* Live Badge */}
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border transition-colors 
                      ${isThisPlaying ? 'bg-emerald-500 border-emerald-400' : 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-100 dark:border-emerald-700/40'}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${isThisPlaying ? 'bg-white' : 'bg-emerald-500'} animate-pulse`}></span>
                      <span className={`text-[10px] font-black uppercase tracking-tighter ${isThisPlaying ? 'text-white' : 'text-emerald-700 dark:text-emerald-300'}`}>
                        {isThisPlaying ? (isRtl ? 'يعمل' : 'Playing') : (isRtl ? 'مباشر' : 'Live')}
                      </span>
                    </div>
                  </div>

                  <h3 className={`text-xl font-bold mb-6 leading-tight transition-colors line-clamp-1 ${isRtl ? 'text-right' : 'text-left'}
                    ${isThisPlaying ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400'}`}>
                    {radio.name}
                  </h3>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // 4. Prevents the click from bubbling up to the card wrapper
                        if (isThisPlaying) {
                          pauseTrack();
                        } else if (isThisTrack && !isPlaying) {
                          resumeTrack();
                        } else {
                          playTrack({ name: radio.name, url: radio.url, id: radio.id, radioId: radio.id }, index, radioPlaylist);
                        }
                      }}
                      className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg dark:shadow-none
                        ${isThisPlaying
                        ? 'bg-emerald-950 dark:bg-emerald-800 text-white shadow-emerald-200 ring-2 ring-emerald-500/20'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-100'
                      }`}
                    >
                      {isThisPlaying ? (
                        <>
                          <span className="text-lg">
                            <Pause />
                          </span> {isRtl ? 'إيقاف' : 'Pause'}
                        </>
                      ) : (
                        <>
                          <span className="text-lg">
                            <Play />
                          </span> {isRtl ? 'استماع' : 'Listen'}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}