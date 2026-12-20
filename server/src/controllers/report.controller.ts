import type { Request, Response } from 'express';
import type Database from 'better-sqlite3';
import { getAllTransactions } from '../repositories/transaction.repository';
import { buildReport, totalUsage } from '../services/report.service';
import { getWeekRangeLabel, getWeekStart, isValidDate } from '../utils/date';

export function createReportController(database: Database.Database) {
  return (request: Request, response: Response): void => {
    try {
      const allRows = buildReport(getAllTransactions(database));
      const weeks = [...new Set(allRows.map((row) => row.weekStart))];
      const hasWeekFilter = request.query.weekStart !== undefined;
      const requestedWeek = request.query.weekStart;

      if (hasWeekFilter) {
        if (
          typeof requestedWeek !== 'string' ||
          !isValidDate(requestedWeek) ||
          getWeekStart(requestedWeek) !== requestedWeek
        ) {
          response.status(400).json({ error: 'weekStart harus tanggal Senin yang valid (YYYY-MM-DD).' });
          return;
        }
      }

      const data =
        typeof requestedWeek === 'string'
          ? allRows.filter((row) => row.weekStart === requestedWeek)
          : allRows;

      response.json({
        weeks,
        weekLabels: Object.fromEntries(weeks.map((week) => [week, getWeekRangeLabel(week)])),
        data,
        total: totalUsage(data),
      });
    } catch (error) {
      console.error('Gagal membuat laporan API:', error);
      response.status(500).json({ error: 'Gagal membuat laporan.' });
    }
  };
}
