"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { getReciterById, getSurahs, Reciter, Surah } from '../../../../lib/api';
import SurahListClient from "@/app/[locale]/reciters/SurahListClient";
import { useAudio } from '@/context/AudioContext'; // 1. Import useAudio
import { Shuffle, Play } from 'lucide-react'; // 2. Import icons

export default function ReciterDetailPage() {
  const { id, locale } = useParams();
  const { playTrack } = useAudio(); // 3. Destructure playTrack

  const [reciter, setReciter] = useState<Reciter | null>(null);
  const [allSurahs, setAllSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMoshafIndex, setSelectedMoshafIndex] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const [reciterData, surahsData] = await Promise.all([
          getReciterById(id as string, locale as string),
          getSurahs(locale as string)
        ]);
        setReciter(reciterData);
        setAllSurahs(surahsData);
      } catch (error) {
        console.error("Error loading reciter details:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id, locale]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-slate-950">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!reciter) return <div className="py-20 text-center text-slate-700 dark:text-slate-200">Reciter not found</div>;

  const currentMoshaf = reciter.moshaf[selectedMoshafIndex];
  const availableSurahIds = currentMoshaf.surah_list.split(',');
  const reciterSurahs = allSurahs.filter(s => availableSurahIds.includes(s.id.toString()));

  // 4. Function to handle Play / Shuffle
  const handlePlay = (shuffle = false) => {
    if (!reciterSurahs.length) return;

    // Create a copy of the array so we don't mutate the original
    let tracksToPlay = [...reciterSurahs];

    // Fisher-Yates shuffle algorithm for true randomness
    if (shuffle) {
      for (let i = tracksToPlay.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tracksToPlay[i], tracksToPlay[j]] = [tracksToPlay[j], tracksToPlay[i]];
      }
    }

    // Map the Surahs to the Track format expected by your AudioContext
    const playlist = tracksToPlay.map((surah) => {
      // API typically expects a 3-digit padded ID (e.g., "001.mp3", "012.mp3")
      const paddedId = String(surah.id).padStart(3, '0');
      // Ensure there's no missing slash between server URL and the file
      const serverUrl = currentMoshaf.server.endsWith('/')
        ? currentMoshaf.server
        : `${currentMoshaf.server}/`;

      return {
        id: surah.id,
        name: surah.name, // Display the Surah Name in the player
        url: `${serverUrl}${paddedId}.mp3`,
        reciterId: reciter.id,
        surahId: surah.id,
        readId: currentMoshaf.id
      };
    });

    // Start playing the first track in our new playlist!
    playTrack(playlist[0], 0, playlist);
  };

  return (
    <main className="min-h-screen bg-slate-50 pb-40 dark:bg-slate-950" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {/* 1. Profile Header with Back Button */}
      <div className="bg-white dark:bg-slate-900/60 border-b border-slate-200/50 dark:border-slate-800 pt-8 pb-12 shadow-sm">
        <div className="mx-auto max-w-7xl px-6">
          <Link
            href="/reciters"
            className="mb-8 flex w-fit items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all font-bold text-sm group"
          >
            <span className={`transition-transform inline-block ${locale === 'ar' ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`}>
              {locale === 'ar' ? '→' : '←'}
            </span>
            <span>{locale === 'ar' ? 'العودة للقراء' : 'Back to Reciters'}</span>
          </Link>

          <div className={`flex flex-col md:flex-row items-center gap-8 md:gap-12 ${locale === 'ar' ? 'md:flex-row' : ''}`}>
            {/* 3D Avatar */}
            <div className="relative group">
              <div className="absolute inset-0 bg-emerald-500 rounded-[45px] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative h-32 w-32 md:h-44 md:w-44 rounded-[45px] bg-linear-to-br from-emerald-500 to-emerald-700 text-white flex items-center justify-center text-6xl md:text-7xl font-black shadow-2xl border-4 border-white dark:border-slate-900">
                {reciter.letter}
              </div>
            </div>

            <div className={`text-center md:text-start flex-1 ${locale === 'ar' ? 'md:text-right' : ''}`}>
              {/* Rewaya Switcher Tabs */}
              {reciter.moshaf.length > 1 && (
                <div className={`flex flex-wrap justify-center md:justify-start gap-2 mb-6 ${locale === 'ar' ? 'md:justify-start' : ''}`}>
                  {reciter.moshaf.map((m, idx) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMoshafIndex(idx)}
                      className={`px-5 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-sm ${
                        selectedMoshafIndex === idx
                          ? 'bg-emerald-600 text-white ring-4 ring-emerald-50 dark:ring-emerald-900/40'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:border-emerald-300 dark:hover:border-emerald-600/60'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              )}

              <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-slate-100 tracking-tight mb-3">
                {reciter.name}
              </h1>

              <div className={`flex items-center justify-center md:justify-start gap-4 mb-6 ${locale === 'ar' ? 'md:justify-start' : ''}`}>
                <span className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700">
                  {reciterSurahs.length} {locale === 'ar' ? 'سورة' : 'Surahs'}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 italic">
                  {currentMoshaf.name}
                </span>
              </div>

              {/* 5. App-like Action Buttons */}
              <div className={`flex flex-wrap items-center justify-center md:justify-start gap-3 ${locale === 'ar' ? 'md:justify-start' : ''}`}>
                <button
                  onClick={() => handlePlay(false)}
                  className="flex items-center gap-2 px-6 py-3.5 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 hover:scale-105 active:scale-95 transition-all"
                >
                  <Play size={20} fill="currentColor" />
                  <span>{locale === 'ar' ? 'تشغيل الكل' : 'Play All'}</span>
                </button>

                <button
                  onClick={() => handlePlay(true)}
                  className="flex items-center gap-2 px-6 py-3.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-emerald-500/30 hover:text-emerald-600 dark:hover:text-emerald-400 hover:scale-105 active:scale-95 transition-all shadow-sm"
                >
                  <Shuffle size={20} />
                  <span>{locale === 'ar' ? 'تشغيل عشوائي' : 'Shuffle'}</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* 2. Surahs List Component */}
      <div className="mx-auto max-w-5xl px-6 mt-12">
        <SurahListClient
          surahs={reciterSurahs}
          serverUrl={currentMoshaf.server}
          reciterName={reciter.name}
          locale={locale as string}
          reciterId={Number(id)}
        />
      </div>
    </main>
  );
}