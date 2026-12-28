"use client";
import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Plus, Lock, Trash2, Download, CheckCircle2, Heart, X, Repeat } from "lucide-react";

const BG = "/darkmoon_art-background-1431243.jpg";
const DIR = ["https://raw", "githubusercontent.com", "samihamri202-bit", "Muslim-Plus", "main", "public"].join(".").replace("com.", "com/").replace("bit.", "bit/").replace("Plus.", "Plus/").replace("main.", "main/") + "/";
const toUrl = (f: string) => DIR + encodeURIComponent(f).replace(/[()!'*]/g, c => "%" + c.charCodeAt(0).toString(16));
const yt = (id: string) => ["https://i", "ytimg.com", "vi", id, "hqdefault.jpg"].join(".").replace("com.", "com/").replace("vi.", "vi/").replace(id + ".", id + "/");

interface Track {
  id: string;
  title: string;
  artist: string;
  category: string;
  file?: string;
  audioUrl?: string;
  cover: string;
}
const LIST = [
  ["1", "تكبيرات العيد", "هاشم السقاف", "takbirat", "تكبيرات العيد _هاشم السقاف_128k.mp3", "QbuLnB0CY40"],
  ["2", "تلبية الحج", "هاشم السقاف", "takbirat", "تلبية الحج بصوت هاشم السقاف _ لبيك اللهم لبيك بصوت يلامس القلوب_128k.mp3", "mNSus8_fxn0"],
  ["3", "يا ملاذ الهاربين", "محمد زاهر البارقي", "takbirat", "_يا ملاذ الهاربين _ دعاء مؤثر - محمد زاهر البارقي_128k (1).mp3", "HVk_EGtozA8"],
  ["4", "قد جاءنا رمضان", "أحمد الأقصري", "takbirat", "qad_jaana_ramadan.mp3", "YTKryn8MeoM"],
  ["5", "يا طيبة", "سبيستون", "takbirat", "سبيستون _ يا طيبة - المدينة المنورة_128k.mp3", "YoAU-tciuVs"],
  ["6", "طلع البدر علينا", "مسلسل عمر", "nasheed", "#MBC1 - #مسلسل_عمر - طلع البدرعلينا - الأنشودة الكاملة_128k.mp3", "Bsp9UfQkgf4"],
  ["7", "دربنا درب طويل", "أناشيد إسلامية", "nasheed", "Nasheed - Darbuna Darbun _ دربنا درب طويل _ ناشيد رآآئع - with English translation_128k.mp3", "v5ysvcrxolM"],
  ["8", "قالوا له خالفت أقوال الشيوخ", "Nida Digital", "nasheed", "Nasheed_ Qalu Lahu Khalafta - قالوا له خالفت أقوال الشيوخ _ أنشودة جديدة - Nida Digital_128k.mp3", "aeIydG7VzLI"],
  ["9", "إذا ما قال لي ربي", "مختارات إنشادية", "nasheed", "iza_ma_qala_li_rabbi.mp3", "SDA9wW6FtwA"],
  ["10", "كشوق الليالي", "محمد العمري", "nasheed", "kashawq_allayali.mp3", "MluY7b4VzUE"],
  ["11", "لسوف أعود يا أمي", "أحمد بوخاطر", "nasheed", "ommi.mp3", "xIZtunlWEjc"],
  ["12", "تذكرت الوقوف", "أبو عمار", "nasheed", "tathakkartu_alwuquf.mp3", "8EF5erLYxu0"],
  ["13", "طويل الشوق", "أحمد بوخاطر", "nasheed", "taweel_alshawq.mp3", "o2W8_mvLuxU"],
  ["14", "سبحان الله", "مختارات إنشادية", "nasheed", "ya_rafeeq_aldarb.mp3", "W6Cfr0PP2lQ"],
  ["15", "سأقبل يا خالقي من جديد", "إسلام صبحي", "nasheed", "أنشودة - سأقبل يا خالقي من جديد - إسلام صبحي Nasheed - Sauqbilu Ya Khaliqi Min Jadeed_128k.mp3", "Oazg-Vogc9s"],
  ["16", "القول قول الصوارم", "أناشيد حماسية", "nasheed", "أنشودة القول قول الصوارم_128k.mp3", "onpOOEtvBZg"],
  ["17", "جادك الغيث", "محمد بشير", "nasheed", "جادك الغيث بدون موسيقى _ محمد بشير _ Mohammad Bashir _ Jadaka AlGhaith (Vocals Only)_128k.mp3", "5Jf7Bgc2Uo4"],
  ["18", "ربوع المجد", "أناشيد إسلامية", "nasheed", "ربوع المجد_128k.mp3", "49ZNFRcyiCg"],
  ["19", "رحلت إلى بحار العشق حلمي", "أناشيد روحانية", "nasheed", "رحلت اللى بحار العشق حلمي_128k.mp3", "ZxVB5x3sfYs"],
  ["20", "كنت ميتاً", "موسى العميرة", "nasheed", "كنت ميتا (( النسخة الأصلية )) #موسى_العميرة #كنت_ميتا_128k.mp3", "mEt7OjeVZos"],
  ["21", "زايد الوفا", "أحمد بوخاطر", "nasheed", "زايد الوفاء - أحمد بوخاطر Zayed Al wafa - Ahmed Bukhatir_128k.mp3", "7hewSKpkgSM"],
  ["22", "موال السر الوحيد", "ناصر السعيد", "nasheed", "موال _ السر الوحيد _ أداء وكلمات _ ناصر السعيد_128k.mp3", "7-pOZlWDN6o"],
  ["23", "نشيد آيات (الفكر يا إنسان)", "ناصر السعيد", "nasheed", "نشيد آيات - الفكر يا إنسان لو أطلقته _ كلمات وأداء_ ناصر السعيد_128k.mp3", "kN4iGoGwRIs"],
  ["24", "نشيد وعدنا", "ناصر السعيد", "nasheed", "نشيد جديد لـ ناصر السعيد _ وعدنا_128k.mp3", "Jph6il3BKiA"],
  ["25", "قُم فإن الله لا يرضى", "أناشيد حماسية", "nasheed", "نشّيد قُم فإنَ الَّله لا يرضى بأن تحيىٰ ذليلا_أناشيد-Anashed_128k.mp3", "fwt9YanGNjs"],
  ["26", "القصيدة المقصورة للمتنبي", "أسامة الواعظ", "qasida", "ألا كل ماشية الخيزلى - القصيدة المقصورة للمتنبي بصوت أسامة الواعظ_128k.mp3", "FS6yzxsvFao"],
  ["27", "بم التعلل؟ (المتنبي)", "أسامة الواعظ", "qasida", "بم التعلل؟ قصيدة للمتنبي بصوت_ أسامة الواعظ_128k.mp3", "4P8B3jUlMRg"],
  ["28", "سأحمل روحي على راحتي", "أسامة الواعظ", "qasida", "سَأَحمِلُ روحي عَلى راحَتي🪶 أسامة الواعظ_128k.mp3", "z-oYtfrb3kE"],
  ["29", "فلما أنخنا ركزنا الرماح", "المتنبي", "qasida", "فلما أنخنا ركزنا الرماح (قصيدة المتنبي)_128k.mp3", "rHujPJaT0lE"],
  ["30", "رأيتُ الناسَ قد مالوا", "أسامة الواعظ", "qasida", "قصيدة رأيتُ الناسَ قد مالوا __ إلقاء _ أسامة الواعظ _128k.mp3", "k2GWd0GSSxQ"],
  ["31", "هل تذكرون غريباً عاده شجن", "أسامة الواعظ", "qasida", "هل تذكرون غريبا عاده شجن _ ابن زيدون _ اسامة الواعظ_128k.mp3", "P9iEsbKg3tg"],
  ["32", "هموم الحياة جبال ثقال", "أحمد النفيس", "nasheed", "humum_alhayah.mp3", "HatTHuRJz4o"],
  ["33", "سبيل مريح", "محمد المقيط", "nasheed", "سبيل مريح _ محمد المقيط 2015 _ كلمات أ. وفاء محمد وأسماء بركات_128k.mp3", "kqk58wOpfHA"],
  ["34", "يا رفيق الدرب هيا", "موسى العميرة", "nasheed", "يارفيق الدرب هيا __ موسى العميرة_128k.mp3", "yOWGPSmu-ko"]
];
const INITIAL_TRACKS: Track[] = LIST.map(([id, title, artist, category, file, vid]) => ({
  id, title, artist, category, file, cover: yt(vid)
}));

export default function NasheedPage() {
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [idx, setIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [loop, setLoop] = useState<boolean>(false);
  const [cat, setCat] = useState<string>("all");
  const [favs, setFavs] = useState<string[]>([]);
  const [offline, setOffline] = useState<string[]>([]);
  const [speed, setSpeed] = useState<number>(1);
  const [vol, setVol] = useState<number>(1);
  const [muted, setMuted] = useState<boolean>(false);
  const [time, setTime] = useState<number>(0);
  const [dur, setDur] = useState<number>(0);
  const [audioSrc, setAudioSrc] = useState<string>("");
  const [bars, setBars] = useState<number[]>(Array(16).fill(12));

  const [modal, setModal] = useState<boolean>(false);
  const [pin, setPin] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [nTitle, setNTitle] = useState("");
  const [nArtist, setNArtist] = useState("");
  const [nCat, setNCat] = useState("nasheed");
  const [nUrl, setNUrl] = useState("");
  const [nYt, setNYt] = useState("");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const t = localStorage.getItem("sami_final_tracks");
      if (t) setTracks(JSON.parse(t));
      const f = localStorage.getItem("sami_favs");
      if (f) setFavs(JSON.parse(f));
      const o = localStorage.getItem("sami_off");
      if (o) setOffline(JSON.parse(o));
    } catch {}
  }, []);

  const current = tracks[idx] || tracks[0];

  useEffect(() => {
    let objUrl: string | null = null;
    async function loadAudio() {
      if (!current) return;
      const raw = current.audioUrl || (current.file ? toUrl(current.file) : "");
      if (typeof window !== "undefined" && "caches" in window && offline.includes(current.id)) {
        const c = await caches.open("sami-offline");
        const m = await c.match(raw);
        if (m) {
          objUrl = URL.createObjectURL(await m.blob());
          setAudioSrc(objUrl);
          return;
        }
      }
      setAudioSrc(raw);
    }
    loadAudio();
    return () => { if (objUrl) URL.revokeObjectURL(objUrl); };
  }, [idx, offline, current]);

  const setupVisualizer = () => {
    if (!audioRef.current || ctxRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaElementSource(audioRef.current);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
    } catch {}
  };

  useEffect(() => {
    const updateBars = () => {
      if (playing && analyserRef.current) {
        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(data);
        const nextBars = Array.from({ length: 16 }, (_, i) => {
          const val = data[i + 1] || 0;
          return Math.max(12, Math.min(100, Math.round((val / 255) * 100)));
        });
        setBars(nextBars);
      } else if (!playing) {
        setBars(Array(16).fill(12));
      }
      animRef.current = requestAnimationFrame(updateBars);
    };
    animRef.current = requestAnimationFrame(updateBars);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [playing]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.volume = muted ? 0 : vol;
      audioRef.current.loop = loop;
    }
  }, [speed, vol, muted, loop]);

  const playTrack = (i: number) => {
    setupVisualizer();
    if (ctxRef.current?.state === "suspended") ctxRef.current.resume();
    setIdx(i);
    setPlaying(true);
    setTimeout(() => audioRef.current?.play().catch(() => setPlaying(false)), 80);
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    setupVisualizer();
    if (ctxRef.current?.state === "suspended") ctxRef.current.resume();
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const toggleOffline = async (t: Track, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!("caches" in window)) return;
    const c = await caches.open("sami-offline");
    const raw = t.audioUrl || (t.file ? toUrl(t.file) : "");
    let next = [...offline];
    if (offline.includes(t.id)) {
      await c.delete(raw);
      next = next.filter(x => x !== t.id);
    } else {
      try { await c.add(raw); next.push(t.id); } catch { return; }
    }
    setOffline(next);
    localStorage.setItem("sami_off", JSON.stringify(next));
  };

  const toggleFav = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    setFavs(next);
    localStorage.setItem("sami_favs", JSON.stringify(next));
  };

  const deleteTrack = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tracks.length <= 1) return;
    const next = tracks.filter(t => t.id !== id);
    setTracks(next);
    localStorage.setItem("sami_final_tracks", JSON.stringify(next));
    if (idx >= next.length) setIdx(0);
  };

  const addNew = () => {
    if (!nTitle.trim() || !nUrl.trim()) return;
    const m = nYt.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([a-zA-Z0-9_-]{11})/);
    const cover = m ? yt(m[1]) : (nYt.trim() || yt("QbuLnB0CY40"));
    const next = [{ id: String(Date.now()), title: nTitle.trim(), artist: nArtist.trim() || "سامي للقرآن", category: nCat, audioUrl: nUrl.trim(), cover }, ...tracks];
    setTracks(next);
    localStorage.setItem("sami_final_tracks", JSON.stringify(next));
    setModal(false); setNTitle(""); setNArtist(""); setNUrl(""); setNYt(""); setIdx(0);
  };
  const fmt = (s: number) => !s || isNaN(s) ? "00:00" : `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const isOffNow = current ? offline.includes(current.id) : false;
  const isFavNow = current ? favs.includes(current.id) : false;

  const filtered = tracks.filter(t =>
    cat === "all" ? true :
    cat === "favorites" ? favs.includes(t.id) :
    cat === "offline" ? offline.includes(t.id) :
    t.category === cat
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen text-amber-50 p-3 md:p-6 bg-cover bg-center bg-fixed relative selection:bg-amber-400 selection:text-black"
      style={{ backgroundImage: `url('${BG}')` }}
    >
      <div className="fixed inset-0 bg-gradient-to-b from-black/80 via-stone-950/65 to-black/90 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-7 items-start">
        
        {/* 1. المشغل العصري */}
        <div className="md:col-span-5 md:sticky md:top-6 bg-black/65 backdrop-blur-2xl rounded-[2rem] p-4 md:p-6 border border-amber-400/40 shadow-[0_15px_50px_rgba(245,158,11,0.22)] flex flex-col items-center">
          
          <div className="relative w-full aspect-square max-w-[270px] md:max-w-[320px] rounded-3xl overflow-hidden border-2 border-amber-400/50 shadow-[0_12px_35px_rgba(0,0,0,0.85)] group">
            <img
              src={current?.cover || ""}
              alt={current?.title || ""}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

            {/* أعمدة صوتية ذهبية متوسطة وشفافة تتحرك مع الإيقاع */}
            <div className="absolute bottom-3 inset-x-4 h-11 md:h-12 flex items-end justify-between gap-2 px-2 pointer-events-none">
              {bars.map((height, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-md bg-gradient-to-t from-amber-500/50 via-amber-400/55 to-yellow-200/65 backdrop-blur-xs transition-all duration-75"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>

          <div className="w-full text-center mt-4">
            <h2 className="font-bold text-base md:text-xl text-amber-200 line-clamp-1">{current?.title}</h2>
            <p className="text-xs md:text-sm text-amber-400/80 mt-0.5">{current?.artist}</p>
          </div>

          <div className="w-full mt-3">
            <input
              type="range"
              min={0}
              max={dur || 100}
              value={time}
              onChange={e => { const v = Number(e.target.value); setTime(v); if (audioRef.current) audioRef.current.currentTime = v; }}
              className="w-full accent-amber-400 cursor-pointer h-1.5 bg-amber-950/80 rounded-lg"
            />
            <div className="flex justify-between text-[11px] text-amber-200/75 mt-1 font-mono">
              <span>{fmt(time)}</span>
              <span>{fmt(dur)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 md:gap-4 my-3">
            <button
              onClick={() => setLoop(!loop)}
              aria-label="Repeat"
              className={`w-10 h-10 rounded-full flex items-center justify-center border transition ${
                loop ? "bg-amber-400 text-black border-amber-200" : "bg-amber-500/10 text-amber-200/80 border-amber-400/25 hover:bg-amber-500/20"
              }`}
            >
              <Repeat className="w-4 h-4" />
            </button>

            <button
              onClick={() => playTrack((idx - 1 + tracks.length) % tracks.length)}
              aria-label="Previous"
              className="w-11 h-11 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-100 flex items-center justify-center transition"
            >
              <SkipForward className="w-5 h-5" />
            </button>

            <button
              onClick={togglePlay}
              aria-label="Play or Pause"
              className="w-15 h-15 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 hover:from-amber-200 hover:to-yellow-500 text-black border-2 border-amber-100 shadow-[0_0_25px_rgba(251,191,36,0.75)] flex items-center justify-center transition transform hover:scale-105"
            >
              {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>

            <button
              onClick={() => playTrack((idx + 1) % tracks.length)}
              aria-label="Next"
              className="w-11 h-11 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-100 flex items-center justify-center transition"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              onClick={() => current && toggleFav(current.id, { stopPropagation: () => {} } as React.MouseEvent)}
              aria-label="Favorite"
              className={`w-10 h-10 rounded-full flex items-center justify-center border transition ${
                isFavNow ? "bg-rose-500/20 border-rose-500/50 text-rose-400" : "bg-amber-500/10 text-amber-200/80 border-amber-400/25 hover:bg-amber-500/20"
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavNow ? "fill-rose-500 text-rose-500" : ""}`} />
            </button>
          </div>

          <div className="w-full pt-3 border-t border-amber-500/25 flex items-center justify-between gap-2 text-xs">
            <select
              value={speed}
              onChange={e => setSpeed(Number(e.target.value))}
              className="border border-amber-400/40 rounded-xl px-2.5 py-1.5 bg-black/80 text-amber-200 font-bold focus:outline-none"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1.0x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2.0x</option>
            </select>

            <div className="flex items-center gap-2 flex-1 justify-center">
              <button onClick={() => setMuted(!muted)} className="text-amber-300">
                {muted || vol === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : vol}
                onChange={e => { setVol(Number(e.target.value)); setMuted(false); }}
                className="w-24 md:w-32 accent-amber-400 cursor-pointer"
              />
            </div>

            <button
              onClick={() => current && toggleOffline(current)}
              aria-label="Offline"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition ${
                isOffNow ? "bg-amber-400 text-black border-amber-200" : "bg-amber-500/15 text-amber-200 border-amber-400/35"
              }`}
            >
              {isOffNow ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            </button>
          </div>

          <audio
            ref={audioRef}
            src={audioSrc}
            crossOrigin="anonymous"
            onTimeUpdate={() => setTime(audioRef.current?.currentTime || 0)}
            onLoadedMetadata={() => setDur(audioRef.current?.duration || 0)}
            onEnded={() => playTrack((idx + 1) % tracks.length)}
          />
        </div>

        {/* 2. القائمة والتبويبات */}
        <div className="md:col-span-7 bg-black/65 backdrop-blur-2xl rounded-[2rem] p-4 md:p-6 border border-amber-400/40 shadow-[0_15px_50px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-bold text-lg md:text-xl text-amber-300">المكتبة الصوتية ({tracks.length})</h2>
            <button
              onClick={() => setModal(true)}
              className="bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-600 hover:from-amber-300 hover:to-yellow-500 text-black px-3.5 py-2 rounded-xl text-xs md:text-sm font-bold flex items-center gap-1.5 shadow-[0_0_20px_rgba(251,191,36,0.35)] transition"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة</span>
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
            {[
              { id: "all", label: "الكل" },
              { id: "favorites", label: "المفضلة" },
              { id: "offline", label: "المحفوظة" },
              { id: "nasheed", label: "الأناشيد" },
              { id: "qasida", label: "القصائد" },
              { id: "takbirat", label: "التكبيرات" },
              { id: "dua", label: "الأدعية" },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setCat(t.id)}
                className={`px-4 py-1.5 rounded-full text-xs md:text-sm font-bold whitespace-nowrap border transition ${
                  cat === t.id
                    ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-amber-200 shadow-[0_0_15px_rgba(251,191,36,0.45)]"
                    : "bg-amber-500/10 text-amber-200/85 border-amber-400/25 hover:bg-amber-500/20"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {filtered.map(t => {
              const realIdx = tracks.findIndex(x => x.id === t.id);
              const isFav = favs.includes(t.id);
              const isOff = offline.includes(t.id);
              return (
                <div
                  key={t.id}
                  onClick={() => playTrack(realIdx)}
                  className={`flex items-center justify-between p-2.5 md:p-3 rounded-2xl border cursor-pointer transition ${
                    realIdx === idx
                      ? "border-amber-400 bg-gradient-to-r from-amber-500/25 to-yellow-600/15 shadow-[0_0_20px_rgba(251,191,36,0.2)]"
                      : "border-amber-500/20 bg-black/40 hover:border-amber-400/60 hover:bg-amber-500/10"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={t.cover} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-amber-400/50" />
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs md:text-sm text-amber-100 truncate">{t.title}</h4>
                      <p className="text-[11px] md:text-xs text-amber-300/75 truncate">{t.artist}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button onClick={e => toggleOffline(t, e)} className="p-1.5 rounded-lg hover:bg-amber-500/20 text-amber-300">
                      {isOff ? <CheckCircle2 className="w-4 h-4 text-amber-400" /> : <Download className="w-4 h-4" />}
                    </button>

                    <button onClick={e => toggleFav(t.id, e)} className="p-1.5 rounded-lg hover:bg-amber-500/20">
                      <Heart className={`w-4 h-4 ${isFav ? "fill-rose-500 text-rose-500" : "text-amber-300/70"}`} />
                    </button>

                    {isAdmin && (
                      <button
                        onClick={e => deleteTrack(t.id, e)}
                        className="w-8 h-8 rounded-full bg-rose-500/20 border border-rose-500/60 hover:bg-rose-500/40 text-rose-400 flex items-center justify-center transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. نافذة الإدارة 2026 */}
      {modal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-stone-950 border border-amber-400/50 p-6 rounded-3xl w-full max-w-md space-y-3.5 text-amber-50 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-amber-400">{isAdmin ? "إضافة صوت" : "رمز الإدارة"}</h3>
              <button onClick={() => setModal(false)} className="p-1 rounded-lg hover:bg-amber-500/20 text-amber-300">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!isAdmin ? (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 text-sm text-amber-200/85">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>أدخل الرمز 2026:</span>
                </div>
                <input
                  type="password"
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  placeholder="****"
                  className="w-full p-3 bg-black/70 border border-amber-400/40 rounded-xl text-center text-lg tracking-widest text-amber-300 focus:outline-none"
                />
                <button
                  onClick={() => { if (pin === "2026") setIsAdmin(true); }}
                  className="w-full bg-gradient-to-r from-amber-400 to-yellow-600 text-black py-2.5 rounded-xl font-bold shadow-md"
                >
                  تأكيد
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <input type="text" value={nTitle} onChange={e => setNTitle(e.target.value)} placeholder="العنوان" className="w-full p-2.5 bg-black/70 border border-amber-400/30 rounded-xl text-sm text-amber-100" />
                <input type="text" value={nArtist} onChange={e => setNArtist(e.target.value)} placeholder="المنشد" className="w-full p-2.5 bg-black/70 border border-amber-400/30 rounded-xl text-sm text-amber-100" />
                <select value={nCat} onChange={e => setNCat(e.target.value)} className="w-full p-2.5 bg-black/70 border border-amber-400/30 rounded-xl text-sm text-amber-100">
                  <option value="nasheed">الأناشيد</option>
                  <option value="qasida">القصائد</option>
                  <option value="takbirat">التكبيرات</option>
                   <option value="dua">الأدعية</option>
                </select>
                <input type="url" value={nUrl} onChange={e => setNUrl(e.target.value)} placeholder="رابط الصوت المباشر (.mp3)" className="w-full p-2.5 bg-black/70 border border-amber-400/30 rounded-xl text-sm text-amber-100" />
                <input type="url" value={nYt} onChange={e => setNYt(e.target.value)} placeholder="رابط يوتيوب للصورة" className="w-full p-2.5 bg-black/70 border border-amber-400/30 rounded-xl text-sm text-amber-100" />

                <div className="flex justify-end gap-2 pt-2">
                  <button onClick={() => setModal(false)} className="bg-amber-500/15 px-4 py-2 rounded-xl text-sm font-bold text-amber-200">إلغاء</button>
                  <button onClick={addNew} className="bg-gradient-to-r from-amber-400 to-yellow-600 text-black px-4 py-2 rounded-xl text-sm font-bold">حفظ</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}







