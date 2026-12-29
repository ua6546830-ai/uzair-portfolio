import { h, shell, head, panel, stats, list, row, tag, btn, main, seg, search, note as box, empty, drawer, field, check, form, ring, timeline, toast, openStore, today, addDays, nice, when, plural } from './kit.js';
import { validate, lastDay, callOn, queue, left, after, ahead, note, score } from './logic.js';

const T = today();
const seed = () => [['A.R.', 30, 1, -29], ['S.K.', 60, 2, -28], ['M.A.', 30, 1, -33], ['F.N.', 30, 1, -9], ['B.H.', 28, 1, -24], ['J.T.', 90, 3, -23], ['R.W.', 30, 1, -21], ['D.C.', 30, 1, -30, 'pharmacist']]
  .map(([name, count, perday, d, status], i) => ({ id: 'demo-' + i, version: 1, name, phone: '0300 00000' + (11 + i), count, perday, start: addDays(T, d), consent: 'yes', status: status || 'active', note: status && 'The customer says the medicine was stopped or changed. Check with them.', refills: i % 2 ? [{ day: addDays(T, d), intime: i !== 3 }] : [], history: [[addDays(T, d), `Took home ${count} tablets`]] }));
const db = await openStore('refill-day', seed);
let app, filter = 'due', find = '';
const word = (n) => (n < 0 ? `Ran out ${plural(-n, 'day')} ago` : n === 0 ? 'Ran out yesterday' : n === 1 ? 'Last day today' : `${n} days left`);
const share = (r) => Math.max(0, Math.min(1, (left(r, T) - 1) / Math.max(1, Math.floor(r.count / r.perday))));
const glass = (r) => h('span', { class: 'strip', 'aria-hidden': 'true' }, h('i', { style: `width:${share(r) * 100}%`, class: left(r, T) < 3 ? 'low' : '' }));
const line = (r) => row({ mark: r.status === 'active' ? Math.max(0, left(r, T)) : '–', tone: r.status === 'active' && left(r, T) < 1 ? 'bad' : '', title: r.name, sub: [r.status === 'active' ? `Last tablet ${nice(lastDay(r))}${r.tries ? `. Tried ${plural(r.tries, 'time')}` : ''}` : r.status === 'left' ? 'Asked not to be called' : r.note || 'No answer after three tries', r.status === 'active' && glass(r)], tags: r.status === 'active' ? tag(word(left(r, T)), left(r, T) < 1 ? 'bad' : left(r, T) < 3 ? 'warn' : '') : r.status === 'pharmacist' ? tag('Pharmacist', 'warn') : null, onopen: () => open(r) });
const put = (r, text, more = {}) => db.put({ ...r, ...more, history: [...(r.history || []), [T, text]] });

function open(r) {
  let sure = false;
  drawer(r.name, ({ close, draw }) => {
    const act = async (k, text, count) => { const old = r; await put(after(r, k, T, count), text, k === 'refilled' ? { refills: [...(r.refills || []), note(r, T)] } : {}); close(); toast(`${r.name}: ${text.toLowerCase()}.`, db.mode === 'browser' ? () => db.put(old).then(app.refresh) : null); };
    const n = field('count', 'Tablets in the new pack', { type: 'number', min: 1, value: r.count });
    return [h('div', { class: 'row' }, h('strong', { style: 'font:500 34px/1.1 var(--serif)' }, r.status === 'active' ? word(left(r, T)) : 'With the pharmacist'), h('a', { class: 'btn main', href: 'tel:' + r.phone.replace(/\s/g, ''), style: 'margin-inline-start:auto' }, 'Call ' + r.phone)),
      r.status === 'active' && glass(r), h('p', {}, `${r.count} tablets, ${r.perday} a day as the prescription says. Started ${nice(r.start)}.`),
      r.status === 'left' ? box('', h('p', {}, 'This person asked not to be called. Do not call.')) : r.status === 'pharmacist' ? [box('warn', h('p', {}, r.note || 'No answer after three tries.')), h('p', {}, 'After you speak with the customer:'), h('div', { class: 'row' }, main('Medicine continues', async () => { await put({ ...r, status: 'active', tries: 0, retry: T, note: '' }, 'Pharmacist checked. The medicine continues'); close(); toast('Back on the call list.'); }), btn('Medicine has stopped', () => act('left', 'Pharmacist checked. No more reminders')))]
        : [h('section', {}, h('h3', {}, 'What to say'), h('ol', { class: 'plain' }, h('li', {}, 'Assalam o alaikum. I am calling from the pharmacy. You asked us to remind you before your medicine runs out.'), h('li', {}, 'Is your doctor still asking you to take it?'), h('li', {}, 'Shall we keep a pack ready for you?')), check('sure', 'I am sure who is on the phone. Only now may I say the name of the medicine.', sure, (e) => { sure = e.target.checked; draw(); })),
          h('section', {}, h('h3', {}, 'What happened?'), n, h('div', { class: 'row' }, main('Refilled', () => { const c = Number(n.querySelector('input').value); if (!(c > 0)) return toast('Write how many tablets are in the new pack.'); act('refilled', `Refilled with ${c} tablets`, c); }, { icon: 'package-check' }), btn('No answer', () => act('noanswer', 'No answer')), btn('Medicine stopped or changed', () => act('stopped', 'Passed to the pharmacist')), btn('Do not call me', () => act('left', 'Asked not to be called'))))],
      h('section', {}, h('h3', {}, 'History'), timeline((r.history || []).map(([d, t]) => [nice(d), t])))];
  }, { onclose: () => app.refresh() });
}
const calls = () => {
  const all = db.all(), q = queue(all, T), sets = { due: q, pharmacist: all.filter((r) => r.status === 'pharmacist'), all: [...all].sort((a, b) => (a.status !== 'active') - (b.status !== 'active') || lastDay(a).localeCompare(lastDay(b))) }, out = h('div'), week = ahead(all, T);
  const draw = () => { const x = sets[filter].filter((r) => (r.name + r.phone).toLowerCase().includes(find.toLowerCase())); out.replaceChildren(x.length ? list(x.map(line)) : filter === 'due' && !find ? empty('coffee', 'No calls today', 'The next customers appear two days before their last tablet.') : empty('search', 'Nobody here')); }; draw();
  return [head('Refill calls', 'The list starts two days before the last tablet.', main('Add a customer', () => app.go('add'), { icon: 'plus' })),
    h('div', { class: 'week' }, week.map(([d, n], i) => h('div', { class: i ? '' : 'now' }, h('span', {}, i ? when(d, { weekday: 'short' }) : 'Today'), h('b', {}, n), h('small', {}, n === 1 ? 'call' : 'calls')))),
    h('div', { class: 'row', style: 'margin-bottom:14px' }, seg('Which list', [['due', 'Call now', q.length], ['pharmacist', 'Pharmacist', sets.pharmacist.length], ['all', 'Everyone', all.length]], filter, (v) => { filter = v; app.refresh(); }), search('Search by name or phone', (v) => { find = v; draw(); }, find)), panel(null, out)];
};
const add = () => {
  const out = h('p', { class: 'lead', 'aria-live': 'polite' }, 'Fill in the pack to see the call date.'), look = (e) => { const f = Object.fromEntries(new FormData(e.currentTarget)); out.textContent = +f.count > 0 && +f.perday > 0 && f.start ? `Last tablet ${nice(lastDay(f))}. Call on ${nice(callOn(f))}.` : 'Fill in the pack to see the call date.'; };
  const f = form([h('div', { class: 'grid' }, field('name', 'Name or initials'), field('phone', 'Phone number', { type: 'tel' }), field('count', 'Tablets taken home', { type: 'number', min: 1 }), field('perday', 'Tablets a day', { type: 'number', min: 0.25, step: 'any', hint: 'Copy this from the prescription' }), field('start', 'Day they start this pack', { type: 'date', value: T })), out, check('consent', 'This customer agreed to a reminder call.')], 'Save', async (x) => { const b = validate(x); if (b) return b; const s = await db.put({ ...x, status: 'active', history: [[T, `Took home ${x.count} tablets`]] }); app.go('calls'); toast(`Saved. Call on ${nice(callOn(s))}.`); });
  f.addEventListener('input', look);
  return [head('Add a customer', 'Do not write the name of the medicine. The list does not need it.'), panel(null, f)];
};
const month = () => { const m = score(db.all(), T), on = db.all().filter((r) => r.status === 'active');
  return [head('This month', 'Were packs refilled before the last tablet?'), panel(null, h('div', { class: 'row', style: 'gap:32px;flex-wrap:nowrap' }, ring(m.intime, m.all, 'refills in time'), h('div', {}, h('h2', {}, m.all ? `${m.intime} of ${m.all} refills came in time` : 'No refills in the last 30 days'), h('p', { style: 'margin-top:8px' }, 'In time means on or before the day of the last tablet. It does not show whether the person took the medicine.')))), stats([[on.length, 'customers on the list'], [db.all().filter((r) => r.status === 'pharmacist').length, 'waiting for the pharmacist'], [db.all().filter((r) => r.status === 'left').length, 'asked not to be called']])]; };
app = shell({ name: 'Refill Day', mark: 'hourglass', db,
  home: { title: 'It runs out on Friday. Call Wednesday.', lead: 'A branch list that shows which regular customers are about to finish their medicine, so the pharmacist calls before the gap.', start: 'calls', cta: 'Open today’s calls',
    live: () => { const q = queue(db.all(), T); return q.length ? [h('b', {}, `${q.length} to call today`), h('span', {}, `First: ${q[0].name}, ${word(left(q[0], T)).toLowerCase()}.`)] : [h('b', {}, 'No calls today'), h('span', {}, 'Nobody runs out in the next two days.')]; },
    roles: [['phone', 'Counter staff', 'Calls the people whose packs are about to end.', 'calls'], ['pill-bottle', 'Pharmacist', 'Checks anyone whose medicine stopped or changed.', 'calls'], ['store', 'Branch manager', 'Sees how many refills came in time.', 'month']],
    how: ['Write the pack size and the tablets a day from the prescription.', 'The customer appears two days before the last tablet.', 'One call sets the next date. Three missed calls go to the pharmacist.'] },
  nav: [{ id: 'calls', label: 'Calls', icon: 'phone', view: calls, badge: () => queue(db.all(), T).length }, { id: 'add', label: 'Add customer', icon: 'user-plus', view: add }, { id: 'month', label: 'This month', icon: 'chart-pie', view: month }],
  tour: [['calls', '.week', 'The week ahead, so you can plan who makes the calls.'], ['calls', '.list', 'The number is the days left. The bar shows how much of the pack remains.'], ['add', '.panel', 'Copy two numbers from the prescription and the call date appears.'], ['month', '.panel', 'One honest measure: refills that came before the last tablet.']],
});
app.start();
