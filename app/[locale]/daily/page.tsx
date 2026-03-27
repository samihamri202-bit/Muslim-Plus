"use client";

import { use } from "react";
import PrayerTimesSection from "./PrayerTimesSection";
import AzkarSection from "./AzkarSection";
import KhatmaSection from "./KhatmaSection";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function DailyPage({ params }: PageProps) {
  const { locale } = use(params);
  const isRtl = locale === 'ar';

  return (
    <div className="min-h-screen bg-[#FDFCF9] dark:bg-slate-950 py-12 px-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto space-y-16">
        <KhatmaSection isRtl={isRtl} />
        <PrayerTimesSection isRtl={isRtl} />
        <AzkarSection isRtl={isRtl} />
      </div>
    </div>
  );
}