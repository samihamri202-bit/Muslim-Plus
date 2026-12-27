  return (
    <div dir={isEn ? "ltr" : "rtl"} className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-4 py-16 sm:py-20 bg-[#060608] text-white select-none font-sans">
      <div className="fixed inset-0 -z-30 bg-[radial-gradient(circle_at_top,_#241C08_0%,_#060608_55%,_#020203_100%)]" />

      <div
        className="fixed bottom-0 inset-x-0 h-64 -z-20 opacity-45 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(212,175,55,0.22) 0px, rgba(212,175,55,0.22) 1px, transparent 1px, transparent 22px), repeating-linear-gradient(-45deg, rgba(212,175,55,0.22) 0px, rgba(212,175,55,0.22) 1px, transparent 1px, transparent 22px)",
          maskImage: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 100%)",
        }}
      />

      <div className="fixed bottom-0 inset-x-0 h-2 -z-10 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent shadow-[0_0_30px_#D4AF37]" />

      {showNotification && (
        <div
          dir={isEn ? "ltr" : "rtl"}
          className={`fixed top-16 sm:top-20 ${isEn ? "left-3 sm:left-6" : "right-3 sm:right-6"} z-50 w-[calc(100vw-24px)] max-w-xs sm:max-w-sm rounded-2xl bg-gradient-to-br from-[#FFF3C4]/35 via-[#D4AF37]/30 to-[#8A6208]/40 backdrop-blur-xl border border-[#FFF3C4]/60 p-3.5 text-white shadow-[0_15px_40px_rgba(212,175,55,0.35)] transition-all duration-300`}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF8DC] via-[#D4AF37] to-[#996515] flex items-center justify-center text-[#1A1202] shadow-[0_0_15px_rgba(212,175,55,0.75)] border border-white/60">
                <Award size={20} />
              </div>
              <div>
                <span className="text-[10px] font-extrabold text-[#FFF3C4] block">
                  {isEn ? `Completed ${selectedDhikr.target} Tasbih` : `أتممت ${selectedDhikr.target} تسبيحة`}
                </span>
                <h3 className="text-sm sm:text-base font-black text-white drop-shadow">
                  {isEn ? "May Allah accept your Dhikr!" : "تقبّل الله طاعتك!"}
                </h3>
              </div>
            </div>

            <button
              onClick={() => setShowNotification(false)}
              aria-label="Close"
              className="p-1 rounded-lg bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <p className="mt-2.5 text-xs text-white/95 leading-relaxed font-medium bg-black/35 backdrop-blur-sm p-2.5 rounded-xl border border-white/15">
            {isEn ? selectedDhikr.rewardEn : selectedDhikr.rewardAr}
          </p>

          <div className="mt-2.5 flex items-center justify-end gap-2">
            <button
              onClick={() => { setCount(0); setShowNotification(false); }}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold text-white transition cursor-pointer"
            >
              {isEn ? "Reset" : "إعادة"}
            </button>
            <button
              onClick={handleNextDhikr}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FFF3C4] via-[#D4AF37] to-[#AA7C11] text-[#141005] text-xs font-black shadow-md cursor-pointer hover:brightness-110"
            >
              <span>{isEn ? "Next Dhikr" : "الذكر التالي"}</span>
              {isEn ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
            </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-md flex items-center justify-between gap-2 mb-3 bg-white/5 backdrop-blur-md border border-[#D4AF37]/35 rounded-2xl p-2.5 sm:p-3 shadow-xl">
        <div className="flex items-center gap-2 flex-1">
          {soundType !== "none" ? (
            <Volume2 size={18} className="text-[#D4AF37] shrink-0" />
          ) : (
            <VolumeX size={18} className="text-white/60 shrink-0" />
          )}
          <select
            value={soundType}
            onChange={(e) => changeAmbientSound(e.target.value)}
            className="w-full bg-transparent text-white text-xs sm:text-sm font-bold outline-none cursor-pointer"
          >
            {AMBIENT_SOUNDS.map((s) => (
              <option key={s.id} value={s.id} className="bg-[#0C0C0F] text-white">
                {isEn ? s.nameEn : s.nameAr}
              </option>
            ))}
          </select>
        </div>

        <div className={`text-xs sm:text-sm font-bold text-[#F3E5AB] shrink-0 ${isEn ? "border-l pl-3" : "border-r pr-3"} border-[#D4AF37]/30`}>
          {isEn ? "Total:" : "الإجمالي:"} <span className="text-[#D4AF37] text-base font-black">{totalCount}</span>
        </div>
      </div>

      <div className="w-full max-w-md mb-3">
        <select
          value={selectedDhikr.id}
          onChange={(e) => {
            const found = DHIKR_LIST.find((d) => d.id === Number(e.target.value));
            if (found) {
              setSelectedDhikr(found);
              setCount(0);
              setShowNotification(false);
            }
          }}
          className="w-full p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-[#D4AF37]/35 text-[#FFF3C4] text-xs sm:text-sm font-bold text-center outline-none shadow-lg cursor-pointer"
        >
          {DHIKR_LIST.map((d) => (
            <option key={d.id} value={d.id} className="bg-[#0C0C0F] text-white">
              {isEn ? d.textEn : d.textAr}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full max-w-md text-center mb-3 sm:mb-4 px-4 py-3.5 sm:py-4 rounded-3xl bg-white/5 backdrop-blur-md border border-[#D4AF37]/30 shadow-2xl">
        <p className="text-base sm:text-xl font-extrabold leading-relaxed text-white drop-shadow">
          {isEn ? selectedDhikr.textEn : selectedDhikr.textAr}
        </p>
        <p className="text-[11px] sm:text-xs text-white/75 mt-1 font-medium">
          {isEn ? selectedDhikr.meaningEn : selectedDhikr.meaningAr}
        </p>
        <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FFF3C4] text-[11px] font-bold">
          <Sparkles size={12} className="text-[#D4AF37]" />
          <span>{isEn ? `Target: ${selectedDhikr.target}` : `الهدف: ${selectedDhikr.target}`}</span>
        </div>
      </div>

      <div
        onClick={handleCount}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === " " && handleCount()}
        className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center cursor-pointer my-1 group"
      >
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: `rotate(${rotationAngle}deg)` }}
        >
          {Array.from({ length: TOTAL_BEADS }).map((_, i) => {
            const angle = (i * 360) / TOTAL_BEADS;
            const threadAngle = angle + 180 / TOTAL_BEADS;
            const isPassed = i < activeBeadIndex;
            const isCurrent = i === activeBeadIndex;

            return (
              <div key={i}>
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  style={{
                    transform: `rotate(${threadAngle}deg) translateY(-122px)`,
                  }}
                >
                  <div className="w-7 sm:w-8 h-[3px] bg-gradient-to-r from-[#8A6208] via-[#FFF3C4] to-[#8A6208] rounded-full shadow-sm" />
                </div>

                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
                  style={{
                    transform: `rotate(${angle}deg) translateY(-122px)`,
                  }}
                >
                  <div
                    className={`rounded-full transition-all duration-200 relative overflow-hidden ${
                      isCurrent
                        ? "w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-[#FFF8DC] via-[#D4AF37] to-[#6E4E04] shadow-[0_6px_25px_rgba(212,175,55,0.95)] ring-2 ring-[#FFF3C4] scale-110"
                        : isPassed
                        ? "w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-300 via-emerald-600 to-emerald-950 shadow-[0_4px_15px_rgba(16,185,129,0.75)] border border-emerald-200/70"
                        : "w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-[#4A3B2C] via-[#261D15] to-[#0F0B08] shadow-[0_6px_14px_rgba(0,0,0,0.85)] border border-[#D4AF37]/60"
                    }`}
                  >
                    <div className="w-3 h-1.5 sm:w-3.5 sm:h-2 rounded-full bg-white/50 blur-[0.5px] m-1.5 -rotate-12" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div
          className={`relative z-20 w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#0C0C0F]/80 backdrop-blur-xl border-2 border-[#D4AF37]/70 shadow-[0_0_45px_rgba(212,175,55,0.3)] flex flex-col items-center justify-center transition-transform duration-150 active:scale-95 ${
            pulse ? "scale-105 border-[#FFF3C4] shadow-[0_0_55px_rgba(255,243,196,0.65)]" : "group-hover:scale-102"
          }`}
        >
          <span className="text-4xl sm:text-6xl font-black tracking-tight bg-gradient-to-b from-[#FFF8DC] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent drop-shadow">
            {count}
          </span>
          <span className="text-[11px] sm:text-xs font-bold text-[#F3E5AB] mt-1.5 sm:mt-2">
            {isEn ? "Tap to Count" : "اضغط للتسبيح"}
          </span>
        </div>
      </div>

      {/* زر تصفير العداد */}
      <div className="mt-4">
        <button
          onClick={() => { setCount(0); setShowNotification(false); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/5 backdrop-blur-md hover:bg-white/15 border border-[#D4AF37]/35 text-xs sm:text-sm font-bold text-[#FFF3C4] transition cursor-pointer shadow-lg"
        >
          <RotateCcw size={16} className="text-[#D4AF37]" />
          <span>{isEn ? "Reset Counter" : "تصفير العداد الحالي"}</span>
        </button>
      </div>
    </div>
  );
}

