export const standardHours = {
  1: [480, 1140],
  2: [480, 1140],
  3: [480, 1140],
  4: [480, 1140],
  5: [480, 1140],
  6: [480, 1200],
};

export function hoursFor(date) {
  return standardHours[new Date(date + 'T12:00:00Z').getUTCDay()] || null;
}

export function startsFor(hours) {
  if (!hours) return [];
  const [start, end] = hours;
  return Array.from({ length: (end - start) / 60 }, (_, index) => start + index * 60);
}

export function clock(minutes) {
  return [Math.floor(minutes / 60), minutes % 60].map(value => String(value).padStart(2, '0')).join(':');
}

export function durationLabel(minutes) {
  if (!minutes) return 'Duração a confirmar';
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h${remainder ? String(remainder).padStart(2, '0') : ''}` : `${remainder} min`;
}
