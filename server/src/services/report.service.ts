import Decimal from 'decimal.js';
import { UNIT_FACTOR_TO_TON } from '../config/rules';
import type { Transaction } from '../types/transaction';
import { getShiftDate, getWeekStart } from '../utils/date';

export interface ReportRow {
  weekStart: string;
  machine: string;
  usage: string;
}

export function buildReport(transactions: Transaction[]): ReportRow[] {
  const totals = new Map<string, Decimal>();

  for (const transaction of transactions) {
    if (/trial/i.test(transaction.keterangan ?? '')) {
      continue;
    }

    const kind = transaction.jenis.trim().toUpperCase();
    if (kind !== 'AMBIL' && kind !== 'RETUR') {
      throw new Error(`Unsupported transaction kind: ${transaction.jenis}`);
    }

    const weekStart = getWeekStart(getShiftDate(transaction.tanggal, transaction.jam));
    const factor = new Decimal(UNIT_FACTOR_TO_TON[transaction.mesin] ?? 1);
    const quantity = new Decimal(transaction.jumlah.toString()).times(factor);
    const signedQuantity = kind === 'RETUR' ? quantity.negated() : quantity;
    const key = JSON.stringify([weekStart, transaction.mesin]);
    totals.set(key, (totals.get(key) ?? new Decimal(0)).plus(signedQuantity));
  }

  return [...totals.entries()]
    .map(([key, total]) => {
      const [weekStart, machine] = JSON.parse(key) as [string, string];
      // Round once after summing, using half-up rounding.
      return {
        weekStart,
        machine,
        usage: total.toFixed(3, Decimal.ROUND_HALF_UP),
      };
    })
    .sort((left, right) => {
      if (left.weekStart !== right.weekStart) {
        return left.weekStart < right.weekStart ? -1 : 1;
      }
      if (left.machine === right.machine) {
        return 0;
      }
      return left.machine < right.machine ? -1 : 1;
    });
}

export function totalUsage(rows: ReportRow[]): string {
  const total = rows.reduce(
    (sum, row) => sum.plus(new Decimal(row.usage)),
    new Decimal(0),
  );
  return total.toFixed(3, Decimal.ROUND_HALF_UP);
}
