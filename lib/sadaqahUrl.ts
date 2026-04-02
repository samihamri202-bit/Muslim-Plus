export interface SadaqahPayload {
  n: string;
  g: 'm' | 'f';
}

export interface ParsedSadaqahParam {
  data: SadaqahPayload | null;
  tokenKey: string | null;
  isLegacy: boolean;
}

function base64Encode(input: string): string {
  if (typeof btoa === 'function') return btoa(input);
  return Buffer.from(input, 'utf8').toString('base64');
}

function base64Decode(input: string): string {
  if (typeof atob === 'function') return atob(input);
  return Buffer.from(input, 'base64').toString('utf8');
}

export function encodeLegacySadaqahToken(payload: SadaqahPayload): string {
  const json = JSON.stringify(payload);
  return base64Encode(encodeURIComponent(json))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function decodeLegacySadaqahToken(token: string): SadaqahPayload | null {
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }

    const decoded = decodeURIComponent(base64Decode(base64));
    const parsed = JSON.parse(decoded) as Partial<SadaqahPayload>;

    if (!parsed?.n || (parsed.g !== 'm' && parsed.g !== 'f')) return null;

    return {
      n: String(parsed.n).trim(),
      g: parsed.g,
    };
  } catch {
    return null;
  }
}

export function buildReadableSadaqahParam(payload: SadaqahPayload): string {
  const safeName = payload.n.trim().replace(/\s+/g, ' ').replace(/__/g, ' ');
  return `${encodeURIComponent(safeName)}__${payload.g}`;
}

function parseReadableSadaqahParam(param: string): SadaqahPayload | null {
  const dividerIndex = param.lastIndexOf('__');
  if (dividerIndex <= 0) return null;

  const encodedName = param.slice(0, dividerIndex);
  const gender = param.slice(dividerIndex + 2);

  if (gender !== 'm' && gender !== 'f') return null;

  try {
    const name = decodeURIComponent(encodedName).trim();
    if (!name) return null;
    return { n: name, g: gender };
  } catch {
    return null;
  }
}

export function parseSadaqahParam(param: string): ParsedSadaqahParam {
  const legacyData = decodeLegacySadaqahToken(param);
  if (legacyData) {
    return {
      data: legacyData,
      tokenKey: param,
      isLegacy: true,
    };
  }

  const readableData = parseReadableSadaqahParam(param);
  if (readableData) {
    return {
      data: readableData,
      tokenKey: encodeLegacySadaqahToken(readableData),
      isLegacy: false,
    };
  }

  return {
    data: null,
    tokenKey: null,
    isLegacy: false,
  };
}

