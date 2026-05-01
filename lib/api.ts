const BASE_URL = 'https://www.mp3quran.net/api/v3';

// Helper to map our 'en' locale to the API's 'eng' parameter
const getApiLang = (locale: string) => (locale === 'en' ? 'eng' : 'ar');

// --- TYPES ---
export interface Moshaf {
  id: number;
  name: string;
  server: string;
  surah_total: number;
  moshaf_type: number;
  surah_list: string;
}

export interface Reciter {
  id: number;
  name: string;
  letter: string;
  date?: string;
  moshaf: Moshaf[];
}

export interface Surah {
  id: number;
  name: string;
  start_page: number;
  end_page: number;
  makkia: number;
  type: number;
}

// --- FETCH FUNCTIONS ---


// 2. Fetch all Surahs
export async function getSurahs(locale: string): Promise<Surah[]> {
  const lang = getApiLang(locale);
  const res = await fetch(`${BASE_URL}/suwar?language=${lang}`, {
    next: { revalidate: 86400 } // Cache for 24 hours (Surahs rarely change)
  });

  if (!res.ok) throw new Error('Failed to fetch surahs');

  const data = await res.json();
  return data.suwar;
}

export interface Radio {
  id: number;
  name: string;
  url: string;
}

export async function getRadios(locale: string): Promise<Radio[]> {
  const lang = locale === 'en' ? 'eng' : 'ar';
  const res = await fetch(`https://mp3quran.net/api/v3/radios?language=${lang}`, {
    next: { revalidate: 3600 }
  });
  if (!res.ok) throw new Error('Failed to fetch radios');
  const data = await res.json();
  return data.radios;
}

// Add this to your lib/api.ts if not already there
export async function getReciters(locale: string): Promise<Reciter[]> {
  const lang = locale === 'en' ? 'eng' : 'ar';
  const res = await fetch(`https://www.mp3quran.net/api/v3/reciters?language=${lang}`, {
    next: { revalidate: 3600 }
  });
  if (!res.ok) throw new Error('Failed to fetch reciters');
  const data = await res.json();
  return data.reciters;
}

// Add these to lib/api.ts
export async function getReciterById(id: string, locale: string): Promise<Reciter | null> {
  const lang = locale === 'en' ? 'eng' : 'ar';
  const res = await fetch(`https://www.mp3quran.net/api/v3/reciters?language=${lang}&reciter=${id}`, {
    next: { revalidate: 3600 }
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.reciters[0] || null;
}

// Add to lib/api.ts
export interface QuranVideo {
  id: number;
  video_url: string;
  video_thumb_url?: string;
  reciter_name: string;
}

export async function getVideos(locale: string): Promise<QuranVideo[]> {
  const lang = locale === 'en' ? 'eng' : 'ar';
  // Assuming the standard mp3quran videos endpoint
  const res = await fetch(`https://mp3quran.net/api/v3/videos?language=${lang}`, {
    next: { revalidate: 3600 }
  });

  if (!res.ok) throw new Error('Failed to fetch videos');

  const data = await res.json();
  return data.videos; // Adjust this key if the API returns something else
}

// Add these to lib/api.ts
export interface VideoCategory {
  id: number;
  video_type: string;
}

// Update existing interface to include video_type
export interface QuranVideo {
  id: number;
  video_url: string;
  video_thumb_url?: string;
  reciter_name: string;
  video_type: number; // Added this field
}

export async function getVideoTypes(locale: string): Promise<VideoCategory[]> {
  const lang = locale === 'en' ? 'eng' : 'ar';
  const res = await fetch(`https://mp3quran.net/api/v3/video_types?language=${lang}`, {
    next: { revalidate: 3600 }
  });
  if (!res.ok) throw new Error('Failed to fetch video types');
  const data = await res.json();
  return data.video_types;
}


// --- 1. TAFSIR (Explanations) ---
export interface TafsirOption {
  id: number;
  name: string;
  url: string;
}

export interface TafsirAudio {
  id: number;
  tafsir_id: number;
  name: string;
  url: string;
  sura_id: number;
}

export async function getTafasirOptions(locale: string): Promise<TafsirOption[]> {
  const lang = locale === 'en' ? 'eng' : 'ar';
  const res = await fetch(`https://mp3quran.net/api/v3/tafasir?language=${lang}`, { next: { revalidate: 86400 } });
  if (!res.ok) throw new Error('Failed to fetch Tafasir list');
  const data = await res.json();
  return data.tafasir;
}

export async function getTafsirAudio(tafsirId: number, suraId: number, locale: string): Promise<TafsirAudio[]> {
  const lang = locale === 'en' ? 'eng' : 'ar';
  const res = await fetch(`https://www.mp3quran.net/api/v3/tafsir?tafsir=${tafsirId}&sura=${suraId}&language=${lang}`);
  if (!res.ok) throw new Error('Failed to fetch Tafsir audio');
  const data = await res.json();
  // The API returns a nested object under the sura ID, e.g., data.tafasir.sora["114"]
  return data.tafasir.sora[suraId.toString()] || [];
}

// --- 2. TADABOR (Reflections) ---
export interface TadaborItem {
  id: number;
  audio_url: string | null;
  video_url: string | null;
  image_url: string;
  text: string;
  title: string;
  sora_name: string;
  rewaya_name: string | null;
  reciter_name: string | null;
}

export async function getTadabor(suraId: number, locale: string): Promise<TadaborItem[]> {
  const lang = locale === 'en' ? 'eng' : 'ar';
  const res = await fetch(`https://mp3quran.net/api/v3/tadabor?sura=${suraId}&language=${lang}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.tadabor[suraId.toString()] || [];
}

// --- 4. INTERACTIVE MUSHAF (AYAT TIMING) ---

export interface TimingRead {
  id: number;
  name: string;
  rewaya: string;
  folder_url: string;
  soar_count: number;
}

export interface AyahTiming {
  ayah: number;
  polygon: string | null;
  start_time: number; // in milliseconds
  end_time: number;   // in milliseconds
  x: string | null;
  y: string | null;
  page: string | null; // URL to the SVG page
}

// Get all reciters that support the interactive timing feature
export async function getTimingReads(): Promise<TimingRead[]> {
  const res = await fetch('https://mp3quran.net/api/v3/ayat_timing/reads');
  if (!res.ok) return [];
  return res.json();
}

// Get the exact millisecond timings and SVG pages for a specific Surah & Reciter
export async function getAyatTiming(surahId: number, readId: number): Promise<AyahTiming[]> {
  const res = await fetch(`https://mp3quran.net/api/v3/ayat_timing?surah=${surahId}&read=${readId}`);
  if (!res.ok) return [];
  return res.json();
}

const HADITH_API_KEY = "$2y$10$zBuvAffB1suCzrtISwbBm6wCQcB32sffTYAuOJK88Nl4qjwC";
const HADITH_BASE_URL = "https://hadithapi.com/api";
const HADITH_TIMEOUT_MS = 10000;

async function fetchHadithJson<T>(url: string): Promise<T | null> {
  const maxRetries = 1; // number of retries on abort/network errors

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), HADITH_TIMEOUT_MS);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        next: { revalidate: 21600 },
      });

      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch (error: unknown) {
      // Detect AbortError robustly (covers DOMException or Error)
      const errorString = String(error || '');
      const isAbort = (error instanceof Error && error.name === 'AbortError') || errorString.includes('AbortError');

      if (isAbort) {
        // Debug log for aborted requests. Retry if we haven't exhausted attempts.
        console.debug(`Hadith API fetch aborted (timeout) attempt=${attempt} url=${url}`);

        if (attempt < maxRetries) {
          // exponential backoff before retrying
          const backoff = 200 * Math.pow(2, attempt);
          // eslint-disable-next-line no-await-in-loop
          await new Promise((r) => setTimeout(r, backoff));
          continue; // retry
        }
        // final abort
        return null;
      }

      console.error('Hadith API fetch error:', error);
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return null;
}

export interface HadithBook {
  id: number;
  bookName: string;
  writerName: string;
  bookSlug: string;
  hadiths_count: string;
  chapters_count: string;
}

export interface HadithChapter {
  id: number;
  chapterNumber: string;
  chapterEnglish: string;
  chapterArabic: string;
  bookSlug: string;
}

export interface Hadith {
  id: number;
  hadithNumber: string;
  hadithArabic: string;
  hadithEnglish: string;
  englishNarrator: string;
  status: string;
  bookSlug?: string; // Add these
  book?: {
    bookName: string;
    bookSlug: string;
  };
  chapter?: {
    chapterArabic: string;
    chapterEnglish: string;
  };
  description?: string; // commentary / explanation for the hadith (if available)
}

export async function getHadithBooks(): Promise<HadithBook[]> {
  const data = await fetchHadithJson<{ books?: HadithBook[] }>(
    `${HADITH_BASE_URL}/books?apiKey=${HADITH_API_KEY}`
  );

  const books = data?.books || [];

  // Ensure Nawawi's 40 is available locally as it's not always present in the external API
  const exists = books.find((b) => b.bookSlug === 'nawawi-40');
  if (!exists) {
    books.unshift({
      id: 999999,
      bookName: "Nawawi's Forty Hadiths",
      writerName: 'Imam Nawawi',
      bookSlug: 'nawawi-40',
      hadiths_count: '40',
      chapters_count: '1',
    });
  }

  return books;
}

export async function getHadithChapters(bookSlug: string): Promise<HadithChapter[]> {
  // Special-case nawawi-40 which is stored as a single JSON file in this project
  if (bookSlug === 'nawawi-40') {
    return [
      {
        id: 1,
        chapterNumber: '1',
        chapterEnglish: "Nawawi's Forty",
        chapterArabic: 'الأحاديث الأربعون النووية',
        bookSlug: 'nawawi-40',
      },
    ];
  }

  const data = await fetchHadithJson<{ chapters?: HadithChapter[] }>(
    `${HADITH_BASE_URL}/${bookSlug}/chapters?apiKey=${HADITH_API_KEY}`
  );

  return data?.chapters || [];
}

// Add these to your existing api.ts
export async function getHadiths(
  bookSlug: string,
  chapterNumber: string,
  page: number = 1,
  query: string = "",
  locale: string = "ar" // Added locale to search the right field
): Promise<{ data: Hadith[], last_page: number }> {

  let searchParam = "";
  if (query) {
    // If locale is Arabic, search Arabic field, else search English
    searchParam = locale === 'ar'
      ? `&hadithArabic=${encodeURIComponent(query)}`
      : `&hadithEnglish=${encodeURIComponent(query)}`;
  }

  const url = `${HADITH_BASE_URL}/hadiths?apiKey=${HADITH_API_KEY}&book=${bookSlug}&chapter=${chapterNumber}&paginate=25&page=${page}${searchParam}`;

  // Special handling for Nawawi 40: fetch the JSON from the GitHub raw file and adapt
  if (bookSlug === 'nawawi-40') {
    try {
      const res = await fetch('https://raw.githubusercontent.com/osamayy/40-hadith-nawawi-db/main/40-hadith-nawawi.json');
      if (!res.ok) return { data: [], last_page: 1 };

      // Define the expected shape of the nawawi JSON entries
      interface NawawiHadithRaw {
        number?: string | number;
        hadith?: string;
        arabic?: string;
        text?: string;
        description?: string;
        english?: string;
        reference?: string;
        [key: string]: unknown;
      }

      const raw: NawawiHadithRaw[] = await res.json();

      // Map the JSON structure into our Hadith interface
      const mapped = raw.map((item, idx) => {
        return {
          id: 1000000 + idx,
          hadithNumber: item.number ? String(item.number) : String(idx + 1),
          hadithArabic: (item.hadith || item.arabic || item.text || '') as string,
          // English translation field if present in the source
          hadithEnglish: (item.english || item.translation || '') as string,
          // The 'description' in the source JSON is typically commentary/explanation (often Arabic)
          description: (item.description || item.meaning || '') as string,
          englishNarrator: (item.reference || '') as string,
          status: 'Unknown',
          bookSlug: 'nawawi-40',
          book: { bookName: "Nawawi's Forty Hadiths", bookSlug: 'nawawi-40' },
          chapter: { chapterArabic: 'الأحاديث الأربعون النووية', chapterEnglish: "Nawawi's Forty" },
        } as Hadith;
      });

      // Apply simple locale-aware filtering
      let filtered = mapped;
      if (query) {
        const q = query.toLowerCase();
        if (locale === 'ar') {
          filtered = mapped.filter((h) => (h.hadithArabic || '').toLowerCase().includes(q));
        } else {
          filtered = mapped.filter((h) => (h.hadithEnglish || '').toLowerCase().includes(q));
        }
      }

      const perPage = 25;
      const last_page = Math.max(1, Math.ceil(filtered.length / perPage));
      const start = (page - 1) * perPage;
      const pageData = filtered.slice(start, start + perPage);

      return { data: pageData, last_page };
    } catch (e) {
      console.error('Nawawi fetch error', e);
      return { data: [], last_page: 1 };
    }
  }

  try {
    const res = await fetch(url);
    if (res.status === 404) return { data: [], last_page: 1 };

    const data = await res.json();
    return {
      data: data.hadiths?.data || [],
      last_page: data.hadiths?.last_page || 1
    };
  } catch {
    return { data: [], last_page: 1 };
  }
}

// Add to lib/api.ts
export async function getGlobalHadiths(
  page: number = 1,
  query: string = "",
  locale: string = "ar"
): Promise<{ data: Hadith[], last_page: number, total: number }> {

  let searchParam = "";
  if (query) {
    searchParam = locale === 'ar'
      ? `&hadithArabic=${encodeURIComponent(query)}`
      : `&hadithEnglish=${encodeURIComponent(query)}`;
  }

  // Notice we omit &book= and &chapter= to trigger a global search
  const url = `${HADITH_BASE_URL}/hadiths?apiKey=${HADITH_API_KEY}&paginate=25&page=${page}${searchParam}`;

  try {
    const res = await fetch(url);
    if (res.status === 404) return { data: [], last_page: 1, total: 0 };

    const data = await res.json();
    return {
      data: data.hadiths?.data || [],
      last_page: data.hadiths?.last_page || 1,
      total: data.hadiths?.total || 0
    };
  } catch {
    return { data: [], last_page: 1, total: 0 };
  }
}


export interface Zikr {
  category: string;
  count: string;
  description: string;
  reference: string;
  content: string;
}

export async function getAzkar(): Promise<Record<string, Zikr[]>> {
  try {
    const res = await fetch(
      'https://raw.githubusercontent.com/nawafalqari/azkar-api/56df51279ab6eb86dc2f6202c7de26c8948331c1/azkar.json',
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) throw new Error("Failed to fetch Azkar");
    return res.json();
  } catch (error) {
    console.error("Azkar fetch error:", error);
    return {};
  }
}

export async function getPrayerTimes(lat: number, lon: number) {
  const url = `https://islamicapi.com/api/v1/prayer-time/?lat=${lat}&lon=${lon}&method=5&school=1&api_key=cmi5hcELYf1m7kdQ52ERjfmN6p0VG480yG8DbV40l9w8gEc2`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch Prayer Times");
    return res.json();
  } catch (error) {
    console.error("Prayer time fetch error:", error);
    return null;
  }
}