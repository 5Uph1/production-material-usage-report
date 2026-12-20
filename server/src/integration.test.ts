import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { createReportRoutes } from './routes/report.routes';
import { getAllTransactions } from './repositories/transaction.repository';
import { importCsvTextIntoDatabase } from './services/import.service';
import { buildReport } from './services/report.service';
import { formatReportCsv } from './utils/csv';

describe('report output consistency', () => {
  let database: Database.Database | undefined;
  let server: ReturnType<ReturnType<typeof express>['listen']> | undefined;
  let temporaryDirectory: string | undefined;

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => (error ? reject(error) : resolve()));
      });
      server = undefined;
    }
    database?.close();
    database = undefined;
    if (temporaryDirectory) {
      fs.rmSync(temporaryDirectory, { recursive: true, force: true });
      temporaryDirectory = undefined;
    }
  });

  it('returns identical report rows through the API and CLI', async () => {
    const csv = [
      'no_bukti,tanggal,jam,mesin,jenis,jumlah,keterangan',
      'B-1,2026-11-02,10:00,M1,AMBIL,1.2,',
      'B-2,2026-11-08,12:00,M1,RETUR,0.2,',
      'B-3,2026-11-09,00:30,M4,AMBIL,1000,',
      'B-4,2026-11-03,10:00,M1,AMBIL,50,TRIAL material',
    ].join('\n');

    database = new Database(':memory:');
    importCsvTextIntoDatabase(database, csv);
    const expectedRows = buildReport(getAllTransactions(database));
    const expectedCsv = formatReportCsv(expectedRows);

    const app = express();
    app.use('/api/reports', createReportRoutes(database));
    server = app.listen(0, '127.0.0.1');
    await new Promise<void>((resolve) => server?.once('listening', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Test API server did not bind to a TCP port.');
    }

    const apiResponse = await fetch(
      `http://127.0.0.1:${address.port}/api/reports?weekStart=2026-11-02`,
    );
    expect(apiResponse.status).toBe(200);
    const apiBody = (await apiResponse.json()) as {
      data: typeof expectedRows;
      total: string;
      weeks: string[];
    };
    expect(apiBody.data).toEqual(expectedRows);
    expect(apiBody.total).toBe('2.000');
    expect(apiBody.weeks).toEqual(['2026-11-02']);

    const invalidWeekResponse = await fetch(
      `http://127.0.0.1:${address.port}/api/reports?weekStart=2026-11-03`,
    );
    expect(invalidWeekResponse.status).toBe(400);

    temporaryDirectory = fs.mkdtempSync(path.join(process.cwd(), '.tmp-production-report-'));
    const inputPath = path.join(temporaryDirectory, 'input.csv');
    const outputPath = path.join(temporaryDirectory, 'output.csv');
    fs.writeFileSync(inputPath, csv, 'utf8');
    execFileSync(
      process.execPath,
      ['--import', 'tsx', 'server/src/cli/laporan.ts', inputPath, outputPath],
      { cwd: process.cwd(), encoding: 'utf8' },
    );
    expect(fs.readFileSync(outputPath, 'utf8')).toBe(expectedCsv);
  });
});
