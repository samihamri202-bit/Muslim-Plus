"use client";
import { useState } from 'react';
import { useAudio } from '../context/AudioContext';
import MushafViewer from './MushafViewer';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Download,
  BookOpen,
  Radio,
  Book
} from 'lucide-react';

export default function FloatingPlayer() {
  const {
    currentTrack, isPlaying, progress, duration,
    pauseTrack, resumeTrack, nextTrack, prevTrack, seek,
  } = useAudio();

  const [showMushaf, setShowMushaf] = useState(false);

  if (!currentTrack) return null;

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
    } catch (error) {
      window.open(secureUrl, '_blank');
    }
  };

  return (
    <>
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-4xl">
        <div className="bg-slate-900/95 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-[32px] p-6 text-white">

          {/* Progress Bar */}
          <div className={`flex items-center gap-4 mb-4 ${isLiveStream ? 'opacity-20 pointer-events-none' : ''}`}>
            <span className="text-[10px] font-bold text-slate-500 w-10 text-right">{formatTime(progress)}</span>
            <input
              type="range"
              min="0"
              max={duration > 0 ? duration : (progress > 0 ? progress : 1)}
              value={progress}
              onChange={(e) => seek(Number(e.target.value))}
              className="flex-1 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <span className="text-[10px] font-bold text-slate-500 w-10">{formatTime(duration)}</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="h-11 w-11 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center shrink-0 shadow-lg text-emerald-500">
                {isLiveStream ? <Radio size={22} /> : <BookOpen size={22} />}
              </div>
              <div className="truncate">
                <p className="text-sm font-bold truncate pr-4">{currentTrack.name}</p>
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full bg-emerald-500 ${isPlaying ? 'animate-pulse' : ''}`}></span>
                  <p className="text-[9px] text-emerald-400 font-black uppercase tracking-widest">
                    {isLiveStream ? 'Live Broadcast' : 'Playing Now'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 md:gap-8 justify-center">
              <button onClick={prevTrack} className="text-slate-400 hover:text-white transition-colors">
                <SkipBack size={24} fill="currentColor" />
              </button>

              <button
                onClick={() => isPlaying ? pauseTrack() : resumeTrack()}
                className="h-12 w-12 bg-white text-slate-900 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl"
              >
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>

              <button onClick={nextTrack} className="text-slate-400 hover:text-white transition-colors">
                <SkipForward size={24} fill="currentColor" />
              </button>
            </div>

            <div className="flex items-center justify-end flex-1 gap-2">
              {currentTrack.readId && currentTrack.surahId && (
                <button
                  onClick={() => setShowMushaf(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl hover:bg-emerald-600 hover:text-white transition-all text-xs font-bold"
                >
                  <Book size={16} />
                  <span className="hidden sm:inline">Read</span>
                </button>
              )}

              {!isLiveStream && (
                <button
                  onClick={(e) => handleDownload(e, currentTrack.url, currentTrack.name)}
                  className="hidden md:flex h-11 w-11 items-center justify-center bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-white/10 transition-all"
                  title="Download"
                >
                  <Download size={20} />
                </button>
              )}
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