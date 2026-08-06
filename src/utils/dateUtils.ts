/**
 * Date utility functions for NEIS Meal App
 */

// Format Date object to YYYYMMDD string for NEIS API
export function formatDateToYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

// Format Date object to YYYY-MM-DD string for <input type="date">
export function formatDateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Parse YYYYMMDD or YYYY-MM-DD string to Date object
export function parseDateString(str: string): Date {
  const clean = str.replace(/-/g, '');
  if (clean.length === 8) {
    const y = parseInt(clean.substring(0, 4), 10);
    const m = parseInt(clean.substring(4, 6), 10) - 1;
    const d = parseInt(clean.substring(6, 8), 10);
    return new Date(y, m, d);
  }
  return new Date();
}

// Korean Day of week strings
const KR_DAYS = ['일', '월', '화', '수', '목', '금', '토'];

// Format Date to "2026년 8월 1일 (토)"
export function formatDateFullKorean(date: Date): string {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const dayKR = KR_DAYS[date.getDay()];
  return `${y}년 ${m}월 ${d}일 (${dayKR})`;
}

// Get Korean day name e.g. "월요일"
export function getKoreanDayName(date: Date): string {
  return `${KR_DAYS[date.getDay()]}요일`;
}

// Add or subtract days
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Get Monday and Friday of the week for a given date
export function getWeekDates(date: Date): { monday: Date; friday: Date; allDays: Date[] } {
  const current = new Date(date);
  const day = current.getDay(); // 0 is Sunday, 1 is Monday...
  
  // Calculate difference to Monday (Monday = 1)
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = addDays(current, diffToMonday);
  
  const allDays: Date[] = [];
  for (let i = 0; i < 5; i++) { // Monday to Friday
    allDays.push(addDays(monday, i));
  }
  const friday = allDays[4];

  return { monday, friday, allDays };
}

// Check if two dates are the same day
export function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

// Check if a date is today
export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

// Check if date is a weekend (Saturday or Sunday)
export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}
