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

  useEffect(() => {
    if (isPlaying) setPlayingVideoId(null);
  }, [isPlaying]);

  const tadaborPlaylist = useMemo(() => {
    return items
      .filter(item => item.audio_url)
      .map(item => ({
        name: `${isRtl ? 'تأملات:' : 'Reflection:'} ${item.title || surahName}`,
        url: item.audio_url!.replace('http://', 'https://'),
      }));
  }, [items, surahName, isRtl]);

  if (loading) {
    return (
      <div className="flex justify-center py-12 bg-slate-50/50 rounded-b-[24px] border-t border-slate-100">
        <div className="h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-50/50 rounded-b-[24px] border-t border-slate-100">
        <p className="text-slate-400 font-medium">
          {isRtl ? 'لا توجد تأملات متاحة لهذه السورة حالياً.' : 'No reflections available for this Surah yet.'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/30 rounded-b-[24px] border-t border-slate-100 p-4 sm:p-8 space-y-8 animate-[in_0.3s_ease-out]">
      {items.map((item, index) => {
        const secureAudioUrl = item.audio_url ? item.audio_url.replace('http://', 'https://') : null;
        const secureVideoUrl = item.video_url ? item.video_url.replace('http://', 'https://') : null;
        const secureImageUrl = item.image_url
          ? item.image_url.replace('http://', 'https://')
          : 'https://images.unsplash.com/photo-1609599006353-e629aaab315a?q=80&w=1000&auto=format&fit=crop';

        const isGlobalAudioActive = secureAudioUrl ? currentTrack?.url === secureAudioUrl : false;
        const isGlobalAudioPlaying = isGlobalAudioActive && isPlaying;
        const isInlineVideoPlaying = playingVideoId === item.id;

        return (
          <div key={item.id} className={`flex flex-col lg:flex-row gap-6 bg-white p-4 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow ${isRtl ? 'lg:flex-row-reverse' : ''}`}>
            <div className="relative w-full lg:w-[40%] aspect-video rounded-2xl overflow-hidden shadow-inner shrink-0 group bg-slate-900">
              {isInlineVideoPlaying && secureVideoUrl ? (
                <ReactPlayer src={secureVideoUrl} playing={true} controls={true} width="100%" height="100%" onPlay={() => pauseTrack()} />
              ) : (
                <>
                  <img src={secureImageUrl} alt={item.title || "Tadabor"} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 group-hover:opacity-90 transition-all duration-700" />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors duration-500"></div>
                  {(secureAudioUrl || secureVideoUrl) && (
                    <button
                      onClick={() => {
                        if (secureVideoUrl) {
                          setPlayingVideoId(item.id);
                          pauseTrack();
                        } else if (secureAudioUrl) {
                          if (isGlobalAudioPlaying) pauseTrack();
                          else if (isGlobalAudioActive && !isPlaying) resumeTrack();
                          else playTrack({ name: item.title || surahName, url: secureAudioUrl }, index, tadaborPlaylist);
                        }
                      }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className={`h-14 w-14 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 shadow-xl ${isGlobalAudioPlaying ? 'bg-emerald-600 text-white scale-110 shadow-emerald-600/50' : 'bg-white/20 text-white hover:bg-emerald-500 hover:scale-110'}`}>
                        {isGlobalAudioPlaying ? <span className="text-2xl">⏸</span> : <span className={`text-2xl ${isRtl ? 'mr-1' : 'ml-1'}`}>▶</span>}
                      </div>
                    </button>
                  )}
                  <div className={`absolute top-3 ${isRtl ? 'right-3' : 'left-3'} px-2 py-1 bg-black/50 backdrop-blur-md rounded-md text-[10px] font-bold text-white uppercase tracking-widest`}>
                    {secureVideoUrl ? 'فيديو' : 'مقطع صوتي'}
                  </div>
                </>
              )}
            </div>
            <div className={`flex-1 flex flex-col justify-center py-2 ${isRtl ? 'text-right' : 'text-left'}`}>
              <div className={`flex flex-wrap items-center gap-2 mb-3 ${isRtl ? 'flex-row-reverse' : ''}`}>
                {item.reciter_name && <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">{item.reciter_name}</span>}
              </div>
              <h4 className="text-xl font-black text-slate-900 mb-3">{item.title}</h4>
              {item.text ? (
                <div dir="rtl" className="text-slate-600 font-medium leading-relaxed text-right prose prose-slate prose-p:my-1" dangerouslySetInnerHTML={{ __html: item.text }} />
              ) : <p className="text-slate-400 italic text-sm mt-2">{isRtl ? 'تأمل مرئي...' : 'Visual reflection...'}</p>}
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
  const [fetchingAudio, setFetchingAudio] = useState(false);

  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();
  const isRtl = locale === 'ar';

  useEffect(() => {
    let isMounted = true;
    const fetchOptions = async () => {
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';
        const res = await fetch(`https://mp3quran.net/api/v3/tafasir?language=${lang}`);
        const data = await res.json();
        if (isMounted && data.tafasir) {
          setTafasirOptions(data.tafasir);
          if (data.tafasir.length > 0) setSelectedTafsirId(data.tafasir[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchOptions();
    return () => { isMounted = false; };
  }, [locale]);

  useEffect(() => {
    if (!selectedTafsirId) return;
    let isMounted = true;
    const fetchAudio = async () => {
      setFetchingAudio(true);
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';
        const res = await fetch(`https://www.mp3quran.net/api/v3/tafsir?tafsir=${selectedTafsirId}&sura=${surahId}&language=${lang}`);
        const data = await res.json();
        if (isMounted) {
          const suraData = data?.tafasir?.soar?.[surahId.toString()];
          if (suraData && suraData.length > 0) {
            setAudioUrl(suraData[0].url.replace('http://', 'https://'));
          } else {
            setAudioUrl(null);
          }
        }
      } catch (err) {
        console.error(err);
        if (isMounted) setAudioUrl(null);
      } finally {
        if (isMounted) setFetchingAudio(false);
      }
    };
    fetchAudio();
    return () => { isMounted = false; };
  }, [selectedTafsirId, surahId, locale]);

  if (loading) {
    return (
      <div className="flex justify-center py-12 bg-amber-50/50 rounded-b-[24px] border-t border-slate-100">
        <div className="h-8 w-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const selectedTafsirName = tafasirOptions.find(t => t.id === selectedTafsirId)?.name || 'Tafsir';
  const isActive = audioUrl ? currentTrack?.url === audioUrl : false;
  const isActuallyPlaying = isActive && isPlaying;

  return (
    <div className="bg-amber-50/50 rounded-b-[24px] border-t border-amber-100/50 p-6 sm:p-8 space-y-6 animate-[in_0.3s_ease-out]">
      <div className={`flex flex-col md:flex-row items-center justify-between gap-6 ${isRtl ? 'md:flex-row-reverse' : ''}`}>

        <div className="w-full md:w-1/2">
          <label className={`block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ${isRtl ? 'text-right' : 'text-left'}`}>
            {isRtl ? 'اختر التفسير' : 'Select Exegesis'}
          </label>
          <div className="relative">
            <select
              value={selectedTafsirId || ''}
              onChange={(e) => setSelectedTafsirId(Number(e.target.value))}
              className={`w-full appearance-none bg-white border border-slate-200 text-slate-900 font-bold py-3 px-4 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all outline-none shadow-sm cursor-pointer ${isRtl ? 'text-right pr-4 pl-10' : 'text-left pl-4 pr-10'}`}
            >
              {tafasirOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.name}</option>
              ))}
            </select>
            <div className={`absolute top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 ${isRtl ? 'left-4' : 'right-4'}`}>
              ▼
            </div>
          </div>
        </div>

        <div className="w-full md:w-1/2">
          {fetchingAudio ? (
            <div className="flex justify-center items-center h-16">
              <div className="h-6 w-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : audioUrl ? (
            <div className={`flex items-center gap-4 bg-white p-3 rounded-2xl border border-amber-100 shadow-sm ${isRtl ? 'flex-row-reverse text-right' : 'text-left'}`}>
              <button
                onClick={() => {
                  if (isActuallyPlaying) pauseTrack();
                  else if (isActive && !isPlaying) resumeTrack();
                  else playTrack({ name: `${selectedTafsirName} - ${surahName}`, url: audioUrl }, 0, [{ name: `${selectedTafsirName} - ${surahName}`, url: audioUrl }]);
                }}
                className={`h-14 w-14 rounded-xl flex items-center justify-center shrink-0 transition-all shadow-md ${
                  isActuallyPlaying ? 'bg-amber-600 text-white scale-105' : 'bg-amber-100 text-amber-700 hover:bg-amber-500 hover:text-white'
                }`}
              >
                {isActuallyPlaying ? <span className="text-xl">⏸</span> : <span className="text-xl">▶</span>}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-amber-600 uppercase tracking-widest truncate">{selectedTafsirName}</p>
                <p className="font-bold text-slate-900 truncate">{surahName}</p>
              </div>
            </div>
          ) : (
            <div className="text-center p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-400">
              {isRtl ? 'التفسير غير متوفر لهذه السورة.' : 'Audio not available for this Surah.'}
            </div>
          )}
        </div>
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
  reciterId: number; // Added reciterId to identify timing support
}

export default function SurahListClient({ surahs, serverUrl, reciterName, locale, reciterId }: Props) {
  const { playTrack, currentTrack, isPlaying, pauseTrack, resumeTrack } = useAudio();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedPanel, setExpandedPanel] = useState<{ id: number, type: 'tadabor' | 'tafsir' } | null>(null);
  const [timingReadId, setTimingReadId] = useState<number | null>(null);

  // Check if this specific reciter supports Ayat Timing sync
  useEffect(() => {
    async function checkTimingSupport() {
      try {
        const timingReads = await getTimingReads();
        const match = timingReads.find(r => r.id === Number(reciterId));
        if (match) setTimingReadId(match.id);
      } catch (err) {
        console.error("Failed to check timing support", err);
      }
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
      if (!response.ok) throw new Error("Network response was not ok");
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${reciterName} - ${surahName}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      window.open(secureUrl, '_blank');
    }
  };

  const filteredSurahs = useMemo(() => {
    return surahs.filter((s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toString().includes(searchQuery)
    );
  }, [searchQuery, surahs]);

  // Playlist now includes surahId and readId for Mushaf syncing
  const playlist = useMemo(() => {
    return filteredSurahs.map((s) => ({
      name: `${reciterName} - ${s.name}`,
      url: getAudioUrl(s.id),
      surahId: s.id,
      readId: timingReadId || undefined
    }));
  }, [filteredSurahs, serverUrl, reciterName, timingReadId]);

  const isRtl = locale === 'ar';

  const togglePanel = (surahId: number, type: 'tadabor' | 'tafsir') => {
    if (expandedPanel?.id === surahId && expandedPanel.type === type) {
      setExpandedPanel(null);
    } else {
      setExpandedPanel({ id: surahId, type });
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative group">
        <input
          type="text"
          placeholder={isRtl ? "بحث عن سورة..." : "Search Surah..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={`w-full ${isRtl ? 'pr-12 pl-6 text-right' : 'pl-12 pr-6'} py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all shadow-sm outline-none font-medium`}
        />
        <div className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors`}>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="space-y-4">
        {filteredSurahs.map((surah, index) => {
          const audioUrl = getAudioUrl(surah.id);
          const isActive = currentTrack?.url === audioUrl;
          const isActuallyPlaying = isActive && isPlaying;
          const isTadaborOpen = expandedPanel?.id === surah.id && expandedPanel.type === 'tadabor';
          const isTafsirOpen = expandedPanel?.id === surah.id && expandedPanel.type === 'tafsir';

          return (
            <div
              key={surah.id}
              className={`group flex flex-col rounded-[24px] border transition-all duration-500 ${
                isActive || isTadaborOpen || isTafsirOpen
                  ? "bg-white shadow-lg ring-1 z-10 relative " + (isTafsirOpen ? "border-amber-300 ring-amber-200" : "border-emerald-300 ring-emerald-200")
                  : "bg-white border-slate-100 hover:border-emerald-200 hover:shadow-md"
              }`}
            >
              <div className={`flex items-center justify-between p-4 ${(isTadaborOpen || isTafsirOpen) ? 'border-b border-slate-100' : ''}`}>
                <div className={`flex items-center gap-4 ${isRtl ? 'flex-row-reverse text-right' : 'flex-row text-left'}`}>
                  <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                    isActive ? "bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg rotate-3" : "bg-slate-50 text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-600"
                  }`}>
                    {surah.id}
                  </div>
                  <div>
                    <h3 className={`font-bold text-lg transition-colors ${isActive ? "text-emerald-900" : "text-slate-900"}`}>
                      {surah.name}
                    </h3>
                    <div className={`flex items-center gap-2 mt-0.5 ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {surah.makkia === 1 ? (isRtl ? 'مكية' : 'Makkia') : (isRtl ? 'مدنية' : 'Madania')}
                      </span>
                      {isActuallyPlaying && (
                        <span className="flex items-center gap-1 px-1">
                          <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                          <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-widest">{isRtl ? 'يعمل' : 'Playing'}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className={`flex items-center gap-2 sm:gap-3 ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>

                  {/* Interactive Mushaf Quick-Link (Visible only if supported) */}
                  {timingReadId && (
                    <div className="hidden lg:flex items-center px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-[10px] font-bold uppercase tracking-tighter">
                      {isRtl ? 'يدعم المصحف' : 'Mushaf Sync'}
                    </div>
                  )}

                  <button
                    onClick={() => togglePanel(surah.id, 'tafsir')}
                    className={`hidden sm:flex h-12 px-4 rounded-2xl border transition-all items-center gap-2 font-bold text-sm ${
                      isTafsirOpen ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                  >
                    <span>📚</span>
                    <span className="hidden lg:inline">{isRtl ? 'تفسير' : 'Tafsir'}</span>
                  </button>

                  <button
                    onClick={() => togglePanel(surah.id, 'tadabor')}
                    className={`hidden sm:flex h-12 px-4 rounded-2xl border transition-all items-center gap-2 font-bold text-sm ${
                      isTadaborOpen ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                  >
                    <span>💡</span>
                    <span className="hidden lg:inline">{isRtl ? 'تأملات' : 'Tadabor'}</span>
                  </button>

                  <button
                    onClick={(e) => handleDownload(e, audioUrl, surah.name)}
                    className="h-12 w-12 rounded-2xl border border-slate-100 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all flex items-center justify-center"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>

                  <button
                    onClick={() => {
                      if (isActuallyPlaying) pauseTrack();
                      else if (isActive && !isPlaying) resumeTrack();
                      else playTrack({
                          name: `${reciterName} - ${surah.name}`,
                          url: audioUrl,
                          surahId: surah.id, // Passes surah ID for sync
                          readId: timingReadId || undefined // Passes timing support ID
                        }, index, playlist);
                    }}
                    className={`h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
                      isActuallyPlaying ? "bg-emerald-900 text-white" : "bg-emerald-600 text-white hover:bg-emerald-700"
                    }`}
                  >
                    {isActuallyPlaying ? <span className="text-xl">⏸</span> : <span className={`text-xl ${isRtl ? 'mr-0.5' : 'ml-0.5'}`}>▶</span>}
                  </button>
                </div>
              </div>

              {isTadaborOpen && <TadaborPanel surahId={surah.id} locale={locale} surahName={surah.name} />}
              {isTafsirOpen && <TafsirPanel surahId={surah.id} locale={locale} surahName={surah.name} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}