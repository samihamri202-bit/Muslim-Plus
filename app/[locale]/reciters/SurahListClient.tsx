"use client";

import { useState, useMemo, useEffect } from "react";
import { useAudio } from "@/context/AudioContext";
import { Surah, getTimingReads } from "@/lib/api";
import { Play, Pause, BookOpen, Download } from "lucide-react";
import { Link } from "@/i18n/routing";

interface Props {
  surahs: Surah[];
  serverUrl: string;
  reciterName: string;
  locale: string;
  reciterId: number;
}

export default function SurahListClient({ surahs, serverUrl, reciterName, locale, reciterId }: Props) {
  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();
  const [searchQuery, setSearchQuery] = useState("");
  const [timingReadId, setTimingReadId] = useState<number | null>(null);

  const isRtl = locale === 'ar';

  useEffect(() => {
    async function checkTimingSupport() {
      const timingReads = await getTimingReads();
      const match = timingReads.find(r => r.id === Number(reciterId));
      if (match) setTimingReadId(match.id);
    }
    checkTimingSupport();
  }, [reciterId]);

  const getAudioUrl = (surahId: number) => {
    const formattedId = surahId.toString().padStart(3, '0');
    return `${serverUrl}${formattedId}.mp3`;
  };

  const handleDownload = async (e: React.MouseEvent, url: string, surahName: string) => {
    e.preventDefault();
    e.stopPropagation();
    const secureUrl = url.replace('http://', 'https://');
    try {
      const response = await fetch(secureUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${reciterName} - ${surahName}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) { window.open(secureUrl, '_blank'); }
  };

  const playlist = useMemo(() => {
    return surahs.map((s) => ({
      name: `${reciterName} - ${s.name}`,
      url: getAudioUrl(s.id),
      surahId: s.id,
      reciterId: Number(reciterId), // 🔥 ADDED THIS: Crucial for Floating Player redirection
      readId: timingReadId || undefined
    }));
  }, [surahs, serverUrl, reciterName, timingReadId, reciterId]); // Added reciterId to dependency array

  const filteredSurahs = useMemo(() => {
    return surahs.filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.id.toString().includes(searchQuery));
  }, [searchQuery, surahs]);

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="space-y-4 max-w-4xl mx-auto">

      {/* Search Input */}
      <div className="relative mb-8">
        <div className="absolute inset-y-0 start-0 flex items-center ps-5 pointer-events-none text-slate-400 dark:text-slate-500">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </div>
        <input
          type="text"
          placeholder={isRtl ? "ابحث عن سورة..." : "Search Surahs..."}
          className="w-full py-4 ps-14 pe-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm outline-none font-medium text-slate-800 dark:text-slate-100 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-400 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {filteredSurahs.map((surah, index) => {
          const audioUrl = getAudioUrl(surah.id);
          const isActive = currentTrack?.url === audioUrl;
          const isActuallyPlaying = isActive && isPlaying;
          const surahPageUrl = `/reciters/${reciterId}/${surah.id}`;

          return (
            <div key={surah.id} className={`bg-white dark:bg-slate-900 rounded-3xl transition-all duration-300 ${isActive ? 'border-2 border-emerald-500 shadow-lg ring-4 ring-emerald-50/50 dark:ring-emerald-900/30' : 'border-2 border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md'}`}>

              <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">

                {/* Left Side: Surah Info (Now clickable to go to the Single Page) */}
                <Link href={surahPageUrl as any} className="flex items-center gap-4 w-full sm:w-auto group">
                  {/* Subtle Number Badge */}
                  <div className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${isActive ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-300 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/30 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'}`}>
                    {surah.id}
                  </div>

                  {/* Name and Meta */}
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg sm:text-xl tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {surah.name}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wide transition-colors ${isActive ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300'}`}>
                      {surah.makkia === 1 ? (isRtl ? 'مكية' : 'Makkia') : (isRtl ? 'مدنية' : 'Madania')}
                    </span>
                  </div>
                </Link>

                {/* Right Side: Actions */}
                <div className="flex items-center w-full sm:w-auto gap-2 pt-2 sm:pt-0 mt-2 sm:mt-0">

                  {/* Dedicated Single Page Link Button */}
                  <Link
                    href={surahPageUrl as any}
                    className={`flex-1 sm:flex-none h-11 px-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-bold transition-all bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800`}
                    title={isRtl ? 'التفسير والتأملات' : 'Tafsir & Reflections'}
                  >
                    <BookOpen size={16} className="shrink-0" />
                    <span className="block">{isRtl ? 'تفسير وتأملات' : 'Tafsir & Reflections'}</span>
                  </Link>

                  {/* Download Action */}
                  <button
                    onClick={(e) => handleDownload(e, audioUrl, surah.name)}
                    className="shrink-0 h-11 w-11 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-100 transition-all flex items-center justify-center"
                    title={isRtl ? 'تحميل' : 'Download'}
                  >
                    <Download size={18} />
                  </button>

                  {/* Play Action */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isActuallyPlaying ? pauseTrack() : (isActive && !isPlaying ? resumeTrack() : playTrack(playlist[index], index, playlist));
                    }}
                    className={`shrink-0 h-11 w-11 rounded-full flex items-center justify-center shadow-md transition-all active:scale-90 ${isActuallyPlaying ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200' : 'bg-emerald-500 text-white hover:bg-emerald-400'}`}
                  >
                    {isActuallyPlaying ? (
                      <Pause size={18} className="fill-current" />
                    ) : (
                      <Play size={18} className="fill-current ml-1" />
                    )}
                  </button>

                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}