import { describe, expect, it } from 'vitest';
import { buildReport, totalUsage } from './report.service';
import type { Transaction } from '../types/transaction';

function transaction(
  overrides: Partial<Transaction> = {},
): Transaction {
  return {
    no_bukti: 'B-1',
    tanggal: '2026-11-03',
    jam: '10:00',
    mesin: 'M1',
    jenis: 'AMBIL',
    jumlah: 1,
    keterangan: null,
    ...overrides,
  };
}

describe('buildReport', () => {
  it('assigns Monday early-morning transactions to the previous week', () => {
    expect(
      buildReport([
        transaction({ tanggal: '2026-11-09', jam: '02:00', jumlah: 2 }),
      ]),
    ).toEqual([{ weekStart: '2026-11-02', machine: 'M1', usage: '2.000' }]);
  });

  it('subtracts returns and permits a negative net amount', () => {
    expect(
      buildReport([
        transaction({ jumlah: 0.5 }),
        transaction({ no_bukti: 'B-2', jenis: 'RETUR', jumlah: 0.75 }),
      ]),
    ).toEqual([{ weekStart: '2026-11-02', machine: 'M1', usage: '-0.250' }]);
  });

  it.each(['TRIAL', 'trial', 'TRIAL dies baru'])('excludes keterangan %s', (note) => {
    expect(buildReport([transaction({ keterangan: note })])).toEqual([]);
  });

  it('converts M4 kilograms to tons and leaves other machines unchanged', () => {
    expect(
      buildReport([
        transaction({ mesin: 'M4', jumlah: 2500 }),
        transaction({ no_bukti: 'B-2', mesin: 'M2', jumlah: 2.5 }),
      ]),
    ).toEqual([
      { weekStart: '2026-11-02', machine: 'M2', usage: '2.500' },
      { weekStart: '2026-11-02', machine: 'M4', usage: '2.500' },
    ]);
  });

  it('rounds only after summing all transactions', () => {
    expect(
      buildReport([
        transaction({ jumlah: 0.0004 }),
        transaction({ no_bukti: 'B-2', jumlah: 0.0004 }),
        transaction({ no_bukti: 'B-3', jumlah: 0.0004 }),
      ]),
    ).toEqual([{ weekStart: '2026-11-02', machine: 'M1', usage: '0.001' }]);
  });

  it('sorts first by week then by machine', () => {
    expect(
      buildReport([
        transaction({ tanggal: '2026-11-10', mesin: 'M2' }),
        transaction({ mesin: 'M3' }),
        transaction({ mesin: 'M1' }),
      ]).map(({ weekStart, machine }) => [weekStart, machine]),
    ).toEqual([
      ['2026-11-02', 'M1'],
      ['2026-11-02', 'M3'],
      ['2026-11-09', 'M2'],
    ]);
  });

  it('formats totals with three decimals', () => {
    expect(totalUsage([{ weekStart: '2026-11-02', machine: 'M1', usage: '-0.200' }]))
      .toBe('-0.200');
  });
});
