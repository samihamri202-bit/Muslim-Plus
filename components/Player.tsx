"use client";

import { useEffect, useRef } from "react";
import Hls from "hls.js";

export default function LiveVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const watchdogRef = useRef<any>(null);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (watchdogRef.current) {
      clearInterval(watchdogRef.current);
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        lowLatencyMode: false,
        startPosition: -1,
        maxBufferLength: 60,
        liveSyncDurationCount: 8,
        liveMaxLatencyDurationCount: 16,
        enableWorker: true,
      });

      hlsRef.current = hls;

      hls.attachMedia(video);

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        hls.loadSource(src);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });

      // ⭐ WATCHDOG — detect freeze
      watchdogRef.current = setInterval(() => {
        if (!video) return;

        const buffered = video.buffered;

        if (!buffered.length) return;

        const liveEdge = buffered.end(buffered.length - 1);

        // playback stuck
        if (Math.abs(video.currentTime - lastTimeRef.current) < 0.1) {
          console.log("freeze detected → jump");

          video.currentTime = liveEdge - 0.5;
          video.play().catch(() => {});
        }

        lastTimeRef.current = video.currentTime;
      }, 3000);

      hls.on(Hls.Events.ERROR, (_, data) => {
        console.log("HLS error", data);

        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError();
          } else if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls.startLoad();
          }
        }
      });

    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      video.play().catch(() => {});
    }

    return () => {
      if (hlsRef.current) hlsRef.current.destroy();
      if (watchdogRef.current) clearInterval(watchdogRef.current);
    };

  }, [src]);

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      controls
      playsInline
      className="w-full h-full bg-black object-cover"
    />
  );
}