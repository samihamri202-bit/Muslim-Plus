"use client";

import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, RotateCcw, Sparkles } from "lucide-react";

const DHIKR_LIST = [
  { id: 1, text: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ", target: 100 },
  { id: 2, text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ", target: 100 },
  { id: 3, text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", target: 100 },
  { id: 4, text: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", target: 100 },
];

export default function TasbihWaterfallPage() {
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedDhikr, setSelectedDhikr] = useState(DHIKR_LIST[0]);
  const [isWaterSoundOn, setIsWaterSoundOn] = useState(false);
  const [ripple, setRipple] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const waterNodeRef = useRef<AudioNode | null>(null);

  // استرجاع المجموع المحفوظ
  useEffect(() => {
    const saved = localStorage.getItem("muslim_pro_total_tasbih");
    if (saved) setTotalCount(parseInt(saved, 10));
  }, []);

  // توليد صوت نقرة ناعمة عند الضغط على السبحة
  const playClickSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContextClass();
      const ctx = audioCtxRef.current;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  };

  // توليد صوت شلال ماء هادئ مستمر
  const toggleWaterfallSound = () => {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContextClass();
    const ctx = audioCtxRef.current;

    if (isWaterSoundOn) {
      if (waterNodeRef.current) {
        waterNodeRef.current.disconnect();
        waterNodeRef.current = null;
      }
      setIsWaterSoundOn(false);
    } else {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 1.8;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 450;

      const gain = ctx.createGain();
      gain.gain.value = 0.12;

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start(0);

      waterNodeRef.current = gain;
      setIsWaterSoundOn(true);
    }
  };

  useEffect(() => {
    return () => {
      if (waterNodeRef.current) waterNodeRef.current.disconnect();
    };
  }, []);

  const handleTap = () => {
    playClickSound();
    if (navigator.vibrate) navigator.vibrate(25);

    const nextCount = count + 1;
    const nextTotal = totalCount + 1;
    setCount(nextCount);
    setTotalCount(nextTotal);
    localStorage.setItem("muslim_pro_total_tasbih", nextTotal.toString());

    setRipple(true);
    setTimeout(() => setRipple(false), 300);
  };

  const resetCounter = () => {
    setCount(0);
  };

  const progress = Math.min((count / selectedDhikr.target) * 100, 100);

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-4 py-24 text-white select-none">
      {/* خلفية الشلال المتحركة */}
      <div className="fixed inset-0 -z-20 bg-gradient-to-b from-slate-900 via-teal-950 to-emerald-950" />
      <div
        className="fixed inset-0 -z-10 opacity-35"
        style={{
          backgroundImage:
            "repeating-linear-gradient(180deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.02) 40px, transparent 80px)",
          backgroundSize: "100% 160px",
          animation: "waterfallFlow 2.2s linear infinite",
        }}
      />
      <style>{`
        @keyframes waterfallFlow {
          0% { background-position: 0 0; }
          100% { background-position: 0 160px; }
        }
      `}</style>

      {/* شريط التحكم العلوي */}
      <div className="w-full max-w-md flex items-center justify-between mb-6 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3">
        <button
          onClick={toggleWaterfallSound}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-sm font-bold transition"
        >
          {isWaterSoundOn ? <Volume2 size={18} className="text-emerald-300" /> : <VolumeX size={18} className="text-slate-300" />}
          <span>{isWaterSoundOn ? "صوت الشلال يعمل" : "تشغيل صوت الشلال"}</span>
        </button>

        <div className="text-xs text-emerald-200 font-bold">
          المجموع الكلي: <span className="text-base text-white">{totalCount}</span>
        </div>
      </div>

      {/* اختيار الذكر */}
      <div className="w-full max-w-md mb-6">
        <select
          value={selectedDhikr.id}
          onChange={(e) => {
            const found = DHIKR_LIST.find((d) => d.id === Number(e.target.value));
            if (found) {
              setSelectedDhikr(found);
              setCount(0);
            }
          }}
          className="w-full p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold text-center outline-none"
        >
          {DHIKR_LIST.map((item) => (
            <option key={item.id} value={item.id} className="bg-slate-900 text-white">
              {item.text}
            </option>
          ))}
        </select>
      </div>

      {/* نص الذكر */}
      <div className="w-full max-w-md text-center mb-8 px-4 py-6 rounded-3xl bg-white/10 backdrop-blur-lg border border-white/15 shadow-xl">
        <p className="text-2xl sm:text-3xl font-bold leading-relaxed text-emerald-50">
          {selectedDhikr.text}
        </p>
        <p className="text-xs text-emerald-300 mt-3 flex items-center justify-center gap-1">
          <Sparkles size={14} /> الهدف: {selectedDhikr.target} مرة
        </p>
      </div>

      {/* زر السبحة الدائري التفاعلي */}
      <div className="relative flex items-center justify-center mb-8">
        <button
          onClick={handleTap}
          className={`relative h-52 w-52 rounded-full bg-gradient-to-br from-emerald-400/30 to-teal-600/40 backdrop-blur-xl border-4 border-emerald-300/60 shadow-[0_0_50px_rgba(16,185,129,0.35)] flex flex-col items-center justify-center transition-transform duration-150 active:scale-95 ${
            ripple ? "scale-105 ring-8 ring-emerald-400/20" : ""
          }`}
        >
          <span className="text-6xl font-black tracking-tight text-white">{count}</span>
          <span className="text-sm text-emerald-200 mt-2 font-bold">اضغط للاستغفار</span>
        </button>
      </div>

      {/* شريط التقدم وزر التصفير */}
      <div className="w-full max-w-md flex items-center gap-3">
        <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <button
          onClick={resetCounter}
          title="تصفير العداد"
          className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition"
        >
          <RotateCcw size={18} />
        </button>
      </div>
    </div>
  );
}
