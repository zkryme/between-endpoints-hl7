import { unescapeHl7 } from "./tokenizer";
import type { Hl7Field, Hl7Message, Hl7Path, Hl7Segment } from "./types";

const PATH_RE =
  /^([A-Z][A-Z0-9]{2})(?:\[(\d+)\])?-(\d+)(?:\[(\d+)\])?(?:\.(\d+)(?:\.(\d+))?)?$/;

export function parsePath(path: string): Hl7Path {
  const match = PATH_RE.exec(path.trim());
  if (!match) {
    throw new Error(`Invalid HL7 path: ${path}`);
  }
  const field = Number(match[3]);
  if (field < 1) {
    throw new Error(`Invalid HL7 path field: ${path}`);
  }
  return {
    segment: match[1]!,
    segmentOccurrence: match[2] ? Number(match[2]) : 1,
    field,
    repetition: match[4] ? Number(match[4]) : undefined,
    component: match[5] ? Number(match[5]) : undefined,
    subcomponent: match[6] ? Number(match[6]) : undefined,
  };
}

export function formatPath(path: Hl7Path): string {
  let out = path.segment;
  if (path.segmentOccurrence && path.segmentOccurrence > 1) {
    out += `[${path.segmentOccurrence}]`;
  }
  out += `-${path.field}`;
  if (path.repetition) {
    out += `[${path.repetition}]`;
  }
  if (path.component) {
    out += `.${path.component}`;
    if (path.subcomponent) {
      out += `.${path.subcomponent}`;
    }
  }
  return out;
}

export function validatePath(path: string): boolean {
  try {
    parsePath(path);
    return true;
  } catch {
    return false;
  }
}

export function findSegment(
  message: Hl7Message,
  segmentId: string,
  occurrence = 1,
): Hl7Segment | undefined {
  let seen = 0;
  for (const segment of message.segments) {
    if (segment.id !== segmentId) {
      continue;
    }
    seen += 1;
    if (seen === occurrence) {
      return segment;
    }
  }
  return undefined;
}

export function getField(segment: Hl7Segment, field: number): Hl7Field | undefined {
  return segment.fields[field];
}

export function resolve(message: Hl7Message, path: string | Hl7Path): string {
  const parsed = typeof path === "string" ? parsePath(path) : path;
  const segment = findSegment(message, parsed.segment, parsed.segmentOccurrence ?? 1);
  const field = segment ? getField(segment, parsed.field) : undefined;
  if (!field) {
    return "";
  }

  if (!parsed.repetition && !parsed.component) {
    return field.raw;
  }

  const repetitionIndex = (parsed.repetition ?? 1) - 1;
  const repetition = field.repetitions[repetitionIndex];
  if (!repetition) {
    return "";
  }
  if (!parsed.component) {
    return repetition.raw;
  }

  const component = repetition.components[parsed.component - 1];
  if (!component) {
    return "";
  }
  if (!parsed.subcomponent) {
    return component.raw;
  }
  return component.subcomponents[parsed.subcomponent - 1] ?? "";
}

export function extract(message: Hl7Message, path: string | Hl7Path): string {
  return unescapeHl7(resolve(message, path), message.delimiters);
}

export function extractAllRepetitions(message: Hl7Message, path: string): string[] {
  const parsed = parsePath(path);
  const segment = findSegment(message, parsed.segment, parsed.segmentOccurrence ?? 1);
  const field = segment ? getField(segment, parsed.field) : undefined;
  if (!field) {
    return [];
  }
  return field.repetitions.map((_, index) =>
    extract(message, { ...parsed, repetition: index + 1 }),
  );
}

export function compare(a: Hl7Message, b: Hl7Message, path: string): boolean {
  return extract(a, path) === extract(b, path);
}
