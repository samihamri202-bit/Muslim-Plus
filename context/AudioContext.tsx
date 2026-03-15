"use client";
import React, { createContext, useContext, useState, useRef } from 'react';

// 1. Expand the Track interface to include IDs for the Mushaf sync
export interface Track {
  name: string;
  url: string;
  surahId?: number; // The Surah number (1-114)
  readId?: number;  // The ID from the ayat_timing/reads API
}

interface AudioContextType {
  currentTrack: (Track & { index: number }) | null;
  isPlaying: boolean;
  progress: number; // Current time in seconds
  duration: number; // Total duration in seconds
  playTrack: (track: Track, index: number, playlist: Track[]) => void;
  pauseTrack: () => void;
  resumeTrack: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (time: number) => void; // Function to move to 1:25, etc.
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentTrack, setCurrentTrack] = useState<(Track & { index: number }) | null>(null);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playTrack = (track: Track, index: number, newPlaylist: Track[]) => {
    if (currentTrack?.url === track.url) {
      resumeTrack();
      return;
    }
    setPlaylist(newPlaylist);
    setCurrentTrack({ ...track, index });
    setIsPlaying(true);
    setProgress(0); // Reset progress for new track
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
    const nextIndex = (currentTrack.index + 1) % playlist.length;
    playTrack(playlist[nextIndex], nextIndex, playlist);
  };

  const prevTrack = () => {
    if (playlist.length === 0 || currentTrack === null) return;
    const prevIndex = (currentTrack.index - 1 + playlist.length) % playlist.length;
    playTrack(playlist[prevIndex], prevIndex, playlist);
  };

  return (
    <AudioContext.Provider value={{
      currentTrack, isPlaying, progress, duration,
      playTrack, pauseTrack, resumeTrack, nextTrack, prevTrack, seek
    }}>
      {children}
      {currentTrack && (
        <audio
          ref={audioRef}
          key={currentTrack.url}
          src={currentTrack.url}
          autoPlay
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
          onEnded={nextTrack}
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