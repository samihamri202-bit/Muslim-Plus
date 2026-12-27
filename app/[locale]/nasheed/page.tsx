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

function safeAudioSrc(filename: string): string {
  return (
    AUDIO_DIR +
    encodeURIComponent(filename)
      .replace(/\(/g, "%28")
      .replace(/\)/g, "%29")
      .replace(/!/g, "%21")
      .replace(/'/g, "%27")
      .replace(/\*/g, "%2A")
  );
}

const TRACKS: Track[] = [
  // === 1. التكبيرات والمناسبات الدينية ===
  {
    id: 1,
    titleAr: "تكبيرات العيد — هاشم السقاف",
    titleEn: "Eid Takbirat — Hashim Al-Saqqaf",
    artistAr: "هاشم السقاف",
    artistEn: "Hashim Al-Saqqaf",
    category: "takbirat",
    src: safeAudioSrc("تكبيرات العيد _هاشم السقاف_128k.mp3"),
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
    src: safeAudioSrc("تلبية الحج بصوت هاشم السقاف _ لبيك اللهم لبيك بصوت يلامس القلوب_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:50",
  },
  {
    id: 3,
    titleAr: "يا ملاذ الهاربين (دعاء مؤثر)",
    titleEn: "Ya Malath Al-Haribeen (Dua)",
    artistAr: "محمد زاهر البارقي",
    artistEn: "Mohammed Zaher Al-Bariqi",
    category: "takbirat",
    src: safeAudioSrc("_يا ملاذ الهاربين _ دعاء مؤثر - محمد زاهر البارقي_128k (1).mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:15",
  },
  {
    id: 4,
    titleAr: "قد جاءنا رمضان (رمضان ها هو آت)",
    titleEn: "Qad Ja'ana Ramadan",
    artistAr: "أحمد حسن الأقصري",
    artistEn: "Ahmed Hassan Al-Aqsari",
    category: "takbirat",
    src: safeAudioSrc("قد جاءنا رمضان _ المنشد احمد حسن الاقصري -QAD GA2ANA RAMADAN رمضان ها هوا آت_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:10",
  },
  {
    id: 5,
    titleAr: "طلع البدر علينا (الأنشودة الكاملة)",
    titleEn: "Tala' al-Badru 'Alayna (Full)",
    artistAr: "مسلسل عمر",
    artistEn: "Omar Series",
    category: "takbirat",
    src: safeAudioSrc("#MBC1 - #مسلسل_عمر - طلع البدرعلينا - الأنشودة الكاملة_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:45",
  },
  {
    id: 6,
    titleAr: "رقت عيناي شوقاً (السلام عليك)",
    titleEn: "Assalamu Alayka (Raqqat Aynaya)",
    artistAr: "ماهر زين",
    artistEn: "Maher Zain",
    category: "takbirat",
    src: safeAudioSrc("انشودة رقت عيناي شوقا - ماهر الزين Assalamu Alayka - Maher Zain_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:30",
  },
  {
    id: 7,
    titleAr: "يا طيبة — المدينة المنورة",
    titleEn: "Ya Taibah — Al-Madinah",
    artistAr: "أناشيد سبيستون",
    artistEn: "Spacetoon Classic",
    category: "takbirat",
    src: safeAudioSrc("سبيستون _ يا طيبة - المدينة المنورة_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:35",
  },
  {
    id: 8,
    titleAr: "يا طيبة (بأصوات الأطفال)",
    titleEn: "Ya Taibah (Children Vocals)",
    artistAr: "مختارات إنشادية",
    artistEn: "Nasheed Selection",
    category: "takbirat",
    src: safeAudioSrc("أطفال نازحون بالخيام ينشدون يا طيبة _128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:10",
  },

  // === 2. الأناشيد الدينية ===
  {
    id: 9,
    titleAr: "إذا ما قال لي ربي أما استحييت تعصيني",
    titleEn: "Iza Ma Qala Li Rabbi",
    artistAr: "النسخة الأصلية",
    artistEn: "Original Version",
    category: "nasheed",
    src: safeAudioSrc("انشودة اذا ما قال لي ربي اما استحييت تعصيني ( الأصلية )_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:10",
  },
  {
    id: 10,
    titleAr: "كنت ميتاً (النسخة الأصلية)",
    titleEn: "Kuntu Maytan (Original)",
    artistAr: "موسى العميرة (أبو علي)",
    artistEn: "Mosa Al-Amira (Abu Ali)",
    category: "nasheed",
    src: safeAudioSrc("كنت ميتا (( النسخة الأصلية )) #موسى_العميرة #كنت_ميتا_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "02:34",
  },
  {
    id: 11,
    titleAr: "سأقبل يا خالقي من جديد",
    titleEn: "Sauqbilu Ya Khaliqi Min Jadeed",
    artistAr: "إسلام صبحي",
    artistEn: "Islam Sobhi",
    category: "nasheed",
    src: safeAudioSrc("أنشودة - سأقبل يا خالقي من جديد - إسلام صبحي Nasheed - Sauqbilu Ya Khaliqi Min Jadeed_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:05",
  },
  {
    id: 12,
    titleAr: "نشيد يا عظيماً",
    titleEn: "Ya Adheeman",
    artistAr: "أحمد بوخاطر",
    artistEn: "Ahmed Bukhatir",
    category: "nasheed",
    src: safeAudioSrc("Nasheed Ya Adheeman - Ahmed Bukhatir نشيد يا عظيما - أحمد بوخاطر - Arabic Music Video_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:30",
  },
  {
    id: 13,
    titleAr: "ليكن يومك لشعب ودادا",
    titleEn: "Liyakun Yawmuka",
    artistAr: "أحمد بوخاطر",
    artistEn: "Ahmed Bukhatir",
    category: "nasheed",
    src: safeAudioSrc("ليكن يومك لشعب ودادا _ أحمد بوخاطر_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:40",
  },
  {
    id: 14,
    titleAr: "فيّ حبٌ (دويتو)",
    titleEn: "Fiyya Hubbun (Duet)",
    artistAr: "عبدالله الجارالله وأحمد النفيس",
    artistEn: "Abdullah Al-Jarallah & Ahmed Al-Nufais",
    category: "nasheed",
    src: safeAudioSrc("فيّ حبٌ __ عبدالله الجارالله - أحمد النفيس __ دويتو_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:20",
  },
  {
    id: 15,
    titleAr: "جادك الغيث (بدون موسيقى)",
    titleEn: "Jadaka Al-Ghaith (Vocals Only)",
    artistAr: "محمد بشير",
    artistEn: "Mohammad Bashir",
    category: "nasheed",
    src: safeAudioSrc("جادك الغيث بدون موسيقى _ محمد بشير _ Mohammad Bashir _ Jadaka AlGhaith (Vocals Only)_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "05:10",
  },
  {
    id: 16,
    titleAr: "نشيد وعدنا",
    titleEn: "Wa'adna",
    artistAr: "ناصر السعيد",
    artistEn: "Nasser Al-Saeed",
    category: "nasheed",
    src: safeAudioSrc("نشيد جديد لـ ناصر السعيد _ وعدنا_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:00",
  },
  {
    id: 17,
    titleAr: "نشيد آيات (الفكر يا إنسان لو أطلقته)",
    titleEn: "Ayat — Al-Fikru Ya Insan",
    artistAr: "ناصر السعيد",
    artistEn: "Nasser Al-Saeed",
    category: "nasheed",
    src: safeAudioSrc("نشيد آيات - الفكر يا إنسان لو أطلقته _ كلمات وأداء_ ناصر السعيد_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:50",
  },
  {
    id: 18,
    titleAr: "موال السر الوحيد",
    titleEn: "Mawal Al-Sirr Al-Waheed",
    artistAr: "ناصر السعيد",
    artistEn: "Nasser Al-Saeed",
    category: "nasheed",
    src: safeAudioSrc("موال _ السر الوحيد _ أداء وكلمات _ ناصر السعيد_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:20",
  },
  {
    id: 19,
    titleAr: "دربنا درب طويل",
    titleEn: "Darbuna Darbun Taweel",
    artistAr: "أناشيد إسلامية",
    artistEn: "Islamic Nasheed",
    category: "nasheed",
    src: safeAudioSrc("Nasheed - Darbuna Darbun _ دربنا درب طويل _ ناشيد رآآئع - with English translation_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:55",
  },
  {
    id: 20,
    titleAr: "قُم فإن الله لا يرضى بأن تحيا ذليلا",
    titleEn: "Qum Fa Inna Allaha La Yarda",
    artistAr: "أناشيد حماسية",
    artistEn: "Islamic Nasheed",
    category: "nasheed",
    src: safeAudioSrc("نشّيد قُم فإنَ الَّله لا يرضى بأن تحيىٰ ذليلا_أناشيد-Anashed_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:45",
  },
  {
    id: 21,
    titleAr: "الله يعلم (Allahu Ya'lamu)",
    titleEn: "Allahu Ya'lamu",
    artistAr: "Hashnooor",
    artistEn: "Hashnooor",
    category: "nasheed",
    src: safeAudioSrc("ALLAHU YA LAMU - الله يعلم _ Lyrics _ Hashnooor_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:45",
  },
  {
    id: 22,
    titleAr: "قالوا له خالفت أقوال الشيوخ",
    titleEn: "Qalu Lahu Khalafta",
    artistAr: "Nida Digital",
    artistEn: "Nida Digital",
    category: "nasheed",
    src: safeAudioSrc("Nasheed_ Qalu Lahu Khalafta - قالوا له خالفت أقوال الشيوخ _ أنشودة جديدة - Nida Digital_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:15",
  },
  {
    id: 23,
    titleAr: "القول قول الصوارم",
    titleEn: "Al-Qawlu Qawlu Al-Sawarim",
    artistAr: "أناشيد حماسية",
    artistEn: "Islamic Nasheed",
    category: "nasheed",
    src: safeAudioSrc("أنشودة القول قول الصوارم_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:30",
  },
  {
    id: 24,
    titleAr: "رحلت إلى بحار العشق حلمي",
    titleEn: "Rahaltu Ila Bihar Al-Ishq",
    artistAr: "أناشيد روحانية",
    artistEn: "Spiritual Nasheed",
    category: "nasheed",
    src: safeAudioSrc("رحلت اللى بحار العشق حلمي_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:50",
  },
  {
    id: 25,
    titleAr: "أصاحِ رويدك أقبل تعال",
    titleEn: "Asahi Ruwaydaka Aqbil Ta'al",
    artistAr: "أناشيد مؤثرة",
    artistEn: "Spiritual Nasheed",
    category: "nasheed",
    src: safeAudioSrc("• نشيدٌ رائعٌ • أصاحِ رويدك أقبل تعال، أتيتك سعياً حثيث الرحال، أتذكر أيامنا والهدى ،_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:00",
  },
  {
    id: 26,
    titleAr: "ربوع المجد",
    titleEn: "Rubu' Al-Majd",
    artistAr: "أناشيد إسلامية",
    artistEn: "Islamic Nasheed",
    category: "nasheed",
    src: safeAudioSrc("ربوع المجد_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:20",
  },
  {
    id: 27,
    titleAr: "تعبان",
    titleEn: "Ta'ban",
    artistAr: "بدر العزي",
    artistEn: "Badr Al-Ezzi",
    category: "nasheed",
    src: safeAudioSrc("بدر العزي - تعبان ( حصرياً ) 2021_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:30",
  },
  {
    id: 28,
    titleAr: "البعد موتي",
    titleEn: "Alboad Motee",
    artistAr: "غريب آل مخلص",
    artistEn: "Ghareeb Al Mokhles",
    category: "nasheed",
    src: safeAudioSrc("غريب ال مخلص - البعد موتي _ Ghareeb Al Mokhles - Alboad Motee_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:45",
  },
  {
    id: 29,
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
    id: 30,
    titleAr: "هل تذكرون غريباً عاده شجن",
    titleEn: "Hal Tathkuruna Ghariban",
    artistAr: "أسامة الواعظ (ابن زيدون)",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: safeAudioSrc("هل تذكرون غريبا عاده شجن _ ابن زيدون _ اسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:30",
  },
  {
    id: 31,
    titleAr: "بم التعلل؟ (قصيدة للمتنبي)",
    titleEn: "Bima Al-Ta'allul (Al-Mutanabbi)",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: safeAudioSrc("بم التعلل؟ قصيدة للمتنبي بصوت_ أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:50",
  },
  {
    id: 32,
    titleAr: "فلما أنخنا ركزنا الرماح (قصيدة المتنبي)",
    titleEn: "Falamma Anakhna (Al-Mutanabbi)",
    artistAr: "روائع المتنبي",
    artistEn: "Al-Mutanabbi Poetry",
    category: "qasaid",
    src: safeAudioSrc("فلما أنخنا ركزنا الرماح (قصيدة المتنبي)_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:50",
  },
  {
    id: 33,
    titleAr: "سأحمل روحي على راحتي",
    titleEn: "Sa'ahmilu Ruhi Ala Rahati",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: safeAudioSrc("سَأَحمِلُ روحي عَلى راحَتي🪶 أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:40",
  },
  {
    id: 34,
    titleAr: "رأيتُ الناسَ قد مالوا",
    titleEn: "Ra'aytu Al-Nasa Qad Malu",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: safeAudioSrc("قصيدة رأيتُ الناسَ قد مالوا __ إلقاء _ أسامة الواعظ _128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "03:15",
  },
  {
    id: 35,
    titleAr: "ألا كل ماشية الخيزلى (القصيدة المقصورة)",
    titleEn: "Al-Qasida Al-Maqsura",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: safeAudioSrc("ألا كل ماشية الخيزلى - القصيدة المقصورة للمتنبي بصوت أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "05:00",
  },
  {
    id: 36,
    titleAr: "تطاول ليلك بالأثمد (امرؤ القيس)",
    titleEn: "Tatawala Layluka (Imru' al-Qais)",
    artistAr: "أسامة الواعظ",
    artistEn: "Osama Al-Waez",
    category: "qasaid",
    src: safeAudioSrc("تطاول ليلك بالأثمد _ امرؤ القيس _ أسامة الواعظ_128k.mp3"),
    cover: DEFAULT_GOLD_BG,
    duration: "04:30",
  },
];

export default function NasheedPage() {
  const pathname = usePathname();
  const isEn = pathname?.startsWith("/en");

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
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

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = isMuted;
  }, [isMuted]);

  const playTrack = (index: number) => {
    if (index === currentTrackIndex) {
      togglePlayPause();
      return;
    }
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

  const playNext = () => {
    const nextIdx = (currentTrackIndex + 1) % TRACKS.length;
    setCurrentTrackIndex(nextIdx);
    setIsPlaying(true);
    setTimeout(() => {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    }, 50);
  };

  const playPrev = () => {
    const prevIdx = (currentTrackIndex - 1 + TRACKS.length) % TRACKS.length;
    setCurrentTrackIndex(prevIdx);
    setIsPlaying(true);
    setTimeout(() => {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    }, 50);
  };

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
      labelAr: "التكبيرات والمناسبات",
      labelEn: "Takbirat & Events",
      subAr: "العيد ورمضان والحرمين",
      subEn: "Eid, Ramadan & Haramain",
      icon: Radio,
      count: counts.takbirat,
    },
  ];

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="relative min-h-screen bg-[#080706] text-white px-4 pt-12 pb-44 font-sans overflow-x-hidden">
      <div
        className="fixed inset-0 z-0 bg-cover bg-center opacity-65 pointer-events-none"
        style={{ backgroundImage: `url('${DEFAULT_GOLD_BG}')`, backgroundSize: "100% 100%" }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-black/45 via-black/30 to-black/65 pointer-events-none" />

      <audio
        ref={audioRef}
        src={currentTrack?.src}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => {
          if (!isLooping) playNext();
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto space-y-6">
        {/* منصة الأسطوانة الدوارة الزجاجية */}
        <section className="relative overflow-hidden rounded-3xl bg-black/25 backdrop-blur-md border border-[#C5A059]/35 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div
              onClick={togglePlayPause}
              className={`relative w-32 h-32 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-tr from-[#7A6030] via-[#E5D3B3] to-[#C5A059] shadow-[0_0_30px_rgba(197,160,89,0.25)] shrink-0 cursor-pointer ${
                isPlaying ? "animate-[spin_7s_linear_infinite]" : ""
              }`}
            >
              <div
                className="w-full h-full rounded-full bg-cover bg-center flex items-center justify-center relative overflow-hidden"
                style={{ backgroundImage: `url('${currentTrack?.cover || DEFAULT_GOLD_BG}')` }}
              >
                <div className="absolute inset-0 bg-black/35" />
                <div className="relative z-10 w-10 h-10 rounded-full bg-[#0A0908]/90 border-2 border-[#E5D3B3] flex items-center justify-center">
                  <Disc className="w-4 h-4 text-[#C5A059]" />
                </div>
              </div>
            </div>

            <div className="text-center sm:text-start flex-1 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black/35 border border-[#C5A059]/40 text-[#E5D3B3] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>{isEn ? "Spiritual Audio Library" : "المكتبة الصوتية الروحانية"}</span>
              </div>

              <h1 className="text-xl sm:text-3xl font-extrabold text-[#F5EFE6] leading-snug">
                {isEn ? currentTrack?.titleEn : currentTrack?.titleAr}
              </h1>

              <p className="text-sm text-[#E5D3B3]/80 font-medium">
                {isEn ? currentTrack?.artistEn : currentTrack?.artistAr}
              </p>

              <div className="flex items-end justify-center sm:justify-start gap-1 h-5 pt-1">
                {[40, 85, 55, 100, 70, 90, 50, 75, 45].map((height, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: isPlaying ? `${height}%` : "20%",
                      animationDelay: `${idx * 0.1}s`,
                    }}
                    className={`w-1 rounded-full bg-gradient-to-t from-[#8C6D36] to-[#E5D3B3] transition-all duration-300 ${
                      isPlaying ? "animate-bounce" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* بطاقات التصنيف المستقلة */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => {
            const IconComponent = cat.icon;
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`group relative overflow-hidden rounded-2xl p-4 text-start border backdrop-blur-md transition-all duration-300 cursor-pointer flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? "bg-[#C5A059]/25 border-[#C5A059] shadow-[0_8px_25px_rgba(197,160,89,0.25)] scale-[1.02]"
                    : "bg-black/25 hover:bg-black/40 border-white/15 hover:border-[#C5A059]/50"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition ${
                      isSelected
                        ? "bg-gradient-to-br from-[#E5D3B3] to-[#C5A059] text-black"
                        : "bg-white/10 text-[#E5D3B3] group-hover:bg-[#C5A059]/25"
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>

                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-black/40 text-[#E5D3B3] border border-white/10">
                    {cat.count}
                  </span>
                </div>

                <div>
                  <h2 className={`font-bold text-sm leading-tight ${isSelected ? "text-[#E5D3B3]" : "text-white"}`}>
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
        <div className="relative bg-black/25 backdrop-blur-md p-3 rounded-2xl border border-white/15 shadow-lg">
          <Search className="w-4 h-4 text-[#C5A059] absolute top-6 right-6" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? "Search in selected section..." : "ابحث بالاسم أو المنشد داخل هذا القسم..."}
            className="w-full py-2.5 pr-10 pl-4 rounded-xl bg-black/30 border border-white/10 text-sm text-white placeholder-white/45 outline-none focus:border-[#C5A059]/70"
          />
        </div>

        {/* قائمة الصوتيات ببطاقات شفافة */}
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
                      <div className="relative z-10 text-[#F5EFE6]">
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
                  <span className="text-xs text-white/75 font-mono bg-black/30 px-2.5 py-1 rounded-lg border border-white/10">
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
        <div className="fixed bottom-0 inset-x-0 z-40 bg-black/60 backdrop-blur-xl border-t border-[#C5A059]/40 px-4 py-3.5 shadow-2xl">
          <div className="max-w-4xl mx-auto flex flex-col gap-2">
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
                  className="w-11 h-11 rounded-full bg-gradient-to-br from-[#E5D3B3] to-[#C5A059] text-black flex items-center justify-center shadow-lg hover:scale-105 transition cursor-pointer"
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

