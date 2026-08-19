/** Concise original labels — not copied from any standards specification. */
export const SEGMENT_LABELS: Record<string, string> = {
  MSH: "Message header",
  EVN: "Event type",
  PID: "Patient identification",
  NK1: "Next of kin",
  PV1: "Patient visit",
  GT1: "Guarantor",
  IN1: "Insurance",
  ORC: "Common order",
  OBR: "Observation request",
  OBX: "Observation result",
  SCH: "Schedule",
};

export function segmentLabel(id: string): string {
  return SEGMENT_LABELS[id] ?? id;
}
