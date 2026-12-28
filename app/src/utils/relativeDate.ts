/** "yesterday", "il y a 3 mois": written by the browser in the language of the page. */
const DAY_MS = 86_400_000;

export function formatRelative(dateStr: string, lang: string): string {
  const days = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / DAY_MS));
  const format = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  if (days < 30) return format.format(-days, 'day');
  const months = Math.floor(days / 30);
  if (months < 12) return format.format(-months, 'month');
  return format.format(-Math.max(1, Math.floor(days / 365)), 'year');
}
