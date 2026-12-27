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
const AUDIO_DIR = "/";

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

  // === 2. الأناشيد الدينية ===
  {
    id: 3,
    titleAr: "إذا ما قال لي ربي أما استحييت تعصيني",
    titleEn: "Iza Ma Qala Li Rabbi",
    artistAr: "النسخة الأصلية",
    artistEn: "Original Version",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("انشودة اذا ما قال لي ربي اما استحييت تعصيني ( الأصلية )_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:10",
  },
  {
    id: 4,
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
    id: 5,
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
    id: 6,
    titleAr: "نشيد يا عظيماً",
    titleEn: "Ya Adheeman",
    artistAr: "أحمد بوخاطر",
    artistEn: "Ahmed Bukhatir",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("Nasheed Ya Adheeman - Ahmed Bukhatir نشيد يا عظيما - أحمد بوخاطر - Arabic Music Video_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:30",
  },
  {
    id: 7,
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
    id: 8,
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
    id: 9,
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
    id: 10,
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
    id: 11,
    titleAr: "قُم فإن الله لا يرضى بأن تحيا ذليلا",
    titleEn: "Qum Fa Inna Allaha La Yarda",
    artistAr: "أناشيد حماسية",
    artistEn: "Islamic Nasheed",
    category: "nasheed",
    src: AUDIO_DIR + encodeURIComponent("نشّيد قُم فإنَ الَّله لا يرضى بأن تحيىٰ ذليلا_أناشيد-Anashed_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:45",
  },
  {
    id: 12,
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
    id: 13,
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
    id: 14,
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
    id: 17,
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
    id: 18,
    titleAr: "مختارات صوتية",
    titleEn: "Selected Audio",
    artistAr: "سامي للقرآن",
    artistEn: "SamiQuran",
    category: "nasheed",
    src: AUDIO_DIR + "a9.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "03:00",
  },

  // === 3. القصائد والشعر العربي ===
  {
    id: 19,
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
    id: 20,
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
    id: 21,
    titleAr: "فلما أنخنا ركزنا الرماح (قصيدة المتنبي)",
    titleEn: "Falamma Anakhna (Al-Mutanabbi)",
    artistAr: "روائع المتنبي",
    artistEn: "Al-Mutanabbi Poetry",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("فلما أنخنا ركزنا الرماح (قصيدة المتنبي)_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:50",
  },
  {
    id: 22,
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
    id: 23,
    titleAr: "رأيتُ الناسَ قد مالوا",
    titleEn: "Ra'aytu Al-Nasa Qad Malu",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("قصيدة رأيتُ الناسَ قد مالوا __ إلقاء _ أسامة الواعظ _128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:15",
  },
  {
    id: 24,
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
    id: 25,
    titleAr: "تطاول ليلك بالأثمد (امرؤ القيس)",
    titleEn: "Tatawala Layluka (Imru' al-Qais)",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: AUDIO_DIR + encodeURIComponent("تطاول ليلك بالأثمد _ امرؤ القيس _ أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:30",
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
    <div dir={isEn ? "ltr" : "rtl"} className="relative min-h-screen bg-[#080706] text-white px-4 pt-12 pb-44 font-sans overflow-x-hidden">
      {/* الخلفية واضحة وهادئة لتظهر من خلف البطاقات الزجاجية الشفافة */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center opacity-65 pointer-events-none"
        style={{ backgroundImage: `url('${DEFAULT_GOLD_BG}')`, backgroundSize: "100% 100%" }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-black/45 via-black/30 to-black/65 pointer-events-none" />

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
        {/* منصة العرض الرئيسية الشفافة مع الأسطوانة الدوارة */}
        <section className="relative overflow-hidden rounded-3xl bg-black/25 backdrop-blur-md border border-[#C5A059]/35 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* الأسطوانة الدوارة CD بلمسة ذهبية هادئة */}
            <div className="relative flex items-center justify-center shrink-0">
              <div
                className={`absolute w-40 h-40 rounded-full bg-[#C5A059]/20 blur-2xl transition-opacity duration-700 ${
                  isPlaying ? "opacity-100 animate-pulse" : "opacity-15"
                }`}
              />

              <div
                onClick={togglePlayPause}
                className={`relative w-36 h-36 sm:w-44 sm:h-44 rounded-full p-1.5 bg-gradient-to-tr from-[#7A6030] via-[#C5A059] to-[#E5D3B3] shadow-xl cursor-pointer transition-transform duration-500 hover:scale-105 ${
                  isPlaying ? "animate-[spin_8s_linear_infinite]" : ""
                }`}
              >
                <div
                  className="w-full h-full rounded-full bg-cover bg-center relative flex items-center justify-center overflow-hidden border border-black/50"
                  style={{ backgroundImage: `url('${currentTrack?.cover || DEFAULT_GOLD_BG}')` }}
                >
                  <div className="absolute inset-0 bg-black/25" />
                  <div className="absolute inset-3 rounded-full border border-white/15" />
                  <div className="absolute inset-6 rounded-full border border-[#E5D3B3]/25" />

                  <div className="relative z-10 w-10 h-10 rounded-full bg-[#0C0B09]/90 border border-[#C5A059] flex items-center justify-center shadow-inner">
                    <div className="w-3 h-3 rounded-full bg-[#C5A059]" />
                  </div>
                </div>
              </div>
            </div>

            {/* تفاصيل النشيد الحالي */}
            <div className="flex-1 text-center md:text-start space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/30 border border-[#C5A059]/35 text-[#E5D3B3] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>{isEn ? "Islamic Audio Library" : "المكتبة الصوتية الإسلامية"}</span>
              </div>

              <h1 className="text-xl sm:text-3xl font-extrabold text-[#F5EFE6] leading-snug drop-shadow">
                {isEn ? currentTrack?.titleEn : currentTrack?.titleAr}
              </h1>

              <p className="text-sm text-[#E5D3B3]/80 font-medium flex items-center justify-center md:justify-start gap-2">
                <Disc className={`w-4 h-4 text-[#C5A059] ${isPlaying ? "animate-spin" : ""}`} />
                <span>{isEn ? currentTrack?.artistEn : currentTrack?.artistAr}</span>
              </p>

              {/* موجات صوتية ناعمة */}
              <div className="flex items-end justify-center md:justify-start gap-1 h-6 pt-1">
                {[40, 85, 60, 100, 70, 90, 50, 80, 45].map((height, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: isPlaying ? `${height}%` : "20%",
                      animationDelay: `${idx * 0.1}s`,
                    }}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-[#8C6D36] to-[#E5D3B3] transition-all duration-300 ${
                      isPlaying ? "animate-bounce" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* بطاقات الأقسام الزجاجية الشفافة */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => {
            const IconComponent = cat.icon;
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`relative overflow-hidden rounded-2xl p-4 text-start border backdrop-blur-md transition-all duration-300 cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? "bg-[#C5A059]/20 border-[#C5A059] shadow-lg scale-[1.02]"
                    : "bg-black/25 hover:bg-black/40 border-white/15 hover:border-[#C5A059]/45"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                      isSelected
                        ? "bg-[#C5A059] text-black shadow"
                        : "bg-black/35 text-[#E5D3B3] border border-white/15"
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-[#C5A059] text-black"
                        : "bg-black/35 text-[#E5D3B3]/85 border border-white/10"
                    }`}
                  >
                    {cat.count}
                  </span>
                </div>

                <div>
                  <h2 className={`font-bold text-sm sm:text-base ${isSelected ? "text-[#E5D3B3]" : "text-white/95"}`}>
                    {isEn ? cat.labelEn : cat.labelAr}
                  </h2>
                  <p className="text-[11px] text-white/60 mt-0.5">
                    {isEn ? cat.subEn : cat.subAr}
                  </p>
                </div>
              </button>
            );
          })}
        </section>

        {/* شريط البحث الشفاف */}
        <div className="relative bg-black/25 backdrop-blur-md p-3 rounded-2xl border border-white/15 shadow-xl">
          <Search className="w-4 h-4 text-[#C5A059] absolute top-6 right-6" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? "Search in selected section..." : "ابحث بالاسم أو المنشد داخل هذا القسم..."}
            className="w-full py-2.5 pr-10 pl-4 rounded-xl bg-black/30 border border-white/10 text-sm text-white placeholder-white/45 outline-none focus:border-[#C5A059]/70"
          />
        </div>

        {/* قائمة الصوتيات ببطاقات شفافة تظهر الخلفية من ورائها */}
        <div className="space-y-2.5">
          {filteredTracks.map((track) => {
            const actualIndex = TRACKS.findIndex((t) => t.id === track.id);
            const isCurrent = actualIndex === currentTrackIndex;
            const isFav = favorites.includes(track.id);

            return (
              <div
                key={track.id}
                onClick={() => playTrack(actualIndex)}
                className={`group flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border backdrop-blur-md transition-all duration-300 cursor-pointer ${
                  isCurrent
                    ? "bg-[#C5A059]/20 border-[#C5A059]/80 shadow-lg"
                    : "bg-black/25 hover:bg-black/40 border-white/15 hover:border-[#C5A059]/40"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`relative w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-[#7A6030] to-[#E5D3B3] shrink-0 shadow ${
                      isCurrent && isPlaying ? "animate-[spin_6s_linear_infinite]" : ""
                    }`}
                  >
                    <div
                      className="w-full h-full rounded-full bg-cover bg-center flex items-center justify-center relative overflow-hidden"
                      style={{ backgroundImage: `url('${track.cover || DEFAULT_GOLD_BG}')` }}
                    >
                      <div className="absolute inset-0 bg-black/40" />
                      <div className="relative z-10 text-[#E5D3B3]">
                        {isCurrent && isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className={`font-bold text-sm sm:text-base ${isCurrent ? "text-[#E5D3B3]" : "text-white/95"}`}>
                      {isEn ? track.titleEn : track.titleAr}
                    </h3>
                    <p className="text-xs text-white/60 flex items-center gap-1.5 mt-0.5">
                      <Music className="w-3 h-3 text-[#C5A059]" />
                      <span>{isEn ? track.artistEn : track.artistAr}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/75 font-mono bg-black/35 px-2.5 py-1 rounded-lg border border-white/10">
                    {track.duration}
                  </span>
                  <button
                    onClick={(e) => toggleFavorite(track.id, e)}
                    className="p-2 rounded-full hover:bg-white/10 transition cursor-pointer"
                    aria-label="Favorite"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? "text-rose-400 fill-rose-400" : "text-white/40"}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* المشغل الصوتي الزجاجي الشفاف أسفل الشاشة */}
      {currentTrack && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#0A0908]/75 backdrop-blur-xl border-t border-[#C5A059]/45 px-4 py-3.5 shadow-[0_-10px_40px_rgba(0,0,0,0.75)]">
          <div className="max-w-4xl mx-auto flex flex-col gap-2">
            {/* شريط التقدم الزمني */}
            <div className="flex items-center gap-3 text-[11px] text-white/80 font-mono">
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
                className="flex-1 accent-[#C5A059] h-1.5 bg-white/20 rounded-lg cursor-pointer"
              />
              <span>{formatTime(duration)}</span>
            </div>

            {/* أزرار التحكم واسم النشيد */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 truncate max-w-[45%]">
                <div
                  className={`w-9 h-9 rounded-full border border-[#C5A059] bg-cover bg-center shrink-0 ${
                    isPlaying ? "animate-[spin_6s_linear_infinite]" : ""
                  }`}
                  style={{ backgroundImage: `url('${currentTrack.cover || DEFAULT_GOLD_BG}')` }}
                />
                <div className="truncate">
                  <p className="text-xs sm:text-sm font-bold text-[#E5D3B3] truncate">
                    {isEn ? currentTrack.titleEn : currentTrack.titleAr}
                  </p>
                  <p className="text-[11px] text-white/60 truncate">
                    {isEn ? currentTrack.artistEn : currentTrack.artistAr}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-4">
                <button
                  onClick={() => setIsLooping(!isLooping)}
                  className={`p-2 rounded-full transition cursor-pointer ${
                    isLooping ? "text-[#E5D3B3] bg-[#C5A059]/25" : "text-white/55 hover:text-white"
                  }`}
                  title={isEn ? "Repeat" : "تكرار"}
                >
                  <Repeat className="w-4 h-4" />
                </button>

                <button
                  onClick={isEn ? playPrev : playNext}
                  className="p-2 text-white/85 hover:text-[#E5D3B3] cursor-pointer"
                  aria-label="Previous"
                >
                  {isEn ? <SkipBack className="w-5 h-5" /> : <SkipForward className="w-5 h-5" />}
                </button>

                <button
                  onClick={togglePlayPause}
                  className="w-11 h-11 rounded-full bg-gradient-to-br from-[#E5D3B3] via-[#C5A059] to-[#7A6030] text-black flex items-center justify-center shadow-lg hover:scale-105 transition cursor-pointer"
                  aria-label="Play or Pause"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>

                <button
                  onClick={isEn ? playNext : playPrev}
                  className="p-2 text-white/85 hover:text-[#E5D3B3] cursor-pointer"
                  aria-label="Next"
                >
                  {isEn ? <SkipForward className="w-5 h-5" /> : <SkipBack className="w-5 h-5" />}
                </button>

                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2 text-white/70 hover:text-[#E5D3B3] cursor-pointer"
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

