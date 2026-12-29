import { h, shell, head, panel, stats, list, row, tag, btn, main, seg, search, note, empty, drawer, field, check, form, bars, timeline, toast, openStore, today, addDays, nice, plural, toCsv, readCsv, save } from './kit.js';
import { level, validate, fresh, after, urgent, queue, totals, funnel, camps, readList, NOW, MAX_TRIES } from './logic.js';

const T = today();
const seed = () => [
  ['A.K.', 1, 186, 112, -1], ['S.B.', 2, 152, 94, -1], ['R.J.', 3, 164, 102, -1], ['M.N.', 4, 128, 82, -1], ['F.H.', 5, 148, 88, -1], ['T.Q.', 6, 118, 76, -1],
  ['N.A.', 7, 158, 96, -9, 'seen'], ['I.S.', 8, 171, 99, -9, 'booked', 2], ['W.M.', 9, 144, 91, -9, 'refused'], ['Z.R.', 10, 182, 104, -9, 'seen'], ['H.B.', 11, 149, 90, -9, 'lead'], ['K.L.', 12, 122, 80, -9],
].map(([name, n, sys, dia, d, status, v], i) => { const r = fresh({ name, phone: '0300 00000' + String(n).padStart(2, '0'), sys, dia, camp: addDays(T, d), consent: 'yes' });
  return { ...r, id: 'demo-' + i, version: 1, ...(status && { status, tries: status === 'lead' ? 3 : 1, due: status === 'booked' ? addDays(T, v + 1) : status === 'lead' ? T : null, visit: v && addDays(T, v) }), history: [[addDays(T, d), `${sys}/${dia} at the camp`], ...(status ? [[addDays(T, d + 1), WORD[status]]] : [])] }; });
const WORD = { open: 'To call', lead: 'Team lead decides', urgent: 'Sent to emergency care', booked: 'Visit booked', seen: 'Saw a doctor', refused: 'Said no', wrong: 'Wrong number' };
const db = await openStore('camp-callback', seed);
const lv = (r) => level(+r.sys, +r.dia), due = () => queue(db.all(), T);
let filter = 'due', find = '', camp = '', app;

const put = (r, text) => db.put({ ...r, history: [...(r.history || []), [T, text]] });
const person = (r) => row({ mark: r.sys, tone: lv(r) === 'very' ? 'bad' : '', title: r.name, sub: `${r.sys}/${r.dia} at the camp, ${nice(r.camp)}. ${lv(r) === 'below' ? 'No call needed.' : r.status === 'booked' ? `Visit ${nice(r.visit)}.` : r.status === 'open' ? (r.tries ? `Tried ${r.tries} of ${MAX_TRIES}.` : 'Not called yet.') : WORD[r.status] + '.'}`, tags: lv(r) === 'very' ? tag('Very high', 'bad') : r.status === 'lead' ? tag('Team lead', 'warn') : r.status === 'seen' ? tag('Seen', 'ok') : null, onopen: () => call(r) });

function call(r) {
  let signs = false;
  drawer(r.name, ({ close, draw }) => {
    const done = async (k, m, visit) => { try { const old = r; await put(after(r, k, T, visit), m); close(); toast(`${r.name}: ${m[0].toLowerCase()}${m.slice(1)}.`, db.mode === 'browser' ? () => db.put(old).then(app.refresh) : null); } catch (e) { toast(e.message); } };
    const day = field('visit', 'Visit date', { type: 'date', min: T, value: addDays(T, 1) }), place = field('place', 'Clinic', { value: r.place, placeholder: 'For example: partner clinic' });
    return [
      h('div', { class: 'row' }, h('strong', { style: 'font:500 40px/1 var(--serif)' }, `${r.sys}/${r.dia}`), tag({ very: 'Very high', high: 'High', below: 'Below the limit' }[lv(r)], lv(r) === 'very' ? 'bad' : ''), h('a', { class: 'btn main', href: 'tel:' + r.phone.replace(/\s/g, ''), style: 'margin-inline-start:auto' }, 'Call ' + r.phone)),
      signs ? [note('bad', h('p', {}, h('b', {}, 'Get emergency care now.')), h('p', {}, 'Tell the person to go to the nearest emergency department, or call 1122 where it is available. Stay on the line until someone is with them. Then tell your team lead.')), h('div', { class: 'row' }, main('Record and tell the team lead', async () => { await put(urgent(r, T), 'Had urgent symptoms. Sent to emergency care'); close(); toast('Saved. The team lead sees this first.'); }), btn('Go back', () => { signs = false; draw(); }))]
        : [h('section', {}, h('h3', {}, 'What to say'), h('ol', { class: 'plain' }, h('li', {}, `Assalam o alaikum. I am calling from the health camp. Am I speaking with ${r.name}? Is this a good time?`), h('li', {}, 'Your blood pressure was high at the camp. One reading does not mean you have a disease. A doctor needs to check it again on another day.'), h('li', {}, `Right now, do you have ${NOW.slice(0, -1).join(', ')} or ${NOW.at(-1)}?`))),
          btn('Yes, there is an urgent symptom', () => { signs = true; draw(); }, { class: 'danger', icon: 'siren' }),
          h('section', {}, h('h3', {}, r.status === 'booked' ? 'Did they go?' : 'What happened on the call?'), h('div', { class: 'grid', style: 'margin-top:14px' }, day, place), h('div', { class: 'row' }, main('Book this visit', () => { const v = day.querySelector('input').value; r = { ...r, place: place.querySelector('input').value }; done('booked', `Visit booked for ${v ? nice(v) : 'no date'}`, v); }, { icon: 'calendar-check' }), btn('Already saw a doctor', () => done('seen', 'Says they saw a doctor')), btn('No answer', () => done('noanswer', 'No answer')), btn('Said no', () => done('refused', 'Asked not to be called again')), btn('Wrong number', () => done('wrong', 'Wrong number')))),
          h('p', { class: 'sub' }, 'Never suggest a medicine, a dose, or stopping a medicine. The doctor decides.')],
      h('section', {}, h('h3', {}, 'History'), timeline((r.history || []).map(([d, t]) => [nice(d), t]))),
      (db.mode === 'browser' || db.me.role === 'lead') && btn('Remove this person', async () => { await db.remove(r.id); close(); toast('Removed.'); }, { class: 'link' }),
    ];
  }, { onclose: () => app.refresh() });
}

const calls = () => {
  const all = db.all(), high = all.filter((r) => lv(r) !== 'below'), sets = { due: due(), lead: all.filter((r) => ['lead', 'urgent'].includes(r.status)), booked: high.filter((r) => r.status === 'booked'), all };
  const box = h('div'), draw = () => { const q = find.toLowerCase(), x = sets[filter].filter((r) => (r.name + r.phone).toLowerCase().includes(q)); box.replaceChildren(x.length ? list(x.map(person)) : filter === 'due' && !find ? empty('party-popper', 'No calls left today', 'Tomorrow’s list appears by itself.', btn('See the camp report', () => app.go('report'))) : empty('search', 'Nobody here', 'Try another list or another name.')); };
  draw();
  const t = totals(all);
  return [head('Calls', 'Highest readings first. Open a person to call and record what happened.', main('Add people', () => app.go('add'), { icon: 'plus' })),
    stats([[sets.due.length, 'to call today', sets.due.length ? 'bad' : ''], [t.high, 'had a high reading'], [t.spoken, 'spoken to'], [t.seen, 'say they saw a doctor', 'ok']]),
    h('div', { class: 'row', style: 'margin-bottom:14px' }, seg('Which list', [['due', 'Due now', sets.due.length], ['lead', 'Team lead', sets.lead.length], ['booked', 'Booked', sets.booked.length], ['all', 'Everyone', all.length]], filter, (v) => { filter = v; app.refresh(); }), search('Search by name or phone', (v) => { find = v; draw(); }, find)),
    panel(null, box)];
};
const add = () => {
  const out = h('div');
  return [head('Add people', 'Only people who agreed to a call about their reading.'), h('div', { class: 'two' },
    panel('One person', form([h('div', { class: 'grid' }, field('name', 'Name or initials'), field('phone', 'Phone number', { type: 'tel', placeholder: '0300 0000000' }), field('sys', 'First number', { type: 'number', inputmode: 'numeric', hint: 'The larger one' }), field('dia', 'Second number', { type: 'number', inputmode: 'numeric' }), field('camp', 'Camp date', { type: 'date', value: T, max: T })), check('consent', 'This person agreed to be called about this reading.')], 'Save', async (f, e) => { const bad = validate(f); if (bad) return bad; const r = fresh(f); await db.put({ ...r, history: [[r.camp, `${r.sys}/${r.dia} at the camp`]] }); e.reset(); toast(lv(r) === 'below' ? 'Saved. This reading is below the limit, so there is no call to make.' : 'Saved and added to the call list.'); app.refresh(); })),
    panel('A whole camp', h('p', {}, 'Paste rows from a spreadsheet saved as CSV: name, phone, first number, second number, camp date, agreed (yes).'), form([field('csv', 'Rows', { area: true, placeholder: 'A.B., 03001234567, 152, 94, ' + T + ', yes' })], 'Check and add', async (f, e) => { const { ok, bad } = readList(readCsv(f.csv), T); if (!ok.length && !bad.length) return 'Paste at least one row.'; for (const r of ok) await db.put({ ...r, history: [[r.camp, `${r.sys}/${r.dia} at the camp`]] }); if (ok.length) e.reset(); out.replaceChildren(note(bad.length ? 'warn' : 'ok', h('p', {}, `${plural(ok.length, 'person', 'people')} added.`), bad.map(([n, x]) => h('p', {}, `Row ${n} was left out. ${x}`)))); }), out))];
};
const report = () => {
  const f = funnel(db.all(), camp), cs = camps(db.all());
  return [head('Camp report', 'What happened after the camp, in totals only. No names.', main('Print', () => print(), { icon: 'printer' }), btn('Download list', () => save('camp-list.csv', toCsv(db.all(), ['name', 'sys', 'dia', 'camp', 'status', 'tries', 'due', 'visit', 'place'])), { icon: 'download' })),
    h('div', { class: 'noprint', style: 'margin-bottom:18px' }, seg('Camp', [['', 'All camps'], ...cs.map((c) => [c, nice(c)])], camp, (v) => { camp = v; app.refresh(); })),
    h('article', { class: 'sheet' }, h('h2', {}, camp ? 'Camp on ' + nice(camp) : 'All camps'), h('p', { class: 'lead' }, f.high ? `${f.seen} of ${plural(f.high, 'person', 'people')} with a high reading say they saw a doctor.` : 'No high readings.'), h('div', { style: 'margin-top:28px' }, bars([['Checked', f.checked], ['High reading', f.high], ['Spoken to', f.spoken], ['Visit booked or done', f.reached], ['Saw a doctor', f.seen, 'ok']])), h('p', { class: 'sub', style: 'margin-top:24px' }, `${plural(f.lost, 'person', 'people')} said no or had a wrong number. "Saw a doctor" is what people told the caller. Nobody has checked it with a clinic.`)),
    db.all().length === 0 && note('', h('p', {}, 'Add people from a camp to see its report.'))];
};
app = shell({ name: 'Camp Callback', mark: 'phone-call', db,
  home: { title: 'The day after the camp', lead: 'A free health camp finds people with high blood pressure. This call list helps each of them reach a doctor.', start: 'calls', cta: 'Open today’s calls',
    live: () => { const q = due(); return q.length ? [h('b', {}, `${q.length} to call today`), h('span', {}, `First: ${q[0].name}, ${q[0].sys}/${q[0].dia}`)] : [h('b', {}, 'No calls left today'), h('span', {}, 'Everyone due has been called.')]; },
    roles: [['headset', 'Caller', 'Sees who to call, in the right order, with the words to say.', 'calls'], ['clipboard-list', 'Camp volunteer', 'Adds one person or pastes the whole camp list.', 'add'], ['chart-no-axes-column', 'Team lead', 'Sees how many people reached a doctor.', 'report']],
    how: ['Add everyone from the camp who agreed to a call.', 'Readings of 180/120 or higher go first and are due the same day.', 'Call, book a visit, and check the day after that they went.'] },
  nav: [{ id: 'calls', label: 'Calls', icon: 'phone', view: calls, badge: () => due().length }, { id: 'add', label: 'Add people', icon: 'user-plus', view: add }, { id: 'report', label: 'Report', icon: 'chart-no-axes-column', view: report }],
  tour: [['calls', '.stats', 'These four numbers show the whole camp at a glance.'], ['calls', '.list', 'The highest reading is at the top. Open a person to see what to say.'], ['add', '.two', 'Add one person, or paste a whole camp from a spreadsheet.'], ['report', '.sheet', 'The report shows who reached a doctor, not only who was checked.']],
});
app.start();
