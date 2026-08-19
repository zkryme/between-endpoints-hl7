import { describe, expect, it } from "vitest";
import { deidentifyMessage, extract, parseMessage } from "../src/index";

describe("deidentify", () => {
  it("replaces identifiers consistently within a session", () => {
    const original = parseMessage(
      "MSH|^~\\&|A|F|||20260101||ADT^A01|ID|P|2.5.1\rPID|||ABC||SMITH^JOHN||19900101",
    );
    const session = new Map<string, string>();
    const first = deidentifyMessage(original, undefined, session);
    const second = deidentifyMessage(original, undefined, session);
    expect(extract(first, "PID-5")).toBe("PATIENT^TEST");
    expect(extract(first, "PID-3")).toBe(extract(second, "PID-3"));
    expect(extract(first, "PID-3")).not.toBe("ABC");
  });
});
