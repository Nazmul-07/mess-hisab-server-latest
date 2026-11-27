import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

export const TZ = 'Asia/Dhaka';
export const asDhakaDate = (value: string | Date): Date =>
  dayjs(value).tz(TZ).startOf('day').toDate();
export const monthBounds = (monthKey: string): { start: Date; end: Date } => {
  if (!/^\d{4}-\d{2}$/.test(monthKey)) throw new Error('Month must use YYYY-MM');
  const start = dayjs.tz(`${monthKey}-01`, TZ).startOf('day');
  return { start: start.toDate(), end: start.add(1, 'month').toDate() };
};
export const currentMonthKey = (): string => dayjs().tz(TZ).format('YYYY-MM');
