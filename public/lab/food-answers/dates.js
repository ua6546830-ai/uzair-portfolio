// Dates and counting words. No page needed, so the server and the tests can use them too.
export const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
};
export const addDays = (iso, n) => {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const daysBetween = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
export const when = (iso, o = { weekday: 'short', day: 'numeric', month: 'short' }, lang = 'en') =>
  iso ? new Date(iso + 'T12:00:00Z').toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-GB', { ...o, timeZone: 'UTC' }) : 'no date';
export const nice = (iso, lang) => when(iso, undefined, lang);
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

