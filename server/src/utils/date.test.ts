import { describe, expect, it } from 'vitest';
import { getShiftDate, getWeekStart } from './date';

describe('getShiftDate', () => {
  it.each([
    ['2026-11-02', '22:00', '2026-11-02'],
    ['2026-11-02', '23:00', '2026-11-02'],
    ['2026-11-02', '23:30', '2026-11-02'],
    ['2026-11-03', '00:00', '2026-11-02'],
    ['2026-11-03', '06:59', '2026-11-02'],
    ['2026-11-03', '07:00', '2026-11-03'],
  ])('maps %s %s with the 07:00 cutoff', (date, time, expected) => {
    expect(getShiftDate(date, time)).toBe(expected);
  });

  it('uses the named configurable cutoff', () => {
    expect(getShiftDate('2026-11-03', '06:00', 6)).toBe('2026-11-03');
    expect(getShiftDate('2026-11-03', '05:59', 6)).toBe('2026-11-02');
  });
});

describe('getWeekStart', () => {
  it.each([
    ['2026-11-02', '2026-11-02'],
    ['2026-11-04', '2026-11-02'],
    ['2026-11-08', '2026-11-02'],
    ['2026-11-09', '2026-11-09'],
    ['2026-03-01', '2026-02-23'],
    ['2026-01-01', '2025-12-29'],
  ])('maps %s to Monday %s', (date, expected) => {
    expect(getWeekStart(date)).toBe(expected);
  });
});
