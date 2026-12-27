"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  Mic, MicOff, Volume2, RotateCcw, Eye, EyeOff,
  Sparkles, BookOpen, Award, AlertCircle
} from "lucide-react";

interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  audio: string;
}

interface Surah {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
}

function normalizeArabic(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, "")
    .replace(/ـ/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\u0621-\u064A\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isSmartWordMatch(target: string, spoken: string): boolean {
  if (!target || !spoken) return false;
  if (target === spoken) return true;
  // تجاهل الألف الخنجرية غير المكتوبة في النطق الإملائي مثل الرحمن / الرحمان، العالمين / العلمين
  const stripAlef = (s: string) => s.replace(/ا/g, "");
  if (target.length >= 3 && stripAlef(target) === stripAlef(spoken)) return true;
  // السماح بفرق حرف واحد في الكلمات الطويلة (5 أحرف فأكثر) لتسهيل النطق
  if (target.length >= 5 && Math.abs(target.length - spoken.length) <= 1) {
    let diff = 0;
    const len = Math.min(target.length, spoken.length);
    for (let i = 0; i < len; i++) {
      if (target[i] !== spoken[i]) diff++;
    }
    if (diff <= 1) return true;
  }
  return false;
}

export default function TasmeePage() {
  const pathname = usePathname();
  const isEn = pathname?.startsWith("/en");

  const [surahs, setSurahs] = useState<Surah[]>([
    { number: 1, name: "سُورَةُ ٱلْفَاتِحَةِ", englishName: "Al-Fatihah", numberOfAyahs: 7 },
    { number: 112, name: "سُورَةُ الإِخْلَاصِ", englishName: "Al-Ikhlas", numberOfAyahs: 4 },
    { number: 113, name: "سُورَةُ الفَلَقِ", englishName: "Al-Falaq", numberOfAyahs: 5 },
    { number: 114, name: "سُورَةُ النَّاسِ", englishName: "An-Nas", numberOfAyahs: 6 },
  ]);
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hideAyah, setHideAyah] = useState<boolean>(true);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [matchedCount, setMatchedCount] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(false);
  const [spokenText, setSpokenText] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>(
    isEn ? "Tap the golden circle and start reciting" : "اضغط على الدائرة الذهبية وابدأ التسميع"
  );
  const [score, setScore] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastErrorTimeRef = useRef<number>(0);
  const matchedCountRef = useRef<number>(0);

  useEffect(() => {
    matchedCountRef.current = matchedCount;
  }, [matchedCount]);

  const triggerErrorFeedback = () => {
    const now = Date.now();
    if (now - lastErrorTimeRef.current < 2000) return;
    lastErrorTimeRef.current = now;

    setHasError(true);
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([120, 60, 120]);
    }
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(210, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(145, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.23);
    } catch {}

    setTimeout(() => setHasError(false), 1200);
  };
  useEffect(() => {
    const apiBase = atob("aHR0cHM6Ly9hcGkuYWxxdXJhbi5jbG91ZC92MQ==");
    fetch(`${apiBase}/surah`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.data && Array.isArray(data.data)) setSurahs(data.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setCurrentIndex(0);
    setMatchedCount(0);
    matchedCountRef.current = 0;
    setSpokenText("");
    setScore(0);
    setHasError(false);
    setStatusMessage(
      isEn ? "Tap the golden circle and start reciting" : "اضغط على الدائرة الذهبية وابدأ التسميع"
    );

    const apiBase = atob("aHR0cHM6Ly9hcGkuYWxxdXJhbi5jbG91ZC92MQ==");
    fetch(`${apiBase}/surah/${selectedSurah}/ar.alafasy`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.data?.ayahs) setAyahs(data.data.ayahs);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedSurah, isEn]);

  useEffect(() => {
    fetch("https://alquran.cloud")
      .then((res) => res.json())
      .then((data) => {
        if (data?.data && Array.isArray(data.data)) setSurahs(data.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setCurrentIndex(0);
    setMatchedCount(0);
    matchedCountRef.current = 0;
    setSpokenText("");
    setScore(0);
    setHasError(false);
    setStatusMessage(
      isEn ? "Tap the golden circle and start reciting" : "اضغط على الدائرة الذهبية وابدأ التسميع"
    );

    fetch(`https://alquran.cloud{selectedSurah}/ar.alafasy`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.data?.ayahs) setAyahs(data.data.ayahs);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedSurah, isEn]);

  const currentAyah = ayahs[currentIndex];
  const originalWords = currentAyah ? currentAyah.text.split(" ").filter(Boolean) : [];
  const normalizedWords = originalWords.map((w) => normalizeArabic(w));

  const evaluateSpeech = (transcript: string, isFinal: boolean) => {
    if (!currentAyah || normalizedWords.length === 0) return;
    const spokenWords = normalizeArabic(transcript).split(" ").filter(Boolean);
    if (spokenWords.length === 0) return;

    let currentMatch = matchedCountRef.current;
    for (const sWord of spokenWords) {
      if (currentMatch < normalizedWords.length && isSmartWordMatch(normalizedWords[currentMatch], sWord)) {
        currentMatch++;
      }
    }

    if (currentMatch > matchedCountRef.current) {
      matchedCountRef.current = currentMatch;
      setMatchedCount(currentMatch);
      setHasError(false);
      setStatusMessage(isEn ? "Excellent! Keep reciting..." : "ممتاز! واصل التلاوة...");
    } else if (isFinal && spokenWords.length > 0 && currentMatch < normalizedWords.length) {
      triggerErrorFeedback();
      setStatusMessage(
        isEn ? "Alert: Please check the highlighted word in red" : "تنبيه: راجع الكلمة المظللة بالأحمر"
      );
    }

    if (currentMatch >= normalizedWords.length) {
      setScore((prev) => prev + 1);
      setStatusMessage(
        isEn ? "Well done! Moving to the next Ayah" : "أحسنت! أتممت الآية بإتقان، انتقلنا للتالية"
      );
      setTimeout(() => {
        setMatchedCount(0);
        matchedCountRef.current = 0;
        setSpokenText("");
        if (currentIndex + 1 < ayahs.length) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          setStatusMessage(
            isEn ? "MashaAllah! You completed the entire Surah!" : "مبارك! أتممت تسميع السورة كاملة بنجاح"
          );
          stopListening();
        }
      }, 750);
    }
  };
  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusMessage(
        isEn
          ? "Your browser does not support voice recognition. Please use Chrome or Safari."
          : "متصفحك لا يدعم التعرف الصوتي، استخدم Chrome أو Safari الحديث"
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "ar-SA";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setHasError(false);
      setStatusMessage(
        isEn ? "Smart Memorizer is listening now..." : "المُحفّظ الذكي يستمع لتلاوتك الآن..."
      );
    };

    recognition.onresult = (event: any) => {
      let latestTranscript = "";
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        latestTranscript += event.results[i][0].transcript + " ";
        if (event.results[i].isFinal) isFinal = true;
      }
      setSpokenText(latestTranscript.trim());
      evaluateSpeech(latestTranscript, isFinal);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setStatusMessage(
        isEn ? "Please allow microphone access in your browser" : "يرجى السماح للمتصفح باستخدام الميكروفون"
      );
    };

    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
    setIsListening(false);
  };

  const playHintAudio = () => {
    if (!currentAyah || !audioRef.current) return;
    audioRef.current.src = currentAyah.audio;
    audioRef.current.play().catch(() => {});
  };

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="relative min-h-screen overflow-hidden bg-[#060608] text-white px-4 py-16 sm:py-20 font-sans">
      {/* خلفية سوداء ملكية مع إضاءة ذهبية دافئة */}
      <div className="fixed inset-0 z-0 bg-[radial-gradient(circle_at_top,_#2E2208_0%,_#08080A_55%,_#030304_100%)] pointer-events-none" />

      {/* زخرفة إسلامية هندسية ذهبية واضحة 100% في أسفل وأطراف الشاشة */}
      <div
        className="fixed bottom-0 inset-x-0 h-80 z-0 opacity-65 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(212,175,55,0.35) 0px, rgba(212,175,55,0.35) 1.5px, transparent 1.5px, transparent 24px), repeating-linear-gradient(-45deg, rgba(212,175,55,0.35) 0px, rgba(212,175,55,0.35) 1.5px, transparent 1.5px, transparent 24px)",
          maskImage: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* شريط زخرفي ذهبي متوهج في أسفل الشاشة */}
      <div className="fixed bottom-0 inset-x-0 h-1.5 z-10 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent shadow-[0_0_25px_#D4AF37] pointer-events-none" />

      <audio ref={audioRef} playsInline />

      <div className="relative z-10 max-w-3xl mx-auto space-y-5 sm:space-y-6">
        {/* رأس الصفحة */}
        <header className="rounded-3xl bg-white/5 backdrop-blur-md border border-[#D4AF37]/35 p-5 sm:p-6 text-center shadow-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FFF3C4] text-xs font-bold mb-2">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <span>{isEn ? "Interactive Smart Memorizer" : "المُحفّظ الذكي التفاعلي"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#FFF3C4]">
            {isEn ? "Voice Quran Recitation" : "التسميع الذكي بالصوت"}
          </h1>
        </header>

        {/* شريط اختيار السورة وإخفاء الآية */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white/5 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-[#D4AF37]/25 shadow-xl">
          <select
            value={selectedSurah}
            onChange={(e) => setSelectedSurah(Number(e.target.value))}
            className="sm:col-span-2 p-3 rounded-xl bg-[#0B0B0E] border border-[#D4AF37]/40 text-[#FFF3C4] font-bold text-sm outline-none cursor-pointer"
          >
            {surahs.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {isEn ? s.englishName : s.name} ({s.numberOfAyahs} {isEn ? "Ayahs" : "آية"})
              </option>
            ))}
          </select>

          <button
            onClick={() => setHideAyah(!hideAyah)}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-[#D4AF37]/30 text-xs font-bold text-[#FFF3C4] cursor-pointer transition"
          >
            {hideAyah ? <Eye className="w-4 h-4 text-[#D4AF37]" /> : <EyeOff className="w-4 h-4 text-[#D4AF37]" />}
            <span>
              {hideAyah
                ? isEn ? "Show Full Ayah" : "إظهار الآية كاملة"
                : isEn ? "Hide Unread Words" : "إخفاء ما لم يُقرأ"}
            </span>
          </button>
        </div>

        {/* بطاقة عرض الآية وتلوينها كلمة بكلمة */}
        <div
          className={`rounded-3xl p-5 sm:p-8 text-center space-y-5 shadow-2xl border backdrop-blur-md transition-all duration-300 ${
            hasError
              ? "bg-rose-950/50 border-rose-500 shadow-[0_0_35px_rgba(244,63,94,0.45)]"
              : "bg-white/5 border-[#D4AF37]/35"
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-[#D4AF37] font-bold">
              <BookOpen className="w-4 h-4" />
              {isEn ? `Ayah ${currentIndex + 1} of ${ayahs.length}` : `الآية ${currentIndex + 1} من ${ayahs.length}`}
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <Award className="w-4 h-4" />
              {isEn ? `Mastered: ${score}` : `الآيات المتقنة: ${score}`}
            </span>
          </div>

          {loading ? (
            <p className="py-10 text-[#FFF3C4]/80 font-bold animate-pulse">
              {isEn ? "Loading Surah..." : "جاري تحميل السورة..."}
            </p>
          ) : (
            <div dir="rtl" className="py-6 px-4 rounded-2xl bg-black/55 border border-[#D4AF37]/20 min-h-[140px] flex flex-wrap items-center justify-center gap-2.5 leading-loose font-serif text-2xl sm:text-3xl">
              {originalWords.map((word, idx) => {
                const isMatched = idx < matchedCount;
                const isCurrentError = hasError && idx === matchedCount;
                return (
                  <span
                    key={idx}
                    className={`px-2 py-0.5 rounded-xl transition-all duration-300 ${
                      isMatched
                        ? "text-emerald-400 bg-emerald-500/20 font-bold scale-105 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                        : isCurrentError
                        ? "text-rose-400 bg-rose-500/25 underline decoration-rose-500 animate-bounce font-bold"
                        : hideAyah
                        ? "blur-md text-gray-600 select-none"
                        : "text-[#FFF3C4]/80"
                    }`}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          )}

          {/* رسالة الحالة */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold">
            {hasError && <AlertCircle className="w-4 h-4 text-rose-400" />}
            <span className={hasError ? "text-rose-400" : "text-[#FFF3C4]"}>{statusMessage}</span>
          </div>

          {/* دائرة الاستماع النابضة بالموجات الصوتية */}
          <div className="flex flex-col items-center justify-center py-3">
            <div className="relative flex items-center justify-center">
              {isListening && (
                <>
                  <span className="absolute w-28 h-28 rounded-full bg-[#D4AF37]/25 animate-ping" />
                  <span className="absolute w-24 h-24 rounded-full border-2 border-[#D4AF37]/60 animate-pulse" />
                </>
              )}
              <button
                onClick={isListening ? stopListening : startListening}
                aria-label="Start or Stop Recitation"
                className={`relative z-10 w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 cursor-pointer ${
                  isListening
                    ? "bg-gradient-to-br from-emerald-500 to-emerald-700 text-white scale-110 shadow-[0_0_35px_rgba(16,185,129,0.6)]"
                    : "bg-gradient-to-br from-[#FFF3C4] via-[#D4AF37] to-[#AA7C11] text-black hover:scale-105 shadow-[0_0_25px_rgba(212,175,55,0.55)]"
                }`}
              >
                {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              </button>
            </div>

            {isListening && (
              <div className="flex items-end justify-center gap-1 h-6 mt-4">
                {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((bar, i) => (
                  <span
                    key={i}
                    style={{ animationDelay: `${i * 0.12}s` }}
                    className="w-1.5 bg-gradient-to-t from-[#D4AF37] to-emerald-400 rounded-full animate-bounce h-5"
                  />
                ))}
              </div>
            )}
          </div>

          {spokenText && (
            <p className="text-xs text-white/75 bg-black/40 border border-white/10 py-2 px-3 rounded-xl">
              {isEn ? "Heard:" : "تلاوتك المسموعة:"} <span className="text-white font-bold">{spokenText}</span>
            </p>
          )}

          {/* أزرار مساعدة سفلية */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={playHintAudio}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#D4AF37]/30 text-xs font-bold text-[#FFF3C4] cursor-pointer transition"
            >
              <Volume2 className="w-4 h-4 text-[#D4AF37]" />
              <span>{isEn ? "Listen to Ayah" : "استماع للآية"}</span>
            </button>

            <button
              onClick={() => {
                setCurrentIndex(0);
                setMatchedCount(0);
                matchedCountRef.current = 0;
                setScore(0);
                setSpokenText("");
                setHasError(false);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#D4AF37]/30 text-xs font-bold text-white cursor-pointer transition"
            >
              <RotateCcw className="w-4 h-4 text-gray-300" />
              <span>{isEn ? "Restart Surah" : "إعادة السورة"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

