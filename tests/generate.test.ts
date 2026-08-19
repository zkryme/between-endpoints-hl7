import { describe, expect, it } from "vitest";
import { generateMessage, getHeader } from "../src/index";

describe("generate", () => {
  it("builds obviously fake messages for supported events", () => {
    for (const event of [
      "ADT^A01",
      "ADT^A03",
      "ADT^A04",
      "ADT^A08",
      "ADT^A13",
      "ORM^O01",
      "ORU^R01",
      "SIU^S12",
    ] as const) {
      const message = generateMessage({ event, patientFamily: "PATIENT", patientGiven: "TEST" });
      const header = getHeader(message);
      expect(header.messageType).toBe(event.split("^")[0]);
      expect(message.raw).toContain("PATIENT^TEST");
      expect(message.raw).not.toMatch(/SMITH|real patient/i);
    }
  });
});
