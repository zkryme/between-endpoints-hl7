import { describe, expect, it } from "vitest";
import { extractCsv, extractTable, parseMessages } from "../src/index";

describe("extract", () => {
  it("builds a table from multiple messages", () => {
    const messages = parseMessages(
      [
        "MSH|^~\\&|A|F|||20260101||ADT^A01|ID1|P|2.5.1\rPID|||MRN1",
        "MSH|^~\\&|A|F|||20260101||ADT^A01|ID2|P|2.5.1\rPID|||MRN2",
      ].join("\r"),
    );
    const table = extractTable(messages, [
      { path: "MSH-10", name: "Control" },
      { path: "PID-3" },
    ]);
    expect(table.rows).toHaveLength(2);
    expect(table.rows[0]?.values.Control).toBe("ID1");
    expect(table.rows[1]?.values["PID-3"]).toBe("MRN2");
    expect(extractCsv(messages, [{ path: "MSH-10" }])).toContain("ID2");
  });
});
