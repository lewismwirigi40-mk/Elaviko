import { APP_TIMEZONE } from "./constants.js";

const nairobiFormatter = new Intl.DateTimeFormat("en-KE", {
  timeZone: APP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function nowUtc(): Date {
  return new Date();
}

export function toNairobiParts(date: Date): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} {
  const parts = nairobiFormatter.formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? "0");
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

export function startOfNairobiDay(date: Date = new Date()): Date {
  const { year, month, day } = toNairobiParts(date);
  return new Date(Date.UTC(year, month - 1, day, -3, 0, 0, 0));
}

export function endOfNairobiDay(date: Date = new Date()): Date {
  const start = startOfNairobiDay(date);
  return new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function daysBetween(from: Date, to: Date): number {
  const ms = to.getTime() - from.getTime();
  return Math.floor(ms / (24 * 60 * 60 * 1000));
}

export function daysRemaining(target: Date, now: Date = new Date()): number {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return 0;
  return Math.ceil(ms / (24 * 60 * 60 * 1000));
}

export function formatNairobiDateTime(date: Date): string {
  const p = toNairobiParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(
    p.minute,
  )}:${pad(p.second)}`;
}

export function nairobiDateKey(date: Date = new Date()): string {
  const p = toNairobiParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function nairobiMonthKey(date: Date = new Date()): string {
  const p = toNairobiParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}`;
}

export function isExpired(date: Date | null | undefined, now: Date = new Date()): boolean {
  if (!date) return true;
  return date.getTime() <= now.getTime();
}
