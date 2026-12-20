import { SHIFT3_END_HOUR } from '../config/rules';

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidDate(value: string): boolean {
  return isValidCalendarDate(value);
}

export function isValidTime(value: string): boolean {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) {
    return false;
  }

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] === undefined ? 0 : Number(match[3]);
  return hour < 24 && minute < 60 && second < 60;
}

export function getShiftDate(
  tanggal: string,
  jam: string,
  shift3EndHour = SHIFT3_END_HOUR,
): string {
  if (!isValidCalendarDate(tanggal) || !isValidTime(jam)) {
    throw new RangeError(`Invalid date or time: ${tanggal} ${jam}`);
  }

  const hour = Number(jam.slice(0, 2));
  const date = new Date(`${tanggal}T12:00:00Z`);
  if (hour < shift3EndHour) {
    date.setUTCDate(date.getUTCDate() - 1);
  }
  return date.toISOString().slice(0, 10);
}

export function getWeekStart(tanggal: string): string {
  if (!isValidCalendarDate(tanggal)) {
    throw new RangeError(`Invalid date: ${tanggal}`);
  }

  const date = new Date(`${tanggal}T12:00:00Z`);
  const day = date.getUTCDay();
  date.setUTCDate(date.getUTCDate() - (day === 0 ? 6 : day - 1));
  return date.toISOString().slice(0, 10);
}

export function getWeekRangeLabel(weekStart: string): string {
  if (!isValidCalendarDate(weekStart)) {
    throw new RangeError(`Invalid week start: ${weekStart}`);
  }

  const start = new Date(`${weekStart}T12:00:00Z`);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  const format = (date: Date): string =>
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);

  return `${format(start)} – ${format(end)}`;
}
