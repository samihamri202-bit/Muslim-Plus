import { NextRequest, NextResponse } from "next/server";

const BASE = "https://api.quranpedia.net/v1";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ surahId: string; ayahId: string }> }
) {
  const { surahId, ayahId } = await params;

  try {
    // The QuranPedia API returns an array of all ayahs for a given Surah
    // It does not support /surah/ayah cleanly, so we fetch the surah array and pick our ayah.
    const res = await fetch(
      `${BASE}/translation/1947/${surahId}`,
      { next: { revalidate: 86400 } } // cache 24h
    );
    if (!res.ok) {
      return NextResponse.json({ text: "" }, { status: 200 });
    }

    const data: Array<{ ayah_number: number; translation_text: string }> = await res.json();
    
    // Find the specific ayah from the array
    const targetAyah = parseInt(ayahId, 10);
    const ayahData = data.find(a => a.ayah_number === targetAyah);
    
    if (!ayahData) {
      return NextResponse.json({ text: "" }, { status: 200 });
    }

    const raw = ayahData.translation_text ?? "";

    // Strip footnotes after "____"
    const withoutFootnotes = raw.split(/_{4,}/)[0];
    // Strip HTML tags
    const plainText = withoutFootnotes.replace(/<[^>]+>/g, " ");
    // Collapse whitespace
    const text = plainText.replace(/\s+/g, " ").trim();

    return NextResponse.json({ text }, { status: 200 });
  } catch {
    return NextResponse.json({ text: "" }, { status: 200 });
  }
}
