import { getHeader } from "./parser";
import { extract } from "./paths";
import type { Hl7Message } from "./types";

export interface BatchSummary {
  totalMessages: number;
  messageTypes: Record<string, number>;
  triggerEvents: Record<string, number>;
  versions: Record<string, number>;
  sendingApplications: Record<string, number>;
  sendingFacilities: Record<string, number>;
  receivingApplications: Record<string, number>;
  receivingFacilities: Record<string, number>;
  uniqueControlIds: string[];
  duplicateControlIds: string[];
  segmentCounts: Record<string, number>;
}

function bump(map: Record<string, number>, key: string) {
  const label = key || "(empty)";
  map[label] = (map[label] ?? 0) + 1;
}

export function summarizeBatch(messages: Hl7Message[]): BatchSummary {
  const messageTypes: Record<string, number> = {};
  const triggerEvents: Record<string, number> = {};
  const versions: Record<string, number> = {};
  const sendingApplications: Record<string, number> = {};
  const sendingFacilities: Record<string, number> = {};
  const receivingApplications: Record<string, number> = {};
  const receivingFacilities: Record<string, number> = {};
  const segmentCounts: Record<string, number> = {};
  const controlSeen = new Map<string, number>();

  for (const message of messages) {
    const header = getHeader(message);
    bump(messageTypes, header.messageType);
    bump(triggerEvents, header.triggerEvent);
    bump(versions, header.version);
    bump(sendingApplications, header.sendingApplication);
    bump(sendingFacilities, header.sendingFacility);
    bump(receivingApplications, header.receivingApplication);
    bump(receivingFacilities, header.receivingFacility);
    const control = extract(message, "MSH-10");
    controlSeen.set(control, (controlSeen.get(control) ?? 0) + 1);
    for (const segment of message.segments) {
      bump(segmentCounts, segment.id);
    }
  }

  const uniqueControlIds: string[] = [];
  const duplicateControlIds: string[] = [];
  for (const [id, count] of controlSeen) {
    if (!id) {
      continue;
    }
    if (count > 1) {
      duplicateControlIds.push(id);
    } else {
      uniqueControlIds.push(id);
    }
  }

  return {
    totalMessages: messages.length,
    messageTypes,
    triggerEvents,
    versions,
    sendingApplications,
    sendingFacilities,
    receivingApplications,
    receivingFacilities,
    uniqueControlIds,
    duplicateControlIds,
    segmentCounts,
  };
}
