import type Database from 'better-sqlite3';
import type { Transaction } from '../types/transaction';

export function getAllTransactions(database: Database.Database): Transaction[] {
  return database
    .prepare(`
      SELECT no_bukti, tanggal, jam, mesin, jenis, jumlah, keterangan
      FROM transactions
      ORDER BY id
    `)
    .all() as Transaction[];
}
