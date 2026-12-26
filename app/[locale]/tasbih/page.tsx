"use client";

import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, RotateCcw, Sparkles, Award, X, ArrowLeft, Sun } from "lucide-react";

const DHIKR_LIST = [
  {
    id: 1,
    text: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
    meaning: "طلب المغفرة من الله والرجوع إليه بقلب خاشع",
    target: 100,
    reward: "تهانينا! أتممت 100 استغفار. قال ﷺ: «طُوبَى لِمَنْ وَجَدَ فِي صَحِيفَتِهِ اسْتِغْفَارًا كَثِيرًا»، وهو سبب للمغفرة وتفريج الهموم والرزق."
  },
  {
    id: 2,
    text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
    meaning: "تنزيه الله عن كل نقص والثناء عليه بجميل صفاته",
    target: 100,
    reward: "تهانينا! كسبت بإذن الله (ألف حسنة) وحُطَّت خطاياك وإن كانت مثل زبد البحر؛ لقوله ﷺ: «من قال سبحان الله وبحمده في يوم مائة مرة حُطَّت خطاياه وإن كانت مثل زبد البحر»."
  },
  {
    id: 3,
    text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    meaning: "الثناء على النبي ﷺ وطلب الرحمة والبركة له",
    target: 100,
    reward: "تهانينا! أتممت 100 صلاة على النبي ﷺ. قال ﷺ: «مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا»، أي كسبت ألف صلاة من الله ومُحيت عنك ألف سيئة."
  },
  {
    id: 4,
    text: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",
    meaning: "الباقيات الصالحات وأحب الكلام إلى الله تعالى",
    target: 33,
    reward: "تهانينا! أتممت 33 تسبيحة. هذه الكلمات هي أحب الكلام إلى الله، وهي الباقيات الصالحات التي تملأ الميزان حسنات."
  },
];

const AMBIENT_SOUNDS = [
  { id: "none", name: "🔇 بدون صوت خلفية" },
  { id: "waterfall", name: "💧 شلال هادئ" },
  { id: "rain", name: "🌧️ مطر دافئ" },
  { id: "breeze", name: "🍃 نسيم الضحى" },
  { id: "waves", name: "🌊 أمواج هادئة" },
];

const TOTAL_BEADS = 12;

export default function CircularTasbihWaterfall() {
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedDhikr, setSelectedDhikr] = useState(DHIKR_LIST[0]);
  const [soundType, setSoundType] = useState("none");
  const [pulse, setPulse] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("muslim_pro_tasbih_total");
    if (saved) setTotalCount(parseInt(saved, 10));
  }, []);

  // صوت نقرة الكرية الخشبية الفاخرة
  const playBeadSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.055);

      gain.gain.setValueAtTime(0.35, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.055);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch {}
  };

  // تشغيل الأصوات الطبيعية المتنوعة للتركيز
  const changeAmbientSound = (newType: string) => {
    setSoundType(newType);

    // إيقاف الصوت السابق إن وجد
    if (ambientSourceRef.current) {
      try { ambientSourceRef.current.stop(); } catch {}
      ambientSourceRef.current.disconnect();
      ambientSourceRef.current = null;
    }
    if (ambientGainRef.current) {
      ambientGainRef.current.disconnect();
      ambientGainRef.current = null;
    }

    if (newType === "none") return;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const bufferSize = 4 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (newType === "rain") {
          // صوت مطر ناعم
          data[i] = (lastOut + 0.06 * white) / 1.06;
          lastOut = data[i];
          data[i] *= 1.1;
        } else if (newType === "waves") {
          // صوت أمواج متدرجة
          const waveMod = 0.5 + 0.5 * Math.sin((i / ctx.sampleRate) * 0.7);
          data[i] = ((lastOut + 0.02 * white) / 1.02) * waveMod * 2.2;
          lastOut = data[i];
        } else if (newType === "breeze") {
          // نسيم الضحى الخفيف
          const breezeMod = 0.6 + 0.4 * Math.sin((i / ctx.sampleRate) * 0.4);
          data[i] = ((lastOut + 0.015 * white) / 1.015) * breezeMod * 1.8;
          lastOut = data[i];
        } else {
          // شلال هادئ
          data[i] = (lastOut + 0.025 * white) / 1.025;
          lastOut = data[i];
          data[i] *= 1.6;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = newType === "rain" ? 750 : newType === "breeze" ? 280 : 420;

      const gain = ctx.createGain();
      gain.gain.value = newType === "rain" ? 0.12 : 0.16;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      ambientSourceRef.current = source;
      ambientGainRef.current = gain;
    } catch {}
  };

  useEffect(() => {
    return () => {
      if (ambientSourceRef.current) {
        try { ambientSourceRef.current.stop(); } catch {}
      }
      if (ambientGainRef.current) ambientGainRef.current.disconnect();
    };
  }, []);

  const handleCount = () => {
    playBeadSound();
    if (navigator.vibrate) navigator.vibrate(25);

    const next = count + 1;
    const nextTotal = totalCount + 1;
    setCount(next);
    setTotalCount(nextTotal);
    localStorage.setItem("muslim_pro_tasbih_total", String(nextTotal));

    setPulse(true);
    setTimeout(() => setPulse(false), 160);

    if (next === selectedDhikr.target) {
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setShowNotification(true);
    }
  };

  const handleNextDhikr = () => {
    const currentIndex = DHIKR_LIST.findIndex((d) => d.id === selectedDhikr.id);
    const nextDhikr = DHIKR_LIST[(currentIndex + 1) % DHIKR_LIST.length];
    setSelectedDhikr(nextDhikr);
    setCount(0);
    setShowNotification(false);
  };

  const activeBeadIndex = count % TOTAL_BEADS;
  const rotationAngle = count * (360 / TOTAL_BEADS);

  return (
    <div dir="rtl" className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-4 py-20 text-white select-none">
      {/* ── خلفية "نور الضحى" الملكية الهادئة (تدرج صباحي دافئ وناعم) ── */}
      <div className="fixed inset-0 -z-30 bg-[radial-gradient(circle_at_50%_15%,#2b4c59_0%,#122830_45%,#081216_100%)]" />

      {/* إشراقة شمس الضحى الذهبية الناعمة من الأعلى */}
      <div className="fixed -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[350px] sm:w-[800px] sm:h-[450px] rounded-full bg-gradient-to-b from-[#FFF3C4]/25 via-[#D4AF37]/15 to-transparent blur-[90px] -z-20 pointer-events-none" />

      {/* نقش هندسي إسلامي خفيف يلمع مع نور الضحى */}
      <div
        className="fixed inset-0 -z-20 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://w3.org fill='none' stroke='%23FFF3C4' stroke-width='1'%3E%3Cpath d='M40 0L51.7 28.3L80 40L51.7 51.7L40 80L28.3 51.7L0 40L28.3 28.3Z'/%3E%3Ccircle cx='40' cy='40' r='14'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: "80px 80px",
        }}
      />

      {/* ── إشعار التهنئة الذهبي الملكي في الجانب الأيمن ── */}
      {showNotification && (
        <div
          dir="rtl"
          className="fixed top-20 right-3 sm:right-6 z-50 w-[calc(100vw-24px)] max-w-sm sm:max-w-md rounded-2xl bg-gradient-to-br from-[#FFF3C4] via-[#E5C158] to-[#B8860B] border-2 border-[#FFF8DC] p-4 sm:p-5 text-[#141005] shadow-[0_20px_50px_rgba(212,175,55,0.45)] transition-all duration-300"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-[#141005] flex items-center justify-center text-[#F3E5AB] shadow-md">
                <Award size={22} />
              </div>
              <div>
                <span className="text-[11px] sm:text-xs font-extrabold text-[#3D2E08] block">
                  إنجاز رائع • أتممت {selectedDhikr.target} تسبيحة
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#141005]">
                  تقبّل الله طاعتك!
                </h3>
              </div>
            </div>

            <button
              onClick={() => setShowNotification(false)}
              aria-label="إغلاق الإشعار"
              className="p-1.5 rounded-lg bg-[#141005]/10 hover:bg-[#141005]/20 text-[#141005] transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <p className="mt-3 text-sm sm:text-base text-[#141005] leading-relaxed font-bold bg-white/40 p-3 rounded-xl border border-[#141005]/15">
            {selectedDhikr.reward}
          </p>
          <div className="mt-3.5 flex items-center justify-end gap-2">
            <button
              onClick={() => { setCount(0); setShowNotification(false); }}
              className="px-3.5 py-2 rounded-xl bg-[#141005]/15 hover:bg-[#141005]/25 text-xs sm:text-sm font-extrabold text-[#141005] transition cursor-pointer"
            >
              إعادة العداد
            </button>
            <button
              onClick={handleNextDhikr}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141005] hover:bg-[#2A220C] text-[#FFF3C4] text-xs sm:text-sm font-black shadow-md cursor-pointer"
            >
              <span>الذكر التالي</span>
              <ArrowLeft size={15} />
            </button>
          </div>
        </div>
      )}

      {/* الشريط العلوي: اختيار الصوت + الإجمالي */}
      <div className="w-full max-w-md flex items-center justify-between gap-3 mb-4 bg-black/45 backdrop-blur-xl border border-[#D4AF37]/35 rounded-2xl p-3 shadow-xl">
        <div className="flex items-center gap-2 flex-1">
          {soundType !== "none" ? (
            <Volume2 size={18} className="text-[#D4AF37] shrink-0" />
          ) : (
            <VolumeX size={18} className="text-slate-400 shrink-0" />
          )}
          <select
            value={soundType}
            onChange={(e) => changeAmbientSound(e.target.value)}
            className="w-full bg-transparent text-[#F3E5AB] text-xs sm:text-sm font-bold outline-none cursor-pointer"
          >
            {AMBIENT_SOUNDS.map((s) => (
              <option key={s.id} value={s.id} className="bg-[#0A0A0D] text-[#F3E5AB]">
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs sm:text-sm font-bold text-[#D4AF37] shrink-0 border-r border-[#D4AF37]/25 pr-3">
          الإجمالي: <span className="text-[#F3E5AB] text-base font-black">{totalCount}</span>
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
              setShowNotification(false);
            }
          }}
          className="w-full p-3 rounded-2xl bg-black/45 backdrop-blur-xl border border-[#D4AF37]/35 text-[#F3E5AB] text-xs sm:text-sm font-bold text-center outline-none shadow-lg cursor-pointer"
        >
          {DHIKR_LIST.map((d) => (
            <option key={d.id} value={d.id} className="bg-[#0A0A0D] text-[#F3E5AB]">
              {d.text}
            </option>
          ))}
        </select>
      </div>

      {/* بطاقة نص الذكر ومعناه للتدبر والتركيز */}
      <div className="w-full max-w-md text-center mb-4 px-4 py-4 rounded-3xl bg-black/45 backdrop-blur-xl border border-[#D4AF37]/35 shadow-2xl">
        <p className="text-base sm:text-xl font-extrabold leading-relaxed text-[#F3E5AB]">
          {selectedDhikr.text}
        </p>
        <p className="text-xs text-slate-300 mt-1.5 font-medium">
          {selectedDhikr.meaning}
        </p>
        <p className="text-xs text-[#D4AF37] mt-2 flex items-center justify-center gap-1 font-bold">
          <Sparkles size={13} /> الهدف: {selectedDhikr.target}
        </p>
      </div>

      {/* مجسم السبحة الحقيقية (كريات كبيرة يربط بينها خيط ذهبي وتدور مع الضغط) */}
      <div
        onClick={handleCount}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === " " && handleCount()}
        className="relative w-80 h-80 sm:w-96 sm:h-96 flex items-center justify-center cursor-pointer my-1 group"
      >
        {/* مجموعة الكريات والخيوط التي تدور معاً */}
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: `rotate(${rotationAngle}deg)` }}
        >
          {Array.from({ length: TOTAL_BEADS }).map((_, i) => {
            const angle = (i * 360) / TOTAL_BEADS;
            const threadAngle = angle + 180 / TOTAL_BEADS;
            const isPassed = i < activeBeadIndex;
            const isCurrent = i === activeBeadIndex;

            return (
              <div key={i}>
                {/* الخيط الذهبي الصغير الذي يربط بين كل كرية والتي تليها */}
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  style={{
                    transform: `rotate(${threadAngle}deg) translateY(-136px)`,
                  }}
                >
                  <div className="w-8 h-[3px] bg-gradient-to-r from-[#8A6208] via-[#F3E5AB] to-[#8A6208] rounded-full shadow-sm" />
                </div>

                {/* الكرية الكبيرة المجسمة */}
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
                  style={{
                    transform: `rotate(${angle}deg) translateY(-136px)`,
                  }}
                >
                  <div
                    className={`rounded-full transition-all duration-200 relative overflow-hidden ${
                      isCurrent
                        ? "w-12 h-12 bg-gradient-to-br from-[#FFF8DC] via-[#D4AF37] to-[#6E4E04] shadow-[0_6px_25px_rgba(212,175,55,0.95)] ring-2 ring-[#FFF3C4] scale-110"
                        : isPassed
                        ? "w-10 h-10 bg-gradient-to-br from-emerald-300 via-emerald-600 to-emerald-950 shadow-[0_4px_15px_rgba(16,185,129,0.65)] border border-emerald-300/60"
                        : "w-10 h-10 bg-gradient-to-br from-[#4A3B2C] via-[#261D15] to-[#0F0B08] shadow-[0_6px_14px_rgba(0,0,0,0.85)] border border-[#D4AF37]/45"
                    }`}
                  >
                    <div className="w-3.5 h-2 rounded-full bg-white/45 blur-[0.5px] m-1.5 -rotate-12" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* الدائرة المركزية للضغط والعداد */}
        <div
          className={`relative z-20 w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-black/55 backdrop-blur-2xl border-2 border-[#D4AF37]/65 shadow-[0_0_40px_rgba(212,175,55,0.28)] flex flex-col items-center justify-center transition-transform duration-150 active:scale-95 ${
            pulse ? "scale-105 border-[#FFF3C4] shadow-[0_0_50px_rgba(212,175,55,0.5)]" : "group-hover:scale-102"
          }`}
        >
          <span className="text-5xl sm:text-6xl font-black tracking-tight bg-gradient-to-b from-[#FFF3C4] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent drop-shadow">
            {count}
          </span>
          <span className="text-xs font-bold text-[#F3E5AB] mt-2">
            اضغط للتسبيح
          </span>
        </div>
      </div>

      {/* زر تصفير العداد */}
      <div className="mt-4">
        <button
          onClick={() => { setCount(0); setShowNotification(false); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-black/45 backdrop-blur-xl hover:bg-black/65 border border-[#D4AF37]/40 text-xs sm:text-sm font-bold text-[#F3E5AB] transition cursor-pointer shadow-lg"
        >
          <RotateCcw size={16} className="text-[#D4AF37]" />
          <span>تصفير العداد الحالي</span>
        </button>
      </div>
    </div>
  );
}


   
