"use client";

import { useState, useEffect, useMemo } from "react";
import dynamic from 'next/dynamic';
import { useAudio } from "@/context/AudioContext";
import { Surah, getTadabor, TadaborItem, getTimingReads } from "@/lib/api";
import { Play, Pause, Download, ChevronRight, ChevronLeft, BookOpen, HeartHandshake, Loader2, SkipBack, SkipForward, Mic2 } from "lucide-react";
import { Link } from "@/i18n/routing";

const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

interface Props {
  surah: Surah;
  surahsList: Surah[]; // To build the playlist context
  serverUrl: string;
  reciterName: string;
  reciterId: number;
  locale: string;
}

export default function SingleSurahClient({ surah, surahsList, serverUrl, reciterName, reciterId, locale }: Props) {
  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();
  const isRtl = locale === 'ar';

  // Tabs: 'tadabor' | 'tafsir'
  const [activeTab, setActiveTab] = useState<'tadabor' | 'tafsir'>('tadabor');

  const [timingReadId, setTimingReadId] = useState<number | null>(null);

  // Tadabor State
  const [tadaborItems, setTadaborItems] = useState<TadaborItem[]>([]);
  const [tadaborLoading, setTadaborLoading] = useState(true);
  const [playingVideoId, setPlayingVideoId] = useState<number | null>(null);

  // Tafsir State
  const [tafasirOptions, setTafasirOptions] = useState<{ id: number, name: string }[]>([]);
  const [selectedTafsirId, setSelectedTafsirId] = useState<number | null>(null);
  const [tafsirAudioUrl, setTafsirAudioUrl] = useState<string | null>(null);
  const [tafsirLoading, setTafsirLoading] = useState(true);

  // Audio Data
  const audioUrl = `${serverUrl}${surah.id.toString().padStart(3, '0')}.mp3`;
  const isActive = currentTrack?.url === audioUrl;
  const isActuallyPlaying = isActive && isPlaying;

  useEffect(() => {
    async function checkTimingSupport() {
      const timingReads = await getTimingReads();
      const match = timingReads.find(r => r.id === Number(reciterId));
      if (match) setTimingReadId(match.id);
    }
    checkTimingSupport();
  }, [reciterId]);

  const playlist = useMemo(() => surahsList.map((s) => ({
    name: `${reciterName} - ${s.name}`,
    url: `${serverUrl}${s.id.toString().padStart(3, '0')}.mp3`,
    surahId: s.id,
    reciterId: Number(reciterId),
    readId: timingReadId || undefined // <-- تمت الإضافة هنا!
  })), [surahsList, serverUrl, reciterName, reciterId, timingReadId]);

  const currentIndex = playlist.findIndex(p => p.surahId === surah.id);

  // Find Next & Previous Surahs based on the Reciter's actual playlist
  const currentSurahIndex = surahsList.findIndex(s => s.id === surah.id);
  const prevSurah = currentSurahIndex > 0 ? surahsList[currentSurahIndex - 1] : null;
  const nextSurah = currentSurahIndex < surahsList.length - 1 ? surahsList[currentSurahIndex + 1] : null;

  // Fetch Tadabor
  useEffect(() => {
    const fetchTadabor = async () => {
      setTadaborLoading(true);
      try {
        const data = await getTadabor(surah.id, locale);
        setTadaborItems(data || []);
      } catch (err) { console.error(err); } finally { setTadaborLoading(false); }
    };
    fetchTadabor();
  }, [surah.id, locale]);

  // Fetch Tafsir Options
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';
        const res = await fetch(`https://mp3quran.net/api/v3/tafasir?language=${lang}`);
        const data = await res.json();
        if (data.tafasir?.length > 0) {
          setTafasirOptions(data.tafasir);
          setSelectedTafsirId(data.tafasir[0].id);
        }
      } catch (err) { console.error(err); } finally { setTafsirLoading(false); }
    };
    fetchOptions();
  }, [locale]);

  // Fetch Specific Tafsir Audio
  useEffect(() => {
    if (!selectedTafsirId) return;
    const fetchAudio = async () => {
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';
        const res = await fetch(`https://www.mp3quran.net/api/v3/tafsir?tafsir=${selectedTafsirId}&sura=${surah.id}&language=${lang}`);
        const data = await res.json();
        const suraData = data?.tafasir?.soar?.[surah.id.toString()];
        setTafsirAudioUrl(suraData?.[0]?.url.replace('http://', 'https://') || null);
      } catch (err) { setTafsirAudioUrl(null); }
    };
    fetchAudio();
  }, [selectedTafsirId, surah.id, locale]);

  const handleDownload = async () => {
    const secureUrl = audioUrl.replace('http://', 'https://');
    try {
      const response = await fetch(secureUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${reciterName} - ${surah.name}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) { window.open(secureUrl, '_blank'); }
  };

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="max-w-5xl mx-auto space-y-8">

      {/* --- BACK BUTTON --- */}
      <div className="flex items-center">
        <Link
          href={`/reciters/${reciterId}`}
          className="group flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800/60 font-bold text-sm transition-all shadow-sm hover:shadow-md active:scale-95"
        >
          {isRtl ? <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" /> : <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-1" />}
          <span>{isRtl ? `العودة للقارئ: ${reciterName}` : `Back to ${reciterName}`}</span>
        </Link>
      </div>

      {/* 1. HERO PLAYER SECTION */}
      <div className="relative bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 p-8 md:p-16 overflow-hidden shadow-2xl shadow-slate-200/50 dark:shadow-black/40">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className={`relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10`}>

          <div className={`flex flex-col items-center lg:items-start text-center lg:text-start ${isRtl ? 'lg:items-end lg:text-right' : ''}`}>

            {/* Reciter Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-widest mb-6">
              <Mic2 size={14} />
              {reciterName}
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-slate-100 tracking-tighter mb-4">
              {surah.name}
            </h1>
            <p className="text-lg font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {surah.makkia === 1 ? (isRtl ? 'سورة مكية' : 'Makki Surah') : (isRtl ? 'سورة مدنية' : 'Madani Surah')}
            </p>
          </div>

          <div className="flex flex-col items-center gap-6">

            {/* Player Controls Row (Prev - Play - Next) */}
            <div className={`flex items-center gap-4 md:gap-6 ${isRtl ? 'flex-row-reverse' : ''}`}>

              {/* Previous Surah Button */}
              {prevSurah ? (
                <Link
                  href={`/reciters/${reciterId}/${prevSurah.id}`}
                  title={`${isRtl ? 'السورة السابقة' : 'Previous Surah'}: ${prevSurah.name}`}
                  className="h-12 w-12 md:h-16 md:w-16 rounded-full flex items-center justify-center bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 dark:hover:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-all shadow-sm active:scale-95"
                >
                  <SkipBack size={22} className="fill-current" />
                </Link>
              ) : (
                <div className="h-12 w-12 md:h-16 md:w-16 opacity-0 pointer-events-none" />
              )}

              {/* Main Play Button */}
              <button
                onClick={() => isActuallyPlaying ? pauseTrack() : (isActive && !isPlaying ? resumeTrack() : playTrack(playlist[currentIndex], currentIndex, playlist))}
                className={`h-24 w-24 md:h-28 md:w-28 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 hover:scale-105 active:scale-95 ${isActuallyPlaying ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-slate-900/30' : 'bg-emerald-500 text-white shadow-emerald-500/40'}`}
              >
                {isActuallyPlaying ? <Pause size={40} className="fill-current" /> : <Play size={40} className="fill-current ml-2" />}
              </button>

              {/* Next Surah Button */}
              {nextSurah ? (
                <Link
                  href={`/reciters/${reciterId}/${nextSurah.id}`}
                  title={`${isRtl ? 'السورة التالية' : 'Next Surah'}: ${nextSurah.name}`}
                  className="h-12 w-12 md:h-16 md:w-16 rounded-full flex items-center justify-center bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 dark:hover:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-all shadow-sm active:scale-95"
                >
                  <SkipForward size={22} className="fill-current" />
                </Link>
              ) : (
                <div className="h-12 w-12 md:h-16 md:w-16 opacity-0 pointer-events-none" />
              )}

            </div>

            {/* Download */}
            <button onClick={handleDownload} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors">
              <Download size={18} />
              {isRtl ? 'تحميل السورة' : 'Download Audio'}
            </button>
          </div>

        </div>
      </div>

      {/* 2. TABS SECTION */}
      <div className="flex items-center justify-center gap-4 bg-slate-50/50 dark:bg-slate-900/50 p-2 rounded-2xl border border-slate-100 dark:border-slate-800 w-fit mx-auto">
        <button
          onClick={() => setActiveTab('tadabor')}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all ${activeTab === 'tadabor' ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'}`}
        >
          <HeartHandshake size={18} />
          {isRtl ? 'تأملات وتدبر' : 'Reflections'}
        </button>
        <button
          onClick={() => setActiveTab('tafsir')}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all ${activeTab === 'tafsir' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'}`}
        >
          <BookOpen size={18} />
          {isRtl ? 'التفسير الصوتي' : 'Audio Tafsir'}
        </button>
      </div>

      {/* 3. CONTENT AREA */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">

        {/* TADABOR CONTENT */}
        {activeTab === 'tadabor' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tadaborLoading ? (
              <div className="col-span-full py-20 flex justify-center"><div className="h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>
            ) : tadaborItems.length > 0 ? (
              tadaborItems.map((item, idx) => {
                const secureAudioUrl = item.audio_url?.replace('http://', 'https://');
                const secureVideoUrl = item.video_url?.replace('http://', 'https://');
                const isGlobalAudioPlaying = secureAudioUrl ? currentTrack?.url === secureAudioUrl && isPlaying : false;
                const isInlineVideoPlaying = playingVideoId === item.id;

                return (
                  <div key={item.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] overflow-hidden hover:shadow-xl hover:border-emerald-200 dark:hover:border-emerald-800 transition-all duration-300">
                    <div className="relative w-full aspect-video bg-slate-900">
                      {isInlineVideoPlaying && secureVideoUrl ? (
                        <ReactPlayer src={secureVideoUrl} playing={true} controls={true} width="100%" height="100%" onPlay={() => pauseTrack()} />
                      ) : (
                        <div className="relative h-full w-full group">
                          <img src={item.image_url?.replace('http://', 'https://') || 'https://images.unsplash.com/photo-1609599006353-e629aaab315a?auto=format&fit=crop&w=800&q=80'} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity" />
                          <button
                            onClick={() => {
                              if (secureVideoUrl) { setPlayingVideoId(item.id); pauseTrack(); }
                              else if (secureAudioUrl) {
                                if (isGlobalAudioPlaying) pauseTrack();
                                else playTrack({ name: item.title || surah.name, url: secureAudioUrl, surahId: surah.id, reciterId: Number(reciterId) }, idx, [{ name: item.title || surah.name, url: secureAudioUrl, surahId: surah.id, reciterId: Number(reciterId) }]);
                              }
                            }}
                            className="absolute inset-0 flex items-center justify-center transition-transform group-hover:scale-110"
                          >
                            <div className="h-16 w-16 rounded-full flex items-center justify-center bg-white/30 backdrop-blur-md text-white border border-white/50 shadow-2xl">
                              {isGlobalAudioPlaying ? <Pause size={24} className="fill-current" /> : <Play size={24} className="fill-current ml-1" />}
                            </div>
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h4 className="text-lg font-black text-slate-900 dark:text-slate-100 mb-3">{item.title}</h4>
                      {item.text && <div className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed" dangerouslySetInnerHTML={{ __html: item.text }} />}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full py-20 text-center text-slate-500 dark:text-slate-400 font-bold">{isRtl ? 'لا توجد تأملات متاحة لهذه السورة حالياً.' : 'No reflections available for this Surah yet.'}</div>
            )}
          </div>
        )}

        {/* TAFSIR CONTENT */}
        {activeTab === 'tafsir' && (
          <div className="bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/50 rounded-[40px] p-8 md:p-16 max-w-3xl mx-auto text-center">
            <BookOpen size={48} className="mx-auto text-indigo-500/50 mb-8" />
            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-8">
              {isRtl ? 'اختر المفسر للاستماع للتفسير الصوتي' : 'Select a scholar to listen to the Tafsir'}
            </h3>

            {tafsirLoading ? (
              <div className="flex justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>
            ) : (
              <div className="space-y-6">
                <select
                  value={selectedTafsirId || ''}
                  onChange={(e) => setSelectedTafsirId(Number(e.target.value))}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold py-4 px-6 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/20 transition-all cursor-pointer shadow-sm text-lg"
                >
                  {tafasirOptions.map((opt) => (<option key={opt.id} value={opt.id}>{opt.name}</option>))}
                </select>

                {tafsirAudioUrl ? (
                  <button
                    onClick={() => {
                      const isTafsirActive = currentTrack?.url === tafsirAudioUrl;
                      if (isTafsirActive && isPlaying) pauseTrack();
                      else if (isTafsirActive && !isPlaying) resumeTrack();
                      else playTrack({ name: `Tafsir - ${surah.name}`, url: tafsirAudioUrl, surahId: surah.id, reciterId: Number(reciterId) }, 0, [{ name: `Tafsir - ${surah.name}`, url: tafsirAudioUrl, surahId: surah.id, reciterId: Number(reciterId) }]);
                    }}
                    className={`w-full flex items-center justify-center gap-3 px-8 py-5 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-all ${currentTrack?.url === tafsirAudioUrl && isPlaying ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'}`}
                  >
                    {currentTrack?.url === tafsirAudioUrl && isPlaying ? <Pause /> : <Play />}
                    <span>{isRtl ? 'استماع للتفسير' : 'Play Tafsir'}</span>
                  </button>
                ) : (
                  <p className="text-rose-500 font-bold mt-4">{isRtl ? 'عذراً، هذا التفسير غير متاح لهذه السورة.' : 'Sorry, this Tafsir is not available for this Surah.'}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}