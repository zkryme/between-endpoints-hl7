import type { Delimiters } from "./types";

/** Split on a delimiter character. Empty tokens are preserved. */
export function splitKeepEmpty(value: string, delimiter: string): string[] {
  if (!delimiter) {
    return [value];
  }
  if (value.length === 0) {
    return [""];
  }
  const parts: string[] = [];
  let current = "";
  for (const char of value) {
    if (char === delimiter) {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts;
}

export function joinKeepEmpty(parts: string[], delimiter: string): string {
  return parts.join(delimiter);
}

export function splitSegments(raw: string): string[] {
  const normalized = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\r").replace(/\n/g, "\r");
  return normalized
    .split("\r")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);
}

export function unescapeHl7(value: string, delimiters: Delimiters): string {
  const e = delimiters.escape;
  if (!e || !value.includes(e)) {
    return value;
  }
  let out = "";
  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];
    if (char !== e) {
      out += char;
      continue;
    }
    const close = value.indexOf(e, i + 1);
    if (close < 0) {
      out += char;
      continue;
    }
    const token = value.slice(i + 1, close);
    switch (token) {
      case "F":
        out += delimiters.field;
        break;
      case "S":
        out += delimiters.component;
        break;
      case "T":
        out += delimiters.subcomponent;
        break;
      case "R":
        out += delimiters.repetition;
        break;
      case "E":
        out += delimiters.escape;
        break;
      case ".br":
        out += "\n";
        break;
      default:
        if (token.startsWith("X") && /^X[0-9A-Fa-f]+$/.test(token)) {
          const hex = token.slice(1);
          for (let h = 0; h < hex.length; h += 2) {
            out += String.fromCharCode(Number.parseInt(hex.slice(h, h + 2), 16));
          }
        } else {
          out += e + token + e;
        }
        break;
    }
    i = close;
  }
  return out;
}

export function escapeHl7(value: string, delimiters: Delimiters): string {
  const e = delimiters.escape;
  return value
    .replaceAll(e, `${e}E${e}`)
    .replaceAll(delimiters.field, `${e}F${e}`)
    .replaceAll(delimiters.repetition, `${e}R${e}`)
    .replaceAll(delimiters.component, `${e}S${e}`)
    .replaceAll(delimiters.subcomponent, `${e}T${e}`)
    .replaceAll("\r\n", `${e}.br${e}`)
    .replaceAll("\n", `${e}.br${e}`)
    .replaceAll("\r", `${e}.br${e}`);
}
