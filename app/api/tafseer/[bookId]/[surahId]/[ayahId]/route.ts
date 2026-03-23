import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_BASE = "http://api.quran-tafseer.com/tafseer";

interface TafseerPayload {
  tafseer_id?: number;
  tafseer_name?: string;
  ayah_number?: number;
  text?: string;
}

function parsePositiveInt(value: string): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ bookId: string; surahId: string; ayahId: string }> }
) {
  const { bookId, surahId, ayahId } = await params;

  const book = parsePositiveInt(bookId);
  const surah = parsePositiveInt(surahId);
  const ayah = parsePositiveInt(ayahId);

  if (!book || !surah || !ayah) {
    return NextResponse.json({ text: "" }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${UPSTREAM_BASE}/${book}/${surah}/${ayah}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
    });

    if (!upstream.ok) {
      return NextResponse.json({ text: "" }, { status: 200 });
    }

    const data: TafseerPayload = await upstream.json();
    return NextResponse.json(
      {
        tafseer_id: data.tafseer_id ?? book,
        tafseer_name: data.tafseer_name ?? "",
        ayah_number: data.ayah_number ?? ayah,
        text: typeof data.text === "string" ? data.text : "",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ text: "" }, { status: 200 });
  }
}

