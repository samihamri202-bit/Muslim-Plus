export interface MushafProgress {
  surahId: number;
  pageIndex: number;
  globalPage?: number;
  updatedAt: number;
}

export const MUSHAF_PROGRESS_KEY = "quranpro:mushaf-progress";
const LEGACY_PROGRESS_KEYS = ["quranpro_mushaf_progress", "quranpro:mushafProgress"] as const;

function normalizeProgress(raw: unknown): MushafProgress | null {
  if (!raw || typeof raw !== "object") return null;

  const data = raw as {
    surahId?: unknown;
    surah_id?: unknown;
    pageIndex?: unknown;
    page_index?: unknown;
    page?: unknown;
    globalPage?: unknown;
    global_page?: unknown;
    updatedAt?: unknown;
    updated_at?: unknown;
  };

  const surahCandidate =
    typeof data.surahId === "number"
      ? data.surahId
      : typeof data.surah_id === "number"
        ? data.surah_id
        : Number(data.surahId ?? data.surah_id);

  const pageCandidate =
    typeof data.pageIndex === "number"
      ? data.pageIndex
      : typeof data.page_index === "number"
        ? data.page_index
        : typeof data.page === "number"
          ? Math.max(0, data.page - 1)
          : Number(data.pageIndex ?? data.page_index);

  if (!Number.isInteger(surahCandidate) || !Number.isInteger(pageCandidate) || pageCandidate < 0) {
    return null;
  }

  const globalPageCandidate =
    typeof data.globalPage === "number"
      ? data.globalPage
      : typeof data.global_page === "number"
        ? data.global_page
        : undefined;

  const updatedAtCandidate =
    typeof data.updatedAt === "number"
      ? data.updatedAt
      : typeof data.updated_at === "number"
        ? data.updated_at
        : Date.now();

  return {
    surahId: surahCandidate,
    pageIndex: pageCandidate,
    globalPage: globalPageCandidate,
    updatedAt: updatedAtCandidate,
  };
}

export function readMushafProgress(): MushafProgress | null {
  if (typeof window === "undefined") return null;

  try {
    const candidates = [MUSHAF_PROGRESS_KEY, ...LEGACY_PROGRESS_KEYS];
    for (const key of candidates) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;

      const parsed = normalizeProgress(JSON.parse(raw));
      if (!parsed) continue;

      // Self-heal legacy or malformed records into the canonical key.
      if (key !== MUSHAF_PROGRESS_KEY) {
        localStorage.setItem(MUSHAF_PROGRESS_KEY, JSON.stringify(parsed));
      }

      return parsed;
    }

    return null;
  } catch {
    return null;
  }
}

export function saveMushafProgress(progress: MushafProgress): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(MUSHAF_PROGRESS_KEY, JSON.stringify(progress));
    window.dispatchEvent(new Event("quranpro:mushaf-progress-updated"));
  } catch {
    // Ignore storage failures in private mode or restricted browsers.
  }
}

