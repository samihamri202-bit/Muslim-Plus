  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );

      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const mainPrayers = prayerTimes.filter((p) => p.key !== "Sunrise");

      if (adhanEnabled && now.getSeconds() === 0) {
        const matchedPrayer = mainPrayers.find((p) => p.time === nowHHMM);
        const playKey = `${matchedPrayer?.key}-${nowHHMM}`;
        if (matchedPrayer && lastPlayedPrayerRef.current !== playKey && audioRef.current) {
          lastPlayedPrayerRef.current = playKey;
          audioRef.current.src = selectedMuezzin.url;
          audioRef.current.play().then(() => setIsPlayingTest(true)).catch(() => {});
        }
      }

      let targetDate: Date | null = null;
      let upcomingName = "الفجر";

      for (const p of mainPrayers) {
        const [h, m] = p.time.split(":").map(Number);
        const pDate = new Date(now);
        pDate.setHours(h, m, 0, 0);
        if (pDate > now) {
          targetDate = pDate;
          upcomingName = p.name;
          break;
        }
      }

      if (!targetDate && mainPrayers.length > 0) {
        const [h, m] = mainPrayers[0].time.split(":").map(Number);
        targetDate = new Date(now);
        targetDate.setDate(targetDate.getDate() + 1);
        targetDate.setHours(h, m, 0, 0);
        upcomingName = mainPrayers[0].name;
      }

      if (targetDate) {
        setNextPrayerName(upcomingName);
        const diff = Math.max(0, Math.floor((targetDate.getTime() - now.getTime()) / 1000));
        const hrs = String(Math.floor(diff / 3600)).padStart(2, "0");
        const mins = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
        const secs = String(diff % 60).padStart(2, "0");
        setCountdown(`${hrs}:${mins}:${secs}`);
      }
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, [prayerTimes, adhanEnabled, selectedMuezzin]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const toggleTestAdhan = () => {
    if (!audioRef.current) return;
    setAudioError("");
    if (isPlayingTest) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlayingTest(false);
    } else {
      audioRef.current.src = selectedMuezzin.url;
      audioRef.current.load();
      audioRef.current
        .play()
        .then(() => setIsPlayingTest(true))
        .catch(() => {
          setIsPlayingTest(false);
          setAudioError("تعذر تشغيل الصوت، تأكد من إلغاء وضع الصامت في الهاتف.");
        });
    }
  };

  return (
    <div dir="rtl" className="relative min-h-screen w-full overflow-hidden text-white font-sans flex flex-col justify-between">
      {/* خلفية الكعبة / المسجد واضحة تمامًا */}
      <img
        src={selectedBg.url}
        alt={selectedBg.name}
        className="fixed inset-0 w-full h-full object-cover z-0 transition-opacity duration-700"
      />
      {/* تعتيم خفيف جدًا في الأطراف فقط لإبراز صورة المسجد */}
      <div className="fixed inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/65 z-0" />
      <audio ref={audioRef} playsInline onEnded={() => setIsPlayingTest(false)} />

      {/* زر عائم لفتح قائمة إعدادات الأذان والخلفية */}
      <button
        onClick={() => setIsSettingsOpen(true)}
        aria-label="إعدادات الأذان والخلفية"
        className="fixed bottom-24 left-4 z-30 flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/45 backdrop-blur-md border border-[#D4AF37]/50 text-[#F3E5AB] hover:bg-[#D4AF37] hover:text-black text-xs font-bold shadow-xl transition-all cursor-pointer"
      >
        <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
        <span>تخصيص الأذان والخلفية</span>
      </button>

      {/* المحتوى الرئيسي الشفاف فوق صورة المسجد */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 pt-20 pb-8 flex-1 flex flex-col justify-between gap-6">
        {/* شاشة ساعة المسجد الشفافة */}
        <header className="rounded-3xl bg-black/25 backdrop-blur-[3px] border border-white/20 p-6 sm:p-8 shadow-2xl text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-amber-100 mb-3">
            <span className="flex items-center gap-1.5 bg-black/35 px-3.5 py-1 rounded-full border border-white/15">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              {city}
            </span>
            {hijriDate && (
              <span className="bg-black/35 px-3.5 py-1 rounded-full border border-white/15">
                {hijriDate}
              </span>
            )}
          </div>

          {/* الساعة الرقمية الكبيرة */}
          <div
            dir="ltr"
            className="text-6xl sm:text-8xl font-black font-mono tracking-widest text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] my-1"
          >
            {currentTime}
          </div>

          {/* العد التنازلي للصلاة القادمة */}
          <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-3 mt-3 px-5 py-2.5 rounded-2xl bg-black/35 backdrop-blur-sm border border-amber-400/40">
            <span className="text-xs sm:text-sm text-amber-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              المتبقي لأذان <strong className="text-amber-300 text-base">{nextPrayerName}</strong>
            </span>
            <span dir="ltr" className="text-xl sm:text-2xl font-black font-mono text-amber-300 drop-shadow">
              {countdown}
            </span>
          </div>
        </header>

        {/* شريط الصلوات الخمس الزجاجي الشفاف في الأسفل */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {prayerTimes.map((prayer) => {
            const isNext = prayer.name === nextPrayerName;
            return (
              <div
                key={prayer.key}
                className={`rounded-2xl p-3.5 text-center border backdrop-blur-sm transition-all ${
                  isNext
                    ? "bg-amber-500/35 border-amber-300 scale-105 shadow-[0_0_20px_rgba(212,175,55,0.4)]"
                    : "bg-black/30 border-white/20"
                }`}
              >
                <div className="flex justify-center mb-1.5">{prayer.icon}</div>
                <h3 className="text-sm font-bold text-white drop-shadow">{prayer.name}</h3>
                <p dir="ltr" className="text-xl sm:text-2xl font-black font-mono text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                  {prayer.time}
                </p>
                {isNext && (
                  <span className="inline-block mt-1 text-[9px] font-bold bg-amber-400 text-black px-2 py-0.5 rounded-full">
                    القادمة
                  </span>
                )}
              </div>
            );
          })}
        </section>
      </div>

      {/* القائمة الجانبية المنبثقة لتغيير الخلفية والمؤذن */}
      {isSettingsOpen && (
        <div
          onClick={() => setIsSettingsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
        />
      )}

      <aside
        dir="rtl"
        className={`fixed top-0 left-0 z-50 h-screen w-80 bg-[#0A0A0D]/85 backdrop-blur-md border-r border-[#D4AF37]/40 p-6 flex flex-col justify-between shadow-2xl transition-transform duration-300 ${
          isSettingsOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-[#D4AF37]" />
              <h3 className="font-bold text-[#F3E5AB] text-base">إعدادات شاشة الأذان</h3>
            </div>
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-[#D4AF37] hover:text-black transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* تغيير خلفية المسجد */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4" />
              اختر خلفية الشاشة
            </label>
            <div className="grid grid-cols-1 gap-2">
              {BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => {
                    setSelectedBg(bg);
                    localStorage.setItem("selected_adhan_bg", bg.id);
                  }}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold border text-right transition-all cursor-pointer ${
                    selectedBg.id === bg.id
                      ? "bg-[#D4AF37] text-black border-[#F3E5AB]"
                      : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>

          {/* اختيار المؤذن */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-amber-300 block">
              صوت المؤذن
            </label>
            <select
              value={selectedMuezzin.id}
              onChange={(e) => {
                const found = MUEZZINS.find((m) => m.id === e.target.value);
                if (found) {
                  setSelectedMuezzin(found);
                  localStorage.setItem("selected_muezzin", found.id);
                }

