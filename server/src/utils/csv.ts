import { parse as parseCsv } from 'csv-parse/sync';
import type { ReportRow } from '../services/report.service';

export interface ParsedCsvRow {
  record: Record<string, string>;
  line: number;
}

export interface ParsedCsv {
  headers: string[];
  rows: ParsedCsvRow[];
}

export function parseInputCsv(content: string): ParsedCsv {
  let headers: string[] = [];
  const parsed = parseCsv(content, {
    bom: true,
    columns: (inputHeaders: string[]) => {
      headers = inputHeaders.map((header) => header.trim());
      return headers;
    },
    info: true,
    relax_column_count: true,
    skip_empty_lines: true,
    trim: true,
  }) as Array<{
    record: Record<string, string>;
    info: { lines: number };
  }>;

  return {
    headers,
    rows: parsed.map(({ record, info }) => ({
      record: Object.fromEntries(
        Object.entries(record).map(([key, value]) => [
          key,
          typeof value === 'string' ? value.trim() : '',
        ]),
      ),
      line: info.lines,
    })),
  };
}

function escapeCsv(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function formatReportCsv(rows: ReportRow[]): string {
  const lines = [
    'minggu_mulai,mesin,pemakaian_ton',
    ...rows.map((row) =>
      [row.weekStart, row.machine, row.usage].map(escapeCsv).join(','),
    ),
  ];
  return `${lines.join('\n')}\n`;
}
