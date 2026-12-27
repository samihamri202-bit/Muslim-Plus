"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Play, Pause, SkipForward, SkipBack, Volume2, VolumeX,
  Music, Sparkles, Search, Repeat, Heart, Feather, Radio,
  LayoutGrid, Plus, Lock, Moon, X, Trash2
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
  isCustom?: boolean;
  isCustom?: boolean;
}

const DEFAULT_GOLD_BG = "/darkmoon_art-background-1431243.jpg";
const GH_HOST = "raw." + "githubusercontent.com";
const GH_USER = "samihamri202-bit";
const GH_REPO = "Muslim-Plus";
const AUDIO_DIR = `https://${GH_HOST}/${GH_USER}/${GH_REPO}/main/public/`;
const ADMIN_PIN = "2026";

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


const INITIAL_TRACKS: Track[] = [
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
    id: 37,
    titleAr: "أتظن أنك عندما أحرقتني",
    titleEn: "Atadhunnu Annaka Indama Ahraqtani",
    artistAr: "مهذل الصقور",
    artistEn: "Muhadhal Al-Suqoor",
    category: "qasaid",
    src: "https://githubusercontent.com",
    cover: DEFAULT_GOLD_BG,
    duration: "03:35",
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
    src: AUDIO_DIR + "ya_taibah_kids.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "03:10",
  },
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

  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentTrackId, setCurrentTrackId] = useState<number>(INITIAL_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [favorites, setFavorites] = useState<number[]>([]);

  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const sleepTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>("");
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [newTitleAr, setNewTitleAr] = useState<string>("");
  const [newArtistAr, setNewArtistAr] = useState<string>("");
  const [newCategory, setNewCategory] = useState<"takbirat" | "nasheed" | "qasaid">("nasheed");
  const [newSrc, setNewSrc] = useState<string>("");

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const checkScreen = () => setIsMobile(window.innerWidth < 768);
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem("sami_quran_fav_tracks");
      if (savedFavs) setFavorites(JSON.parse(savedFavs));

      const savedCustom = localStorage.getItem("sami_quran_custom_tracks");
      if (savedCustom) {
        const parsedCustom: Track[] = JSON.parse(savedCustom);
        setTracks([...INITIAL_TRACKS, ...parsedCustom]);
      }
    } catch {}
  }, []);

  const handleSetSleepTimer = (mins: number) => {
    if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    setSleepMinutes(mins);
    if (mins > 0) {
      sleepTimerRef.current = setTimeout(() => {
        audioRef.current?.pause();
        setIsPlaying(false);
        setSleepMinutes(0);
      }, mins * 60 * 1000);
    }
  };

  const handleAddCustomTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleAr.trim() || !newSrc.trim()) return;

    const cleanSrc = newSrc.startsWith("http") || newSrc.startsWith("/") ? newSrc.trim() : "/" + newSrc.trim();
    const newItem: Track = {
      id: Date.now(),
      titleAr: newTitleAr.trim(),
      titleEn: newTitleAr.trim(),
      artistAr: newArtistAr.trim() || "سامي للقرآن",
      artistEn: newArtistAr.trim() || "SamiQuran",
      category: newCategory,
      src: cleanSrc,
      cover: DEFAULT_GOLD_BG,
      duration: "04:00",
      isCustom: true,
    };

    const updatedCustom = [...tracks.filter((t) => t.isCustom), newItem];
    try {
      localStorage.setItem("sami_quran_custom_tracks", JSON.stringify(updatedCustom));
    } catch {}

    setTracks([...INITIAL_TRACKS, ...updatedCustom]);
    setNewTitleAr("");
    setNewArtistAr("");
    setNewSrc("");
    setShowAddModal(false);
  };

  const handleDeleteCustomTrack = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedCustom = tracks.filter((t) => t.isCustom && t.id !== id);
    try {
      localStorage.setItem("sami_quran_custom_tracks", JSON.stringify(updatedCustom));
    } catch {}
    setTracks([...INITIAL_TRACKS, ...updatedCustom]);
  };
  const toggleFavorite = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("sami_quran_fav_tracks", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const currentTrack = tracks.find((t) => t.id === currentTrackId) || tracks[0];

  const categoryTracks = tracks.filter((track) => {
    if (selectedCategory === "all") return true;
    if (selectedCategory === "favorites") return favorites.includes(track.id);
    return track.category === selectedCategory;
  });

  const filteredTracks = categoryTracks.filter(
    (track) =>
      track.titleAr.includes(searchQuery) ||
      track.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artistAr.includes(searchQuery)
  );

  const playTrackById = (id: number) => {
    if (id === currentTrackId) {
      togglePlayPause();
      return;
    }
    setCurrentTrackId(id);
    setIsPlaying(true);
    setTimeout(() => {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    }, 50);
  };

  const playNext = () => {
    const pool = categoryTracks.length > 0 ? categoryTracks : tracks;
    const idx = pool.findIndex((t) => t.id === currentTrackId);
    const nextTrack = pool[(idx + 1) % pool.length];
    setCurrentTrackId(nextTrack.id);
    setIsPlaying(true);
    setTimeout(() => {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    }, 50);
  };

  const playPrev = () => {
    const pool = categoryTracks.length > 0 ? categoryTracks : tracks;
    const idx = pool.findIndex((t) => t.id === currentTrackId);
    const prevTrack = pool[(idx - 1 + pool.length) % pool.length];
    setCurrentTrackId(prevTrack.id);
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

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = isLooping;
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [isLooping, volume, isMuted]);

  useEffect(() => {
    if (typeof navigator !== "undefined" && "mediaSession" in navigator && currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: isEn ? currentTrack.titleEn : currentTrack.titleAr,
        artist: isEn ? currentTrack.artistEn : currentTrack.artistAr,
        album: isEn ? "SamiQuran Audio" : "سامي للقرآن",
        artwork: [{ src: currentTrack.cover || DEFAULT_GOLD_BG, sizes: "512x512", type: "image/jpeg" }],
      });

      navigator.mediaSession.setActionHandler("play", () => {
        audioRef.current?.play();
        setIsPlaying(true);
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        audioRef.current?.pause();
        setIsPlaying(false);
      });
      navigator.mediaSession.setActionHandler("previoustrack", playPrev);
      navigator.mediaSession.setActionHandler("nexttrack", playNext);
    }
  }, [currentTrack, isEn, selectedCategory, favorites]);

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const CATEGORIES = [
    { id: "all", labelAr: "الكل", labelEn: "All", icon: LayoutGrid, count: tracks.length },
    { id: "favorites", labelAr: "المفضلة", labelEn: "Favorites", icon: Heart, count: favorites.length },
    { id: "nasheed", labelAr: "الأناشيد", labelEn: "Nasheeds", icon: Music, count: tracks.filter((t) => t.category === "nasheed").length },
    { id: "qasaid", labelAr: "القصائد", labelEn: "Poems", icon: Feather, count: tracks.filter((t) => t.category === "qasaid").length },
    { id: "takbirat", labelAr: "التكبيرات", labelEn: "Takbirat", icon: Radio, count: tracks.filter((t) => t.category === "takbirat").length },
  ];
  return (
    <div dir={isEn ? "ltr" : "rtl"} className={`relative min-h-screen bg-[#080706] text-white font-sans overflow-x-hidden ${isMobile ? "px-3 pt-12 pb-36" : "px-6 pt-14 pb-44"}`}>
      <div
        className="fixed inset-0 z-0 bg-cover bg-center opacity-60 pointer-events-none"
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

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl bg-[#12100C]/95 border border-[#C5A059]/60 p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 left-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-[#E5D3B3] font-bold">
              <Lock className="w-5 h-5 text-[#C5A059]" />
              <h3>{isEn ? "Admin Audio Manager" : "إضافة صوتية جديدة (خاص بك فقط)"}</h3>
            </div>

            {!isAdminUnlocked ? (
              <div className="space-y-3 pt-2">
                <p className="text-xs text-white/70">
                  {isEn ? "Enter your secret PIN (2026):" : "أدخل الرمز السري الخاص بك (2026) لفتح الإضافة:"}
                </p>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (e.target.value === ADMIN_PIN) setIsAdminUnlocked(true);
                  }}
                  placeholder="****"
                  className="w-full p-3 rounded-xl bg-black/50 border border-[#C5A059]/40 text-center text-lg tracking-widest text-[#E5D3B3] outline-none"
                />
              </div>
            ) : (
              <form onSubmit={handleAddCustomTrack} className="space-y-3 pt-2">
                <input
                  type="text"
                  required
                  value={newTitleAr}
                  onChange={(e) => setNewTitleAr(e.target.value)}
                  placeholder="اسم الأنشودة أو القصيدة"
                  className="w-full p-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white outline-none focus:border-[#C5A059]"
                />
                <input
                  type="text"
                  value={newArtistAr}
                  onChange={(e) => setNewArtistAr(e.target.value)}
                  placeholder="اسم المنشد (اختياري)"
                  className="w-full p-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white outline-none focus:border-[#C5A059]"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as "takbirat" | "nasheed" | "qasaid")}
                  className="w-full p-2.5 rounded-xl bg-[#1A1712] border border-white/15 text-sm text-[#E5D3B3] outline-none"
                >
                  <option value="nasheed">قسم الأناشيد الدينية</option>
                  <option value="qasaid">قسم القصائد والشعر</option>
                  <option value="takbirat">قسم التكبيرات والمناسبات</option>
                </select>
                <input
                  type="text"
                  required
                  value={newSrc}
                  onChange={(e) => setNewSrc(e.target.value)}
                  placeholder="رابط الـ MP3 أو اسم الملف في public (مثال: /song.mp3)"
                  className="w-full p-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white outline-none focus:border-[#C5A059]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E5D3B3] to-[#C5A059] text-black font-bold text-sm cursor-pointer hover:opacity-95"
                >
                  إضافة إلى القائمة الآن
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <div className={`relative z-10 mx-auto space-y-5 ${isMobile ? "max-w-md" : "max-w-4xl"}`}>
        {/* 1. استوديو الفينيل مع الذراع المعدنية */}
        <section className={`relative overflow-hidden rounded-3xl bg-black/30 backdrop-blur-md border border-[#C5A059]/40 shadow-2xl ${isMobile ? "p-4" : "p-7"}`}>
          <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-[#C5A059]" />
              <select
                value={sleepMinutes}
                onChange={(e) => handleSetSleepTimer(Number(e.target.value))}
                className="bg-black/40 border border-white/15 rounded-lg px-2 py-1 text-[11px] text-[#E5D3B3] outline-none cursor-pointer"
              >
                <option value={0}>{isEn ? "Sleep Timer: Off" : "مؤقت النوم: إيقاف"}</option>
                <option value={15}>{isEn ? "15 Minutes" : "15 دقيقة"}</option>
                <option value={30}>{isEn ? "30 Minutes" : "30 دقيقة"}</option>
                <option value={60}>{isEn ? "1 Hour" : "ساعة واحدة"}</option>
              </select>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#C5A059]/20 hover:bg-[#C5A059]/35 border border-[#C5A059]/45 text-[#E5D3B3] text-[11px] font-bold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? "Add Audio" : "إضافة صوت"}</span>
            </button>
          </div>
          <div className={`flex items-center justify-between ${isMobile ? "flex-col gap-4" : "flex-row gap-6"}`}>
            {/* مشغل الفينيل + ذراع القراءة */}
            <div className="relative flex items-center justify-center shrink-0">
              <div
                onClick={togglePlayPause}
                className={`relative rounded-full bg-gradient-to-tr from-[#111] via-[#262626] to-[#0a0a0a] border-2 border-[#C5A059]/70 shadow-[0_0_30px_rgba(197,160,89,0.25)] flex items-center justify-center cursor-pointer ${
                  isMobile ? "w-28 h-28" : "w-44 h-44"
                } ${isPlaying ? "animate-[spin_7s_linear_infinite]" : ""}`}
              >
                <div className="absolute inset-2 rounded-full border border-white/10" />
                <div className="absolute inset-4 rounded-full border border-white/10" />
                <div className="absolute inset-6 rounded-full border border-[#C5A059]/25" />

                <div
                  className={`relative rounded-full bg-cover bg-center border-2 border-[#C5A059] flex items-center justify-center ${
                    isMobile ? "w-12 h-12" : "w-20 h-20"
                  }`}
                  style={{ backgroundImage: `url('${currentTrack?.cover || DEFAULT_GOLD_BG}')` }}
                >
                  <div className="w-3 h-3 rounded-full bg-[#080706] border border-[#E5D3B3]" />
                </div>
              </div>

              {/* ذراع القراءة المعدنية المتحركة */}
              <div
                className={`absolute -top-2 -right-3 origin-top-right transition-transform duration-700 pointer-events-none ${
                  isPlaying ? "rotate-[24deg]" : "rotate-0"
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#E5D3B3] to-[#7A6030] border border-black shadow-md" />
                <div className={`w-1 bg-gradient-to-b from-[#E5D3B3] to-[#C5A059] mx-auto rounded-full shadow ${isMobile ? "h-16" : "h-24"}`} />
                <div className="w-2.5 h-3.5 bg-[#C5A059] rounded-sm mx-auto -mt-0.5 rotate-12 border border-black/50" />
              </div>
            </div>

            {/* تفاصيل النشيد + الموجات الصوتية النابضة + أزرار التحكم */}
            <div className={`flex-1 flex flex-col justify-between space-y-3 ${isMobile ? "text-center w-full" : "text-start"}`}>
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/35 border border-[#C5A059]/40 text-[#E5D3B3] text-[11px] font-bold mb-1.5">
                  <Sparkles className="w-3 h-3 text-[#C5A059]" />
                  <span>{isEn ? "SamiQuran Studio" : "المكتبة الصوتية"}</span>
                </span>
                <h1 className={`font-extrabold text-[#F5EFE6] leading-snug ${isMobile ? "text-base" : "text-2xl"}`}>
                  {isEn ? currentTrack?.titleEn : currentTrack?.titleAr}
                </h1>
                <p className="text-xs text-[#E5D3B3]/75 mt-0.5">
                  {isEn ? currentTrack?.artistEn : currentTrack?.artistAr}
                </p>
              </div>

              {/* موجات صوتية نابضة ترتفع وتهبط مع الصوت */}
              <div className={`flex items-end gap-1 h-7 ${isMobile ? "justify-center" : "justify-start"}`}>
                {[35, 80, 55, 100, 65, 95, 45, 85, 60, 90, 40].map((height, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: isPlaying ? `${height}%` : "18%",
                      animationDelay: `${idx * 0.08}s`,
                    }}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-[#8C6D36] to-[#E5D3B3] transition-all duration-300 ${
                      isPlaying ? "animate-bounce" : ""
                    }`}
                  />
                ))}
              </div>

              {/* أزرار التحكم الرئيسية */}
              <div className={`flex flex-wrap items-center gap-2.5 pt-1 ${isMobile ? "justify-center" : "justify-start"}`}>
                <button
                  onClick={isEn ? playPrev : playNext}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#E5D3B3] transition cursor-pointer"
                  aria-label="Previous"
                >
                  {isEn ? <SkipBack className="w-4 h-4" /> : <SkipForward className="w-4 h-4" />}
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
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#E5D3B3] transition cursor-pointer"
                  aria-label="Next"
                >
                  {isEn ? <SkipForward className="w-4 h-4" /> : <SkipBack className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setIsLooping(!isLooping)}
                  className={`p-2 rounded-full border transition cursor-pointer ${
                    isLooping ? "bg-[#C5A059]/30 border-[#C5A059] text-[#E5D3B3]" : "bg-white/5 border-white/10 text-white/60"
                  }`}
                  title={isEn ? "Repeat" : "تكرار"}
                >
                  <Repeat className="w-4 h-4" />
                </button>
              </div>
            </div>
          <div className={`flex items-center justify-between ${isMobile ? "flex-col gap-4" : "flex-row gap-6"}`}>
            {/* مشغل الفينيل + ذراع القراءة */}
            <div className="relative flex items-center justify-center shrink-0">
              <div
                onClick={togglePlayPause}
                className={`relative rounded-full bg-gradient-to-tr from-[#111] via-[#262626] to-[#0a0a0a] border-2 border-[#C5A059]/70 shadow-[0_0_30px_rgba(197,160,89,0.25)] flex items-center justify-center cursor-pointer ${
                  isMobile ? "w-28 h-28" : "w-44 h-44"
                } ${isPlaying ? "animate-[spin_7s_linear_infinite]" : ""}`}
              >
                <div className="absolute inset-2 rounded-full border border-white/10" />
                <div className="absolute inset-4 rounded-full border border-white/10" />
                <div className="absolute inset-6 rounded-full border border-[#C5A059]/25" />

                <div
                  className={`relative rounded-full bg-cover bg-center border-2 border-[#C5A059] flex items-center justify-center ${
                    isMobile ? "w-12 h-12" : "w-20 h-20"
                  }`}
                  style={{ backgroundImage: `url('${currentTrack?.cover || DEFAULT_GOLD_BG}')` }}
                >
                  <div className="w-3 h-3 rounded-full bg-[#080706] border border-[#E5D3B3]" />
                </div>
              </div>

              {/* ذراع القراءة المعدنية المتحركة */}
              <div
                className={`absolute -top-2 -right-3 origin-top-right transition-transform duration-700 pointer-events-none ${
                  isPlaying ? "rotate-[24deg]" : "rotate-0"
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#E5D3B3] to-[#7A6030] border border-black shadow-md" />
                <div className={`w-1 bg-gradient-to-b from-[#E5D3B3] to-[#C5A059] mx-auto rounded-full shadow ${isMobile ? "h-16" : "h-24"}`} />
                <div className="w-2.5 h-3.5 bg-[#C5A059] rounded-sm mx-auto -mt-0.5 rotate-12 border border-black/50" />
              </div>
            </div>

            {/* تفاصيل النشيد + الموجات الصوتية النابضة + أزرار التحكم */}
            <div className={`flex-1 flex flex-col justify-between space-y-3 ${isMobile ? "text-center w-full" : "text-start"}`}>
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/35 border border-[#C5A059]/40 text-[#E5D3B3] text-[11px] font-bold mb-1.5">
                  <Sparkles className="w-3 h-3 text-[#C5A059]" />
                  <span>{isEn ? "SamiQuran Studio" : "المكتبة الصوتية"}</span>
                </span>
                <h1 className={`font-extrabold text-[#F5EFE6] leading-snug ${isMobile ? "text-base" : "text-2xl"}`}>
                  {isEn ? currentTrack?.titleEn : currentTrack?.titleAr}
                </h1>
                <p className="text-xs text-[#E5D3B3]/75 mt-0.5">
                  {isEn ? currentTrack?.artistEn : currentTrack?.artistAr}
                </p>
              </div>

              {/* موجات صوتية نابضة ترتفع وتهبط مع الصوت */}
              <div className={`flex items-end gap-1 h-7 ${isMobile ? "justify-center" : "justify-start"}`}>
                {[35, 80, 55, 100, 65, 95, 45, 85, 60, 90, 40].map((height, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: isPlaying ? `${height}%` : "18%",
                      animationDelay: `${idx * 0.08}s`,
                    }}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-[#8C6D36] to-[#E5D3B3] transition-all duration-300 ${
                      isPlaying ? "animate-bounce" : ""
                    }`}
                  />
                ))}
              </div>

              {/* أزرار التحكم الرئيسية */}
              <div className={`flex flex-wrap items-center gap-2.5 pt-1 ${isMobile ? "justify-center" : "justify-start"}`}>
                <button
                  onClick={isEn ? playPrev : playNext}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#E5D3B3] transition cursor-pointer"
                  aria-label="Previous"
                >
                  {isEn ? <SkipBack className="w-4 h-4" /> : <SkipForward className="w-4 h-4" />}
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
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#E5D3B3] transition cursor-pointer"
                  aria-label="Next"
                >
                  {isEn ? <SkipForward className="w-4 h-4" /> : <SkipBack className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setIsLooping(!isLooping)}
                  className={`p-2 rounded-full border transition cursor-pointer ${
                    isLooping ? "bg-[#C5A059]/30 border-[#C5A059] text-[#E5D3B3]" : "bg-white/5 border-white/10 text-white/60"
                  }`}
                  title={isEn ? "Repeat" : "تكرار"}
                >
                  <Repeat className="w-4 h-4" />
                </button>
              </div>
            </div>
                      </div>

          {/* شريط التصنيفات داخل مربع الأسطوانة نفسه */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4 pt-3 border-t border-white/10">
            {CATEGORIES.map((cat) => {
              const IconComponent = cat.icon;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#C5A059] text-black border-[#E5D3B3] shadow"
                      : "bg-black/35 hover:bg-black/55 text-[#E5D3B3] border-white/15"
                  }`}
                >
                  <IconComponent className={`w-3.5 h-3.5 ${cat.id === "favorites" && !isSelected ? "text-rose-400" : ""}`} />
                  <span>{isEn ? cat.labelEn : cat.labelAr}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? "bg-black/25 text-black" : "bg-white/10 text-white/80"}`}>
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
          </div>
        </section>
        {/* شريط البحث */}
        <div className="relative bg-black/25 backdrop-blur-md p-2.5 rounded-2xl border border-white/15">
          <Search className="w-4 h-4 text-[#C5A059] absolute top-5 right-5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? "Search..." : "ابحث في هذا القسم..."}
            className="w-full py-2 pr-9 pl-3 rounded-xl bg-black/30 border border-white/10 text-xs sm:text-sm text-white placeholder-white/45 outline-none focus:border-[#C5A059]"
          />
        </div>


        {/* 4. قائمة الصوتيات */}
        <div className="space-y-2">
          {filteredTracks.length === 0 ? (
            <p className="text-center py-8 text-xs text-white/60 bg-black/25 rounded-2xl border border-white/10">
              {selectedCategory === "favorites"
                ? isEn ? "No favorite tracks yet." : "لا توجد صوتيات في المفضلة بعد. اضغط على القلب بجانب أي نشيد لإضافته هنا."
                : isEn ? "No matching results." : "لا توجد نتائج مطابقة."}
            </p>
          ) : (
            filteredTracks.map((track) => {
              const isCurrent = track.id === currentTrackId;
              const isFav = favorites.includes(track.id);

              return (
                <div
                  key={track.id}
                  onClick={() => playTrackById(track.id)}
                  className={`flex items-center justify-between rounded-2xl border backdrop-blur-md transition-all cursor-pointer ${
                    isMobile ? "p-2.5" : "p-3.5"
                  } ${
                    isCurrent
                      ? "bg-[#C5A059]/25 border-[#C5A059]"
                      : "bg-black/25 hover:bg-black/40 border-white/15"
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <div
                      className={`rounded-full p-0.5 bg-gradient-to-tr from-[#7A6030] to-[#E5D3B3] shrink-0 ${
                        isMobile ? "w-9 h-9" : "w-11 h-11"
                      } ${isCurrent && isPlaying ? "animate-[spin_6s_linear_infinite]" : ""}`}
                    >
                      <div
                        className="w-full h-full rounded-full bg-cover bg-center flex items-center justify-center relative overflow-hidden"
                        style={{ backgroundImage: `url('${track.cover || DEFAULT_GOLD_BG}')` }}
                      >
                        <div className="absolute inset-0 bg-black/40" />
                        <div className="relative z-10 text-[#E5D3B3]">
                          {isCurrent && isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    </div>

                    <div className="truncate">
                      <h3 className={`font-bold truncate ${isMobile ? "text-xs" : "text-sm"} ${isCurrent ? "text-[#E5D3B3]" : "text-white"}`}>
                        {isEn ? track.titleEn : track.titleAr}
                      </h3>
                      <p className="text-[11px] text-white/60 truncate">
                        {isEn ? track.artistEn : track.artistAr}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isCurrent && isPlaying && (
                      <div className="flex items-end gap-0.5 h-3.5 px-1">
                        <span className="w-0.5 h-full bg-[#C5A059] animate-bounce" />
                        <span className="w-0.5 h-2/3 bg-[#E5D3B3] animate-bounce [animation-delay:0.15s]" />
                        <span className="w-0.5 h-full bg-[#C5A059] animate-bounce [animation-delay:0.3s]" />
                      </div>
                    )}

                    <span className="text-[11px] text-white/70 font-mono bg-black/30 px-2 py-0.5 rounded-md">
                      {track.duration}
                    </span>

                    <button
                      onClick={(e) => toggleFavorite(track.id, e)}
                      className="p-1.5 rounded-full hover:bg-white/10 transition cursor-pointer"
                      aria-label="Favorite"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? "text-rose-500 fill-rose-500" : "text-white/40"}`} />
                    </button>

                    {track.isCustom && (
                      <button
                        onClick={(e) => handleDeleteCustomTrack(track.id, e)}
                        className="p-1.5 rounded-full hover:bg-rose-500/20 text-rose-400 transition cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 5. المشغل السفلي المدمج */}
      {currentTrack && (
        <div className={`fixed bottom-0 inset-x-0 z-40 bg-[#0A0908]/85 backdrop-blur-xl border-t border-[#C5A059]/45 shadow-2xl ${isMobile ? "px-3 py-2" : "px-6 py-3"}`}>
          <div className="max-w-4xl mx-auto flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-[10px] text-white/75 font-mono">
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
                className="flex-1 accent-[#C5A059] h-1 bg-white/20 rounded-lg cursor-pointer"
              />
              <span>{formatTime(duration)}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 truncate max-w-[50%]">
                <div
                  className={`w-8 h-8 rounded-full border border-[#C5A059] bg-cover bg-center shrink-0 ${
                    isPlaying ? "animate-[spin_6s_linear_infinite]" : ""
                  }`}
                  style={{ backgroundImage: `url('${currentTrack.cover || DEFAULT_GOLD_BG}')` }}
                />
                <p className="text-xs font-bold text-[#E5D3B3] truncate">
                  {isEn ? currentTrack.titleEn : currentTrack.titleAr}
                </p>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <button onClick={isEn ? playPrev : playNext} className="p-1.5 text-white/85 hover:text-[#E5D3B3] cursor-pointer">
                  {isEn ? <SkipBack className="w-4 h-4" /> : <SkipForward className="w-4 h-4" />}
                </button>

                <button
                  onClick={togglePlayPause}
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E5D3B3] to-[#C5A059] text-black flex items-center justify-center shadow cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>

                <button onClick={isEn ? playNext : playPrev} className="p-1.5 text-white/85 hover:text-[#E5D3B3] cursor-pointer">
                  {isEn ? <SkipForward className="w-4 h-4" /> : <SkipBack className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}






