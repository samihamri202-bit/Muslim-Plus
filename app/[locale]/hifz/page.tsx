"use client";

import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Eye, EyeOff, CheckCircle2, AlertCircle, RotateCcw } from "lucide-react";

interface Surah {
  number: number;
  name: string;
  numberOfAyahs: number;
}

interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
}

export default function HifzPage() {
  const API = "https://" + "api.alquran.cloud/v1";

  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [currentAyahIndex, setCurrentAyahIndex] = useState<number>(0);
  const [hideText, setHideText] = useState<boolean>(true);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [spokenText, setSpokenText] = useState<string>("");
  const [feedback, setFeedback] = useState<{ status: "idle" | "success" | "retry"; message: string }>({
    status: "idle",
    message: "",
  });

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    fetch(`${API}/surah`)
      .then((res) => res.json())
      .then((data) => {
        if (data.data) setSurahs(data.data);
      })
      .catch(() => {});
  }, [API]);

  useEffect(() => {
    fetch(`${API}/surah/${selectedSurah}/quran-simple-clean`)
      .then((res) => res.json())
      .then((data) => {
        if (data.data && data.data.ayahs) {
          setAyahs(data.data.ayahs);
          setCurrentAyahIndex(0);
          setSpokenText("");
          setFeedback({ status: "idle", message: "" });
        }
      })
      .catch(() => {});
  }, [selectedSurah, API]);

  const normalizeArabic = (text: string) => {
    return text
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[^\u0621-\u064A\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setFeedback({
        status: "retry",
        message: "متصفحك لا يدعم التعرف على الصوت، يُرجى استخدام متصفح Chrome.",
      });
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "ar-SA";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setSpokenText("");
      setFeedback({ status: "idle", message: "جاري الاستماع لتلاوتك..." });
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSpokenText(transcript);
      verifyRecitation(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setFeedback({ status: "retry", message: "لم يتم التقاط الصوت بوضوح، حاول مجدداً." });
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const verifyRecitation = (transcript: string) => {
    const currentAyah = ayahs[currentAyahIndex];
    if (!currentAyah) return;

    const targetClean = normalizeArabic(currentAyah.text);
    const spokenClean = normalizeArabic(transcript);

    const targetWords = targetClean.split(" ");
    const spokenWords = spokenClean.split(" ");
    let matched = 0;

    targetWords.forEach((word) => {
      if (spokenWords.includes(word)) matched++;
    });

    const accuracy = targetWords.length > 0 ? matched / targetWords.length : 0;

    if (accuracy >= 0.75) {
      setFeedback({
        status: "success",
        message: "أحسنت! تلاوة صحيحة وموفقة، انتقل للآية التالية.",
      });
      setHideText(false);
    } else {
      setFeedback({
        status: "retry",
        message: "يوجد اختلاف بسيط في بعض الكلمات، راجع الآية وحاول مرة أخرى.",
      });
    }
  };

  const currentAyah = ayahs[currentAyahIndex];

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 max-w-3xl mx-auto text-slate-900 dark:text-slate-100">
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
            الحفظ والتسميع الذكي
          </h1>

          <select
            value={selectedSurah}
            onChange={(e) => setSelectedSurah(Number(e.target.value))}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
          >
            {surahs.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between text-sm font-bold text-slate-500 dark:text-slate-400 mb-4">
          <span>
            الآية {currentAyah ? currentAyah.numberInSurah : 1} من {ayahs.length}
          </span>
          <button
            onClick={() => setHideText(!hideText)}
            className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            {hideText ? <Eye size={16} /> : <EyeOff size={16} />}
            <span>{hideText ? "إظهار الآية للمراجعة" : "إخفاء الآية للتسميع"}</span>
          </button>
        </div>

        <div className="min-h-[140px] p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-center mb-6">
          {currentAyah ? (
            <p
              className={`text-2xl sm:text-3xl leading-loose font-serif transition-all duration-300 ${
                hideText ? "blur-md select-none opacity-40" : "blur-0 opacity-100"
              }`}
            >
              {currentAyah.text}
            </p>
          ) : (
            <p className="text-slate-400">جاري تحميل الآيات...</p>
          )}
        </div>

        <div className="flex flex-col items-center gap-3 mb-6">
          <button
            onClick={toggleListening}
            className={`h-20 w-20 rounded-full flex items-center justify-center text-white shadow-lg transition-all ${
              isListening
                ? "bg-red-500 animate-pulse scale-110 shadow-red-500/40"
                : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
            }`}
          >
            {isListening ? <MicOff size={32} /> : <Mic size={32} />}
          </button>
          <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
            {isListening ? "تكلّم الآن... اضغط للإيقاف" : "اضغط على الميكروفون وابدأ التسميع"}
          </span>
        </div>

        {spokenText && (
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 mb-4 text-center">
            <span className="text-xs text-slate-500 block mb-1">ما تم سماعه منك:</span>
            <p className="font-bold text-base">{spokenText}</p>
          </div>
        )}

        {feedback.status !== "idle" && (
          <div
            className={`p-4 rounded-xl flex items-center gap-3 text-sm font-bold mb-6 ${
              feedback.status === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                : "bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800"
            }`}
          >
            {feedback.status === "success" ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            disabled={currentAyahIndex === 0}
            onClick={() => {
              setCurrentAyahIndex((i) => Math.max(0, i - 1));
              setSpokenText("");
              setFeedback({ status: "idle", message: "" });
              setHideText(true);
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-sm disabled:opacity-40"
          >
            الآية السابقة
          </button>

          <button
            onClick={() => {
              setSpokenText("");
              setFeedback({ status: "idle", message: "" });
            }}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="إعادة المحاولة"
          >
            <RotateCcw size={18} />
          </button>

          <button
            disabled={currentAyahIndex >= ayahs.length - 1}
            onClick={() => {
              setCurrentAyahIndex((i) => Math.min(ayahs.length - 1, i + 1));
              setSpokenText("");
              setFeedback({ status: "idle", message: "" });
              setHideText(true);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-sm disabled:opacity-40"
          >
            الآية التالية
          </button>
        </div>
      </div>
    </div>
  );
}
