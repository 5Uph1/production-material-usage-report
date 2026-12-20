import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { getAllTransactions } from '../repositories/transaction.repository';
import { importCsvTextIntoDatabase } from './import.service';

const HEADER = 'no_bukti,tanggal,jam,mesin,jenis,jumlah,keterangan';

describe('importCsvTextIntoDatabase', () => {
  let database: Database.Database | undefined;

  afterEach(() => {
    database?.close();
    database = undefined;
  });

  it('supports reordered columns and trims field values', () => {
    database = new Database(':memory:');
    const summary = importCsvTextIntoDatabase(
      database,
      'mesin,jenis,jumlah,no_bukti,keterangan,jam,tanggal\n M1 , ambil ,1.25,B-1,,10:00,2026-11-03\n',
    );

    expect(summary).toEqual({
      rowsRead: 1,
      inserted: 1,
      duplicatesDropped: 0,
      rejected: [],
    });
    expect(getAllTransactions(database)).toEqual([
      {
        no_bukti: 'B-1',
        tanggal: '2026-11-03',
        jam: '10:00',
        mesin: 'M1',
        jenis: 'ambil',
        jumlah: 1.25,
        keterangan: null,
      },
    ]);
  });

  it('drops identical duplicates and rejects conflicting receipt numbers', () => {
    database = new Database(':memory:');
    const row = 'B-1,2026-11-03,10:00,M1,AMBIL,1,';
    const summary = importCsvTextIntoDatabase(
      database,
      `${HEADER}\n${row}\n${row}\nB-1,2026-11-03,10:00,M1,AMBIL,2,\n`,
    );

    expect(summary.rowsRead).toBe(3);
    expect(summary.inserted).toBe(1);
    expect(summary.duplicatesDropped).toBe(1);
    expect(summary.rejected).toEqual([
      {
        line: 4,
        reason: 'no_bukti "B-1" digunakan kembali dengan isi berbeda',
      },
    ]);
    expect(getAllTransactions(database)).toHaveLength(1);
  });

  it('rejects invalid rows and reports an exact count balance', () => {
    database = new Database(':memory:');
    const summary = importCsvTextIntoDatabase(
      database,
      `${HEADER}\nB-1,2026-02-30,10:00,M1,AMBIL,1,\nB-2,2026-11-03,10:00,M1,TRIAL,1,\nB-3,2026-11-03,10:00,M1,AMBIL,not-a-number,\n`,
    );

    expect(summary.rowsRead).toBe(
      summary.inserted + summary.duplicatesDropped + summary.rejected.length,
    );
    expect(summary.rejected).toHaveLength(3);
    expect(getAllTransactions(database)).toHaveLength(0);
  });

  it('does not erase existing data when the CSV header is invalid', () => {
    database = new Database(':memory:');
    importCsvTextIntoDatabase(database, `${HEADER}\nB-1,2026-11-03,10:00,M1,AMBIL,1,\n`);

    expect(() => importCsvTextIntoDatabase(database!, 'wrong,headers\nx,y\n'))
      .toThrow('Header CSV wajib tidak ditemukan');
    expect(getAllTransactions(database)).toHaveLength(1);
  });
});
