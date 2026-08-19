import { parseMessage } from "./parser";
import type { Hl7Message } from "./types";

export type GeneratorEvent =
  | "ADT^A01"
  | "ADT^A03"
  | "ADT^A04"
  | "ADT^A08"
  | "ADT^A13"
  | "ORM^O01"
  | "ORU^R01"
  | "SIU^S12";

export interface GeneratorOptions {
  event: GeneratorEvent;
  sendingApplication?: string;
  sendingFacility?: string;
  receivingApplication?: string;
  receivingFacility?: string;
  mrn?: string;
  account?: string;
  patientFamily?: string;
  patientGiven?: string;
  dob?: string;
  sex?: string;
  location?: string;
  provider?: string;
  timestamp?: string;
  messageControlId?: string;
}

const DEFAULTS: Required<Omit<GeneratorOptions, "event">> = {
  sendingApplication: "BE_SEND_APP",
  sendingFacility: "BE_SEND_FAC",
  receivingApplication: "BE_RECV_APP",
  receivingFacility: "BE_RECV_FAC",
  mrn: "TEST00001",
  account: "ACCT00001",
  patientFamily: "PATIENT",
  patientGiven: "TEST",
  dob: "19800101",
  sex: "U",
  location: "TEST^01^01",
  provider: "TESTDOC^PROVIDER^A",
  timestamp: "20260101120000",
  messageControlId: "BEMSG00001",
};

export function generateMessage(options: GeneratorOptions): Hl7Message {
  const o = { ...DEFAULTS, ...options };
  const [type, trigger] = options.event.split("^") as [string, string];
  const structure = structureFor(options.event);
  const msh = [
    "MSH",
    "^~\\&",
    o.sendingApplication,
    o.sendingFacility,
    o.receivingApplication,
    o.receivingFacility,
    o.timestamp,
    "",
    `${type}^${trigger}^${structure}`,
    o.messageControlId,
    "P",
    "2.5.1",
  ].join("|");

  const pid = [
    "PID",
    "1",
    "",
    `${o.mrn}^^^BE^MR`,
    "",
    `${o.patientFamily}^${o.patientGiven}^A`,
    "",
    o.dob,
    o.sex,
    "",
    "",
    "123 TEST STREET^^TESTVILLE^OR^97000",
    "",
    "5550000001",
    "",
    "",
    "",
    "",
    o.account,
  ].join("|");

  const pv1 = ["PV1", "1", "I", o.location, "", "", "", o.provider].join("|");

  const extra = extraSegments(options.event, o);
  const raw = [msh, `EVN|${trigger}|${o.timestamp}`, pid, pv1, ...extra].join("\r");
  return parseMessage(raw);
}

function structureFor(event: GeneratorEvent): string {
  if (event.startsWith("ADT")) return `ADT_${event.split("^")[1]}`;
  if (event === "ORM^O01") return "ORM_O01";
  if (event === "ORU^R01") return "ORU_R01";
  return "SIU_S12";
}

function extraSegments(
  event: GeneratorEvent,
  o: Required<Omit<GeneratorOptions, "event">>,
): string[] {
  if (event === "ORM^O01") {
    return [
      `ORC|NW|TESTORD${o.messageControlId}|||||||${o.timestamp}|||${o.provider}`,
      `OBR|1|TESTORD${o.messageControlId}||TESTLAB^SYNTHETIC PANEL`,
    ];
  }
  if (event === "ORU^R01") {
    return [
      `ORC|RE|TESTORD${o.messageControlId}|||||||${o.timestamp}|||${o.provider}`,
      `OBR|1|TESTORD${o.messageControlId}||TESTLAB^SYNTHETIC PANEL|||${o.timestamp}`,
      "OBX|1|NM|TESTCODE^SYNTHETIC RESULT||1.0|mg/dL|||||F",
    ];
  }
  if (event === "SIU^S12") {
    return [`SCH|TESTSCH${o.messageControlId}||||SYNTHETIC APPOINTMENT|||${o.timestamp}`];
  }
  return [];
}
