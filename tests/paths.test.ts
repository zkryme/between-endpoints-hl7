import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  extract,
  extractAllRepetitions,
  parseMessage,
  parsePath,
  validatePath,
} from "../src/index";

const raw = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../fixtures/ADT_A01.hl7"),
  "utf8",
);

describe("paths", () => {
  it("parses path syntax", () => {
    expect(parsePath("PID-3")).toMatchObject({ segment: "PID", field: 3 });
    expect(parsePath("PID-3.1")).toMatchObject({ component: 1 });
    expect(parsePath("PID-3[2].1")).toMatchObject({ repetition: 2, component: 1 });
    expect(validatePath("NOPE")).toBe(false);
  });

  it("extracts fields and components", () => {
    const message = parseMessage(raw);
    expect(extract(message, "MSH-10")).toBe("BEMSG00001");
    expect(extract(message, "PID-3.1")).toBe("TEST00001");
    expect(extract(message, "PID-5.1")).toBe("PATIENT");
    expect(extract(message, "PV1-3.1")).toBe("ICU");
    expect(extractAllRepetitions(message, "PID-3")).toHaveLength(2);
    expect(extract(message, "PID-3[2].1")).toBe("TEST00001");
  });
});
