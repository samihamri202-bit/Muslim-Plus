"use client";
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

export interface Track {
  name: string;
  url: string;
  surahId?: number;
  readId?: number;
  reciterId?: number;
  id?: string | number;         // <-- ADD THIS
  radioId?: string | number;
}

interface AudioContextType {
  currentTrack: (Track & { index: number }) | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  playTrack: (track: Track, index: number, playlist: Track[]) => void;
  pauseTrack: () => void;
  resumeTrack: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (time: number) => void;
  stopTrack: () => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentTrack, setCurrentTrack] = useState<(Track & { index: number }) | null>(null);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const resetAudioElement = () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  };

  const stopTrack = () => {
    resetAudioElement();
    setIsPlaying(false);
    setProgress(0);
    setDuration(0);
    setCurrentTrack(null);
    setPlaylist([]);
  };

  const playTrack = (track: Track, index: number, newPlaylist: Track[]) => {
    if (currentTrack?.url === track.url) {
      resumeTrack();
      return;
    }

    // Hard-stop previous stream before switching source to avoid overlap.
    resetAudioElement();

    setPlaylist(newPlaylist);
    setCurrentTrack({ ...track, index });
    setIsPlaying(true);
    setProgress(0);
    setDuration(0); // Reset duration until metadata loads
  };

  const pauseTrack = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  const resumeTrack = () => {
    audioRef.current?.play();
    setIsPlaying(true);
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  const nextTrack = () => {
    if (playlist.length === 0 || currentTrack === null) return;

    const nextIndex = currentTrack.index + 1;

    // Only play if there is a next track in the list
    if (nextIndex < playlist.length) {
      const track = playlist[nextIndex];
      setCurrentTrack({ ...track, index: nextIndex });
      setIsPlaying(true);
      setProgress(0);
      setDuration(0);
    } else {
      // End of playlist reached
      setIsPlaying(false);
    }
  };

  const prevTrack = () => {
    if (playlist.length === 0 || currentTrack === null) return;

    // Go to previous or wrap around to the end
    const prevIndex = (currentTrack.index - 1 + playlist.length) % playlist.length;
    const track = playlist[prevIndex];

    setCurrentTrack({ ...track, index: prevIndex });
    setIsPlaying(true);
    setProgress(0);
    setDuration(0);
  };

  useEffect(() => {
    const handlePageHide = () => {
      // On refresh/close, ensure streams are fully torn down.
      resetAudioElement();
    };

    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);

    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      handlePageHide();
    };
  }, []);

  return (
    <AudioContext.Provider value={{
      currentTrack, isPlaying, progress, duration,
      playTrack, pauseTrack, resumeTrack, nextTrack, prevTrack, seek, stopTrack
    }}>
      {children}
      {currentTrack && (
        <audio
          ref={audioRef}
          // Key is critical: tells React to create a fresh audio element when the URL changes
          key={currentTrack.url}
          src={currentTrack.url}
          autoPlay
          preload="metadata" // Necessary for seeking on Tafsir servers
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            // Validate duration is a real number before setting state
            if (d && !isNaN(d) && d !== Infinity) {
              setDuration(d);
            }
          }}
          onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
          onEnded={nextTrack} // Triggers auto-play for next Surah
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      )}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error("useAudio must be used within AudioProvider");
  return context;
};