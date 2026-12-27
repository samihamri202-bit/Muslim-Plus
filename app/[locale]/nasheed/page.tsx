"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Play, Pause, SkipForward, SkipBack, Volume2, VolumeX,
  Music, Sparkles, Search, Repeat, Heart, Disc, Feather, Radio, LayoutGrid
} from "lucide-react";

interface Track {
  id: number;
  titleAr: string;
  titleEn: string;
  artistAr: string;
  artistEn: string;
  category: "takbirat" | "nasheed" | "qasaid";
  src: string;
  cover?: string;
  duration: string;
}

const DEFAULT_GOLD_BG = "/darkmoon_art-background-1431243.jpg";
const AUDIO_DIR = "/audio/"; // غيّرها إلى "/" إذا رفعت الملفات في مجلد public مباشرة

const TRACKS: Track[] = [
  // === 1. التكبيرات والتلبية ===
  {
    id: 1,
    titleAr: "تكبيرات العيد — هاشم السقاف",
    titleEn: "Eid Takbirat — Hashim Al-Saqqaf",
    artistAr: "هاشم السقاف",
    artistEn: "Hashim Al-Saqqaf",
    category: "takbirat",
    src: AUDIO_DIR + encodeURIComponent("تكبيرات العيد _هاشم السقاف_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:15",
  },
  {
    id: 2,
    titleAr: "تلبية الحج (لبيك اللهم لبيك) — هاشم السقاف",
    titleEn: "Hajj Talbiyah — Hashim Al-Saqqaf",
    artistAr: "هاشم السقاف",
    artistEn: "Hashim Al-Saqqaf",
    category: "takbirat",
    src: AUDIO_DIR + encodeURIComponent("تلبية الحج بصوت هاشم السقاف _ لبيك اللهم لبيك بصوت يلامس القلوب_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:50",
  },
  {
    id: 3,
    titleAr: "لبيك اللهم لبيك",
    titleEn: "Labbaik Allahuma Labbaik",
    artistAr: "تلبية الحرم",
    artistEn: "Haram Talbiyah",
    category: "takbirat",
    src: AUDIO_DIR + "labbaik_allahuma_la.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "03:00",
  },

  // === 2. الأناشيد الدينية ===
  {
    id: 4,
    titleAr: "إذا ما قال لي ربي أما استحييت تعصيني",
    titleEn: "Iza Ma Qala Li Rabbi",
    artistAr: "أناشيد مؤثرة",
    artistEn: "Spiritual Nasheed",
    category: "nasheed",
    src: AUDIO_DIR + "estahiit.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "04:10",
  },
  {
    id: 5,
    titleAr: "كنت ميتاً (النسخة الأصلية)",
    titleEn: "Kuntu Maytan (Original)",
    artistAr: "موسى العميرة (أبو علي)",
    artistEn: "Mosa Al-Amira (Abu Ali)",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("كنت ميتا (( النسخة الأصلية )) #موسى_العميرة #كنت_ميتا_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "02:34",
  },
  {
    id: 6,
    titleAr: "سأقبل يا خالقي من جديد",
    titleEn: "Sauqbilu Ya Khaliqi Min Jadeed",
    artistAr: "إسلام صبحي",
    artistEn: "Islam Sobhi",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("أنشودة - سأقبل يا خالقي من جديد - إسلام صبحي Nasheed - Sauqbilu Ya Khaliqi Min Jadeed_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:05",
  },
  {
    id: 7,
    titleAr: "فيّ حبٌ (دويتو)",
    titleEn: "Fiyya Hubbun (Duet)",
    artistAr: "عبدالله الجارالله وأحمد النفيس",
    artistEn: "Abdullah Al-Jarallah & Ahmed Al-Nufais",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("فيّ حبٌ __ عبدالله الجارالله - أحمد النفيس __ دويتو_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:20",
  },
  {
    id: 8,
    titleAr: "ليكن يومك لشعب ودادا",
    titleEn: "Liyakun Yawmuka",
    artistAr: "أحمد بوخاطر",
    artistEn: "Ahmed Bukhatir",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("ليكن يومك لشعب ودادا _ أحمد بوخاطر_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:40",
  },
  {
    id: 9,
    titleAr: "دربنا درب طويل",
    titleEn: "Darbuna Darbun Taweel",
    artistAr: "أناشيد إسلامية",
    artistEn: "Islamic Nasheed",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("Nasheed - Darbuna Darbun _ دربنا درب طويل _ ناشيد رآآئع - with English translation_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:55",
  },
  {
    id: 10,
    titleAr: "جادك الغيث (بدون موسيقى)",
    titleEn: "Jadaka Al-Ghaith (Vocals Only)",
    artistAr: "محمد بشير",
    artistEn: "Mohammad Bashir",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("جادك الغيث بدون موسيقى _ محمد بشير _ Mohammad Bashir _ Jadaka AlGhaith (Vocals Only)_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "05:10",
  },
  {
    id: 11,
    titleAr: "الله يعلم (Allahu Ya'lamu)",
    titleEn: "Allahu Ya'lamu",
    artistAr: "Hashnooor",
    artistEn: "Hashnooor",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("ALLAHU YA LAMU - الله يعلم _ Lyrics _ Hashnooor_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:45",
  },
  {
    id: 12,
    titleAr: "قالوا له خالفت أقوال الشيوخ",
    titleEn: "Qalu Lahu Khalafta",
    artistAr: "Nida Digital",
    artistEn: "Nida Digital",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("Nasheed_ Qalu Lahu Khalafta - قالوا له خالفت أقوال الشيوخ _ أنشودة جديدة - Nida Digital_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:15",
  },
  {
    id: 13,
    titleAr: "القول قول الصوارم",
    titleEn: "Al-Qawlu Qawlu Al-Sawarim",
    artistAr: "أناشيد حماسية",
    artistEn: "Islamic Nasheed",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("أنشودة القول قول الصوارم_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:30",
  },
  {
    id: 14,
    titleAr: "أصاحِ رويدك أقبل تعال",
    titleEn: "Asahi Ruwaydaka Aqbil Ta'al",
    artistAr: "أناشيد مؤثرة",
    artistEn: "Spiritual Nasheed",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("• نشيدٌ رائعٌ • أصاحِ رويدك أقبل تعال، أتيتك سعياً حثيث الرحال، أتذكر أيامنا والهدى ،_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:00",
  },
  {
    id: 15,
    titleAr: "رحلت إلى بحار العشق حلمي",
    titleEn: "Rahaltu Ila Bihar Al-Ishq",
    artistAr: "أناشيد روحانية",
    artistEn: "Spiritual Nasheed",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("رحلت اللى بحار العشق حلمي_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:50",
  },
  {
    id: 16,
    titleAr: "ربوع المجد",
    titleEn: "Rubu' Al-Majd",
    artistAr: "أناشيد إسلامية",
    artistEn: "Islamic Nasheed",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("ربوع المجد_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:20",
  },
  {
    id: 17,
    titleAr: "مختارات صوتية (01)",
    titleEn: "Selected Audio (01)",
    artistAr: "المكتبة الصوتية",
    artistEn: "Audio Library",
    category: "nasheed",
    src: AUDIO_DIR + "01.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "03:00",
  },

  // === 3. القصائد والشعر العربي ===
  {
    id: 18,
    titleAr: "هل تذكرون غريباً عاده شجن",
    titleEn: "Hal Tathkuruna Ghariban",
    artistAr: "أسامة الواعظ (ابن زيدون)",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("هل تذكرون غريبا عاده شجن _ ابن زيدون _ اسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:30",
  },
  {
    id: 19,
    titleAr: "سأحمل روحي على راحتي",
    titleEn: "Sa'ahmilu Ruhi Ala Rahati",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("سَأَحمِلُ روحي عَلى راحَتي🪶 أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:40",
  },
  {
    id: 20,
    titleAr: "رأيتُ الناسَ قد مالوا",
    titleEn: "Ra'aytu Al-Nasa Qad Malu",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("رأيتُ الناسَ قد مالوا _ أسامة الواعظ _128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:15",
  },
  {
    id: 21,
    titleAr: "بم التعلل؟ (قصيدة للمتنبي)",
    titleEn: "Bima Al-Ta'allul (Al-Mutanabbi)",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("بم التعلل؟ قصيدة للمتنبي بصوت_ أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:50",
  },
  {
    id: 22,
    titleAr: "ألا كل ماشية الخيزلى (القصيدة المقصورة)",
    titleEn: "Al-Qasida Al-Maqsura",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("ألا كل ماشية الخيزلى - القصيدة المقصورة للمتنبي بصوت أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "05:00",
  },
  {
    id: 23,
    titleAr: "تطاول ليلك بالأثمد (امرؤ القيس)",
    titleEn: "Tatawala Layluka (Imru' al-Qais)",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("تطاول ليلك بالأثمد _ امرؤ القيس _ أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:30",
  },
  {
    id: 24,
    titleAr: "نظم مثلث قطرب للبهنسي مع شرحه",
    titleEn: "Muthallath Qutrub",
    artistAr: "منظومات علمية",
    artistEn: "Arabic Poetry",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("نظم مثلث قطرب للبهنسي مع شرحه لابن زريق مسرعة_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "06:10",
  },
];
export default function NasheedPage() {
  const pathname = usePathname();
  const isEn = pathname?.startsWith("/en");

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [favorites, setFavorites] = useState<number[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  // حساب عدد الصوتيات في كل قسم تلقائياً
  const counts = {
    all: TRACKS.length,
    nasheed: TRACKS.filter((t) => t.category === "nasheed").length,
    qasaid: TRACKS.filter((t) => t.category === "qasaid").length,
    takbirat: TRACKS.filter((t) => t.category === "takbirat").length,
  };

  const filteredTracks = TRACKS.filter((track) => {
    const matchesCategory = selectedCategory === "all" || track.category === selectedCategory;
    const matchesSearch =
      track.titleAr.includes(searchQuery) ||
      track.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artistAr.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    if (audioRef.current) audioRef.current.loop = isLooping;
  }, [isLooping]);

  const playTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
    setTimeout(() => {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    }, 50);
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const playNext = () => playTrack((currentTrackIndex + 1) % TRACKS.length);
  const playPrev = () => playTrack((currentTrackIndex - 1 + TRACKS.length) % TRACKS.length);

  const toggleFavorite = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const CATEGORIES = [
    {
      id: "all",
      labelAr: "جميع الصوتيات",
      labelEn: "All Audios",
      subAr: "المكتبة الكاملة",
      subEn: "Full Library",
      icon: LayoutGrid,
      count: counts.all,
    },
    {
      id: "nasheed",
      labelAr: "الأناشيد الدينية",
      labelEn: "Islamic Nasheeds",
      subAr: "أناشيد مؤثرة وهادفة",
      subEn: "Spiritual Nasheeds",
      icon: Music,
      count: counts.nasheed,
    },
    {
      id: "qasaid",
      labelAr: "القصائد والشعر",
      labelEn: "Arabic Poems",
      subAr: "روائع الشعر العربي",
      subEn: "Classic Poetry",
      icon: Feather,
      count: counts.qasaid,
    },
    {
      id: "takbirat",
      labelAr: "التكبيرات والتلبية",
      labelEn: "Takbirat & Talbiyah",
      subAr: "أجواء الحرمين",
      subEn: "Haramain Vibes",
      icon: Radio,
      count: counts.takbirat,
    },
  ];

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="relative min-h-screen bg-[#070604] text-white px-4 pt-12 pb-44 font-sans overflow-x-hidden">
      {/* الخلفية الذهبية الملكية الكاملة مع شفافية تسمح برؤية الإطار المزخرف */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center opacity-45 pointer-events-none"
        style={{ backgroundImage: `url('${DEFAULT_GOLD_BG}')`, backgroundSize: "100% 100%" }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-black/65 via-black/45 to-black/80 pointer-events-none" />

      <audio
        ref={audioRef}
        src={currentTrack?.src}
        muted={isMuted}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => {
          if (!isLooping) playNext();
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto space-y-6">
        {/* منصة العرض الرئيسية مع الأسطوانة الذهبية الدوارة (Spinning CD) */}
        <section className="relative overflow-hidden rounded-3xl bg-black/40 backdrop-blur-xl border-2 border-[#D4AF37]/60 p-6 sm:p-8 shadow-[0_0_50px_rgba(212,175,55,0.25)]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* الأسطوانة الدوارة CD */}
            <div className="relative flex items-center justify-center shrink-0">
              <div
                className={`absolute w-44 h-44 rounded-full bg-[#D4AF37]/30 blur-2xl transition-opacity duration-700 ${
                  isPlaying ? "opacity-100 animate-pulse" : "opacity-20"
                }`}
              />

              <div
                onClick={togglePlayPause}
                className={`relative w-36 h-36 sm:w-44 sm:h-44 rounded-full p-2 bg-gradient-to-tr from-[#8A6208] via-[#FFD700] to-[#FFF3C4] shadow-[0_0_35px_rgba(212,175,55,0.5)] cursor-pointer transition-transform duration-500 hover:scale-105 ${
                  isPlaying ? "animate-[spin_8s_linear_infinite]" : ""
                }`}
              >
                <div
                  className="w-full h-full rounded-full bg-cover bg-center relative flex items-center justify-center overflow-hidden border-2 border-black/60"
                  style={{ backgroundImage: `url('${currentTrack?.cover || DEFAULT_GOLD_BG}')` }}
                >
                  <div className="absolute inset-0 bg-black/30" />
                  <div className="absolute inset-3 rounded-full border border-white/20" />
                  <div className="absolute inset-6 rounded-full border border-[#FFD700]/30" />

                  <div className="relative z-10 w-10 h-10 rounded-full bg-[#0B0904] border-2 border-[#FFD700] flex items-center justify-center shadow-inner">
                    <div className="w-3 h-3 rounded-full bg-[#FFD700]" />
                  </div>
                </div>
              </div>
            </div>

            {/* تفاصيل النشيد الحالي */}
            <div className="flex-1 text-center md:text-start space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#FFF3C4] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>{isEn ? "Islamic Audio Studio" : "المكتبة الصوتية الملكية"}</span>
              </div>

              <h1 className="text-xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FFF8DC] via-[#FFD700] to-[#D4AF37] leading-snug">
                {isEn ? currentTrack?.titleEn : currentTrack?.titleAr}
              </h1>

              <p className="text-sm text-[#FFF3C4]/80 font-medium flex items-center justify-center md:justify-start gap-2">
                <Disc className={`w-4 h-4 text-[#D4AF37] ${isPlaying ? "animate-spin" : ""}`} />
                <span>{isEn ? currentTrack?.artistEn : currentTrack?.artistAr}</span>
              </p>

              {/* موجات صوتية متحركة عند التشغيل */}
              <div className="flex items-end justify-center md:justify-start gap-1 h-6 pt-1">
                {[40, 85, 60, 100, 70, 90, 50, 80, 45].map((height, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: isPlaying ? `${height}%` : "20%",
                      animationDelay: `${idx * 0.1}s`,
                    }}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-[#AA7C11] to-[#FFF3C4] transition-all duration-300 ${
                      isPlaying ? "animate-bounce" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* بطاقات الأقسام الفاخرة (الأناشيد - القصائد - التكبيرات) */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => {
            const IconComponent = cat.icon;
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`relative overflow-hidden rounded-2xl p-4 text-start border backdrop-blur-xl transition-all duration-300 cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? "bg-gradient-to-br from-[#D4AF37]/35 via-[#8A6208]/30 to-black/60 border-[#FFD700] shadow-[0_0_25px_rgba(212,175,55,0.4)] scale-[1.03]"
                    : "bg-black/45 hover:bg-black/60 border-[#D4AF37]/30 hover:border-[#D4AF37]/60"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                      isSelected
                        ? "bg-gradient-to-br from-[#FFF3C4] to-[#D4AF37] text-black shadow-md"
                        : "bg-[#D4AF37]/15 text-[#FFD700] border border-[#D4AF37]/30"
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <span
                    className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-[#FFD700] text-black"
                        : "bg-white/10 text-[#FFF3C4]/80"
                    }`}
                  >
                    {cat.count}
                  </span>
                </div>

                <div>
                  <h2 className={`font-black text-sm sm:text-base ${isSelected ? "text-[#FFD700]" : "text-[#FFF8DC]"}`}>
                    {isEn ? cat.labelEn : cat.labelAr}
                  </h2>
                  <p className="text-[11px] text-[#FFF3C4]/65 mt-0.5">
                    {isEn ? cat.subEn : cat.subAr}
                  </p>
                </div>
              </button>
            );
          })}
        </section>

        {/* شريط البحث السريع */}
        <div className="relative bg-black/40 backdrop-blur-xl p-3 rounded-2xl border border-[#D4AF37]/35 shadow-xl">
          <Search className="w-4 h-4 text-[#D4AF37] absolute top-6 right-6" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? "Search in selected section..." : "ابحث بالاسم أو المنشد داخل هذا القسم..."}
            className="w-full py-2.5 pr-10 pl-4 rounded-xl bg-black/45 border border-[#D4AF37]/30 text-sm text-white placeholder-[#FFF3C4]/45 outline-none focus:border-[#FFD700]"
          />
        </div>

        {/* قائمة الصوتيات ببطاقات زجاجية شفافة وأسطوانة مصغرة */}
        <div className="space-y-3">
          {filteredTracks.map((track) => {
            const actualIndex = TRACKS.findIndex((t) => t.id === track.id);
            const isCurrent = actualIndex === currentTrackIndex;
            const isFav = favorites.includes(track.id);

            return (
              <div
                key={track.id}
                onClick={() => playTrack(actualIndex)}
                className={`group flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 cursor-pointer ${
                  isCurrent
                    ? "bg-[#D4AF37]/25 border-[#FFD700] shadow-[0_0_30px_rgba(212,175,55,0.3)] scale-[1.01]"
                    : "bg-black/40 hover:bg-black/55 border-[#D4AF37]/30"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`relative w-12 h-12 rounded-full p-0.5 bg-gradient-to-tr from-[#8A6208] to-[#FFD700] shrink-0 shadow-md ${
                      isCurrent && isPlaying ? "animate-[spin_6s_linear_infinite]" : ""
                    }`}
                  >
                    <div
                      className="w-full h-full rounded-full bg-cover bg-center flex items-center justify-center relative overflow-hidden"
                      style={{ backgroundImage: `url('${track.cover || DEFAULT_GOLD_BG}')` }}
                    >
                      <div className="absolute inset-0 bg-black/45" />
                      <div className="relative z-10 text-[#FFD700]">
                        {isCurrent && isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className={`font-bold text-sm sm:text-base ${isCurrent ? "text-[#FFD700]" : "text-[#FFF8DC]"}`}>
                      {isEn ? track.titleEn : track.titleAr}
                    </h3>
                    <p className="text-xs text-[#FFF3C4]/65 flex items-center gap-1.5 mt-0.5">
                      <Music className="w-3 h-3 text-[#D4AF37]" />
                      <span>{isEn ? track.artistEn : track.artistAr}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#FFF3C4]/80 font-mono bg-black/40 px-2.5 py-1 rounded-lg border border-[#D4AF37]/25">
                    {track.duration}
                  </span>
                  <button
                    onClick={(e) => toggleFavorite(track.id, e)}
                    className="p-2 rounded-full hover:bg-white/15 transition cursor-pointer"
                    aria-label="Favorite"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? "text-rose-500 fill-rose-500" : "text-[#FFF3C4]/50"}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* المشغل الصوتي الذهبي الزجاجي الثابت أسفل الشاشة */}
      {currentTrack && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-black/75 backdrop-blur-2xl border-t-2 border-[#D4AF37]/70 px-4 py-3.5 shadow-[0_-10px_40px_rgba(0,0,0,0.85)]">
          <div className="max-w-4xl mx-auto flex flex-col gap-2">
            {/* شريط التقدم الزمني */}
            <div className="flex items-center gap-3 text-[11px] text-[#FFF3C4] font-mono">
              <span>{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => {
                  const newTime = Number(e.target.value);
                  if (audioRef.current) audioRef.current.currentTime = newTime;
                  setCurrentTime(newTime);
                }}
                className="flex-1 accent-[#FFD700] h-1.5 bg-white/20 rounded-lg cursor-pointer"
              />
              <span>{formatTime(duration)}</span>
            </div>

            {/* أزرار التحكم واسم النشيد */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 truncate max-w-[45%]">
                <div
                  className={`w-9 h-9 rounded-full border border-[#FFD700] bg-cover bg-center shrink-0 ${
                    isPlaying ? "animate-[spin_6s_linear_infinite]" : ""
                  }`}
                  style={{ backgroundImage: `url('${currentTrack.cover || DEFAULT_GOLD_BG}')` }}
                />
                <div className="truncate">
                  <p className="text-xs sm:text-sm font-bold text-[#FFD700] truncate">
                    {isEn ? currentTrack.titleEn : currentTrack.titleAr}
                  </p>
                  <p className="text-[11px] text-[#FFF3C4]/65 truncate">
                    {isEn ? currentTrack.artistEn : currentTrack.artistAr}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-4">
                <button
                  onClick={() => setIsLooping(!isLooping)}
                  className={`p-2 rounded-full transition cursor-pointer ${
                    isLooping ? "text-[#FFD700] bg-[#D4AF37]/25" : "text-white/60 hover:text-white"
                  }`}
                  title={isEn ? "Repeat" : "تكرار"}
                >
                  <Repeat className="w-4 h-4" />
                </button>

                <button
                  onClick={isEn ? playPrev : playNext}
                  className="p-2 text-[#FFF3C4] hover:text-[#FFD700] cursor-pointer"
                  aria-label="Previous"
                >
                  {isEn ? <SkipBack className="w-5 h-5" /> : <SkipForward className="w-5 h-5" />}
                </button>

                <button
                  onClick={togglePlayPause}
                  className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FFF8DC] via-[#D4AF37] to-[#8A6208] text-black flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.6)] hover:scale-105 transition cursor-pointer"
                  aria-label="Play or Pause"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>

                <button
                  onClick={isEn ? playNext : playPrev}
                  className="p-2 text-[#FFF3C4] hover:text-[#FFD700] cursor-pointer"
                  aria-label="Next"
                >
                  {isEn ? <SkipForward className="w-5 h-5" /> : <SkipBack className="w-5 h-5" />}
                </button>

                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2 text-white/75 hover:text-[#FFD700] cursor-pointer"
                  aria-label="Mute"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
