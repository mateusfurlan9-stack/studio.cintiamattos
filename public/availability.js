import { services } from './catalog.js';
import { hoursFor, startsFor, clock } from './time.js';

export function consultationDays(serviceIds, firstDate, count = 14, now = new Date()) {
  const selected = services.filter(service => serviceIds.includes(service.id));
  if (!selected.length || selected.some(service => !service.minutes)) return [];
  const duration = selected.reduce((sum, service) => sum + service.minutes, 0);
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map(part => [part.type, part.value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(firstDate + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + index);
    const value = date.toISOString().slice(0, 10);
    const hours = hoursFor(value);
    const starts = startsFor(hours);
    const available = starts.filter(start => start + duration <= hours[1] &&
      (value > today || value === today && start > minute));
    return { date: value, starts: starts.map(clock), slots: available.map(clock) };
  });
}
