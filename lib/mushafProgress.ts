export interface MushafProgress {
  surahId: number;
  pageIndex: number;
  globalPage?: number;
  updatedAt: number;
}

export const MUSHAF_PROGRESS_KEY = "quranpro:mushaf-progress";

export function readMushafProgress(): MushafProgress | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(MUSHAF_PROGRESS_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    const data = parsed as Partial<MushafProgress>;
    if (
      typeof data.surahId !== "number" ||
      typeof data.pageIndex !== "number" ||
      !Number.isInteger(data.surahId) ||
      !Number.isInteger(data.pageIndex) ||
      data.pageIndex < 0
    ) {
      return null;
    }

    return {
      surahId: data.surahId,
      pageIndex: data.pageIndex,
      globalPage: typeof data.globalPage === "number" ? data.globalPage : undefined,
      updatedAt: typeof data.updatedAt === "number" ? data.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveMushafProgress(progress: MushafProgress): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(MUSHAF_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage failures in private mode or restricted browsers.
  }
}

