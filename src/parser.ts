import { detectDelimiters } from "./delimiters";
import { splitKeepEmpty, splitSegments } from "./tokenizer";
import type { Delimiters, Hl7Component, Hl7Field, Hl7Message, Hl7Repetition, Hl7Segment } from "./types";

function parseComponent(raw: string, delimiters: Delimiters): Hl7Component {
  return {
    raw,
    subcomponents: splitKeepEmpty(raw, delimiters.subcomponent),
  };
}

function parseRepetition(raw: string, delimiters: Delimiters): Hl7Repetition {
  return {
    raw,
    components: splitKeepEmpty(raw, delimiters.component).map((part) =>
      parseComponent(part, delimiters),
    ),
  };
}

function parseField(raw: string, delimiters: Delimiters): Hl7Field {
  return {
    raw,
    repetitions: splitKeepEmpty(raw, delimiters.repetition).map((part) =>
      parseRepetition(part, delimiters),
    ),
  };
}

function simpleField(raw: string): Hl7Field {
  return {
    raw,
    repetitions: [
      {
        raw,
        components: [{ raw, subcomponents: [raw] }],
      },
    ],
  };
}

export function parseSegment(raw: string, delimiters: Delimiters): Hl7Segment {
  const id = raw.slice(0, 3);
  const fields: Hl7Field[] = [];

  if (id === "MSH") {
    const fieldSep = raw[3] ?? delimiters.field;
    const rest = raw.slice(4);
    const parts = splitKeepEmpty(rest, fieldSep);
    fields[1] = simpleField(fieldSep);
    fields[2] = simpleField(parts[0] ?? "");
    for (let i = 1; i < parts.length; i += 1) {
      fields[i + 2] = parseField(parts[i] ?? "", delimiters);
    }
    return { raw, id, fields };
  }

  const parts = splitKeepEmpty(raw, delimiters.field);
  for (let i = 1; i < parts.length; i += 1) {
    fields[i] = parseField(parts[i] ?? "", delimiters);
  }
  return { raw, id: parts[0] ?? id, fields };
}

export function parseMessage(raw: string): Hl7Message {
  const text = raw.replace(/^\uFEFF/, "");
  const delimiters = detectDelimiters(text);
  const segments = splitSegments(text).map((segment) => parseSegment(segment, delimiters));
  if (segments.length === 0 || segments[0]?.id !== "MSH") {
    throw new Error("HL7 message must start with MSH");
  }
  return { raw: text, delimiters, segments };
}

export function getHeader(message: Hl7Message): {
  messageType: string;
  triggerEvent: string;
  version: string;
  sendingApplication: string;
  sendingFacility: string;
  receivingApplication: string;
  receivingFacility: string;
  messageControlId: string;
  timestamp: string;
} {
  const msh = message.segments[0];
  const typeField = msh?.fields[9]?.raw ?? "";
  const [messageType = "", triggerEvent = ""] = typeField.split(message.delimiters.component);
  return {
    messageType,
    triggerEvent,
    version: msh?.fields[12]?.raw ?? "",
    sendingApplication: msh?.fields[3]?.raw ?? "",
    sendingFacility: msh?.fields[4]?.raw ?? "",
    receivingApplication: msh?.fields[5]?.raw ?? "",
    receivingFacility: msh?.fields[6]?.raw ?? "",
    messageControlId: msh?.fields[10]?.raw ?? "",
    timestamp: msh?.fields[7]?.raw ?? "",
  };
}
