import { DEFAULT_DELIMITERS, type Delimiters } from "./types";

export function locateMsh(raw: string): number {
  const text = raw.replace(/^\uFEFF/, "");
  if (text.startsWith("MSH")) {
    return 0;
  }
  const match = /(?:\r\n|\r|\n)MSH/.exec(text);
  if (!match || match.index === undefined) {
    return -1;
  }
  return match.index + match[0].length - 3;
}

export function detectDelimiters(raw: string): Delimiters {
  const text = raw.replace(/^\uFEFF/, "");
  const start = locateMsh(text);
  if (start < 0) {
    throw new Error("HL7 message must begin with an MSH segment");
  }
  const msh = text.slice(start);
  if (msh.length < 8 || msh.slice(0, 3) !== "MSH") {
    throw new Error("MSH segment is too short to contain encoding characters");
  }
  const field = msh[3];
  if (!field) {
    throw new Error("MSH is missing a field separator");
  }
  const encodingEnd = msh.indexOf(field, 4);
  if (encodingEnd < 0) {
    throw new Error("MSH is missing encoding characters (MSH-2)");
  }
  const encoding = msh.slice(4, encodingEnd);
  if (encoding.length < 4) {
    throw new Error("MSH-2 must contain at least four encoding characters");
  }
  return {
    field,
    component: encoding[0] ?? DEFAULT_DELIMITERS.component,
    repetition: encoding[1] ?? DEFAULT_DELIMITERS.repetition,
    escape: encoding[2] ?? DEFAULT_DELIMITERS.escape,
    subcomponent: encoding[3] ?? DEFAULT_DELIMITERS.subcomponent,
  };
}
