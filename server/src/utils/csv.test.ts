import { describe, expect, it } from 'vitest';
import { formatReportCsv } from './csv';

describe('formatReportCsv', () => {
  it('writes the exact header, three decimals, and a final newline', () => {
    expect(
      formatReportCsv([
        { weekStart: '2026-11-02', machine: 'M1', usage: '12.450' },
        { weekStart: '2026-11-02', machine: 'M2', usage: '-0.200' },
      ]),
    ).toBe(
      'minggu_mulai,mesin,pemakaian_ton\n' +
        '2026-11-02,M1,12.450\n' +
        '2026-11-02,M2,-0.200\n',
    );
  });

  it('quotes machine names containing CSV delimiters', () => {
    expect(
      formatReportCsv([
        { weekStart: '2026-11-02', machine: 'M,1', usage: '0.000' },
      ]),
    ).toBe('minggu_mulai,mesin,pemakaian_ton\n2026-11-02,"M,1",0.000\n');
  });
});
