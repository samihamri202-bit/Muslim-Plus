"use client";

import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, RotateCcw, Sparkles, Award, CheckCircle2 } from "lucide-react";

const DHIKR_LIST = [
  {
    id: 1,
    text: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
    target: 100,
    reward: "تهانينا! لقد أتممت 100 استغفار. قال ﷺ: «طُوبَى لِمَنْ وَجَدَ فِي صَحِيفَتِهِ اسْتِغْفَارًا كَثِيرًا»، وهو سبب للمغفرة وتفريج الهموم والرزق."
  },
  {
    id: 2,
    text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
    target: 100,
    reward: "تهانينا! لقد كسبت بإذن الله (ألف حسنة) وحُطَّت خطاياك وإن كانت مثل زبد البحر؛ لقوله ﷺ: «من قال سبحان الله وبحمده في يوم مائة مرة حُطَّت خطاياه وإن كانت مثل زبد البحر»."
  },
  {
    id: 3,
    text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    target: 100,
    reward: "تهانينا! لقد أتممت 100 صلاة على النبي ﷺ. قال ﷺ: «مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا»، أي كسبت ألف صلاة من الله ومُحيت عنك ألف سيئة."
  },
  {
    id: 4,
    text: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",
    target: 33,
    reward: "تهانينا! لقد أتممت 33 تسبيحة. هذه الكلمات هي أحب الكلام إلى الله، وهي الباقيات الصالحات التي تملأ الميزان حسنات."
  },
];

// جعلناها 16 حبة كبيرة لكي تكون واضحة ومريحة للعين عند الدوران
const TOTAL_BEADS = 16;

export default function CircularTasbihWaterfall() {
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedDhikr, setSelectedDhikr] = useState(DHIKR_LIST[0]);
  const [isWaterOn, setIsWaterOn] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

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
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(580, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.32, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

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
    if (showCelebration) return;

    playBeadSound();
    if (navigator.vibrate) navigator.vibrate(25);

    const next = count + 1;
    const nextTotal = totalCount + 1;
    setCount(next);
    setTotalCount(nextTotal);
    localStorage.setItem("muslim_pro_tasbih_total", String(nextTotal));

    setPulse(true);
    setTimeout(() => setPulse(false), 160);

    // إظهار التهنئة عند الوصول إلى الهدف (100 أو 33)
    if (next === selectedDhikr.target) {
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setShowCelebration(true);
    }
  };

  const handleNextDhikr = () => {
    const currentIndex = DHIKR_LIST.findIndex((d) => d.id === selectedDhikr.id);
    const nextDhikr = DHIKR_LIST[(currentIndex + 1) % DHIKR_LIST.length];
    setSelectedDhikr(nextDhikr);
    setCount(0);
    setShowCelebration(false);
  };

  const activeBeadIndex = count % TOTAL_BEADS;
  const rotationAngle = count * (360 / TOTAL_BEADS);

  return (
    <div dir="rtl" className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-4 py-20 text-white select-none">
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
      <div className="w-full max-w-md flex items-center justify-between gap-3 mb-4 bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-3 shadow-lg">
        <button
          onClick={toggleWater}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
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
      <div className="w-full max-w-md mb-3">
        <select
          value={selectedDhikr.id}
          onChange={(e) => {
            const found = DHIKR_LIST.find((d) => d.id === Number(e.target.value));
            if (found) {
              setSelectedDhikr(found);
              setCount(0);
              setShowCelebration(false);
            }
          }}
          className="w-full p-3 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 text-white text-xs sm:text-sm font-bold text-center outline-none shadow cursor-pointer"
        >
          {DHIKR_LIST.map((d) => (
            <option key={d.id} value={d.id} className="bg-slate-900 text-white">
              {d.text}
            </option>
          ))}
        </select>
      </div>

      {/* بطاقة نص الذكر */}
      <div className="w-full max-w-md text-center mb-5 px-4 py-3.5 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-xl">
        <p className="text-base sm:text-xl font-extrabold leading-relaxed text-white">
          {selectedDhikr.text}
        </p>
        <p className="text-xs text-cyan-300 mt-1 flex items-center justify-center gap-1">
          <Sparkles size={13} /> الهدف: {selectedDhikr.target}
        </p>
      </div>

      {/* مجسم السبحة الدائرية المتحركة (16 حبة كبيرة تدور حول العداد) */}
      <div
        onClick={handleCount}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === " " && handleCount()}
        className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center cursor-pointer my-2 group"
      >
        {/* خيط الحلقة الدائرية */}
        <div className="absolute inset-5 rounded-full border-2 border-dashed border-cyan-300/35" />

        {/* حبات السبحة الكبيرة التي تدور مع الضغط */}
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
                  transform: `rotate(${angle}deg) translateY(-122px)`,
                }}
              >
                <div
                  className={`rounded-full transition-all duration-200 relative overflow-hidden ${
                    isCurrent
                      ? "w-9 h-9 bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#8A6208] shadow-[0_0_20px_#fcd34d] ring-2 ring-amber-200 scale-110"
                      : isPassed
                      ? "w-7 h-7 bg-gradient-to-br from-cyan-300 via-cyan-500 to-teal-800 shadow-[0_0_12px_#67e8f9]"
                      : "w-7 h-7 bg-gradient-to-br from-white/50 via-teal-600/50 to-slate-800/80 border border-white/25"
                  }`}
                >
                  {/* لمعة ثلاثية الأبعاد على كل خرزة */}
                  <div className="w-2.5 h-2.5 rounded-full bg-white/50 blur-[0.5px] m-1" />
                </div>
              </div>
            );
          })}
        </div>

        {/* الدائرة المركزية للضغط والعداد */}
        <div
          className={`relative z-10 w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-gradient-to-br from-cyan-500/25 via-teal-600/30 to-emerald-800/40 backdrop-blur-2xl border-2 border-cyan-300/50 shadow-[0_0_45px_rgba(34,211,238,0.25)] flex flex-col items-center justify-center transition-transform duration-150 active:scale-95 ${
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
      <div className="mt-5">
        <button
          onClick={() => { setCount(0); setShowCelebration(false); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold text-slate-200 transition cursor-pointer"
        >
          <RotateCcw size={16} />
          <span>تصفير العداد الحالي</span>
        </button>
      </div>

      {/* نافذة التهنئة والأجر عند إتمام 100 أو 33 تسبيحة */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#082f3a] to-[#04151f] border-2 border-[#D4AF37]/60 p-6 text-center shadow-2xl space-y-4">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#8A6208] flex items-center justify-center text-[#08080A] shadow-lg">
              <Award size={34} />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black">
              <CheckCircle2 size={14} />
              <span>أتممت {selectedDhikr.target} تسبيحة</span>
            </div>

            <h3 className="text-xl font-black text-[#F3E5AB]">
              تقبّل الله طاعتك!
            </h3>

            <p className="text-xs sm:text-sm text-cyan-100/90 leading-relaxed font-medium bg-white/5 p-3.5 rounded-2xl border border-white/10">
              {selectedDhikr.reward}
            </p>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => { setCount(0); setShowCelebration(false); }}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA7C11] text-[#08080A] font-black text-xs sm:text-sm shadow-lg cursor-pointer"
              >
                تسبيح جديد
              </button>
              <button
                onClick={handleNextDhikr}
                className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/15 transition cursor-pointer"
              >
                الذكر التالي
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
