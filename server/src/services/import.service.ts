import fs from 'node:fs';
import Decimal from 'decimal.js';
import type Database from 'better-sqlite3';
import { initializeDatabase } from '../config/database';
import { isValidDate, isValidTime } from '../utils/date';
import { parseInputCsv, type ParsedCsvRow } from '../utils/csv';

const REQUIRED_HEADERS = [
  'no_bukti',
  'tanggal',
  'jam',
  'mesin',
  'jenis',
  'jumlah',
  'keterangan',
];

export interface RejectedRow {
  line: number;
  reason: string;
}

export interface ImportSummary {
  rowsRead: number;
  inserted: number;
  duplicatesDropped: number;
  rejected: RejectedRow[];
}

interface AcceptedRow {
  line: number;
  no_bukti: string;
  tanggal: string;
  jam: string;
  mesin: string;
  jenis: string;
  jumlah: number;
  keterangan: string | null;
  signature: string;
}

function getValue(row: ParsedCsvRow, column: string): string {
  return row.record[column] ?? '';
}

function validateRow(
  row: ParsedCsvRow,
  headers: string[],
): { accepted?: AcceptedRow; reason?: string } {
  const values = Object.fromEntries(
    headers.map((header) => [header, getValue(row, header)]),
  );
  const requiredValues = [
    'no_bukti',
    'tanggal',
    'jam',
    'mesin',
    'jenis',
    'jumlah',
  ];
  const missing = requiredValues.filter((field) => !values[field]?.trim());
  if (missing.length > 0) {
    return { reason: `Kolom wajib kosong: ${missing.join(', ')}` };
  }

  if (!isValidDate(values.tanggal)) {
    return { reason: 'Format tanggal tidak valid (harus YYYY-MM-DD)' };
  }
  if (!isValidTime(values.jam)) {
    return { reason: 'Format jam tidak valid (harus HH:MM atau HH:MM:SS)' };
  }

  const kind = values.jenis.trim().toUpperCase();
  if (kind !== 'AMBIL' && kind !== 'RETUR') {
    return { reason: `Jenis transaksi tidak dikenal: ${values.jenis}` };
  }
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(values.jumlah)) {
    return { reason: `Jumlah bukan angka yang valid: ${values.jumlah}` };
  }

  const amount = new Decimal(values.jumlah);
  const numericAmount = amount.toNumber();
  if (!amount.isFinite() || !Number.isFinite(numericAmount)) {
    return { reason: `Jumlah di luar rentang angka yang didukung: ${values.jumlah}` };
  }

  return {
    accepted: {
      line: row.line,
      no_bukti: values.no_bukti,
      tanggal: values.tanggal,
      jam: values.jam,
      mesin: values.mesin,
      jenis: values.jenis,
      jumlah: numericAmount,
      keterangan: values.keterangan || null,
      signature: JSON.stringify(headers.map((header) => [header, values[header] ?? ''])),
    },
  };
}

export function importCsvTextIntoDatabase(
  database: Database.Database,
  content: string,
): ImportSummary {
  const parsed = parseInputCsv(content);
  if (parsed.headers.length === 0) {
    throw new Error('CSV kosong atau tidak memiliki header.');
  }

  const missingHeaders = REQUIRED_HEADERS.filter(
    (header) => !parsed.headers.includes(header),
  );
  if (missingHeaders.length > 0) {
    throw new Error(`Header CSV wajib tidak ditemukan: ${missingHeaders.join(', ')}`);
  }

  const rejected: RejectedRow[] = [];
  const acceptedRows: AcceptedRow[] = [];
  const firstByReceipt = new Map<string, string>();
  let duplicatesDropped = 0;

  for (const row of parsed.rows) {
    const validation = validateRow(row, parsed.headers);
    if (!validation.accepted) {
      rejected.push({ line: row.line, reason: validation.reason ?? 'Baris tidak valid' });
      continue;
    }

    const accepted = validation.accepted;
    const previousSignature = firstByReceipt.get(accepted.no_bukti);
    if (previousSignature !== undefined) {
      if (previousSignature === accepted.signature) {
        duplicatesDropped += 1;
      } else {
        rejected.push({
          line: accepted.line,
          reason: `no_bukti "${accepted.no_bukti}" digunakan kembali dengan isi berbeda`,
        });
      }
      continue;
    }

    firstByReceipt.set(accepted.no_bukti, accepted.signature);
    acceptedRows.push(accepted);
  }

  initializeDatabase(database);
  const replaceData = database.transaction(() => {
    database.prepare('DELETE FROM transactions').run();
    const insert = database.prepare(`
      INSERT INTO transactions
        (no_bukti, tanggal, jam, mesin, jenis, jumlah, keterangan)
      VALUES
        (@no_bukti, @tanggal, @jam, @mesin, @jenis, @jumlah, @keterangan)
    `);

    for (const row of acceptedRows) {
      insert.run(row);
    }
  });
  replaceData();

  return {
    rowsRead: parsed.rows.length,
    inserted: acceptedRows.length,
    duplicatesDropped,
    rejected,
  };
}

export function importCsvFileIntoDatabase(
  database: Database.Database,
  filePath: string,
): ImportSummary {
  return importCsvTextIntoDatabase(database, fs.readFileSync(filePath, 'utf8'));
}
