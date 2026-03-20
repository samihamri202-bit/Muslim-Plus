import { SURAH_LIST } from "@/lib/quranpedia";
import MushafIndexClient from "./MushafIndexClient";

export const metadata = {
  title: "Mushaf — QuranPro",
  description: "Read the full Noble Quran in Hafs narration with English translation.",
};

export default function MushafIndexPage() {
  return <MushafIndexClient surahs={SURAH_LIST} />;
}
