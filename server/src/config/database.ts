import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export function initializeDatabase(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      no_bukti TEXT NOT NULL UNIQUE,
      tanggal TEXT NOT NULL,
      jam TEXT NOT NULL,
      mesin TEXT NOT NULL,
      jenis TEXT NOT NULL,
      jumlah REAL NOT NULL,
      keterangan TEXT
    )
  `);
}

export function openDatabase(): Database.Database {
  const dataDirectory = path.resolve(__dirname, '../../../data');
  fs.mkdirSync(dataDirectory, { recursive: true });

  const database = new Database(path.join(dataDirectory, 'database.sqlite'));
  initializeDatabase(database);
  return database;
}
