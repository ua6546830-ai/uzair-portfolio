import { h, shell, head, panel, stats, list, row, tag, btn, main, search, note, empty, drawer, field, form, bars, timeline, toast, openStore, today, addDays, nice, when, plural } from './kit.js';
import { REASONS, validate, split, record, asked, late, strip, back } from './logic.js';

const T = today();
const seed = () => [['12', 'Z.A.', 'Mother and baby', 'Lane by the jetty', -6], ['31', 'G.M.', 'Blood pressure', 'Near the school', -2], ['27', 'P.D.', 'Diabetes', 'Lane by the jetty', -11], ['44', 'H.R.', 'Child vaccine', 'Behind the mosque', 0], ['07', 'N.S.', 'Diabetes', 'Boat yard side', 0], ['52', 'I.B.', 'Wound or dressing', 'Main lane', 3], ['60', 'L.F.', 'Mother and baby', 'Main lane', 5], ['19', 'K.J.', 'Blood pressure', 'Water tank side', 12]]
  .map(([card, name, reason, place, d], i) => ({ id: 'demo-' + i, version: 1, card, name, reason, place, due: addDays(T, d), log: i % 3 ? [{ due: addDays(T, d - 28), came: addDays(T, d - 28 + i) }] : [] }));
const db = await openStore('island-visit-list', seed);
let app, find = '';
const S = () => split(db.all(), T);

const line = (r) => { const n = r.due ? late(r, T) : 0; return row({ mark: r.card, tone: n ? 'bad' : '', title: r.name, sub: `${r.reason}. ${r.place || ''}${r.asked ? `. Asked at home ${plural(r.asked, 'time')}` : ''}`, tags: r.closed ? tag('No visit planned') : n ? tag(plural(n, 'day') + ' late', 'bad') : tag(r.due === T ? 'Today' : nice(r.due)), onopen: () => open(r) }); };
function open(r) {
  drawer(`${r.name}, card ${r.card}`, ({ close }) => {
    const next = field('next', 'Next visit', { type: 'date', min: addDays(T, 1), hint: 'The date the nurse or doctor gave. Leave it empty if no visit is planned.' }), inp = next.querySelector('input');
    return [h('p', { class: 'lead' }, `${r.reason}. ${r.place || 'No place written.'}`), h('p', {}, r.closed ? 'No visit is planned.' : `Due ${nice(r.due)}${late(r, T) ? `, ${plural(late(r, T), 'day')} ago` : ''}.`),
      h('section', {}, h('h3', {}, r.closed ? 'Plan a new visit' : 'They came today'), next, h('div', { class: 'row', style: 'margin-bottom:16px' }, [[7, 'In 1 week'], [14, 'In 2 weeks'], [28, 'In 4 weeks']].map(([n, t]) => btn(t, () => { inp.value = addDays(T, n); }))),
        main(r.closed ? 'Save the date' : 'Save this visit', async () => { try { const old = r; if (r.closed) { if (!inp.value) throw new Error('Choose a date.'); await db.put({ ...r, closed: false, due: inp.value }); } else await db.put(record(r, T, inp.value)); close(); toast(inp.value ? `Saved. Next visit ${nice(inp.value)}.` : 'Saved. No more visits planned.', db.mode === 'browser' ? () => db.put(old).then(app.refresh) : null); } catch (e) { toast(e.message); } }, { icon: 'check' })),
      late(r, T) > 0 && !r.closed && btn('The health worker asked at home', async () => { await db.put(asked(r, T)); close(); toast('Saved. They stay on the late list until they come.'); }, { icon: 'house' }),
      h('section', {}, h('h3', {}, 'Past visits'), r.log?.length ? timeline(r.log.map((x) => [nice(x.came), x.came > x.due ? `Came ${plural(late({ due: x.due }, x.came), 'day')} after the date` : 'Came on time'])) : h('p', {}, 'None written yet.')),
      (db.mode === 'browser' || db.me.role === 'lead') && btn('Remove this person', async () => { await db.remove(r.id); close(); toast('Removed.'); }, { class: 'link' })];
  }, { onclose: () => app.refresh() });
}
const board = () => {
  const s = S(), days = strip(db.all(), T), top = Math.max(1, ...days.map((d) => d[1]));
  return [head('Today', when(T, { weekday: 'long', day: 'numeric', month: 'long' }), main('Add a person', () => app.go('add'), { icon: 'plus' })),
    h('div', { class: 'tide', role: 'img', 'aria-label': 'People due in the next 14 days: ' + days.filter((d) => d[1]).map(([d, n]) => `${nice(d)} ${n}`).join(', ') }, days.map(([d, n], i) => h('div', { class: i ? '' : 'now' }, h('b', {}, n || ''), h('i', { style: `height:${10 + (n / top) * 64}px` }), h('span', {}, when(d, { weekday: 'narrow' })), h('small', {}, d.slice(8))))),
    h('div', { class: 'two' }, h('div', {}, panel(`Did not come: ${s.missed.length}`, s.missed.length ? list(s.missed.map(line)) : empty('smile', 'Nobody is late', 'Everyone who was due has come.'))), h('div', {}, panel(`Due today: ${s.today.length}`, s.today.length ? list(s.today.map(line)) : h('p', {}, 'Nobody.')), panel(`Next 7 days: ${s.week.length}`, s.week.length ? list(s.week.map(line)) : h('p', {}, 'Nobody.'))))];
};
const round = () => {
  const by = Object.groupBy ? Object.groupBy(S().missed, (r) => r.place || 'Place not written') : S().missed.reduce((o, r) => ((o[r.place || 'Place not written'] ??= []).push(r), o), {});
  return [head('Home visits', 'People who did not come, grouped by where they live.', main('Print the round', () => print(), { icon: 'printer' })),
    Object.keys(by).length ? Object.entries(by).map(([p, rs]) => panel(p, list(rs.map((r) => row({ mark: r.card, title: r.name, sub: `${r.reason}. ${plural(late(r, T), 'day')} late${r.askedOn ? `. Asked ${nice(r.askedOn)}` : ''}`, side: btn(r.askedOn === T ? 'Asked today' : 'Asked at home', async () => { await db.put(asked(r, T)); app.refresh(); toast('Saved.'); }, { disabled: r.askedOn === T, class: 'noprint' }) }))))) : panel(null, empty('smile', 'No home visits needed', 'Nobody is late today.')),
    note('', h('p', {}, 'Say only that the clinic asked after them. Do not tell a neighbour why the person visits the clinic.'))];
};
const paper = () => { const s = S(), rows = [...s.missed, ...s.today, ...s.week];
  return [head('Paper sheet', 'For days with no power or internet. Copy the marks back when the phone works.', main('Print this sheet', () => print(), { icon: 'printer' })), h('article', { class: 'sheet' }, h('h2', {}, 'Clinic list for ' + nice(T)), h('div', { class: 'scroll', style: 'margin-top:18px' }, h('table', {}, h('thead', {}, h('tr', {}, ['Card', 'Name', 'Why', 'Where', 'Due', 'Came?', 'Next date'].map((x) => h('th', { scope: 'col' }, x)))), h('tbody', {}, [...rows.map((x) => [x.card, x.name, x.reason, x.place, nice(x.due), '☐', '__________']), ...Array.from({ length: 6 }, () => ['____', '________', '________', '________', '____', '☐', '__________'])].map((r) => h('tr', {}, r.map((c) => h('td', {}, c))))))))]; };
const add = () => [head('Add a person', 'A card number and initials are enough. Do not write a diagnosis.'), panel(null, form([h('div', { class: 'grid' }, field('card', 'Clinic card number'), field('name', 'Name or initials'), field('reason', 'Why are they coming back?', { options: REASONS }), field('due', 'Date to come back', { type: 'date', min: T })), field('place', 'Where to find them', { hint: 'A lane or a landmark is enough' })], 'Save', async (f) => { const b = validate(f); if (b) return b; if (db.all().some((r) => r.card === f.card)) return 'Someone already has this card number.'; await db.put(f); app.go('today'); toast('Added to the list.'); }))];
const everyone = () => { const m = back(db.all(), T), box = h('div'), draw = () => { const x = db.all().filter((r) => (r.card + ' ' + r.name + ' ' + r.place).toLowerCase().includes(find.toLowerCase())); box.replaceChildren(x.length ? list(x.map(line)) : empty('search', 'Nobody matches', 'Try the card number.')); }; draw();
  return [head('Everyone', 'The last 30 days, and every person on the list.'), stats([[db.all().length, 'on the list'], [m.came, 'visits in 30 days'], [m.missing, 'late now', m.missing ? 'bad' : '']]), panel('When they came back', bars([['Within 7 days', m.on, 'ok'], ['Later than 7 days', m.late], ['Not yet', m.missing, 'bad']])), h('div', { style: 'margin-bottom:14px' }, search('Search by card, name or place', (v) => { find = v; draw(); }, find)), panel(null, box)]; };
app = shell({ name: 'Island Visit List', mark: 'sailboat', db,
  home: { title: 'One small clinic. Nobody missed.', lead: 'A register shows who came. This list shows who was due and did not, on one screen and on one sheet of paper.', start: 'today', cta: 'Open today’s list',
    live: () => { const s = S(); return [h('b', {}, `${s.missed.length} did not come`), h('span', {}, `${s.today.length} due today, ${s.week.length} more this week`)]; },
    roles: [['stethoscope', 'Clinic nurse', 'Marks who came and writes the next date.', 'today'], ['house', 'Health worker', 'Takes the late list on a home visit round.', 'round'], ['printer', 'Anyone, with no power', 'Works from the printed sheet and copies it back later.', 'paper']],
    how: ['Write the return date when the person leaves the clinic.', 'If they do not come, they move to the top by themselves.', 'A health worker asks after them, and the list waits until they come.'] },
  nav: [{ id: 'today', label: 'Today', icon: 'calendar-days', view: board, badge: () => S().missed.length }, { id: 'round', label: 'Home visits', icon: 'house-plus', view: round }, { id: 'paper', label: 'Paper sheet', icon: 'printer', view: paper }, { id: 'add', label: 'Add', icon: 'user-plus', view: add }, { id: 'all', label: 'Everyone', icon: 'users', view: everyone }],
  tour: [['today', '.tide', 'Two weeks ahead. The taller the wave, the busier the day.'], ['today', '.two', 'The longest wait is at the top. Open a person when they come.'], ['round', '.panel', 'Late people are grouped by lane, so one walk covers them.'], ['paper', '.sheet', 'No power? This sheet has the same list and empty lines.']],
});
app.start();
