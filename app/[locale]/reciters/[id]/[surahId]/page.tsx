import { getReciters, getSurahs } from "@/lib/api";
import SingleSurahClient from "@/components/SingleSurahClient";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ locale: string; id: string; surahId: string }>;
}

export default async function SingleSurahPage({ params }: PageProps) {
  const { locale, id, surahId } = await params;

  // 1. Fetch Reciter
  const reciters = await getReciters(locale);
  const reciter = reciters.find((r) => r.id.toString() === id);

  if (!reciter) return notFound();

  // 2. Fetch Surahs Data
  const surahsData = await getSurahs(locale);

  // 3. Find the specific Surah inside this reciter's moshaf
  const moshaf = reciter.moshaf[0];
  const surahsInMoshaf = moshaf.surah_list.split(',').map(Number);

  if (!surahsInMoshaf.includes(Number(surahId))) return notFound();

  // Map IDs to actual Surah Objects
  const surahsList = surahsInMoshaf.map(surahNum => {
    const s = surahsData.find(sn => sn.id === surahNum);
    return {
      id: surahNum,
      name: s?.name || `Surah ${surahNum}`,
      makkia: s?.makkia || 0,
      start_page: s?.start_page || 0,
      end_page: s?.end_page || 0,
      type: s?.type || 0
    };
  });

  const currentSurah = surahsList.find(s => s.id === Number(surahId));

  if (!currentSurah) return notFound();

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-16 pb-32 px-6 lg:px-8">
      <SingleSurahClient
        surah={currentSurah}
        surahsList={surahsList}
        serverUrl={moshaf.server}
        reciterName={reciter.name}
        reciterId={Number(id)}
        locale={locale}
      />
    </main>
  );
}