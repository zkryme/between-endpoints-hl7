import { describe, expect, it } from "vitest";
import { parseMessages, summarizeBatch } from "../src/index";

describe("batch", () => {
  it("counts types and duplicate control IDs", () => {
    const messages = parseMessages(
      [
        "MSH|^~\\&|A|F|||20260101||ADT^A01|ID1|P|2.5.1",
        "MSH|^~\\&|A|F|||20260101||ADT^A08|ID1|P|2.5.1",
        "MSH|^~\\&|A|F|||20260101||ADT^A01|ID2|P|2.5.1",
      ].join("\r"),
    );
    const summary = summarizeBatch(messages);
    expect(summary.totalMessages).toBe(3);
    expect(summary.messageTypes.ADT).toBe(3);
    expect(summary.triggerEvents.A01).toBe(2);
    expect(summary.duplicateControlIds).toContain("ID1");
    expect(summary.uniqueControlIds).toContain("ID2");
  });
});
