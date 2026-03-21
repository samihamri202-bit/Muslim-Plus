const BASE = "https://api.quranpedia.net/v1";
const FALLBACK_BASE = "https://api.alquran.cloud/v1";


export interface QpAyah {
  id: number;
  number: number;
  surah: string;
  page_number: number;
  text: string;
  marker: string;
  options: string[];
  number_in_hafs: number[];
}

interface AlQuranCloudAyah {
  number: number;
  numberInSurah: number;
  page: number;
  text: string;
}

interface AlQuranCloudResponse {
  code: number;
  status: string;
  data?: {
    number: number;
    ayahs: AlQuranCloudAyah[];
  };
}

export interface QpTranslationBook {
  id: number;
  name: string;
  short_name: string;
}

export interface QpTranslation {
  book: QpTranslationBook;
  "translation-content": string;
}

export interface QpSurahInfo {
  id: number;
  name: string;
  name_en?: string;
  ayah_count?: number;
  type?: string;
}

// ─── Surah metadata (hardcoded to avoid an extra request per page load) ──────

export const SURAH_LIST: { id: number; ar: string; en: string; ayahs: number; type: "Meccan" | "Medinan" }[] = [
  { id: 1, ar: "الفاتحة", en: "Al-Fatihah", ayahs: 7, type: "Meccan" },
  { id: 2, ar: "البقرة", en: "Al-Baqarah", ayahs: 286, type: "Medinan" },
  { id: 3, ar: "آل عمران", en: "Aali Imran", ayahs: 200, type: "Medinan" },
  { id: 4, ar: "النساء", en: "An-Nisa", ayahs: 176, type: "Medinan" },
  { id: 5, ar: "المائدة", en: "Al-Maidah", ayahs: 120, type: "Medinan" },
  { id: 6, ar: "الأنعام", en: "Al-Anam", ayahs: 165, type: "Meccan" },
  { id: 7, ar: "الأعراف", en: "Al-Araf", ayahs: 206, type: "Meccan" },
  { id: 8, ar: "الأنفال", en: "Al-Anfal", ayahs: 75, type: "Medinan" },
  { id: 9, ar: "التوبة", en: "At-Tawbah", ayahs: 129, type: "Medinan" },
  { id: 10, ar: "يونس", en: "Yunus", ayahs: 109, type: "Meccan" },
  { id: 11, ar: "هود", en: "Hud", ayahs: 123, type: "Meccan" },
  { id: 12, ar: "يوسف", en: "Yusuf", ayahs: 111, type: "Meccan" },
  { id: 13, ar: "الرعد", en: "Ar-Ra'd", ayahs: 43, type: "Medinan" },
  { id: 14, ar: "إبراهيم", en: "Ibrahim", ayahs: 52, type: "Meccan" },
  { id: 15, ar: "الحجر", en: "Al-Hijr", ayahs: 99, type: "Meccan" },
  { id: 16, ar: "النحل", en: "An-Nahl", ayahs: 128, type: "Meccan" },
  { id: 17, ar: "الإسراء", en: "Al-Isra", ayahs: 111, type: "Meccan" },
  { id: 18, ar: "الكهف", en: "Al-Kahf", ayahs: 110, type: "Meccan" },
  { id: 19, ar: "مريم", en: "Maryam", ayahs: 98, type: "Meccan" },
  { id: 20, ar: "طه", en: "Taha", ayahs: 135, type: "Meccan" },
  { id: 21, ar: "الأنبياء", en: "Al-Anbiya", ayahs: 112, type: "Meccan" },
  { id: 22, ar: "الحج", en: "Al-Hajj", ayahs: 78, type: "Medinan" },
  { id: 23, ar: "المؤمنون", en: "Al-Muminun", ayahs: 118, type: "Meccan" },
  { id: 24, ar: "النور", en: "An-Nur", ayahs: 64, type: "Medinan" },
  { id: 25, ar: "الفرقان", en: "Al-Furqan", ayahs: 77, type: "Meccan" },
  { id: 26, ar: "الشعراء", en: "Ash-Shuara", ayahs: 227, type: "Meccan" },
  { id: 27, ar: "النمل", en: "An-Naml", ayahs: 93, type: "Meccan" },
  { id: 28, ar: "القصص", en: "Al-Qasas", ayahs: 88, type: "Meccan" },
  { id: 29, ar: "العنكبوت", en: "Al-Ankabut", ayahs: 69, type: "Meccan" },
  { id: 30, ar: "الروم", en: "Ar-Rum", ayahs: 60, type: "Meccan" },
  { id: 31, ar: "لقمان", en: "Luqman", ayahs: 34, type: "Meccan" },
  { id: 32, ar: "السجدة", en: "As-Sajdah", ayahs: 30, type: "Meccan" },
  { id: 33, ar: "الأحزاب", en: "Al-Ahzab", ayahs: 73, type: "Medinan" },
  { id: 34, ar: "سبأ", en: "Saba", ayahs: 54, type: "Meccan" },
  { id: 35, ar: "فاطر", en: "Fatir", ayahs: 45, type: "Meccan" },
  { id: 36, ar: "يس", en: "Ya-Sin", ayahs: 83, type: "Meccan" },
  { id: 37, ar: "الصافات", en: "As-Saffat", ayahs: 182, type: "Meccan" },
  { id: 38, ar: "ص", en: "Sad", ayahs: 88, type: "Meccan" },
  { id: 39, ar: "الزمر", en: "Az-Zumar", ayahs: 75, type: "Meccan" },
  { id: 40, ar: "غافر", en: "Ghafir", ayahs: 85, type: "Meccan" },
  { id: 41, ar: "فصلت", en: "Fussilat", ayahs: 54, type: "Meccan" },
  { id: 42, ar: "الشورى", en: "Ash-Shuraa", ayahs: 53, type: "Meccan" },
  { id: 43, ar: "الزخرف", en: "Az-Zukhruf", ayahs: 89, type: "Meccan" },
  { id: 44, ar: "الدخان", en: "Ad-Dukhan", ayahs: 59, type: "Meccan" },
  { id: 45, ar: "الجاثية", en: "Al-Jathiyah", ayahs: 37, type: "Meccan" },
  { id: 46, ar: "الأحقاف", en: "Al-Ahqaf", ayahs: 35, type: "Meccan" },
  { id: 47, ar: "محمد", en: "Muhammad", ayahs: 38, type: "Medinan" },
  { id: 48, ar: "الفتح", en: "Al-Fath", ayahs: 29, type: "Medinan" },
  { id: 49, ar: "الحجرات", en: "Al-Hujurat", ayahs: 18, type: "Medinan" },
  { id: 50, ar: "ق", en: "Qaf", ayahs: 45, type: "Meccan" },
  { id: 51, ar: "الذاريات", en: "Adh-Dhariyat", ayahs: 60, type: "Meccan" },
  { id: 52, ar: "الطور", en: "At-Tur", ayahs: 49, type: "Meccan" },
  { id: 53, ar: "النجم", en: "An-Najm", ayahs: 62, type: "Meccan" },
  { id: 54, ar: "القمر", en: "Al-Qamar", ayahs: 55, type: "Meccan" },
  { id: 55, ar: "الرحمن", en: "Ar-Rahman", ayahs: 78, type: "Medinan" },
  { id: 56, ar: "الواقعة", en: "Al-Waqiah", ayahs: 96, type: "Meccan" },
  { id: 57, ar: "الحديد", en: "Al-Hadid", ayahs: 29, type: "Medinan" },
  { id: 58, ar: "المجادلة", en: "Al-Mujadila", ayahs: 22, type: "Medinan" },
  { id: 59, ar: "الحشر", en: "Al-Hashr", ayahs: 24, type: "Medinan" },
  { id: 60, ar: "الممتحنة", en: "Al-Mumtahanah", ayahs: 13, type: "Medinan" },
  { id: 61, ar: "الصف", en: "As-Saf", ayahs: 14, type: "Medinan" },
  { id: 62, ar: "الجمعة", en: "Al-Jumuah", ayahs: 11, type: "Medinan" },
  { id: 63, ar: "المنافقون", en: "Al-Munafiqun", ayahs: 11, type: "Medinan" },
  { id: 64, ar: "التغابن", en: "At-Taghabun", ayahs: 18, type: "Medinan" },
  { id: 65, ar: "الطلاق", en: "At-Talaq", ayahs: 12, type: "Medinan" },
  { id: 66, ar: "التحريم", en: "At-Tahrim", ayahs: 12, type: "Medinan" },
  { id: 67, ar: "الملك", en: "Al-Mulk", ayahs: 30, type: "Meccan" },
  { id: 68, ar: "القلم", en: "Al-Qalam", ayahs: 52, type: "Meccan" },
  { id: 69, ar: "الحاقة", en: "Al-Haqqah", ayahs: 52, type: "Meccan" },
  { id: 70, ar: "المعارج", en: "Al-Maarij", ayahs: 44, type: "Meccan" },
  { id: 71, ar: "نوح", en: "Nuh", ayahs: 28, type: "Meccan" },
  { id: 72, ar: "الجن", en: "Al-Jinn", ayahs: 28, type: "Meccan" },
  { id: 73, ar: "المزمل", en: "Al-Muzzammil", ayahs: 20, type: "Meccan" },
  { id: 74, ar: "المدثر", en: "Al-Muddaththir", ayahs: 56, type: "Meccan" },
  { id: 75, ar: "القيامة", en: "Al-Qiyamah", ayahs: 40, type: "Meccan" },
  { id: 76, ar: "الإنسان", en: "Al-Insan", ayahs: 31, type: "Medinan" },
  { id: 77, ar: "المرسلات", en: "Al-Mursalat", ayahs: 50, type: "Meccan" },
  { id: 78, ar: "النبأ", en: "An-Naba", ayahs: 40, type: "Meccan" },
  { id: 79, ar: "النازعات", en: "An-Naziat", ayahs: 46, type: "Meccan" },
  { id: 80, ar: "عبس", en: "Abasa", ayahs: 42, type: "Meccan" },
  { id: 81, ar: "التكوير", en: "At-Takwir", ayahs: 29, type: "Meccan" },
  { id: 82, ar: "الانفطار", en: "Al-Infitar", ayahs: 19, type: "Meccan" },
  { id: 83, ar: "المطففين", en: "Al-Mutaffifin", ayahs: 36, type: "Meccan" },
  { id: 84, ar: "الانشقاق", en: "Al-Inshiqaq", ayahs: 25, type: "Meccan" },
  { id: 85, ar: "البروج", en: "Al-Buruj", ayahs: 22, type: "Meccan" },
  { id: 86, ar: "الطارق", en: "At-Tariq", ayahs: 17, type: "Meccan" },
  { id: 87, ar: "الأعلى", en: "Al-Ala", ayahs: 19, type: "Meccan" },
  { id: 88, ar: "الغاشية", en: "Al-Ghashiyah", ayahs: 26, type: "Meccan" },
  { id: 89, ar: "الفجر", en: "Al-Fajr", ayahs: 30, type: "Meccan" },
  { id: 90, ar: "البلد", en: "Al-Balad", ayahs: 20, type: "Meccan" },
  { id: 91, ar: "الشمس", en: "Ash-Shams", ayahs: 15, type: "Meccan" },
  { id: 92, ar: "الليل", en: "Al-Layl", ayahs: 21, type: "Meccan" },
  { id: 93, ar: "الضحى", en: "Ad-Duhaa", ayahs: 11, type: "Meccan" },
  { id: 94, ar: "الشرح", en: "Ash-Sharh", ayahs: 8, type: "Meccan" },
  { id: 95, ar: "التين", en: "At-Tin", ayahs: 8, type: "Meccan" },
  { id: 96, ar: "العلق", en: "Al-Alaq", ayahs: 19, type: "Meccan" },
  { id: 97, ar: "القدر", en: "Al-Qadr", ayahs: 5, type: "Meccan" },
  { id: 98, ar: "البينة", en: "Al-Bayyinah", ayahs: 8, type: "Medinan" },
  { id: 99, ar: "الزلزلة", en: "Az-Zalzalah", ayahs: 8, type: "Medinan" },
  { id: 100, ar: "العاديات", en: "Al-Adiyat", ayahs: 11, type: "Meccan" },
  { id: 101, ar: "القارعة", en: "Al-Qariah", ayahs: 11, type: "Meccan" },
  { id: 102, ar: "التكاثر", en: "At-Takathur", ayahs: 8, type: "Meccan" },
  { id: 103, ar: "العصر", en: "Al-Asr", ayahs: 3, type: "Meccan" },
  { id: 104, ar: "الهمزة", en: "Al-Humazah", ayahs: 9, type: "Meccan" },
  { id: 105, ar: "الفيل", en: "Al-Fil", ayahs: 5, type: "Meccan" },
  { id: 106, ar: "قريش", en: "Quraysh", ayahs: 4, type: "Meccan" },
  { id: 107, ar: "الماعون", en: "Al-Maun", ayahs: 7, type: "Meccan" },
  { id: 108, ar: "الكوثر", en: "Al-Kawthar", ayahs: 3, type: "Meccan" },
  { id: 109, ar: "الكافرون", en: "Al-Kafirun", ayahs: 6, type: "Meccan" },
  { id: 110, ar: "النصر", en: "An-Nasr", ayahs: 3, type: "Medinan" },
  { id: 111, ar: "المسد", en: "Al-Masad", ayahs: 5, type: "Meccan" },
  { id: 112, ar: "الإخلاص", en: "Al-Ikhlas", ayahs: 4, type: "Meccan" },
  { id: 113, ar: "الفلق", en: "Al-Falaq", ayahs: 5, type: "Meccan" },
  { id: 114, ar: "الناس", en: "An-Nas", ayahs: 6, type: "Meccan" },
];

export const BISMILLAH = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";

// ─── API functions ─────────────────────────────────────────────────────────────

async function fetchJsonWithNoStoreRetry(url: string): Promise<Response> {
  const first = await fetch(url, {
    next: { revalidate: 86400 },
    headers: { Accept: "application/json" },
  });

  if (first.ok) return first;

  // Retry uncached to avoid being stuck behind a cached provider error response.
  return fetch(url, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
}

/** Fetch all ayahs for a given surah (mushaf id=1, Hafs) */
export async function getMushafAyahs(surahId: number): Promise<QpAyah[]> {
  try {
    const res = await fetchJsonWithNoStoreRetry(`${BASE}/mushafs/1/${surahId}`);

    if (res.ok) {
      const payload: unknown = await res.json();

      // Some upstreams wrap payload in { data: [...] }, while others return the array directly.
      if (Array.isArray(payload)) {
        return payload as QpAyah[];
      }

      if (
        payload &&
        typeof payload === "object" &&
        "data" in payload &&
        Array.isArray((payload as { data?: unknown }).data)
      ) {
        return (payload as { data: QpAyah[] }).data;
      }

      console.error(`[quranpedia] Unexpected response shape for surah ${surahId}`);
    } else {
      console.error(`[quranpedia] Failed to fetch surah ${surahId}: HTTP ${res.status}`);
    }
  } catch (error) {
    console.error(`[quranpedia] Network error while fetching surah ${surahId}`, error);
  }

  // Fallback provider 1: alquran.cloud (explicit Uthmani edition)
  try {
    const fallbackRes = await fetchJsonWithNoStoreRetry(`${FALLBACK_BASE}/surah/${surahId}/quran-uthmani`);

    if (fallbackRes.ok) {
      const fallbackPayload: AlQuranCloudResponse = await fallbackRes.json();
      const fallbackAyahs = fallbackPayload?.data?.ayahs;

      if (Array.isArray(fallbackAyahs) && fallbackAyahs.length > 0) {
        return fallbackAyahs.map((ayah) => ({
          id: ayah.number,
          number: ayah.numberInSurah,
          surah: String(surahId),
          page_number: ayah.page,
          text: ayah.text,
          marker: "",
          options: [],
          number_in_hafs: [ayah.numberInSurah],
        }));
      }

      console.error(`[alquran.cloud] Unexpected response shape for surah ${surahId}`);
    } else {
      console.error(`[alquran.cloud] Uthmani edition failed for surah ${surahId}: HTTP ${fallbackRes.status}`);
    }
  } catch (fallbackError) {
    console.error(`[alquran.cloud] Network error on Uthmani fallback for surah ${surahId}`, fallbackError);
  }

  // Fallback provider 2: alquran.cloud default surah endpoint
  try {
    const fallbackRes = await fetchJsonWithNoStoreRetry(`${FALLBACK_BASE}/surah/${surahId}`);

    if (!fallbackRes.ok) {
      console.error(`[alquran.cloud] Default endpoint failed for surah ${surahId}: HTTP ${fallbackRes.status}`);
      return [];
    }

    const fallbackPayload: AlQuranCloudResponse = await fallbackRes.json();
    const fallbackAyahs = fallbackPayload?.data?.ayahs;

    if (!Array.isArray(fallbackAyahs) || fallbackAyahs.length === 0) {
      console.error(`[alquran.cloud] Unexpected default response shape for surah ${surahId}`);
      return [];
    }

    return fallbackAyahs.map((ayah) => ({
      id: ayah.number,
      number: ayah.numberInSurah,
      surah: String(surahId),
      page_number: ayah.page,
      text: ayah.text,
      marker: "",
      options: [],
      number_in_hafs: [ayah.numberInSurah],
    }));
  } catch (fallbackError) {
    console.error(`[alquran.cloud] Network error on default fallback for surah ${surahId}`, fallbackError);
    return [];
  }
}

/**
 * Fetch the English translation for a specific ayah.
 * Calls our local Next.js API route (`/api/translation/[surahId]/[ayahId]`)
 * to avoid CORS issues from the browser.
 */
export async function getAyahTranslation(
  surahId: number,
  ayahNumber: number
): Promise<string> {
  // Call our local proxy API instead of the external one
  const res = await fetch(`/api/translation/${surahId}/${ayahNumber}`);
  if (!res.ok) return "";

  const data: { text: string } = await res.json();
  return data.text ?? "";
}
