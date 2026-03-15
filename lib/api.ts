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