import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { detectDelimiters, getHeader, parseMessage } from "../src/index";

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "../fixtures");

function load(name: string): string {
  return readFileSync(join(fixtures, name), "utf8");
}

describe("parser", () => {
  it("reads delimiters from MSH instead of assuming defaults", () => {
    const raw = "MSH$%~\\&$APP$FAC||||ADT$A01$ADT_A01$ID$P$2.5.1";
    const delimiters = detectDelimiters(raw);
    expect(delimiters.field).toBe("$");
    expect(delimiters.component).toBe("%");
    const message = parseMessage(raw);
    expect(message.segments[0]?.fields[1]?.raw).toBe("$");
    expect(message.segments[0]?.fields[2]?.raw).toBe("%~\\&");
    expect(message.segments[0]?.fields[3]?.raw).toBe("APP");
  });

  it("indexes MSH so MSH-3 is sending application", () => {
    const message = parseMessage(load("ADT_A01.hl7"));
    expect(message.segments[0]?.fields[1]?.raw).toBe("|");
    expect(message.segments[0]?.fields[2]?.raw).toBe("^~\\&");
    expect(message.segments[0]?.fields[3]?.raw).toBe("BE_SEND_APP");
    const header = getHeader(message);
    expect(header.messageType).toBe("ADT");
    expect(header.triggerEvent).toBe("A01");
    expect(header.messageControlId).toBe("BEMSG00001");
    expect(header.version).toBe("2.5.1");
  });

  it("preserves empty fields and repetitions", () => {
    const message = parseMessage(
      "MSH|^~\\&|APP|FAC|||20260101||ADT^A01|ID|P|2.5.1\rPID|1||ID1~~ID3",
    );
    expect(message.segments[0]?.fields[5]?.raw).toBe("");
    const pid3 = message.segments[1]?.fields[3];
    expect(pid3?.repetitions).toHaveLength(3);
    expect(pid3?.repetitions[1]?.raw).toBe("");
    expect(pid3?.repetitions[2]?.raw).toBe("ID3");
  });

  it("unescapes encoded separators in values", () => {
    const message = parseMessage("MSH|^~\\&|APP|FAC||||ADT^A01|ID|P|2.5.1\rNTE|1||A\\F\\B");
    expect(message.segments[1]?.fields[3]?.raw).toBe("A\\F\\B");
  });

  it("parses every synthetic fixture", () => {
    for (const name of [
      "ADT_A01.hl7",
      "ADT_A04.hl7",
      "ADT_A08.hl7",
      "ADT_A13.hl7",
      "ORM_O01.hl7",
      "ORU_R01.hl7",
      "SIU_S12.hl7",
    ]) {
      const message = parseMessage(load(name));
      expect(message.segments[0]?.id).toBe("MSH");
    }
  });
});
