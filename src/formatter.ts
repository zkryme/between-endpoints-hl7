import { parseSegment } from "./parser";
import { joinKeepEmpty } from "./tokenizer";
import type { Delimiters, Hl7Field, Hl7Message, Hl7Segment } from "./types";

export function formatField(field: Hl7Field, delimiters: Delimiters): string {
  return joinKeepEmpty(
    field.repetitions.map((rep) =>
      joinKeepEmpty(
        rep.components.map((comp) =>
          joinKeepEmpty(comp.subcomponents, delimiters.subcomponent),
        ),
        delimiters.component,
      ),
    ),
    delimiters.repetition,
  );
}

export function formatSegment(segment: Hl7Segment, delimiters: Delimiters): string {
  if (segment.id === "MSH") {
    const msh2 = segment.fields[2]?.raw ?? "";
    const rest: string[] = [];
    const max = Math.max(segment.fields.length - 1, 2);
    for (let i = 3; i <= max; i += 1) {
      const field = segment.fields[i];
      rest.push(field ? formatField(field, delimiters) : "");
    }
    return `MSH${delimiters.field}${msh2}${delimiters.field}${rest.join(delimiters.field)}`;
  }

  const parts = [segment.id];
  const max = segment.fields.length - 1;
  for (let i = 1; i <= max; i += 1) {
    const field = segment.fields[i];
    parts.push(field ? formatField(field, delimiters) : "");
  }
  return parts.join(delimiters.field);
}

export function formatMessage(message: Hl7Message): string {
  return message.segments
    .map((segment) => formatSegment(segment, message.delimiters))
    .join("\r");
}

function emptyField(): Hl7Field {
  return {
    raw: "",
    repetitions: [{ raw: "", components: [{ raw: "", subcomponents: [""] }] }],
  };
}

export function setFieldRaw(
  message: Hl7Message,
  segmentId: string,
  field: number,
  value: string,
  occurrence = 1,
): Hl7Message {
  let seen = 0;
  const segments = message.segments.map((segment) => {
    if (segment.id !== segmentId) {
      return segment;
    }
    seen += 1;
    if (seen !== occurrence) {
      return segment;
    }
    const fields = segment.fields.slice();
    while (fields.length <= field) {
      fields.push(emptyField());
    }
    fields[field] = {
      raw: value,
      repetitions: [
        {
          raw: value,
          components: [{ raw: value, subcomponents: [value] }],
        },
      ],
    };
    const next: Hl7Segment = { ...segment, fields, raw: segment.raw };
    next.raw = formatSegment(next, message.delimiters);
    return parseSegment(next.raw, message.delimiters);
  });
  const updated: Hl7Message = { ...message, segments };
  updated.raw = formatMessage(updated);
  return updated;
}
