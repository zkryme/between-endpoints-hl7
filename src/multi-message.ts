import { parseMessage } from "./parser";
import type { Hl7Message } from "./types";

export function splitMessages(raw: string): string[] {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\r").replace(/\n/g, "\r");
  const parts = text.split(/\r(?=MSH)/);
  return parts.map((part) => part.trim()).filter((part) => part.startsWith("MSH"));
}

export function parseMessages(raw: string): Hl7Message[] {
  return splitMessages(raw).map((message) => parseMessage(message));
}
