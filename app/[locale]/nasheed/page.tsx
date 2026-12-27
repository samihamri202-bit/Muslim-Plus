"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Play, Pause, SkipForward, SkipBack, Volume2, VolumeX,
  Music, Sparkles, Search, Repeat, Heart, Disc
} from "lucide-react";

interface Track {
  id: number;
  titleAr: string;
  titleEn: string;
  artistAr: string;
  artistEn: string;
  category: "takbirat" | "nasheed" | "dua";
  src: string;
  cover?: string; // صورة اختيارية لكل نشيد
  duration: string;
}

const DEFAULT_GOLD_BG = "/darkmoon_art-background-1431243.jpg";

// أضف أناشيدك وصورها هنا بكل سهولة
const TRACKS: Track[] = [
  {
    id: 1,
    titleAr: "تكبيرات العيد كاملة (الحرم المكي)",
    titleEn: "Eid Takbirat (Makkah)",
    artistAr: "مؤذنو المسجد الحرام",
    artistEn: "Masjid Al-Haram",
    category: "takbirat",
    src: "/audio/takbirat.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "04:15",
  },
  {
    id: 2,
    titleAr: "طلع البدر علينا",
    titleEn: "Tala' al-Badru 'Alayna",
    artistAr: "أناشيد تراثية",
    artistEn: "Traditional Nasheed",
    category: "nasheed",
    src: "/audio/talaa-al-badru.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "03:40",
  },
  {
    id: 3,
    titleAr: "مولاي صل وسلم دائما أبدا",
    titleEn: "Mawlaya Salli Wa Sallim",
    artistAr: "مدائح نبوية",
    artistEn: "Prophetic Praise",
    category: "nasheed",
    src: "/audio/mawlaya.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "05:10",
  },
  {
    id: 4,
    titleAr: "لبيك اللهم لبيك (التلبية)",
    titleEn: "Talbiyah (Labbayk Allahumma)",
    artistAr: "تلبية الحج",
    artistEn: "Hajj Talbiyah",
    category: "takbirat",
    src: "/audio/talbiyah.mp3",
    cover: DEFAULT_GOLD_BG,
    duration: "02:55",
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
              {/* هالة ذهبية متوهجة خلف الأسطوانة عند التشغيل */}
              <div
                className={`absolute w-44 h-44 rounded-full bg-[#D4AF37]/30 blur-2xl transition-opacity duration-700 ${
                  isPlaying ? "opacity-100 animate-pulse" : "opacity-20"
                }`}
              />

              {/* جسم الأسطوانة الدوار */}
              <div
                onClick={togglePlayPause}
                className={`relative w-36 h-36 sm:w-44 sm:h-44 rounded-full p-2 bg-gradient-to-tr from-[#8A6208] via-[#FFD700] to-[#FFF3C4] shadow-[0_0_35px_rgba(212,175,55,0.5)] cursor-pointer transition-transform duration-500 hover:scale-105 ${
                  isPlaying ? "animate-[spin_8s_linear_infinite]" : ""
                }`}
              >
                {/* صورة النشيد داخل الأسطوانة */}
                <div
                  className="w-full h-full rounded-full bg-cover bg-center relative flex items-center justify-center overflow-hidden border-2 border-black/60"
                  style={{ backgroundImage: `url('${currentTrack?.cover || DEFAULT_GOLD_BG}')` }}
                >
                  <div className="absolute inset-0 bg-black/30" />
                  {/* خطوط الأسطوانة الدائرية */}
                  <div className="absolute inset-3 rounded-full border border-white/20" />
                  <div className="absolute inset-6 rounded-full border border-[#FFD700]/30" />

                  {/* مركز الأسطوانة (ثقب الـ CD الذهبي) */}
                  <div className="relative z-10 w-10 h-10 rounded-full bg-[#0B0904] border-2 border-[#FFD700] flex items-center justify-center shadow-inner">
                    <div className="w-3 h-3 rounded-full bg-[#FFD700]" />
                  </div>
                </div>
              </div>
            </div>

            {/* تفاصيل النشيد الحالي وأزرار التحكم السريعة */}
            <div className="flex-1 text-center md:text-start space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#FFF3C4] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>{isEn ? "Islamic Audio Studio" : "المكتبة الصوتية الملكية"}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FFF8DC] via-[#FFD700] to-[#D4AF37]">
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

        {/* شريط البحث والأقسام الشفاف */}
        <div className="space-y-3 bg-black/40 backdrop-blur-xl p-4 rounded-2xl border border-[#D4AF37]/35 shadow-xl">
          <div className="relative">
            <Search className="w-4 h-4 text-[#D4AF37] absolute top-3.5 right-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? "Search nasheed or takbirat..." : "ابحث عن نشيد أو تكبيرات..."}
              className="w-full py-2.5 pr-10 pl-4 rounded-xl bg-black/45 border border-[#D4AF37]/40 text-sm text-white placeholder-[#FFF3C4]/45 outline-none focus:border-[#FFD700]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", labelAr: "الكل", labelEn: "All" },
              { id: "takbirat", labelAr: "التكبيرات والتلبية", labelEn: "Takbirat" },
              { id: "nasheed", labelAr: "أناشيد دينية", labelEn: "Nasheeds" },
              { id: "dua", labelAr: "أدعية مختارة", labelEn: "Duas" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-gradient-to-r from-[#FFF3C4] via-[#D4AF37] to-[#AA7C11] text-black shadow-[0_0_15px_rgba(212,175,55,0.5)]"
                    : "bg-white/10 hover:bg-white/20 text-[#FFF3C4] border border-[#D4AF37]/30"
                }`}
              >
                {isEn ? cat.labelEn : cat.labelAr}
              </button>
            ))}
          </div>
        </div>

        {/* قائمة الأناشيد ببطاقات زجاجية شفافة وأسطوانة مصغرة لكل نشيد */}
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
                  {/* صورة النشيد كقرص مصغر يدور عند التشغيل */}
                  <div
                    className={`relative w-12 h-12 rounded-full p-0.5 bg-gradient-to-tr from-[#8A6208] to-[#FFD700] shrink-0 shadow-md ${
                      isCurrent && isPlaying ? "animate-[spin_6s_linear_infinite]" : ""
                    }`}
                  >
                    <div
                      className="w-full h-full rounded-full bg-cover bg-center flex items-center justify-center relative overflow-hidden"
                      style={{ backgroundImage: `url('${track.cover || DEFAULT_GOLD_BG}')` }}
                    >
                      <div className="absolute inset-0 bg-black/40" />
                      <div className="relative z-10 text-[#FFD700]">
                        {isCurrent && isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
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
                  <span className="text-xs text-[#FFF3C4]/80 font-mono">{track.duration}</span>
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
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#0D0A04]/85 backdrop-blur-2xl border-t-2 border-[#D4AF37]/70 px-4 py-3.5 shadow-[0_-10px_40px_rgba(0,0,0,0.85)]">
          <div className="max-w-4xl mx-auto flex flex-col gap-2.5">
            {/* شريط التقدم الزمني */}
            <div className="flex items-center gap-3 text-[11px] text-[#FFF3C4]/85 font-mono">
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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 truncate max-w-[45%]">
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
