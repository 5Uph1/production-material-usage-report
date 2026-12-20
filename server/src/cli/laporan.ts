import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { initializeDatabase } from '../config/database';
import { getAllTransactions } from '../repositories/transaction.repository';
import { importCsvFileIntoDatabase } from '../services/import.service';
import { buildReport } from '../services/report.service';
import { formatReportCsv } from '../utils/csv';

const inputPath = process.argv[2];
const outputPath = process.argv[3];

if (!inputPath || !outputPath) {
  console.error('Usage: npm run laporan -- input.csv output.csv');
  process.exitCode = 1;
} else {
  const database = new Database(':memory:');
  try {
    initializeDatabase(database);
    const summary = importCsvFileIntoDatabase(database, path.resolve(inputPath));
    const transactions = getAllTransactions(database);
    const report = buildReport(transactions);
    const trialsSkipped = transactions.filter((transaction) =>
      /trial/i.test(transaction.keterangan ?? ''),
    ).length;

    fs.writeFileSync(path.resolve(outputPath), formatReportCsv(report), 'utf8');
    console.log(`Baris dibaca: ${summary.rowsRead}`);
    console.log(`Duplikat identik dibuang: ${summary.duplicatesDropped}`);
    console.log(`Ditolak: ${summary.rejected.length}`);
    console.log(`TRIAL dilewati: ${trialsSkipped}`);
    for (const rejected of summary.rejected) {
      console.error(`Baris ${rejected.line}: ${rejected.reason}`);
    }
  } catch (error) {
    console.error('Pembuatan laporan gagal:', error);
    process.exitCode = 1;
  } finally {
    database.close();
  }
}
