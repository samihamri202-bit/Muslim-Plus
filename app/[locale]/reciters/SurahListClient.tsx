"use client";

import { useState, useMemo, useEffect } from "react";
import dynamic from 'next/dynamic';
import { useAudio } from "@/context/AudioContext";
import { Surah, getTadabor, TadaborItem, getTimingReads } from "@/lib/api";

const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

// --- 1. Sub-Component: Tadabor Panel ---
function TadaborPanel({ surahId, locale, surahName }: { surahId: number, locale: string, surahName: string }) {
  const [items, setItems] = useState<TadaborItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingVideoId, setPlayingVideoId] = useState<number | null>(null);
  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();
  const isRtl = locale === 'ar';

  useEffect(() => {
    let isMounted = true;
    const fetchTadabor = async () => {
      setLoading(true);
      try {
        const data = await getTadabor(surahId, locale);
        if (isMounted) setItems(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchTadabor();
    return () => { isMounted = false; };
  }, [surahId, locale]);

  const tadaborPlaylist = useMemo(() => {
    return items
      .filter(item => item.audio_url)
      .map(item => ({
        name: `${isRtl ? 'تأملات:' : 'Reflection:'} ${item.title || surahName}`,
        url: item.audio_url!.replace('http://', 'https://'),
        surahId: surahId
      }));
  }, [items, surahName, isRtl, surahId]);

  if (loading) {
    return (
      <div className="flex justify-center py-8 bg-slate-50/50 dark:bg-slate-800/40 rounded-b-3xl border-t border-slate-100 dark:border-slate-700">
        <div className="h-6 w-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 dark:bg-slate-800/40 rounded-b-3xl border-t border-slate-100 dark:border-slate-700 p-4 sm:p-6 space-y-4 animate-[in_0.2s_ease-out]">
      {items.map((item, index) => {
        const secureAudioUrl = item.audio_url?.replace('http://', 'https://');
        const secureVideoUrl = item.video_url?.replace('http://', 'https://');
        const isGlobalAudioActive = secureAudioUrl ? currentTrack?.url === secureAudioUrl : false;
        const isGlobalAudioPlaying = isGlobalAudioActive && isPlaying;
        const isInlineVideoPlaying = playingVideoId === item.id;

        return (
          <div key={item.id} className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:border-emerald-100 dark:hover:border-emerald-600/50 transition-colors">
            <div className="relative w-full sm:w-48 aspect-video rounded-xl overflow-hidden bg-slate-900 shrink-0">
              {isInlineVideoPlaying && secureVideoUrl ? (
                <ReactPlayer src={secureVideoUrl} playing={true} controls={true} width="100%" height="100%" onPlay={() => pauseTrack()} />
              ) : (
                <div className="relative h-full w-full group">
                  <img src={item.image_url?.replace('http://', 'https://') || 'https://images.unsplash.com/photo-1609599006353-e629aaab315a?auto=format&fit=crop&w=800&q=80'} alt="" className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity" />
                  <button
                    onClick={() => {
                      if (secureVideoUrl) { setPlayingVideoId(item.id); pauseTrack(); }
                      else if (secureAudioUrl) {
                        if (isGlobalAudioPlaying) pauseTrack();
                        else if (isGlobalAudioActive && !isPlaying) resumeTrack();
                        else playTrack({ name: item.title || surahName, url: secureAudioUrl, surahId }, index, tadaborPlaylist);
                      }
                    }}
                    className="absolute inset-0 flex items-center justify-center transition-transform group-hover:scale-110"
                  >
                    <div className="h-10 w-10 rounded-full flex items-center justify-center bg-white/30 backdrop-blur-md text-white border border-white/50 shadow-lg">
                      {isGlobalAudioPlaying ? (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
                      ) : (
                        <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                      )}
                    </div>
                  </button>
                </div>
              )}
            </div>
            <div className="flex-1 py-1">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1.5">{item.title}</h4>
              {item.text && <div className="text-xs text-slate-500 dark:text-slate-300 line-clamp-3 leading-relaxed" dangerouslySetInnerHTML={{ __html: item.text }} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --- 2. Sub-Component: Tafsir Panel ---
function TafsirPanel({ surahId, locale, surahName }: { surahId: number, locale: string, surahName: string }) {
  const [tafasirOptions, setTafasirOptions] = useState<{ id: number, name: string }[]>([]);
  const [selectedTafsirId, setSelectedTafsirId] = useState<number | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();
  const isRtl = locale === 'ar';

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';
        const res = await fetch(`https://mp3quran.net/api/v3/tafasir?language=${lang}`);
        const data = await res.json();
        if (data.tafasir) {
          setTafasirOptions(data.tafasir);
          if (data.tafasir.length > 0) setSelectedTafsirId(data.tafasir[0].id);
        }
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchOptions();
  }, [locale]);

  useEffect(() => {
    if (!selectedTafsirId) return;
    const fetchAudio = async () => {
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';
        const res = await fetch(`https://www.mp3quran.net/api/v3/tafsir?tafsir=${selectedTafsirId}&sura=${surahId}&language=${lang}`);
        const data = await res.json();
        const suraData = data?.tafasir?.soar?.[surahId.toString()];
        setAudioUrl(suraData?.[0]?.url.replace('http://', 'https://') || null);
      } catch (err) { console.error(err); setAudioUrl(null); }
    };
    fetchAudio();
  }, [selectedTafsirId, surahId, locale]);

  if (loading) return <div className="py-8 flex justify-center"><div className="h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>;

  const isActive = audioUrl ? currentTrack?.url === audioUrl : false;
  const isActuallyPlaying = isActive && isPlaying;
  const selectedTafsirName = tafasirOptions.find(t => t.id === selectedTafsirId)?.name || 'Tafsir';

  return (
    <div className="bg-indigo-50/40 dark:bg-indigo-900/20 rounded-b-3xl border-t border-indigo-100/50 dark:border-indigo-700/50 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <select
          value={selectedTafsirId || ''}
          onChange={(e) => setSelectedTafsirId(Number(e.target.value))}
          className="w-full sm:flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium py-3 px-4 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40 transition-all cursor-pointer"
        >
          {tafasirOptions.map((opt) => (<option key={opt.id} value={opt.id}>{opt.name}</option>))}
        </select>
        {audioUrl && (
          <button
            onClick={() => isActuallyPlaying ? pauseTrack() : (isActive && !isPlaying ? resumeTrack() : playTrack({ name: `${selectedTafsirName} - ${surahName}`, url: audioUrl ,surahId: surahId }, 0, [{ name: `${selectedTafsirName} - ${surahName}`, url: audioUrl, surahId }]))}
            className={`flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl font-bold shadow-sm active:scale-95 transition-all ${isActuallyPlaying ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
          >
            {isActuallyPlaying ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            )}
            <span>{isRtl ? 'استماع للتفسير' : 'Play Tafsir'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

// --- 3. Main Component ---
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
  const [expandedPanel, setExpandedPanel] = useState<{ id: number, type: 'tadabor' | 'tafsir' } | null>(null);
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
      readId: timingReadId || undefined
    }));
  }, [surahs, serverUrl, reciterName, timingReadId]);

  const filteredSurahs = useMemo(() => {
    return surahs.filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.id.toString().includes(searchQuery));
  }, [searchQuery, surahs]);

  const togglePanel = (surahId: number, type: 'tadabor' | 'tafsir') => {
    setExpandedPanel(expandedPanel?.id === surahId && expandedPanel.type === type ? null : { id: surahId, type });
  };

  return (
    // Top-Level Dir Attribute controls the Flex flow automatically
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
          const isOpen = expandedPanel?.id === surah.id;

          return (
            <div key={surah.id} className={`bg-white dark:bg-slate-900 rounded-3xl transition-all duration-300 ${isActive ? 'border-2 border-emerald-500 shadow-lg ring-4 ring-emerald-50/50 dark:ring-emerald-900/30' : 'border border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md'}`}>

              {/* Main Row Content */}
              <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">

                {/* Left Side (Surah Info) */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  {/* Subtle Number Badge */}
                  <div className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${isActive ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-300'}`}>
                    {surah.id}
                  </div>

                  {/* Name and Meta */}
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg sm:text-xl tracking-tight">
                      {surah.name}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wide transition-colors ${
                      isActive ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300'
                    }`}>
                      {surah.makkia === 1 ? (isRtl ? 'مكية' : 'Makkia') : (isRtl ? 'مدنية' : 'Madania')}
                    </span>
                  </div>
                </div>

                {/* Right Side (Actions) */}
                {/* Right Side (Actions) */}
                <div className="flex items-center w-full sm:w-auto gap-2 pt-2 sm:pt-0 mt-2 sm:mt-0">

                  {/* Tafsir Action */}
                  <button
                    onClick={() => togglePanel(surah.id, 'tafsir')}
                    className={`flex-1 sm:flex-none h-11 px-2 sm:px-4 rounded-xl border flex items-center justify-center gap-1.5 sm:gap-2 text-sm font-medium transition-all ${expandedPanel?.id === surah.id && expandedPanel.type === 'tafsir' ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    title={isRtl ? 'تفسير' : 'Tafsir'}
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                    <span className="block">{isRtl ? 'تفسير' : 'Tafsir'}</span>
                  </button>

                  {/* Tadabor Action */}
                  <button
                    onClick={() => togglePanel(surah.id, 'tadabor')}
                    className={`flex-1 sm:flex-none h-11 px-2 sm:px-4 rounded-xl border flex items-center justify-center gap-1.5 sm:gap-2 text-sm font-medium transition-all ${expandedPanel?.id === surah.id && expandedPanel.type === 'tadabor' ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    title={isRtl ? 'تأملات' : 'Tadabor'}
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                    <span className="block">{isRtl ? 'تأملات' : 'Tadabor'}</span>
                  </button>

                  {/* Download Action */}
                  <button
                    onClick={(e) => handleDownload(e, audioUrl, surah.name)}
                    className="shrink-0 h-11 w-11 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center justify-center"
                    title={isRtl ? 'تحميل' : 'Download'}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>

                  {/* Play Action */}
                  <button
                    onClick={() => isActuallyPlaying ? pauseTrack() : (isActive && !isPlaying ? resumeTrack() : playTrack(playlist[index], index, playlist))}
                    className={`shrink-0 h-11 w-11 rounded-full flex items-center justify-center shadow-md transition-all active:scale-90 ${isActuallyPlaying ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200' : 'bg-emerald-500 text-white hover:bg-emerald-400'}`}
                  >
                    {isActuallyPlaying ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
                    ) : (
                      <svg className="w-5 h-5 ml-1 sm:ml-0 rtl:mr-1 rtl:ml-0" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    )}
                  </button>

                </div>
              </div>

              {/* Expandable Panels */}
              {isOpen && expandedPanel.type === 'tadabor' && <TadaborPanel surahId={surah.id} locale={locale} surahName={surah.name} />}
              {isOpen && expandedPanel.type === 'tafsir' && <TafsirPanel surahId={surah.id} locale={locale} surahName={surah.name} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}