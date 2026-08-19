import { describe, expect, it } from "vitest";
import { diffMessages, parseMessage } from "../src/index";

describe("diff", () => {
  it("reports field-level changes rather than a text dump", () => {
    const a = parseMessage(
      "MSH|^~\\&|APP|FAC|||20260101||ADT^A01|ID1|P|2.5.1\rPV1|1|I|ED",
    );
    const b = parseMessage(
      "MSH|^~\\&|APP|FAC|||20260101||ADT^A01|ID2|P|2.5.1\rPV1|1|I|ICU",
    );
    const entries = diffMessages(a, b, { ignorePaths: ["MSH-10"] });
    const location = entries.find((entry) => entry.path.startsWith("PV1-3"));
    expect(location?.kind).toBe("changed");
    expect(location?.a).toBe("ED");
    expect(location?.b).toBe("ICU");
    expect(entries.some((entry) => entry.path.startsWith("MSH-10") && entry.kind === "changed")).toBe(
      false,
    );
  });
});
