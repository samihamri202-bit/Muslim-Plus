"use client";
import React, { useState, useRef, useEffect } from "react";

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
  ["4", "قد جاءنا رمضان", "أحمد حسن الأقصري", "takbirat", "qad_jaana_ramadan.mp3", "YTKryn8MeoM"],
  ["5", "يا طيبة", "سبيستون", "takbirat", "سبيستون _ يا طيبة - المدينة المنورة_128k.mp3", "YoAU-tciuVs"],
  ["6", "طلع البدر علينا", "مسلسل عمر", "nasheed", "#MBC1 - #مسلسل_عمر - طلع البدرعلينا - الأنشودة الكاملة_128k.mp3", "Bsp9UfQkgf4"],
  ["7", "دربنا درب طويل", "أناشيد إسلامية", "nasheed", "Nasheed - Darbuna Darbun _ دربنا درب طويل _ ناشيد رآآئع - with English translation_128k.mp3", "v5ysvcrxolM"],
  ["8", "قالوا له خالفت أقوال الشيوخ", "Nida Digital", "nasheed", "Nasheed_ Qalu Lahu Khalafta - قالوا له خالفت أقوال الشيوخ _ أنشودة جديدة - Nida Digital_128k.mp3", "aeIydG7VzLI"],
  ["9", "إذا ما قال لي ربي", "مختارات إنشادية", "nasheed", "iza_ma_qala_li_rabbi.mp3", "SDA9wW6FtwA"],
  ["10", "كشوق الليالي", "محمد العمري", "nasheed", "kashawq_allayali.mp3", "MluY7b4VzUE"],
  ["11", "لسوف أعود يا أمي", "أحمد بوخاطر", "nasheed", "ommi.mp3", "xIZtunlWEjc"],
  ["12", "تذكرت الوقوف", "أبو عمار", "nasheed", "tathakkartu_alwuquf.mp3", "8EF5erLYxu0"],
  ["13", "طويل الشوق", "أحمد بوخاطر", "nasheed", "taweel_alshawq.mp3", "o2W8_mvLuxU"],
  ["14", "يا رفيق الدرب", "موسى العميرة", "nasheed", "ya_rafeeq_aldarb.mp3", "yOWGPSmu-ko"],
  ["15", "سأقبل يا خالقي من جديد", "إسلام صبحي", "nasheed", "أنشودة - سأقبل يا خالقي من جديد - إسلام صبحي Nasheed - Sauqbilu Ya Khaliqi Min Jadeed_128k.mp3", "Oazg-Vogc9s"],
  ["16", "القول قول الصوارم", "أناشيد حماسية", "nasheed", "أنشودة القول قول الصوارم_128k.mp3", "onpOOEtvBZg"],
  ["17", "جادك الغيث", "محمد بشير", "nasheed", "جادك الغيث بدون موسيقى _ محمد بشير _ Mohammad Bashir _ Jadaka AlGhaith (Vocals Only)_128k.mp3", "5Jf7Bgc2Uo4"],
  ["18", "ربوع المجد", "أناشيد إسلامية", "nasheed", "ربوع المجد_128k.mp3", "49ZNFRcyiCg"],
  ["19", "رحلت إلى بحار العشق حلمي", "أناشيد روحانية", "nasheed", "رحلت اللى بحار العشق حلمي_128k.mp3", "ZxVB5x3sfYs"],
  ["20", "كنت ميتاً", "موسى العميرة", "nasheed", "كنت ميتا (( النسخة الأصلية )) #موسى_العميرة #كنت_ميتا_128k.mp3", "mEt7OjeVZos"],
  ["21", "ليكن يومك لشعب ودادا", "أحمد بوخاطر", "nasheed", "ليكن يومك لشعب ودادا _ أحمد بوخاطر_128k.mp3", "elbCYZKgRSI"],
  ["22", "موال السر الوحيد", "ناصر السعيد", "nasheed", "موال _ السر الوحيد _ أداء وكلمات _ ناصر السعيد_128k.mp3", "7-pOZlWDN6o"],
  ["23", "نشيد آيات (الفكر يا إنسان)", "ناصر السعيد", "nasheed", "نشيد آيات - الفكر يا إنسان لو أطلقته _ كلمات وأداء_ ناصر السعيد_128k.mp3", "kN4iGoGwRIs"],
  ["24", "نشيد وعدنا", "ناصر السعيد", "nasheed", "نشيد جديد لـ ناصر السعيد _ وعدنا_128k.mp3", "Jph6il3BKiA"],
  ["25", "قُم فإن الله لا يرضى", "أناشيد حماسية", "nasheed", "نشّيد قُم فإنَ الَّله لا يرضى بأن تحيىٰ ذليلا_أناشيد-Anashed_128k.mp3", "fwt9YanGNjs"],
  ["26", "القصيدة المقصورة للمتنبي", "أسامة الواعظ", "qasida", "ألا كل ماشية الخيزلى - القصيدة المقصورة للمتنبي بصوت أسامة الواعظ_128k.mp3", "FS6yzxsvFao"],
  ["27", "بم التعلل؟ (المتنبي)", "أسامة الواعظ", "qasida", "بم التعلل؟ قصيدة للمتنبي بصوت_ أسامة الواعظ_128k.mp3", "4P8B3jUlMRg"],
  ["28", "سأحمل روحي على راحتي", "أسامة الواعظ", "qasida", "سَأَحمِلُ روحي عَلى راحَتي🪶 أسامة الواعظ_128k.mp3", "z-oYtfrb3kE"],
  ["29", "فلما أنخنا ركزنا الرماح", "المتنبي", "qasida", "فلما أنخنا ركزنا الرماح (قصيدة المتنبي)_128k.mp3", "rHujPJaT0lE"],
  ["30", "رأيتُ الناسَ قد مالوا", "أسامة الواعظ", "qasida", "قصيدة رأيتُ الناسَ قد مالوا __ إلقاء _ أسامة الواعظ _128k.mp3", "k2GWd0GSSxQ"],
  ["31", "هل تذكرون غريباً عاده شجن", "أسامة الواعظ", "qasida", "هل تذكرون غريبا عاده شجن _ ابن زيدون _ اسامة الواعظ_128k.mp3", "P9iEsbKg3tg"]
];

const INITIAL_TRACKS: Track[] = LIST.map(([id, title, artist, category, file, vid]) => ({
  id, title, artist, category, file, cover: yt(vid)
}));

export default function NasheedPage() {
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [idx, setIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [cat, setCat] = useState<string>("all");
  const [favs, setFavs] = useState<string[]>([]);
  const [offline, setOffline] = useState<string[]>([]);
  const [speed, setSpeed] = useState<number>(1);
  const [vol, setVol] = useState<number>(1);
  const [time, setTime] = useState<number>(0);
  const [dur, setDur] = useState<number>(0);
  const [audioSrc, setAudioSrc] = useState<string>("");
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [modal, setModal] = useState<boolean>(false);
  const [nTitle, setNTitle] = useState("");
  const [nArtist, setNArtist] = useState("");
  const [nCat, setNCat] = useState("nasheed");
  const [nUrl, setNUrl] = useState("");
  const [nImg, setNImg] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    try {
      const t = localStorage.getItem("sami_v9");
      if (t) setTracks(JSON.parse(t));
      const f = localStorage.getItem("sami_favs");
      if (f) setFavs(JSON.parse(f));
      const o = localStorage.getItem("sami_off");
      if (o) setOffline(JSON.parse(o));
    } catch {}
    return () => window.removeEventListener("resize", check);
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

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.volume = vol;
    }
  }, [speed, vol]);

  const playTrack = (i: number) => {
    setIdx(i);
    setPlaying(true);
    setTimeout(() => audioRef.current?.play().catch(() => setPlaying(false)), 80);
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const toggleOffline = async (t: Track, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!("caches" in window)) return alert("المتصفح لا يدعم الحفظ بدون إنترنت");
    const c = await caches.open("sami-offline");
    const raw = t.audioUrl || (t.file ? toUrl(t.file) : "");
    let next = [...offline];
    if (offline.includes(t.id)) {
      await c.delete(raw);
      next = next.filter(x => x !== t.id);
    } else {
      try { await c.add(raw); next.push(t.id); }
      catch { return alert("تعذر الحفظ، تأكد من اتصال الإنترنت"); }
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

  const addNew = () => {
    if (!nTitle.trim() || !nUrl.trim()) return alert("أدخل العنوان ورابط الصوت");
    const m = nImg.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([a-zA-Z0-9_-]{11})/);
    const cover = m ? yt(m[1]) : (nImg.trim() || yt("QbuLnB0CY40"));
    const next = [{ id: String(Date.now()), title: nTitle.trim(), artist: nArtist.trim() || "سامي للقرآن", category: nCat, audioUrl: nUrl.trim(), cover }, ...tracks];
    setTracks(next);
    localStorage.setItem("sami_v9", JSON.stringify(next));
    setModal(false); setNTitle(""); setNArtist(""); setNUrl(""); setNImg(""); setIdx(0);
  };
  const fmt = (s: number) => !s || isNaN(s) ? "00:00" : `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const size = isMobile ? 148 : 210;
  const r = isMobile ? 66 : 96;
  const circ = 2 * Math.PI * r;
  const pct = dur > 0 ? (time / dur) * 100 : 0;
  const offset = circ - (pct / 100) * circ;
  const isOffNow = current ? offline.includes(current.id) : false;

  const filtered = tracks.filter(t =>
    cat === "all" ? true :
    cat === "favorites" ? favs.includes(t.id) :
    cat === "offline" ? offline.includes(t.id) :
    t.category === cat
  );

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900 p-3 md:p-6">
      <style>{`@keyframes spinDisc { 100% { transform: rotate(360deg); } } .spin-disc { animation: spinDisc 14s linear infinite; }`}</style>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start">
        {/* المشغل الدائري */}
        <div className="md:col-span-5 md:sticky md:top-5 bg-white rounded-3xl p-4 md:p-6 shadow-md text-center flex flex-col items-center">
          <div className="relative flex items-center justify-center my-1" style={{ width: size, height: size }}>
            <svg className="absolute inset-0 -rotate-90 pointer-events-none" width={size} height={size}>
              <circle stroke="#e2e8f0" strokeWidth="6" fill="transparent" r={r} cx={size / 2} cy={size / 2} />
              <circle stroke="#10b981" strokeWidth="6" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" fill="transparent" r={r} cx={size / 2} cy={size / 2} />
            </svg>

            <div
              className="rounded-full bg-cover bg-center shadow-lg relative spin-disc"
              style={{
                width: size - (isMobile ? 20 : 26),
                height: size - (isMobile ? 20 : 26),
                backgroundImage: `url('${current?.cover || ""}')`,
                animationPlayState: playing ? "running" : "paused",
              }}
            >
              <div className="absolute inset-0 rounded-full bg-black/25" />
            </div>

            <button
              onClick={togglePlay}
              className={`absolute z-10 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white border-2 border-white shadow-lg flex items-center justify-center transition transform hover:scale-105 ${isMobile ? "w-12 h-12 text-lg" : "w-16 h-16 text-2xl"}`}
            >
              {playing ? "⏸" : "▶"}
            </button>
          </div>

          <h2 className="font-bold text-base md:text-lg mt-3 line-clamp-1">{current?.title}</h2>
          <p className="text-xs md:text-sm text-slate-500 mb-2">{current?.artist}</p>

          <input
            type="range"
            min={0}
            max={dur || 100}
            value={time}
            onChange={e => { const v = Number(e.target.value); setTime(v); if (audioRef.current) audioRef.current.currentTime = v; }}
            className="w-full accent-emerald-500 cursor-pointer"
          />
          <div className="text-xs text-slate-500 mt-1 font-mono">{fmt(time)} / {fmt(dur)}</div>

          <div className="flex justify-center items-center gap-2 my-3">
            <button onClick={() => playTrack((idx - 1 + tracks.length) % tracks.length)} className="bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl text-xs font-bold">⏮ السابق</button>
            <button
              onClick={() => current && toggleOffline(current)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition ${isOffNow ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 hover:bg-slate-200"}`}
            >
              {isOffNow ? "✅ محفوظ بدون إنترنت" : "📥 بدون إنترنت"}
            </button>
            <button onClick={() => playTrack((idx + 1) % tracks.length)} className="bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl text-xs font-bold">التالي ⏭</button>
          </div>

          <div className="w-full pt-3 border-t border-slate-100 space-y-2.5 text-xs md:text-sm">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-600">سرعة الإيقاع:</span>
              <select value={speed} onChange={e => setSpeed(Number(e.target.value))} className="border border-slate-300 rounded-lg px-2 py-1 bg-slate-50">
                <option value={0.75}>0.75x</option>
                <option value={1}>1.0x (عادي)</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2.0x</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-600">مستوى الصوت:</span>
              <input type="range" min={0} max={1} step={0.05} value={vol} onChange={e => setVol(Number(e.target.value))} className="w-3/5 accent-emerald-500" />
            </div>
          </div>

          <audio
            ref={audioRef}
            src={audioSrc}
            onTimeUpdate={() => setTime(audioRef.current?.currentTime || 0)}
            onLoadedMetadata={() => setDur(audioRef.current?.duration || 0)}
            onEnded={() => playTrack((idx + 1) % tracks.length)}
          />
        </div>

        {/* القوائم والتصنيفات */}
        <div className="md:col-span-7 bg-white rounded-3xl p-4 md:p-6 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="font-bold text-lg">المكتبة الصوتية ({tracks.length})</h2>
            <button onClick={() => setModal(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs md:text-sm font-bold">+ إضافة صوت جديد</button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
            {[
              { id: "all", label: "الكل" },
              { id: "favorites", label: "المفضلة ❤️" },
              { id: "offline", label: "بدون إنترنت 📥" },
              { id: "nasheed", label: "الأناشيد" },
              { id: "qasida", label: "القصائد" },
              { id: "takbirat", label: "التكبيرات" },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setCat(t.id)}
                className={`px-4 py-1.5 rounded-full text-xs md:text-sm font-bold whitespace-nowrap transition ${cat === t.id ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto">
            {filtered.map(t => {
              const realIdx = tracks.findIndex(x => x.id === t.id);
              const isFav = favs.includes(t.id);
              const isOff = offline.includes(t.id);
              return (
                <div
                  key={t.id}
                  onClick={() => playTrack(realIdx)}
                  className={`flex items-center justify-between p-2.5 md:p-3 rounded-2xl border cursor-pointer transition ${realIdx === idx ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-400"}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={t.cover} alt="" className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover flex-shrink-0 bg-slate-200" />
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs md:text-sm truncate">{t.title}</h4>
                      <p className="text-[11px] md:text-xs text-slate-500 truncate">{t.artist} {isOff ? "• 📥 بدون إنترنت" : ""}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={e => toggleOffline(t, e)} className="p-1.5 rounded-lg hover:bg-slate-200 text-sm" title="بدون إنترنت">{isOff ? "✅" : "📥"}</button>
                    <button onClick={e => toggleFav(t.id, e)} className="p-1.5 rounded-lg hover:bg-slate-200 text-sm" title="مفضلة">{isFav ? "❤️" : "🤍"}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* نافذة إضافة صوت */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-3xl w-full max-w-md space-y-3">
            <h3 className="font-bold text-lg">إضافة صوت جديد</h3>
            <input type="text" value={nTitle} onChange={e => setNTitle(e.target.value)} placeholder="عنوان الأنشودة أو القصيدة" className="w-full p-2.5 border rounded-xl text-sm" />
            <input type="text" value={nArtist} onChange={e => setNArtist(e.target.value)} placeholder="اسم المنشد" className="w-full p-2.5 border rounded-xl text-sm" />
            <select value={nCat} onChange={e => setNCat(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm">
              <option value="nasheed">الأناشيد</option>
              <option value="qasida">القصائد</option>
              <option value="takbirat">التكبيرات</option>
            </select>
            <input type="url" value={nUrl} onChange={e => setNUrl(e.target.value)} placeholder="رابط الصوت المباشر (.mp3)" className="w-full p-2.5 border rounded-xl text-sm" />
            <input type="url" value={nImg} onChange={e => setNImg(e.target.value)} placeholder="رابط الصورة أو رابط فيديو يوتيوب" className="w-full p-2.5 border rounded-xl text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setModal(false)} className="bg-slate-100 px-4 py-2 rounded-xl text-sm font-bold">إلغاء</button>
              <button onClick={addNew} className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold">إضافة للقائمة</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}







