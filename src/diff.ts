import { formatPath } from "./paths";
import { unescapeHl7 } from "./tokenizer";
import type { Hl7Message, Hl7Path } from "./types";

export type DiffKind = "added" | "removed" | "changed" | "unchanged";

export interface DiffEntry {
  path: string;
  kind: DiffKind;
  a: string;
  b: string;
}

function flatten(message: Hl7Message): Map<string, string> {
  const map = new Map<string, string>();
  const counts = new Map<string, number>();

  for (const segment of message.segments) {
    const occurrence = (counts.get(segment.id) ?? 0) + 1;
    counts.set(segment.id, occurrence);

    for (let fieldIndex = 1; fieldIndex < segment.fields.length; fieldIndex += 1) {
      const field = segment.fields[fieldIndex];
      if (!field) {
        continue;
      }
      field.repetitions.forEach((rep, repIndex) => {
        rep.components.forEach((comp, compIndex) => {
          comp.subcomponents.forEach((sub, subIndex) => {
            const path: Hl7Path = {
              segment: segment.id,
              segmentOccurrence: occurrence,
              field: fieldIndex,
              repetition: repIndex + 1,
              component: compIndex + 1,
              subcomponent: subIndex + 1,
            };
            map.set(formatPath(path), unescapeHl7(sub, message.delimiters));
          });
        });
      });
    }
  }
  return map;
}

export function diffMessages(
  a: Hl7Message,
  b: Hl7Message,
  options?: { ignorePaths?: string[] },
): DiffEntry[] {
  const ignore = new Set(options?.ignorePaths ?? []);
  const left = flatten(a);
  const right = flatten(b);
  const keys = new Set([...left.keys(), ...right.keys()]);
  const entries: DiffEntry[] = [];

  for (const path of [...keys].sort()) {
    if (ignored(path, ignore)) {
      continue;
    }
    const av = left.get(path) ?? "";
    const bv = right.get(path) ?? "";
    const inA = left.has(path);
    const inB = right.has(path);
    let kind: DiffKind;
    if (inA && inB && av === bv) {
      kind = "unchanged";
    } else if (inA && inB) {
      kind = "changed";
    } else if (inB) {
      kind = "added";
    } else {
      kind = "removed";
    }
    entries.push({ path, kind, a: av, b: bv });
  }
  return entries;
}

function ignored(path: string, ignore: Set<string>): boolean {
  if (ignore.has(path)) {
    return true;
  }
  for (const prefix of ignore) {
    if (path === prefix || path.startsWith(`${prefix}.`) || path.startsWith(`${prefix}[`)) {
      return true;
    }
  }
  return false;
}

export const DIFF_IGNORE_PRESETS = [
  { path: "MSH-7", label: "Message timestamp (MSH-7)" },
  { path: "MSH-10", label: "Message control ID (MSH-10)" },
] as const;
