import { describe, expect, it } from "vitest";
import {
  analyzeNpi,
  detectNpisInMessage,
  namesAppearConsistent,
  npiChecksumValid,
  npiWithChecksum,
  parseMessage,
} from "../src/index";

describe("npi", () => {
  it("validates format and checksum locally", () => {
    const npi = npiWithChecksum("123456789");
    expect(analyzeNpi(npi).format).toBe(true);
    expect(analyzeNpi(npi).checksum).toBe(true);
    expect(npiChecksumValid("1234567890")).toBe(false);
    expect(analyzeNpi("abc").format).toBe(false);
  });

  it("detects likely NPIs only when length, checksum, or type support it", () => {
    const npi = npiWithChecksum("123456789");
    const message = parseMessage(
      `MSH|^~\\&|A|F|||20260101||ADT^A01|ID|P|2.5.1\rPV1|1|I|ICU||||${npi}^TEST^PROVIDER^^^^^^^^^^NPI`,
    );
    const hits = detectNpisInMessage(message);
    expect(hits).toHaveLength(1);
    expect(hits[0]?.npi).toBe(npi);
    expect(
      detectNpisInMessage(
        parseMessage("MSH|^~\\&|A|F|||20260101||ADT^A01|ID|P|2.5.1\rPV1|1|I|ICU||||ABC^TEST^DOC"),
      ),
    ).toHaveLength(0);
  });

  it("compares names without declaring a source wrong", () => {
    expect(namesAppearConsistent("TEST^PROVIDER", "TEST", "PROVIDER")).toBe("consistent");
    expect(namesAppearConsistent("ALPHA^BETA", "ZULU", "YANKEE")).toBe("mismatch");
  });
});
