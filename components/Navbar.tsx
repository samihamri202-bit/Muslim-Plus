"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Play, Pause, RotateCcw, Eye, EyeOff, BookOpenCheck } from "lucide-react";
import { SURAH_LIST } from "@/lib/quranpedia";

interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  audio: string;
}

export default function TasmeePage() {
  const locale = useLocale();
  const isAr = locale === "ar";

  const [surahId, setSurahId] = useState(1);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(true);

  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(7);
  const [repeatCount, setRepeatCount] = useState(3);

  const [currentAyahIndex, setCurrentAyahIndex] = useState(0);
  const [currentRepeat, setCurrentRepeat] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hideText, setHideText] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setLoading(true);
    setIsPlaying(false);
    fetch(`https://alquran.cloud{surahId}/ar.alafasy`)
      .then((res) => res.json())
      .then((data) => {
        const list: Ayah[] = data.data.ayahs;
        setAyahs(list);
        setFromAyah(1);
        setToAyah(Math.min(5, list.length));
        setCurrentAyahIndex(0);
        setCurrentRepeat(1);
        setLoading(false);
      });
  }, [surahId]);

  const selectedAyahs = ayahs.slice(fromAyah - 1, toAyah);
  const activeAyah = selectedAyahs[currentAyahIndex];

  useEffect(() => {
    if (!audioRef.current || !activeAyah) return;
    audioRef.current.src = activeAyah.audio;
    if (isPlaying) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  }, [currentAyahIndex, activeAyah, isPlaying]);

  const handleEnded = () => {
    if (currentRepeat < repeatCount) {
      setCurrentRepeat((prev) => prev + 1);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else if (currentAyahIndex + 1 < selectedAyahs.length) {
      setCurrentRepeat(1);
      setCurrentAyahIndex((prev) => prev + 1);
    } else {
      setIsPlaying(false);
      setCurrentRepeat(1);
      setCurrentAyahIndex(0);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <main className="min-h-screen px-4 py-12 mx-auto max-w-4xl">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 bg-amber-500/10 border border-amber-500/30 text-amber-400">
          <BookOpenCheck size={28} />
        </div>
        <h1 className="text-3xl md:text-5xl font-black bg-clip-text text-transparent mb-3">
          {isAr ? "مُعلّم الحفظ والتسميع الذكي" : "Smart Quran Memorization"}
        </h1>
        <p className="text-slate-400 text-sm md:text-base">
          {isAr
            ? "اختر السورة والآيات وعدد مرات التكرار للحفظ بالاستماع والقراءة"
            : "Select a Surah, Ayah range, and repeat count to memorize by listening & reading"}
        </p>
      </div>

      {/* إعدادات الحفظ */}
      <div className="bg-slate-900 rounded-3xl p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs text-amber-400 font-bold mb-2">
            {isAr ? "اختر السورة" : "Surah"}
          </label>
          <select
            value={surahId}
            onChange={(e) => setSurahId(Number(e.target.value))}
            className="w-full rounded-xl bg-black/60 border border-amber-500/30 p-3 text-sm text-white outline-none"
          >
            {SURAH_LIST.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}. {isAr ? s.ar : s.en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-amber-400 font-bold mb-2">
            {isAr ? "من الآية" : "From Ayah"}
          </label>
          <input
            type="number"
            min={1}
            max={ayahs.length || 1}
            value={fromAyah}
            onChange={(e) => {
              const val = Math.max(1, Number(e.target.value));
              setFromAyah(val);
              setCurrentAyahIndex(0);
              setCurrentRepeat(1);
            }}
            className="w-full rounded-xl bg-black/60 border border-amber-500/30 p-3 text-sm text-white outline-none"
          />
        </div>

        <div>
          <label className="block text-xs text-amber-400 font-bold mb-2">
            {isAr ? "إلى الآية" : "To Ayah"}
          </label>
          <input
            type="number"
            min={fromAyah}
            max={ayahs.length || 1}
            value={toAyah}
            onChange={(e) => {
              const val = Math.min(ayahs.length, Math.max(fromAyah, Number(e.target.value)));
              setToAyah(val);
              setCurrentAyahIndex(0);
              setCurrentRepeat(1);
            }}
            className="w-full rounded-xl bg-black/60 border border-amber-500/30 p-3 text-sm text-white outline-none"
          />
        </div>

        <div>
          <label className="block text-xs text-amber-400 font-bold mb-2">
            {isAr ? "تكرار كل آية" : "Repeat Each Ayah"}
          </label>
          <select
            value={repeatCount}
            onChange={(e) => {
              setRepeatCount(Number(e.target.value));
              setCurrentRepeat(1);
            }}
            className="w-full rounded-xl bg-black/60 border border-amber-500/30 p-3 text-sm text-white outline-none"
          >
            {[1, 2, 3, 5, 7, 10, 15, 20].map((n) => (
              <option key={n} value={n}>
                {n} {isAr ? "مرات" : "times"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* بطاقة عرض الآية والتكرار */}
      {loading ? (
        <div className="text-center py-20 text-amber-400 font-bold">
          {isAr ? "جاري تحميل الآيات..." : "Loading Ayahs..."}
        </div>
      ) : (
        activeAyah && (
          <div className="bg-slate-900 rounded-3xl p-8 text-center">
            <div className="flex items-center justify-between text-xs font-bold text-amber-400 mb-6">
              <span>
                {isAr
                  ? `الآية ${activeAyah.numberInSurah} من ${toAyah}`
                  : `Ayah ${activeAyah.numberInSurah} of ${toAyah}`}
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30">
                {isAr
                  ? `التكرار: ${currentRepeat} / ${repeatCount}`
                  : `Repeat: ${currentRepeat} / ${repeatCount}`}
              </span>
            </div>

            <p
              dir="rtl"
              className={`quran-text text-3xl md:text-4xl leading-loose my-8 transition-all duration-300 ${
                hideText ? "blur-md select-none opacity-40" : "text-white"
              }`}
            >
              {activeAyah.text} ﴿{activeAyah.numberInSurah}﴾
            </p>

            {/* أزرار التحكم */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
              <button
                onClick={togglePlay}
                className="bg-blue-600 px-8 py-3.5 rounded-2xl font-black flex items-center gap-2 cursor-pointer"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                {isPlaying
                  ? isAr ? "إيقاف مؤقت" : "Pause"
                  : isAr ? "ابدأ التلاوة والتكرار" : "Start Memorizing"}
              </button>

              <button
                onClick={() => {
                  setCurrentAyahIndex(0);
                  setCurrentRepeat(1);
                }}
                className="px-5 py-3.5 rounded-2xl border border-amber-500/40 text-amber-300 font-bold flex items-center gap-2 hover:bg-amber-500/10 cursor-pointer"
              >
                <RotateCcw size={18} />
                {isAr ? "إعادة من البداية" : "Restart"}
              </button>

              <button
                onClick={() => setHideText(!hideText)}
                className="px-5 py-3.5 rounded-2xl border border-amber-500/40 text-amber-300 font-bold flex items-center gap-2 hover:bg-amber-500/10 cursor-pointer"
              >
                {hideText ? <Eye size={18} /> : <EyeOff size={18} />}
                {hideText
                  ? isAr ? "إظهار الآية" : "Show Text"
                  : isAr ? "إخفاء للتسميع" : "Hide to Test"}
              </button>
            </div>

            <audio ref={audioRef} onEnded={handleEnded} className="hidden" />
          </div>
        )
      )}
    </main>
  );
}
