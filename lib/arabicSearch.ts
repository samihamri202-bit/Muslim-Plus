export const removeTashkeel = (text = "") =>
  text.replace(/[\u0617-\u061A\u064B-\u0652\u0670]/g, "");

export const normalizeArabic = (text = "", removeSpaces = false) => {
  const normalized = removeTashkeel(text)
    .replace(/[إأآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase()
    .trim();

  return removeSpaces ? normalized.replace(/\s+/g, "") : normalized;
};

