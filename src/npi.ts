import { extract, formatPath, parsePath } from "./paths";
import type { Hl7Message } from "./types";

const PROVIDER_PATHS = ["PV1-7", "PV1-8", "PV1-9", "PV1-17", "ORC-12", "OBR-16"] as const;

export interface NpiCheck {
  npi: string;
  format: boolean;
  checksum: boolean;
}

export interface DetectedNpi {
  path: string;
  npi: string;
  identifierType: string;
  sourceName: string;
}

export function npiFormatValid(npi: string): boolean {
  return /^\d{10}$/.test(npi);
}

/** Luhn check over prefix 80840 + 9-digit NPI + check digit. */
export function npiWithChecksum(nineDigits: string): string {
  if (!/^\d{9}$/.test(nineDigits)) {
    throw new Error("NPI base must be 9 digits");
  }
  for (let digit = 0; digit <= 9; digit += 1) {
    const npi = `${nineDigits}${digit}`;
    if (npiChecksumValid(npi)) {
      return npi;
    }
  }
  throw new Error("Unable to compute NPI check digit");
}

export function npiChecksumValid(npi: string): boolean {
  if (!npiFormatValid(npi)) {
    return false;
  }
  const digits = `80840${npi}`.split("").map((d) => Number(d));
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    let n = digits[digits.length - 1 - i]!;
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) {
        n -= 9;
      }
    }
    sum += n;
  }
  return sum % 10 === 0;
}

export function analyzeNpi(npi: string): NpiCheck {
  const trimmed = npi.replace(/\D/g, "");
  return {
    npi: trimmed,
    format: npiFormatValid(trimmed),
    checksum: npiChecksumValid(trimmed),
  };
}

export function detectNpisInMessage(message: Hl7Message): DetectedNpi[] {
  const found: DetectedNpi[] = [];
  for (const base of PROVIDER_PATHS) {
    const parsed = parsePath(base);
    const segmentExists = message.segments.some((segment) => segment.id === parsed.segment);
    if (!segmentExists) {
      continue;
    }
    const raw = extract(message, base);
    if (!raw) {
      continue;
    }
    const identifierType = extract(message, formatPath({ ...parsed, component: 13 })) ||
      extract(message, formatPath({ ...parsed, component: 9 }));
    const id = extract(message, formatPath({ ...parsed, component: 1 }));
    const family = extract(message, formatPath({ ...parsed, component: 2 }));
    const given = extract(message, formatPath({ ...parsed, component: 3 }));
    const sourceName = [family, given].filter(Boolean).join("^");
    const candidate = id.replace(/\D/g, "");
    const typeLooksNpi = /npi/i.test(identifierType);
    const likely = npiChecksumValid(candidate) && (typeLooksNpi || candidate.length === 10);
    if (likely) {
      found.push({
        path: base,
        npi: candidate,
        identifierType,
        sourceName,
      });
    }
  }
  return found;
}

export function namesAppearConsistent(
  hl7Name: string,
  nppesLast?: string,
  nppesFirst?: string,
  nppesOrg?: string,
): "consistent" | "mismatch" | "unknown" {
  const normalizedHl7 = normalizeName(hl7Name);
  const nppes = normalizeName([nppesLast, nppesFirst].filter(Boolean).join(" ")) ||
    normalizeName(nppesOrg ?? "");
  if (!normalizedHl7 || !nppes) {
    return "unknown";
  }
  if (normalizedHl7.includes(nppes) || nppes.includes(normalizedHl7.split(" ")[0] ?? "")) {
    return "consistent";
  }
  const tokens = normalizedHl7.split(" ").filter((t) => t.length > 1);
  if (tokens.some((token) => nppes.includes(token))) {
    return "consistent";
  }
  return "mismatch";
}

function normalizeName(value: string): string {
  return value
    .replaceAll("^", " ")
    .replace(/[^a-zA-Z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}
