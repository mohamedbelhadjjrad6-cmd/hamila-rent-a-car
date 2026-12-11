export function dayKey(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

export function periodOverlaps(startA, endA, startB, endB) {
  const a1 = dayKey(startA);
  const a2 = dayKey(endA) || a1;
  const b1 = dayKey(startB);
  const b2 = dayKey(endB) || b1;
  if (!a1 || !b1) return false;
  return a1 <= b2 && b1 <= a2;
}

export function findConflict(periods, start, end) {
  const target = { start: dayKey(start), end: dayKey(end) || dayKey(start) };
  if (!target.start) return null;
  return (
    (periods || []).find((period) => periodOverlaps(period.start, period.end, target.start, target.end)) || null
  );
}

export function countDays(start, end) {
  const a = dayKey(start);
  const b = dayKey(end);
  if (!a || !b) return 0;
  const diff = Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 86400000);
  return diff > 0 ? diff : 1;
}

export function formatDay(value) {
  const key = dayKey(value);
  if (!key) return "";
  const [year, month, day] = key.split("-");
  return `${day}/${month}/${year}`;
}