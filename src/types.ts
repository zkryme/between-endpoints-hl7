export interface Delimiters {
  field: string;
  component: string;
  repetition: string;
  escape: string;
  subcomponent: string;
}

export interface Hl7Component {
  raw: string;
  subcomponents: string[];
}

export interface Hl7Repetition {
  raw: string;
  components: Hl7Component[];
}

export interface Hl7Field {
  raw: string;
  repetitions: Hl7Repetition[];
}

export interface Hl7Segment {
  raw: string;
  id: string;
  /** 1-indexed. `fields[1]` is field 1. Index 0 is unused. */
  fields: Hl7Field[];
}

export interface Hl7Message {
  raw: string;
  delimiters: Delimiters;
  segments: Hl7Segment[];
}

export interface Hl7Path {
  segment: string;
  /** 1-indexed occurrence of this segment ID. Defaults to 1. */
  segmentOccurrence?: number;
  field: number;
  /** 1-indexed repetition. Omit to mean the whole field. */
  repetition?: number;
  component?: number;
  subcomponent?: number;
}

export interface ParseError {
  message: string;
}

export const DEFAULT_DELIMITERS: Delimiters = {
  field: "|",
  component: "^",
  repetition: "~",
  escape: "\\",
  subcomponent: "&",
};
