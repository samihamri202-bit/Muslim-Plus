"use client";

import React, { useState, useEffect, useRef } from "react";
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

export default function TasmeePage() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hideAyah, setHideAyah] = useState<boolean>(true);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [matchedCount, setMatchedCount] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(false);
  const [spokenText, setSpokenText] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>("اضغط على الدائرة الذهبية وابدأ التسميع");
  const [score, setScore] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastErrorTimeRef = useRef<number>(0);

  // صوت تنبيه الخطأ البرمجي (Web Audio API بدون الحاجة لملف خارجي)
  const triggerErrorFeedback = () => {
    const now = Date.now();
    if (now - lastErrorTimeRef.current < 1800) return;
    lastErrorTimeRef.current = now;

    setHasError(true);
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([180, 80, 180]);
    }
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch {}

    setTimeout(() => setHasError(false), 1200);
  };

  useEffect(() => {
    const apiBase = atob("aHR0cHM6Ly9hcGkuYWxxdXJhbi5jbG91ZC92MQ==");
    fetch(`${apiBase}/surah`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.data) setSurahs(data.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setCurrentIndex(0);
    setMatchedCount(0);
    setSpokenText("");
    setScore(0);
    setHasError(false);
    setStatusMessage("اضغط على الدائرة الذهبية وابدأ التسميع");

    const apiBase = atob("aHR0cHM6Ly9hcGkuYWxxdXJhbi5jbG91ZC92MQ==");
    fetch(`${apiBase}/surah/${selectedSurah}/ar.alafasy`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.data?.ayahs) setAyahs(data.data.ayahs);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedSurah]);

  const currentAyah = ayahs[currentIndex];
  const originalWords = currentAyah ? currentAyah.text.split(" ").filter(Boolean) : [];
  const normalizedWords = originalWords.map((w) => normalizeArabic(w));

  const evaluateSpeech = (transcript: string) => {
    if (!currentAyah || normalizedWords.length === 0) return;
    const spokenWords = normalizeArabic(transcript).split(" ").filter(Boolean);
    if (spokenWords.length === 0) return;

    let currentMatch = 0;
    for (let i = 0; i < normalizedWords.length; i++) {
      const targetWord = normalizedWords[i];
      if (spokenWords.includes(targetWord)) {
        currentMatch = i + 1;
      } else if (i >= currentMatch) {
        break;
      }
    }

    if (currentMatch > matchedCount) {
      setMatchedCount(currentMatch);
      setHasError(false);
      setStatusMessage("ممتاز! واصل التلاوة...");
    } else if (spokenWords.length > matchedCount + 1) {
      triggerErrorFeedback();
      setStatusMessage("تنبيه: يوجد خطأ في الكلمة المظللة بالأحمر");
    }

    if (currentMatch >= normalizedWords.length) {
      setScore((prev) => prev + 1);
      setStatusMessage("أحسنت! أتممت الآية بإتقان، انتقلنا للتالية");
      setTimeout(() => {
        setMatchedCount(0);
        setSpokenText("");
        if (currentIndex + 1 < ayahs.length) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          setStatusMessage("مبارك! أتممت تسميع السورة كاملة بنجاح");
          stopListening();
        }
      }, 900);
    }
  };
  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusMessage("متصفحك لا يدعم التعرف الصوتي، استخدم Chrome أو Safari الحديث");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "ar-SA";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setHasError(false);
      setStatusMessage("المُحفّظ الذكي يستمع لتلاوتك الآن...");
    };

    recognition.onresult = (event: any) => {
      let fullTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript + " ";
      }
      setSpokenText(fullTranscript);
      evaluateSpeech(fullTranscript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setStatusMessage("يرجى السماح للمتصفح باستخدام الميكروفون");
    };

    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setIsListening(false);
  };

  const playHintAudio = () => {
    if (!currentAyah || !audioRef.current) return;
    audioRef.current.src = currentAyah.audio;
    audioRef.current.play().catch(() => {});
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#08080A] text-white px-4 py-8 font-sans">
      <audio ref={audioRef} playsInline />
      <div className="max-w-3xl mx-auto space-y-6">
        {/* رأس الصفحة */}
        <header className="rounded-3xl bg-[#111115] border border-[#D4AF37]/30 p-6 text-center shadow-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F3E5AB] text-xs font-bold mb-2">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <span>المُحفّظ الذكي التفاعلي</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#F3E5AB]">التسميع الذكي بالصوت</h1>
        </header>

        {/* شريط اختيار السورة وإخفاء الآية */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#111115] p-4 rounded-2xl border border-white/10">
          <select
            value={selectedSurah}
            onChange={(e) => setSelectedSurah(Number(e.target.value))}
            className="sm:col-span-2 p-3 rounded-xl bg-black border border-[#D4AF37]/40 text-[#F3E5AB] font-bold text-sm outline-none"
          >
            {surahs.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.name} ({s.numberOfAyahs} آية)
              </option>
            ))}
          </select>

          <button
            onClick={() => setHideAyah(!hideAyah)}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer"
          >
            {hideAyah ? <Eye className="w-4 h-4 text-[#D4AF37]" /> : <EyeOff className="w-4 h-4 text-[#D4AF37]" />}
            <span>{hideAyah ? "إظهار الآية كاملة" : "إخفاء ما لم يُقرأ"}</span>
          </button>
        </div>

        {/* بطاقة عرض الآية وتلوينها كلمة بكلمة */}
        <div
          className={`rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl border transition-all duration-300 ${
            hasError
              ? "bg-rose-950/40 border-rose-500 shadow-[0_0_35px_rgba(244,63,94,0.4)]"
              : "bg-gradient-to-b from-[#14141A] to-[#0C0C0F] border-[#D4AF37]/35"
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-[#D4AF37] font-bold">
              <BookOpen className="w-4 h-4" />
              الآية {currentIndex + 1} من {ayahs.length}
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <Award className="w-4 h-4" />
              الآيات المتقنة: {score}
            </span>
          </div>

          {loading ? (
            <p className="py-10 text-gray-400">جاري تحميل السورة...</p>
          ) : (
            <div className="py-6 px-4 rounded-2xl bg-black/60 border border-white/10 min-h-[140px] flex flex-wrap items-center justify-center gap-2 leading-loose font-serif text-2xl sm:text-3xl">
              {originalWords.map((word, idx) => {
                const isMatched = idx < matchedCount;
                const isCurrentError = hasError && idx === matchedCount;
                return (
                  <span
                    key={idx}
                    className={`px-1.5 py-0.5 rounded-lg transition-all duration-300 ${
                      isMatched
                        ? "text-emerald-400 bg-emerald-500/15 font-bold scale-105"
                        : isCurrentError
                        ? "text-rose-400 bg-rose-500/25 underline decoration-rose-500 animate-bounce"
                        : hideAyah
                        ? "blur-md text-gray-600 select-none"
                        : "text-[#F3E5AB]/70"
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
            <span className={hasError ? "text-rose-400" : "text-[#F3E5AB]"}>{statusMessage}</span>
          </div>

          {/* دائرة الاستماع النابضة بالموجات الصوتية */}
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative flex items-center justify-center">
              {isListening && (
                <>
                  <span className="absolute w-28 h-28 rounded-full bg-[#D4AF37]/20 animate-ping" />
                  <span className="absolute w-24 h-24 rounded-full border-2 border-[#D4AF37]/50 animate-pulse" />
                </>
              )}
              <button
                onClick={isListening ? stopListening : startListening}
                aria-label="بدء أو إيقاف التسميع"
                className={`relative z-10 w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 cursor-pointer ${
                  isListening
                    ? "bg-gradient-to-br from-emerald-500 to-emerald-700 text-white scale-110 shadow-[0_0_35px_rgba(16,185,129,0.6)]"
                    : "bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] text-black hover:scale-105 shadow-[0_0_25px_rgba(212,175,55,0.5)]"
                }`}
              >
                {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              </button>
            </div>

            {/* أشرطة موجات الصوت المتحركة */}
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
            <p className="text-[11px] text-gray-400 bg-white/5 py-2 px-3 rounded-xl">
              تلاوتك المسموعة: <span className="text-white">{spokenText}</span>
            </p>
          )}

          {/* أزرار مساعدة سفلية */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={playHintAudio}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#D4AF37]" />
              <span>استماع للآية</span>
            </button>

            <button
              onClick={() => {
                setCurrentIndex(0);
                setMatchedCount(0);
                setScore(0);
                setSpokenText("");
                setHasError(false);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-gray-300" />
              <span>إعادة السورة</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
