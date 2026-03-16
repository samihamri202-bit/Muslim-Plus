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

  return (
    <div className="bg-slate-50/30 rounded-b-[24px] border-t border-slate-100 p-4 sm:p-8 space-y-6 animate-[in_0.3s_ease-out]">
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
          <div key={item.id} className={`flex flex-col lg:flex-row gap-4 bg-white p-3 rounded-2xl shadow-sm border border-slate-100 ${isRtl ? 'lg:flex-row-reverse' : ''}`}>
            <div className="relative w-full lg:w-[35%] aspect-video rounded-xl overflow-hidden bg-slate-900 shrink-0">
              {isInlineVideoPlaying && secureVideoUrl ? (
                <ReactPlayer src={secureVideoUrl} playing={true} controls={true} width="100%" height="100%" onPlay={() => pauseTrack()} />
              ) : (
                <>
                  <img src={secureImageUrl} alt={item.title || "Tadabor"} className="absolute inset-0 w-full h-full object-cover opacity-80" />
                  <button
                    onClick={() => {
                      if (secureVideoUrl) { setPlayingVideoId(item.id); pauseTrack(); }
                      else if (secureAudioUrl) {
                        if (isGlobalAudioPlaying) pauseTrack();
                        else if (isGlobalAudioActive && !isPlaying) resumeTrack();
                        else playTrack({ name: item.title || surahName, url: secureAudioUrl }, index, tadaborPlaylist);
                      }
                    }}
                    className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/10 transition-colors"
                  >
                    <div className="h-12 w-12 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-md text-white border border-white/30 shadow-xl">
                      {isGlobalAudioPlaying ? "⏸" : "▶"}
                    </div>
                  </button>
                </>
              )}
            </div>
            <div className={`flex-1 py-1 ${isRtl ? 'text-right' : 'text-left'}`}>
              <h4 className="text-md font-bold text-slate-900 mb-1">{item.title}</h4>
              {item.text && <div dir="rtl" className="text-xs text-slate-500 line-clamp-3 leading-relaxed" dangerouslySetInnerHTML={{ __html: item.text }} />}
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
      setFetchingAudio(true);
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';
        const res = await fetch(`https://www.mp3quran.net/api/v3/tafsir?tafsir=${selectedTafsirId}&sura=${surahId}&language=${lang}`);
        const data = await res.json();
        const suraData = data?.tafasir?.soar?.[surahId.toString()];
        setAudioUrl(suraData?.[0]?.url.replace('http://', 'https://') || null);
      } catch (err) { console.error(err); setAudioUrl(null); } finally { setFetchingAudio(false); }
    };
    fetchAudio();
  }, [selectedTafsirId, surahId, locale]);

  if (loading) return <div className="py-8 text-center"><div className="h-6 w-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div></div>;

  const isActive = audioUrl ? currentTrack?.url === audioUrl : false;
  const isActuallyPlaying = isActive && isPlaying;

  return (
    <div className="bg-amber-50/40 rounded-b-[24px] border-t border-amber-100/50 p-4 sm:p-6 space-y-4">
      <div className="flex flex-col gap-4">
        <select
          value={selectedTafsirId || ''}
          onChange={(e) => setSelectedTafsirId(Number(e.target.value))}
          className="w-full bg-white border border-slate-200 text-sm font-bold py-3 px-4 rounded-xl outline-none"
        >
          {tafasirOptions.map((opt) => (<option key={opt.id} value={opt.id}>{opt.name}</option>))}
        </select>
        {audioUrl && (
          <button
            onClick={() => isActuallyPlaying ? pauseTrack() : (isActive && !isPlaying ? resumeTrack() : playTrack({ name: `Tafsir - ${surahName}`, url: audioUrl ,surahId: surahId }, 0, [{ name: `Tafsir - ${surahName}`, url: audioUrl }]))}
            className="flex items-center justify-center gap-3 w-full py-3 bg-amber-600 text-white rounded-xl font-bold shadow-md active:scale-95 transition-all"
          >
            <span>{isActuallyPlaying ? "⏸" : "▶"}</span>
            <span>{isRtl ? 'تشغيل التفسير الصوتي' : 'Play Audio Tafsir'}</span>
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

  useEffect(() => {
    async function checkTimingSupport() {
      const timingReads = await getTimingReads();
      const match = timingReads.find(r => r.id === Number(reciterId));
      if (match) setTimingReadId(match.id);
    }
    checkTimingSupport();
  }, [reciterId]);

  const playlist = useMemo(() => {
    return surahs.map((s) => ({
      name: `${reciterName} - ${s.name}`,
      url: `${serverUrl}${s.id.toString().padStart(3, '0')}.mp3`,
      surahId: s.id,
      readId: timingReadId || undefined
    }));
  }, [surahs, serverUrl, reciterName, timingReadId]);

  const filteredSurahs = useMemo(() => {
    return surahs.filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.id.toString().includes(searchQuery));
  }, [searchQuery, surahs]);

  const isRtl = locale === 'ar';

  const togglePanel = (surahId: number, type: 'tadabor' | 'tafsir') => {
    setExpandedPanel(expandedPanel?.id === surahId && expandedPanel.type === type ? null : { id: surahId, type });
  };

  return (
    <div className="space-y-4">
      <input
        type="text"
        placeholder={isRtl ? "بحث..." : "Search..."}
        className={`w-full py-4 px-6 bg-white border border-slate-200 rounded-2xl shadow-sm outline-none ${isRtl ? 'text-right' : 'text-left'}`}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <div className="space-y-3">
        {filteredSurahs.map((surah, index) => {
          const audioUrl = `${serverUrl}${surah.id.toString().padStart(3, '0')}.mp3`;
          const isActive = currentTrack?.url === audioUrl;
          const isActuallyPlaying = isActive && isPlaying;
          const isOpen = expandedPanel?.id === surah.id;

          return (
            <div key={surah.id} className={`bg-white border rounded-3xl transition-all ${isActive ? 'border-emerald-500 shadow-md' : 'border-slate-100'}`}>
              <div className="p-3 sm:p-4 flex items-center justify-between gap-2">
                <div className={`flex items-center gap-3 ${isRtl ? 'flex-row-reverse text-right' : ''}`}>
                  <div className="h-10 w-10 shrink-0 bg-slate-50 rounded-xl flex items-center justify-center font-bold text-slate-400 text-xs">
                    {surah.id}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{surah.name}</h3>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">
                      {surah.makkia === 1 ? (isRtl ? 'مكية' : 'Makkia') : (isRtl ? 'مدنية' : 'Madania')}
                    </p>
                  </div>
                </div>

                <div className={`flex items-center gap-1.5 sm:gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
                  <button onClick={() => togglePanel(surah.id, 'tafsir')} className={`h-10 px-2.5 sm:px-4 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-all ${expandedPanel?.id === surah.id && expandedPanel.type === 'tafsir' ? 'bg-amber-600 border-amber-600 text-white' : 'bg-white border-slate-200 text-slate-500'}`}>
                    <span>📚</span><span className="hidden sm:inline">{isRtl ? 'تفسير' : 'Tafsir'}</span>
                  </button>
                  <button onClick={() => togglePanel(surah.id, 'tadabor')} className={`h-10 px-2.5 sm:px-4 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-all ${expandedPanel?.id === surah.id && expandedPanel.type === 'tadabor' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-500'}`}>
                    <span>💡</span><span className="hidden sm:inline">{isRtl ? 'تأملات' : 'Tadabor'}</span>
                  </button>
                  <button
                    onClick={() => isActuallyPlaying ? pauseTrack() : (isActive && !isPlaying ? resumeTrack() : playTrack(playlist[index], index, playlist))}
                    className={`h-10 w-10 rounded-full flex items-center justify-center shadow-md transition-all ${isActuallyPlaying ? 'bg-slate-900 text-white' : 'bg-emerald-600 text-white'}`}
                  >
                    {isActuallyPlaying ? "⏸" : "▶"}
                  </button>
                </div>
              </div>
              {isOpen && expandedPanel.type === 'tadabor' && <TadaborPanel surahId={surah.id} locale={locale} surahName={surah.name} />}
              {isOpen && expandedPanel.type === 'tafsir' && <TafsirPanel surahId={surah.id} locale={locale} surahName={surah.name} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}