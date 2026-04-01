"use client";

import { useState } from 'react';
import { useAudio } from '@/context/AudioContext';
import MushafViewer from './MushafViewer';
import { useRouter } from '@/i18n/routing';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Download,
  BookOpen,
  Radio,
  Book,
  ChevronRight,
  X
} from 'lucide-react';

export default function FloatingPlayer() {
  const {
    currentTrack, isPlaying, progress, duration,
    pauseTrack, resumeTrack, nextTrack, prevTrack, seek, stopTrack,
  } = useAudio();

  const [showMushaf, setShowMushaf] = useState(false);
  const [dismissedTrackUrl, setDismissedTrackUrl] = useState<string | null>(null);
  const router = useRouter();

  if (!currentTrack) return null;
  if (dismissedTrackUrl === currentTrack.url) return null;

  const isTafsir = currentTrack.url.toLowerCase().includes('tafsir');
  const isLiveStream = !currentTrack.surahId && !isTafsir;

  const formatTime = (time: number) => {
    if (isNaN(time) || time === Infinity) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDownload = async (e: React.MouseEvent, url: string, trackName: string) => {
    e.stopPropagation();
    const secureUrl = url.replace('http://', 'https://');
    try {
      const response = await fetch(secureUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${trackName}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(secureUrl, '_blank');
    }
  };

  const handleNavigate = () => {
    if (isLiveStream) {
      const radioId = currentTrack.radioId ?? currentTrack.id;
      if (radioId) {
        router.push(`/radio/${radioId}`);
      } else {
        router.push(`/radio`);
      }
    } else if (currentTrack.reciterId && currentTrack.surahId) {
      router.push(`/reciters/${currentTrack.reciterId}/${currentTrack.surahId}`);
    }
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    stopTrack();
    setDismissedTrackUrl(currentTrack.url);
  };

  const progressPercentage = duration > 0 ? (progress / duration) * 100 : 0;
  const isClickable = isLiveStream || (currentTrack.reciterId && currentTrack.surahId);

  return (
    <>
      <div className="fixed bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 z-100 w-[95%] sm:w-full max-w-4xl transition-all duration-500 animate-in slide-in-from-bottom-10">

        {/* Main Player Container */}
        <div className="bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-2xl border border-white/10 dark:border-slate-800 shadow-2xl rounded-3xl sm:rounded-4xl overflow-hidden flex flex-col text-white">

          {/* Integrated Top Progress Bar */}
          <div dir="ltr" className={`relative h-1.5 w-full bg-slate-800/50 group ${isLiveStream ? 'opacity-0 pointer-events-none' : ''}`}>
            <div
              className="absolute top-0 left-0 h-full bg-emerald-500 transition-all duration-100"
              style={{ width: `${progressPercentage}%` }}
            />
            {/* Invisible native range input for interaction */}
            <input
              type="range"
              min="0"
              max={duration > 0 ? duration : (progress > 0 ? progress : 1)}
              value={progress}
              onChange={(e) => seek(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <div className="px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between gap-2 sm:gap-6">

            {/* 1. Track Info (Clickable for Redirection) */}
            <div
              onClick={handleNavigate}
              className={`flex items-center gap-3 sm:gap-4 flex-1 min-w-0 p-2 -ml-2 rounded-2xl transition-colors ${isClickable ? 'cursor-pointer hover:bg-white/5 group' : ''}`}
            >
              <div className="h-12 w-12 sm:h-14 sm:w-14 bg-linear-to-br from-emerald-500/20 to-emerald-900/40 border border-emerald-500/20 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-lg text-emerald-400">
                {isLiveStream ? <Radio size={24} /> : <BookOpen size={24} />}
              </div>
              <div className="truncate flex-1">
                <p className="text-sm sm:text-base font-bold truncate text-slate-100 group-hover:text-emerald-400 transition-colors">
                  {currentTrack.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`h-1.5 w-1.5 rounded-full bg-emerald-500 ${isPlaying ? 'animate-pulse' : ''}`}></span>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest truncate">
                    {isLiveStream ? 'Live Broadcast' : `${formatTime(progress)} / ${formatTime(duration)}`}
                  </p>
                </div>
              </div>
              {/* Show Chevron if it is clickable */}
              {isClickable && (
                <ChevronRight size={18} className="text-slate-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all hidden sm:block shrink-0" />
              )}
            </div>

            {/* 2. Player Controls */}
            <div className="flex items-center gap-3 sm:gap-6 justify-center shrink-0">
              <button onClick={prevTrack} className="text-slate-400 hover:text-white transition-colors active:scale-90 hidden sm:block">
                <SkipBack size={24} fill="currentColor" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (isPlaying) pauseTrack();
                  else resumeTrack();
                }}
                className="h-12 w-12 sm:h-14 sm:w-14 bg-white text-slate-900 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/10"
              >
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>

              <button onClick={nextTrack} className="text-slate-400 hover:text-white transition-colors active:scale-90 hidden sm:block">
                <SkipForward size={24} fill="currentColor" />
              </button>
            </div>

            {/* 3. Extra Actions */}
            <div className="flex items-center justify-end flex-1 gap-2 shrink-0">
              {currentTrack.readId && currentTrack.surahId && (
                <button
                  onClick={(e) => { e.stopPropagation(); setShowMushaf(true); }}
                  className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl hover:bg-emerald-600 hover:text-white hover:border-emerald-500 transition-all text-xs font-bold active:scale-95"
                >
                  <Book size={16} />
                  <span className="hidden lg:inline">Mushaf</span>
                </button>
              )}

              {!isLiveStream && (
                <button
                  onClick={(e) => handleDownload(e, currentTrack.url, currentTrack.name)}
                  className="hidden md:flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-white/10 hover:border-emerald-500/30 transition-all active:scale-95"
                  title="Download"
                >
                  <Download size={18} />
                </button>
              )}

              {/* 🔥 زر الإغلاق المُضاف */}
              <button
                onClick={handleClose}
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 transition-all active:scale-95"
                title="Close Player"
              >
                <X size={18} />
              </button>
            </div>

          </div>
        </div>
      </div>

      {showMushaf && currentTrack.surahId && currentTrack.readId && (
        <MushafViewer
          surahId={currentTrack.surahId}
          readId={currentTrack.readId}
          currentTimeMs={progress * 1000}
          onClose={() => setShowMushaf(false)}
          isRtl={true}
        />
      )}
    </>
  );
}