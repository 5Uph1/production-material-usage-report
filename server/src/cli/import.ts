import path from 'node:path';
import { openDatabase } from '../config/database';
import { importCsvFileIntoDatabase } from '../services/import.service';

const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: npm run import -- <file.csv>');
  process.exitCode = 1;
} else {
  const database = openDatabase();
  try {
    const summary = importCsvFileIntoDatabase(database, path.resolve(inputPath));
    console.log(`Baris dibaca: ${summary.rowsRead}`);
    console.log(`Dimasukkan: ${summary.inserted}`);
    console.log(`Duplikat identik dibuang: ${summary.duplicatesDropped}`);
    console.log(`Ditolak: ${summary.rejected.length}`);
    for (const rejected of summary.rejected) {
      console.error(`Baris ${rejected.line}: ${rejected.reason}`);
    }
  } catch (error) {
    console.error('Impor gagal:', error);
    process.exitCode = 1;
  } finally {
    database.close();
  }
}
