import { extract, validatePath } from "./paths";
import type { Hl7Message } from "./types";

export interface ExtractColumn {
  path: string;
  name?: string;
}

export interface ExtractRow {
  messageIndex: number;
  values: Record<string, string>;
}

export function extractTable(
  messages: Hl7Message[],
  columns: ExtractColumn[],
): { columns: string[]; rows: ExtractRow[] } {
  for (const column of columns) {
    if (!validatePath(column.path)) {
      throw new Error(`Invalid HL7 path: ${column.path}`);
    }
  }
  const names = columns.map((column, index) => column.name?.trim() || column.path || `col_${index}`);
  const rows = messages.map((message, messageIndex) => {
    const values: Record<string, string> = {};
    columns.forEach((column, index) => {
      values[names[index]!] = extract(message, column.path);
    });
    return { messageIndex, values };
  });
  return { columns: names, rows };
}

export function extractCsv(messages: Hl7Message[], columns: ExtractColumn[]): string {
  const table = extractTable(messages, columns);
  const header = ["Message", ...table.columns];
  const lines = [
    header.map(csvEscape).join(","),
    ...table.rows.map((row) =>
      [String(row.messageIndex + 1), ...table.columns.map((name) => csvEscape(row.values[name] ?? ""))].join(
        ",",
      ),
    ),
  ];
  return lines.join("\r\n");
}

function csvEscape(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}
