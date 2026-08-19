import { formatMessage, setFieldRaw } from "./formatter";
import { extract } from "./paths";
import type { Hl7Message } from "./types";

export type DeidentifyAction = "replace";

export interface DeidentifyTarget {
  path: string;
  segment: string;
  field: number;
  label: string;
  action: DeidentifyAction;
}

export const DEFAULT_DEIDENTIFY_TARGETS: DeidentifyTarget[] = [
  { path: "PID-3", segment: "PID", field: 3, label: "Patient identifiers", action: "replace" },
  { path: "PID-5", segment: "PID", field: 5, label: "Patient name", action: "replace" },
  { path: "PID-7", segment: "PID", field: 7, label: "Date of birth", action: "replace" },
  { path: "PID-11", segment: "PID", field: 11, label: "Address", action: "replace" },
  { path: "PID-13", segment: "PID", field: 13, label: "Home phone", action: "replace" },
  { path: "PID-14", segment: "PID", field: 14, label: "Business phone", action: "replace" },
  { path: "PID-18", segment: "PID", field: 18, label: "Account number", action: "replace" },
  { path: "PID-19", segment: "PID", field: 19, label: "SSN / national ID", action: "replace" },
  { path: "NK1-2", segment: "NK1", field: 2, label: "Next-of-kin name", action: "replace" },
  { path: "NK1-4", segment: "NK1", field: 4, label: "Next-of-kin address", action: "replace" },
  { path: "NK1-5", segment: "NK1", field: 5, label: "Next-of-kin phone", action: "replace" },
  { path: "GT1-3", segment: "GT1", field: 3, label: "Guarantor name", action: "replace" },
  { path: "GT1-5", segment: "GT1", field: 5, label: "Guarantor address", action: "replace" },
  { path: "GT1-6", segment: "GT1", field: 6, label: "Guarantor phone", action: "replace" },
];

export interface DeidentifyPreview {
  path: string;
  label: string;
  original: string;
  replacement: string;
}

export function previewDeidentify(
  message: Hl7Message,
  targets: DeidentifyTarget[] = DEFAULT_DEIDENTIFY_TARGETS,
  session: Map<string, string> = new Map(),
): DeidentifyPreview[] {
  return targets
    .filter((target) => message.segments.some((segment) => segment.id === target.segment))
    .map((target) => {
      const original = extract(message, `${target.segment}-${target.field}`);
      return {
        path: `${target.segment}-${target.field}`,
        label: target.label,
        original,
        replacement: replacementFor(target, original, session),
      };
    });
}

export function deidentifyMessage(
  message: Hl7Message,
  targets: DeidentifyTarget[] = DEFAULT_DEIDENTIFY_TARGETS,
  session: Map<string, string> = new Map(),
): Hl7Message {
  let current = message;
  for (const target of targets) {
    if (!current.segments.some((segment) => segment.id === target.segment)) {
      continue;
    }
    const original = extract(current, `${target.segment}-${target.field}`);
    const next = replacementFor(target, original, session);
    current = setFieldRaw(current, target.segment, target.field, next);
  }
  current.raw = formatMessage(current);
  return current;
}

function replacementFor(
  target: DeidentifyTarget,
  original: string,
  session: Map<string, string>,
): string {
  const key = `${target.segment}-${target.field}:${original}`;
  const cached = session.get(key);
  if (cached) {
    return cached;
  }
  const value = synthesize(target, original, session.size + 1);
  if (original) {
    session.set(key, value);
  }
  return value;
}

function synthesize(target: DeidentifyTarget, original: string, n: number): string {
  const seq = String(n).padStart(5, "0");
  switch (target.field === 5 || target.path.endsWith("-5") || target.label.includes("name")
    ? "name"
    : target.label.toLowerCase()) {
    default:
      break;
  }
  if (/name/i.test(target.label)) {
    return "PATIENT^TEST";
  }
  if (/birth/i.test(target.label)) {
    return "19800101";
  }
  if (/address/i.test(target.label)) {
    return "123 TEST STREET^^TESTVILLE^OR^97000";
  }
  if (/phone/i.test(target.label)) {
    return "5550000001";
  }
  if (/account/i.test(target.label)) {
    return `ACCT${seq}`;
  }
  if (/ssn|national/i.test(target.label)) {
    return "000000000";
  }
  if (original.includes("^")) {
    return `TEST${seq}`;
  }
  return `TEST${seq}`;
}
