"use client";

import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, RotateCcw, Sparkles } from "lucide-react";

const DHIKR_LIST = [
  { id: 1, text: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ", target: 100 },
  { id: 2, text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ", target: 100 },
  { id: 3, text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", target: 100 },
  { id: 4, text: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ", target: 33 },
];

const TOTAL_BEADS = 33;

export default function CircularTasbihWaterfall() {
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedDhikr, setSelectedDhikr] = useState(DHIKR_LIST[0]);
  const [isWaterOn, setIsWaterOn] = useState(false);
  const [pulse, setPulse] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const waterGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("muslim_pro_tasbih_total");
    if (saved) setTotalCount(parseInt(saved, 10));
  }, []);

  const playBeadSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(750, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.055);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.055);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch {}
  };

  const toggleWater = () => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;

    if (isWaterOn) {
      if (waterGainRef.current) {
        waterGainRef.current.disconnect();
        waterGainRef.current = null;
      }
      setIsWaterOn(false);
    } else {
      const bufferSize = 2 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 1.6;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 400;

      const gain = ctx.createGain();
      gain.gain.value = 0.14;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      waterGainRef.current = gain;
      setIsWaterOn(true);
    }
  };

  useEffect(() => {
    return () => {
      if (waterGainRef.current) waterGainRef.current.disconnect();
    };
  }, []);

  const handleCount = () => {
    playBeadSound();
    if (navigator.vibrate) navigator.vibrate(20);

    const next = count + 1;
    const nextTotal = totalCount + 1;
    setCount(next);
    setTotalCount(nextTotal);
    localStorage.setItem("muslim_pro_tasbih_total", String(nextTotal));

    setPulse(true);
    setTimeout(() => setPulse(false), 160);
  };

  const activeBeadIndex = count % TOTAL_BEADS;
  const rotationAngle = (count * (360 / TOTAL_BEADS));

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-4 py-24 text-white select-none">
      {/* خلفية الشلال العصري المتحرك */}
      <div className="fixed inset-0 -z-30 bg-gradient-to-b from-[#04151f] via-[#082f3a] to-[#062229]" />
      
      {/* تيارات الشلال المنسابة */}
      <div
        className="fixed inset-0 -z-20 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(180deg, transparent 0%, rgba(56, 189, 248, 0.15) 50%, transparent 100%), repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 28px)",
          backgroundSize: "100% 220px, 100% 100%",
          animation: "waterfallStream 1.8s linear infinite",
        }}
      />

      {/* ضباب ورذاذ أسفل الشلال */}
      <div className="fixed bottom-0 left-0 right-0 h-56 -z-10 bg-gradient-to-t from-cyan-400/20 via-teal-500/5 to-transparent blur-2xl pointer-events-none" />

      <style>{`
        @keyframes waterfallStream {
          0% { background-position: 0 0, 0 0; }
          100% { background-position: 0 220px, 0 0; }
        }
      `}</style>

      {/* الشريط العلوي */}
      <div className="w-full max-w-md flex items-center justify-between gap-3 mb-5 bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-3 shadow-lg">
        <button
          onClick={toggleWater}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            isWaterOn
              ? "bg-cyan-500/30 text-cyan-200 border border-cyan-400/40"
              : "bg-white/10 text-slate-200 hover:bg-white/20"
          }`}
        >
          {isWaterOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          <span>{isWaterOn ? "صوت الشلال يعمل" : "تشغيل صوت الشلال"}</span>
        </button>

        <div className="text-xs sm:text-sm font-bold text-cyan-200">
          الإجمالي: <span className="text-white text-base font-black">{totalCount}</span>
        </div>
      </div>

      {/* اختيار الذكر */}
      <div className="w-full max-w-md mb-4">
        <select
          value={selectedDhikr.id}
          onChange={(e) => {
            const found = DHIKR_LIST.find((d) => d.id === Number(e.target.value));
            if (found) {
              setSelectedDhikr(found);
              setCount(0);
            }
          }}
          className="w-full p-3.5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 text-white font-bold text-center outline-none shadow"
        >
          {DHIKR_LIST.map((d) => (
            <option key={d.id} value={d.id} className="bg-slate-900 text-white">
              {d.text}
            </option>
          ))}
        </select>
      </div>

      {/* بطاقة نص الذكر */}
      <div className="w-full max-w-md text-center mb-6 px-5 py-4 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-xl">
        <p className="text-xl sm:text-2xl font-extrabold leading-relaxed text-white">
          {selectedDhikr.text}
        </p>
        <p className="text-xs text-cyan-300 mt-1.5 flex items-center justify-center gap-1">
          <Sparkles size={13} /> الهدف: {selectedDhikr.target}
        </p>
      </div>

      {/* مجسم السبحة الدائرية المتحركة (33 حبة حول العداد) */}
      <div
        onClick={handleCount}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === " " && handleCount()}
        className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center cursor-pointer my-2 group"
      >
        {/* خيط الحلقة الدائرية */}
        <div className="absolute inset-4 rounded-full border-2 border-dashed border-cyan-300/30" />

        {/* حبات السبحة الدائرية التي تدور مع الضغط */}
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: `rotate(${rotationAngle}deg)` }}
        >
          {Array.from({ length: TOTAL_BEADS }).map((_, i) => {
            const angle = (i * 360) / TOTAL_BEADS;
            const isPassed = i < activeBeadIndex;
            const isCurrent = i === activeBeadIndex;

            return (
              <div
                key={i}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  transform: `rotate(${angle}deg) translateY(-132px)`,
                }}
              >
                <div
                  className={`rounded-full transition-all duration-200 ${
                    isCurrent
                      ? "w-5 h-5 bg-amber-300 shadow-[0_0_16px_#fcd34d] scale-125"
                      : isPassed
                      ? "w-3.5 h-3.5 bg-cyan-300 shadow-[0_0_10px_#67e8f9]"
                      : "w-3 h-3 bg-white/30"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* الدائرة المركزية للضغط والعداد */}
        <div
          className={`relative z-10 w-44 h-44 sm:w-48 sm:h-48 rounded-full bg-gradient-to-br from-cyan-500/25 via-teal-600/30 to-emerald-800/40 backdrop-blur-2xl border-2 border-cyan-300/50 shadow-[0_0_45px_rgba(34,211,238,0.25)] flex flex-col items-center justify-center transition-transform duration-150 active:scale-95 ${
            pulse ? "scale-105 border-amber-300/80" : "group-hover:scale-102"
          }`}
        >
          <span className="text-5xl sm:text-6xl font-black tracking-tight text-white drop-shadow">
            {count}
          </span>
          <span className="text-xs font-bold text-cyan-200 mt-2">
            اضغط للتسبيح
          </span>
        </div>
      </div>

      {/* زر تصفير العداد */}
      <div className="mt-6">
        <button
          onClick={() => setCount(0)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold text-slate-200 transition"
        >
          <RotateCcw size={16} />
          <span>تصفير العداد الحالي</span>
        </button>
      </div>
    </div>
  );
}
