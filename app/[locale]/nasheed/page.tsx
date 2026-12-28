<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>المكتبة الصوتية | سامي للقرآن</title>
  <style>
    :root { --primary: #10b981; --dark: #059669; --bg: #f8fafc; --card: #ffffff; --text: #1e293b; --muted: #64748b; --border: #e2e8f0; }
    * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); padding: 1.2rem; }
    .container { max-width: 1150px; margin: 0 auto; display: grid; grid-template-columns: 370px 1fr; gap: 24px; align-items: start; }
    .player-card { background: var(--card); border-radius: 24px; padding: 1.5rem; box-shadow: 0 10px 25px rgba(0,0,0,0.06); text-align: center; position: sticky; top: 1.2rem; }
    .disc-wrapper { position: relative; width: 210px; height: 210px; margin: 0 auto; display: flex; align-items: center; justify-content: center; }
    .progress-ring { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); pointer-events: none; }
    .progress-ring__circle { transition: stroke-dashoffset 0.2s linear; stroke-linecap: round; }
    .vinyl-disc { width: 184px; height: 184px; border-radius: 50%; background-size: cover; background-position: center; background-color: #0f172a; box-shadow: 0 8px 20px rgba(0,0,0,0.2); position: relative; animation: spin 14s linear infinite; animation-play-state: paused; }
    .vinyl-disc.playing { animation-play-state: running; }
    .vinyl-disc::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, rgba(0,0,0,0.15) 20%, rgba(0,0,0,0.45) 100%); }
    @keyframes spin { 100% { transform: rotate(360deg); } }
    .center-play-btn { position: absolute; z-index: 2; width: 64px; height: 64px; border-radius: 50%; border: 3px solid #fff; background: var(--primary); color: #fff; font-size: 24px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(16,185,129,0.5); transition: 0.2s; }
    .center-play-btn:hover { transform: scale(1.08); background: var(--dark); }
    .track-title { margin: 1rem 0 0.25rem; font-size: 1.15rem; font-weight: 700; }
    .track-artist { color: var(--muted); font-size: 0.9rem; margin-bottom: 0.4rem; }
    .time-display { font-size: 0.85rem; color: var(--muted); font-variant-numeric: tabular-nums; }
    .seek-bar { width: 100%; margin-top: 0.6rem; accent-color: var(--primary); cursor: pointer; }
    .quick-actions { display: flex; justify-content: center; align-items: center; gap: 10px; margin: 1rem 0; }
    .action-btn { background: #f1f5f9; border: none; padding: 8px 14px; border-radius: 12px; cursor: pointer; font-size: 0.85rem; font-weight: 600; color: var(--text); transition: 0.2s; }
    .action-btn:hover { background: #e2e8f0; }
    .offline-btn.saved { background: #dcfce7; color: #166534; }
    .controls-bar { display: flex; flex-direction: column; gap: 10px; padding-top: 1rem; border-top: 1px solid var(--border); }
    .control-row { display: flex; align-items: center; justify-content: space-between; font-size: 0.88rem; }
    .control-row select { padding: 4px 10px; border-radius: 8px; border: 1px solid #cbd5e1; background: #f8fafc; }
    .control-row input[type="range"] { width: 65%; accent-color: var(--primary); }
    .library-section { background: var(--card); border-radius: 24px; padding: 1.5rem; box-shadow: 0 10px 25px rgba(0,0,0,0.04); }
    .library-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 1rem; }
    .add-new-btn { background: var(--primary); color: #fff; border: none; padding: 8px 16px; border-radius: 12px; font-weight: 600; cursor: pointer; }
    .tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; margin-bottom: 1rem; }
    .tab-btn { background: #f1f5f9; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; white-space: nowrap; font-weight: 600; color: var(--muted); transition: 0.2s; }
    .tab-btn.active { background: var(--primary); color: #fff; }
    .track-list { display: flex; flex-direction: column; gap: 10px; }
    .track-item { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 16px; border: 1px solid var(--border); cursor: pointer; transition: 0.2s; }
    .track-item:hover { border-color: var(--primary); background: #f0fdf4; }
    .track-item.active { border-color: var(--primary); background: #ecfdf5; }
    .track-item-right { display: flex; align-items: center; gap: 12px; }
    .track-thumb { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; background: #cbd5e1; flex-shrink: 0; }
    .track-meta h4 { margin: 0 0 3px; font-size: 0.98rem; }
    .track-meta p { margin: 0; font-size: 0.82rem; color: var(--muted); }
    .track-item-actions { display: flex; align-items: center; gap: 6px; }
    .icon-btn { background: none; border: none; font-size: 1.1rem; cursor: pointer; padding: 5px; border-radius: 8px; }
    .icon-btn:hover { background: #e2e8f0; }
    .modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 50; align-items: center; justify-content: center; padding: 1rem; }
    .modal.open { display: flex; }
    .modal-content { background: #fff; padding: 1.5rem; border-radius: 20px; width: 100%; max-width: 420px; display: flex; flex-direction: column; gap: 12px; }
    .modal-content input, .modal-content select { padding: 10px; border-radius: 10px; border: 1px solid #cbd5e1; width: 100%; }
    @media (max-width: 768px) {
      body { padding: 0.6rem; }
      .container { grid-template-columns: 1fr; gap: 14px; }
      .player-card { position: static; padding: 1rem; border-radius: 20px; }
      .disc-wrapper { width: 145px; height: 145px; }
      .vinyl-disc { width: 126px; height: 126px; }
      .center-play-btn { width: 46px; height: 46px; font-size: 18px; }
      .track-title { font-size: 1rem; }
      .quick-actions { gap: 6px; margin: 0.8rem 0; }
      .action-btn { padding: 6px 10px; font-size: 0.8rem; }
      .library-section { padding: 1rem; border-radius: 20px; }
      .track-item { padding: 8px 10px; }
      .track-thumb { width: 40px; height: 40px; }
      .track-meta h4 { font-size: 0.88rem; }
    }
  </style>
</head>
<body>

<div class="container">
  <div class="player-card">
    <div class="disc-wrapper">
      <svg class="progress-ring" viewBox="0 0 210 210">
        <circle stroke="#e2e8f0" stroke-width="6" fill="transparent" r="98" cx="105" cy="105"/>
        <circle class="progress-ring__circle" stroke="#10b981" stroke-width="6" fill="transparent" r="98" cx="105" cy="105"/>
      </svg>
      <div id="vinylDisc" class="vinyl-disc"></div>
      <button id="playPauseBtn" class="center-play-btn">▶</button>
    </div>

    <div class="track-title" id="currentTitle">جاري التحميل...</div>
    <div class="track-artist" id="currentArtist"></div>
    <input type="range" id="seekBar" class="seek-bar" min="0" max="100" value="0">
    <div class="time-display" id="timeDisplay">00:00 / 00:00</div>

    <div class="quick-actions">
      <button class="action-btn" id="prevBtn">⏮ السابق</button>
      <button class="action-btn offline-btn" id="saveOfflineBtn">📥 بدون إنترنت</button>
      <button class="action-btn" id="nextBtn">التالي ⏭</button>
    </div>

    <div class="controls-bar">
      <div class="control-row">
        <label for="speedControl">سرعة الإيقاع:</label>
        <select id="speedControl">
          <option value="0.75">0.75x</option>
          <option value="1" selected>1.0x (عادي)</option>
          <option value="1.25">1.25x</option>
          <option value="1.5">1.5x</option>
          <option value="2">2.0x</option>
        </select>
      </div>
      <div class="control-row">
        <label for="volumeControl">مستوى الصوت:</label>
        <input type="range" id="volumeControl" min="0" max="1" step="0.05" value="1">
      </div>
    </div>
    <audio id="audioPlayer" crossorigin="anonymous"></audio>
  </div>

  <div class="library-section">
    <div class="library-header">
      <h2 style="margin:0; font-size:1.25rem;">المكتبة الصوتية (<span id="totalCount">31</span>)</h2>
      <button class="add-new-btn" id="openModalBtn">+ إضافة صوت جديد</button>
    </div>

    <div class="tabs" id="categoryTabs">
      <button class="tab-btn active" data-cat="all">الكل</button>
      <button class="tab-btn" data-cat="favorites">المفضلة ❤️</button>
      <button class="tab-btn" data-cat="offline">بدون إنترنت 📥</button>
      <button class="tab-btn" data-cat="nasheed">الأناشيد</button>
      <button class="tab-btn" data-cat="qasida">القصائد</button>
      <button class="tab-btn" data-cat="takbirat">التكبيرات</button>
    </div>
    <div class="track-list" id="trackList"></div>
  </div>
</div>

<div class="modal" id="addModal">
  <div class="modal-content">
    <h3 style="margin:0;">إضافة صوت جديد</h3>
    <input type="text" id="newTitle" placeholder="عنوان الأنشودة أو القصيدة">
    <input type="text" id="newArtist" placeholder="اسم المنشد">
    <select id="newCategory">
      <option value="nasheed">الأناشيد</option>
      <option value="qasida">القصائد</option>
      <option value="takbirat">التكبيرات</option>
    </select>
    <input type="url" id="newAudioUrl" placeholder="رابط الصوت المباشر (.mp3)">
    <input type="url" id="newImageOrYoutube" placeholder="رابط الصورة أو رابط فيديو يوتيوب">
    <div style="display:flex; gap:8px; justify-content:flex-end;">
      <button class="action-btn" id="closeModalBtn">إلغاء</button>
      <button class="add-new-btn" id="saveNewTrackBtn">إضافة للقائمة</button>
    </div>
  </div>
</div>
  <script>    
  const BASE = ["https://raw", "githubusercontent.com", "samihamri202-bit", "Muslim-Plus", "main", "public"].join(".").replace("com.", "com/").replace("bit.", "bit/").replace("Plus.", "Plus/").replace("main.", "main/") + "/";
  const toUrl = f => BASE + encodeURIComponent(f).replace(/[()!'*]/g, c => "%" + c.charCodeAt(0).toString(16));
  const yt = id => ["https://i", "ytimg.com", "vi", id, "hqdefault.jpg"].join(".").replace("com.", "com/").replace("vi.", "vi/").replace(id + ".", id + "/");



  const LIST = [
    ["1", "تكبيرات العيد", "هاشم السقاف", "takbirat", "تكبيرات العيد _هاشم السقاف_128k.mp3", "QbuLnB0CY40"],
    ["2", "تلبية الحج", "هاشم السقاف", "takbirat", "تلبية الحج بصوت هاشم السقاف _ لبيك اللهم لبيك بصوت يلامس القلوب_128k.mp3", "mNSus8_fxn0"],
    ["3", "طلع البدر علينا", "مسلسل عمر", "nasheed", "#MBC1 - #مسلسل_عمر - طلع البدرعلينا - الأنشودة الكاملة_128k.mp3", "Bsp9UfQkgf4"],                        
    ["4", "يا ملاذ الهاربين", "محمد زاهر البارقي", "takbirat", "_يا ملاذ الهاربين _ دعاء مؤثر - محمد زاهر البارقي_128k (1).mp3", "HVk_EGtozA8"],
    ["5", "قد جاءنا رمضان", "أحمد حسن الأقصري", "takbirat", "qad_jaana_ramadan.mp3", "YTKryn8MeoM"],
    ["6", "يا طيبة", "سبيستون", "takbirat", "سبيستون _ يا طيبة - المدينة المنورة_128k.mp3", "YoAU-tciuVs"],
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
  let tracks = JSON.parse(localStorage.getItem("sami_v8")) || LIST.map(([id, title, artist, category, file, vid]) => ({ id, title, artist, category, file, cover: yt(vid) }));
  let favs = JSON.parse(localStorage.getItem("sami_favs")) || [];
  let offline = JSON.parse(localStorage.getItem("sami_off")) || [];
  let idx = 0, cat = "all";

  const audio = document.getElementById("audioPlayer");
  const disc = document.getElementById("vinylDisc");
  const playBtn = document.getElementById("playPauseBtn");
  const seekBar = document.getElementById("seekBar");
  const ring = document.querySelector(".progress-ring__circle");
  const circ = 98 * 2 * Math.PI;
  ring.style.strokeDasharray = `${circ} ${circ}`;
  ring.style.strokeDashoffset = circ;

  async function load(i, play = false) {
    idx = i;
    const t = tracks[idx];
    if (!t) return;
    document.getElementById("currentTitle").textContent = t.title;
    document.getElementById("currentArtist").textContent = t.artist;
    disc.style.backgroundImage = `url('${t.cover}')`;
    seekBar.value = 0;
    ring.style.strokeDashoffset = circ;

    const url = t.audioUrl || toUrl(t.file);
    if ("caches" in window && offline.includes(t.id)) {
      const c = await caches.open("sami-offline");
      const m = await c.match(url);
      audio.src = m ? URL.createObjectURL(await m.blob()) : url;
    } else {
      audio.src = url;
    }

    const offBtn = document.getElementById("saveOfflineBtn");
    offBtn.textContent = offline.includes(t.id) ? "✅ محفوظ بدون إنترنت" : "📥 بدون إنترنت";
    offBtn.classList.toggle("saved", offline.includes(t.id));
    render();

    if (play) {
      audio.play().catch(() => {});
      playBtn.textContent = "⏸";
      disc.classList.add("playing");
    } else {
      playBtn.textContent = "▶";
      disc.classList.remove("playing");
    }
  }

  async function toggleOffline(t) {
    if (!("caches" in window)) return alert("المتصفح لا يدعم الحفظ بدون إنترنت");
    const c = await caches.open("sami-offline");
    const url = t.audioUrl || toUrl(t.file);
    if (offline.includes(t.id)) {
      await c.delete(url);
      offline = offline.filter(x => x !== t.id);
    } else {
      try {
        await c.add(url);
        offline.push(t.id);
      } catch {
        return alert("تعذر حفظ الملف، تأكد من اتصال الإنترنت");
      }
    }
    localStorage.setItem("sami_off", JSON.stringify(offline));
    load(idx, !audio.paused);
  }

  function render() {
    const box = document.getElementById("trackList");
    document.getElementById("totalCount").textContent = tracks.length;
    box.innerHTML = "";
    tracks.filter(t => cat === "all" ? true : cat === "favorites" ? favs.includes(t.id) : cat === "offline" ? offline.includes(t.id) : t.category === cat)
      .forEach(t => {
        const realIdx = tracks.findIndex(x => x.id === t.id);
        const isFav = favs.includes(t.id);
        const isOff = offline.includes(t.id);
        const div = document.createElement("div");
        div.className = `track-item ${realIdx === idx ? "active" : ""}`;
        div.innerHTML = `
          <div class="track-item-right">
            <img class="track-thumb" src="${t.cover}" alt="">
            <div class="track-meta">
              <h4>${t.title}</h4>
              <p>${t.artist} ${isOff ? "• 📥 بدون إنترنت" : ""}</p>
            </div>
          </div>
          <div class="track-item-actions">
            <button class="icon-btn off-btn" title="بدون إنترنت">${isOff ? "✅" : "📥"}</button>
            <button class="icon-btn fav-btn" title="مفضلة">${isFav ? "❤️" : "🤍"}</button>
          </div>`;
        div.onclick = e => {
          if (e.target.closest(".fav-btn")) {
            favs = isFav ? favs.filter(x => x !== t.id) : [...favs, t.id];
            localStorage.setItem("sami_favs", JSON.stringify(favs));
            return render();
          }
          if (e.target.closest(".off-btn")) return toggleOffline(t);
          load(realIdx, true);
        };
        box.appendChild(div);
      });
  }

  playBtn.onclick = () => {
    if (audio.paused) { audio.play(); playBtn.textContent = "⏸"; disc.classList.add("playing"); }
    else { audio.pause(); playBtn.textContent = "▶"; disc.classList.remove("playing"); }
  };
  document.getElementById("nextBtn").onclick = () => load((idx + 1) % tracks.length, true);
  document.getElementById("prevBtn").onclick = () => load((idx - 1 + tracks.length) % tracks.length, true);
  document.getElementById("saveOfflineBtn").onclick = () => toggleOffline(tracks[idx]);
  document.getElementById("speedControl").onchange = e => audio.playbackRate = +e.target.value;
  document.getElementById("volumeControl").oninput = e => audio.volume = +e.target.value;
  seekBar.oninput = e => { if (audio.duration) audio.currentTime = (e.target.value / 100) * audio.duration; };

  audio.ontimeupdate = () => {
    if (audio.duration) {
      const pct = (audio.currentTime / audio.duration) * 100;
      seekBar.value = pct;
      ring.style.strokeDashoffset = circ - (pct / 100) * circ;
      const f = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(Math.floor(s%60)).padStart(2,"0")}`;
      document.getElementById("timeDisplay").textContent = `${f(audio.currentTime)} / ${f(audio.duration)}`;
    }
  };
  audio.onended = () => load((idx + 1) % tracks.length, true);

  document.querySelectorAll(".tab-btn").forEach(b => b.onclick = () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); cat = b.dataset.cat; render();
  });

  const modal = document.getElementById("addModal");
  document.getElementById("openModalBtn").onclick = () => modal.classList.add("open");
  document.getElementById("closeModalBtn").onclick = () => modal.classList.remove("open");
  document.getElementById("saveNewTrackBtn").onclick = () => {
    const title = document.getElementById("newTitle").value.trim();
    const audioUrl = document.getElementById("newAudioUrl").value.trim();
    if (!title || !audioUrl) return alert("أدخل العنوان ورابط الصوت");
    const rawImg = document.getElementById("newImageOrYoutube").value.trim();
    const m = rawImg.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([a-zA-Z0-9_-]{11})/);
    const cover = m ? yt(m[1]) : (rawImg || yt("QbuLnB0CY40"));
    tracks.unshift({ id: String(Date.now()), title, artist: document.getElementById("newArtist").value || "سامي للقرآن", category: document.getElementById("newCategory").value, audioUrl, cover });
    localStorage.setItem("sami_v8", JSON.stringify(tracks));
    modal.classList.remove("open");
    load(0, false);
  };

  load(0, false);
</script>
</body>
</html>






