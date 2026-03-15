"use client";

import { useState, useEffect, useMemo } from 'react';
import { getAyatTiming, AyahTiming } from '@/lib/api';

interface Props {
  surahId: number;
  readId: number;
  currentTimeMs: number;
  onClose: () => void;
  isRtl: boolean;
}

export default function MushafViewer({ surahId, readId, currentTimeMs, onClose, isRtl }: Props) {
  const [timings, setTimings] = useState<AyahTiming[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTimings() {
      setLoading(true);
      const data = await getAyatTiming(surahId, readId);
      setTimings(data);
      setLoading(false);
    }
    loadTimings();
  }, [surahId, readId]);

  // Find the active Ayah based on current time
  const activeAyah = useMemo(() => {
    return timings.find(t => currentTimeMs >= t.start_time && currentTimeMs <= t.end_time);
  }, [timings, currentTimeMs]);

  // Group timings by page to handle page flipping
  const currentPageUrl = activeAyah?.page || (timings.length > 0 ? timings[0].page : null);

  if (loading) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-8 animate-in fade-in zoom-in duration-300">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={onClose} />

      <div className="relative bg-white w-full max-w-2xl aspect-[1/1.4] rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <button onClick={onClose} className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-600 transition-colors">✕</button>
          <div className="text-center">
            <h3 className="font-bold text-slate-900">{isRtl ? 'المصحف التفاعلي' : 'Interactive Mushaf'}</h3>
            {activeAyah && (
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                {isRtl ? `الآية ${activeAyah.ayah}` : `Ayah ${activeAyah.ayah}`}
              </p>
            )}
          </div>
          <div className="w-10" /> {/* Spacer */}
        </div>

        {/* Mushaf Page Container */}
        <div className="flex-1 relative bg-[#fdfcf7] p-4 sm:p-8 overflow-hidden flex items-center justify-center">
          {currentPageUrl ? (
            <div className="relative w-full h-full">
              {/* The SVG Quran Page */}
              <img
                src={currentPageUrl}
                className="w-full h-full object-contain select-none"
                alt="Quran Page"
              />

              {/* The Highlight Overlay */}
              {activeAyah?.polygon && (
                <svg
                  viewBox="0 0 1000 1000" // Adjust based on your SVG coordinate system if needed
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-30"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <polygon
                    points={activeAyah.polygon}
                    fill="#10b981"
                    className="transition-all duration-500"
                  />
                </svg>
              )}
            </div>
          ) : (
            <div className="text-slate-400 italic">{isRtl ? 'جاري تحميل الصفحة...' : 'Loading page...'}</div>
          )}
        </div>
      </div>
    </div>
  );
}