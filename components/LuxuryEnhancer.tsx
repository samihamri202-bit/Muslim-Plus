"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export default function LuxuryEnhancer() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("luxury_ui_sound");
    if (saved === "false") setSoundEnabled(false);
  }, []);

  // توليد صوت نقر زجاجي فاخر وهادئ
  const playLuxuryClick = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;

      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.045);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.045);

      if (navigator.vibrate) navigator.vibrate(12);
    } catch {}
  };

  // تفعيل الصوت تلقائياً عند الضغط على أي زر أو رابط في الموقع
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("button") || target.closest("a") || target.closest("select")) {
        playLuxuryClick();
      }
    };

    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, [soundEnabled]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem("luxury_ui_sound", String(next));
  };

  return (
    <>
      {/* تنسيقات الفخامة البصرية الشاملة للموقع */}
      <style jsx global>{`
        button, a {
          transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease !important;
        }
        button:active, a:active {
          transform: scale(0.96) !important;
        }
        /* لمعة ذهبية وزمردية خفيفة للبطاقات */
        .luxury-card {
          background: linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));
          backdrop-filter: blur(20px);
          border: 1px solid rgba(251, 191, 36, 0.22);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
        }
      `}</style>

      {/* زر عائم أنيق للتحكم في صوت الواجهة */}
      <button
        onClick={toggleSound}
        title={soundEnabled ? "إيقاف صوت الأزرار" : "تفعيل صوت الأزرار"}
        className="fixed bottom-5 left-5 z-50 h-12 w-12 rounded-full bg-gradient-to-br from-amber-500 to-emerald-700 text-white shadow-[0_8px_25px_rgba(16,185,129,0.4)] border border-amber-300/40 flex items-center justify-center hover:scale-110 transition-all"
      >
        {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </button>
    </>
  );
}
