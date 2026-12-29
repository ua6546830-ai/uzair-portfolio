import { h, shell, head, panel, stats, row, list, tag, btn, main, seg, note, empty, field, form, toast, openStore, ask } from './kit.js';
import { KINDS, validate, verdict, line, gaps, share, sum } from './logic.js';

const seed = () => [
  { title: 'School health day', promise: 'Check the eyesight of children at one school', target: '300', done: '264', unit: 'children checked', proof: 'Attendance list', where: 'file 14, project office', after: '31 children were told to see an eye doctor. Nobody has checked yet how many went.', owner: 'Project officer' },
  { title: 'Blood donation drive', promise: 'Collect blood with a local blood bank', target: '100', done: '140', unit: 'bags', proof: 'Photo only', where: '', after: '', owner: 'Volunteer team' },
  { title: 'Clean water point', promise: 'Put one filter plant in a village', target: '1', done: '', unit: '', proof: 'Nothing yet', where: '', after: '', owner: '' },
  { title: 'Hand washing lessons', promise: 'Teach hand washing in ten schools', target: '10', done: '8', unit: 'schools visited', proof: 'Receipt or delivery note', where: 'folder B, head office', after: 'Nobody measured whether children wash their hands more often.', owner: 'School team' },
].map((r, i) => ({ ...r, id: 'demo-' + i, version: 1 }));
const db = await openStore('proof-page', seed);
const WORD = { proven: 'Has proof', unproven: 'Not proven yet', unknown: 'Not known' }, TONE = { proven: 'ok', unproven: 'bad', unknown: 'warn' };
let app, filter = 'all';
const get = (id) => db.all().find((r) => r.id === id);
const tape = (r) => { const p = share(r); return h('div', { class: 'tape ' + verdict(r), role: 'img', 'aria-label': p === null ? 'Result not known' : `${p}% of the promise` }, h('i', { style: `width:${Math.min(100, p || 0)}%` }), h('b', {}, p === null ? 'No result yet' : p + '% of the promise')); };

const projects = () => {
  const s = sum(db.all()), x = db.all().filter((r) => filter === 'all' || verdict(r) === filter);
  return [head('Projects', 'Every number is marked by the proof behind it.', main('Add a project', () => app.go('edit'), { icon: 'plus' })), stats([[s.proven, 'have proof', 'ok'], [s.unproven, 'not proven yet', s.unproven ? 'bad' : ''], [s.unknown, 'result not known'], [s.open, 'things to fix']]),
    h('div', { style: 'margin-bottom:16px' }, seg('Show', [['all', 'All', s.all], ['proven', 'Has proof', s.proven], ['unproven', 'Not proven', s.unproven], ['unknown', 'Not known', s.unknown]], filter, (v) => { filter = v; app.refresh(); })),
    x.length ? h('div', { class: 'cards' }, x.map((r) => h('article', { class: 'panel' }, h('div', { class: 'row', style: 'justify-content:space-between' }, tag(WORD[verdict(r)], TONE[verdict(r)]), r.owner && h('small', {}, r.owner)), h('h2', {}, r.title), h('p', {}, r.promise + '.'), tape(r), h('p', { class: 'sub' }, line(r)), h('div', { class: 'row' }, main('Open the page', () => app.go('page', r.id)), btn('Edit', () => app.go('edit', r.id)))))) : panel(null, empty('folder-open', 'No projects here', 'Add one, or choose another list.', main('Add a project', () => app.go('edit'))))];
};
const page = (id) => {
  const r = get(id) || db.all()[0];
  if (!r) return [head('Results page'), panel(null, empty('file-text', 'No project yet', 'Add one to see its page.', main('Add a project', () => app.go('edit'))))];
  const g = gaps(r);
  return [head('Results page', 'The page you would hand to someone who asks what the project achieved.', main('Print or save as PDF', () => print(), { icon: 'printer' }), btn('Edit', () => app.go('edit', r.id), { icon: 'pencil' })),
    h('div', { class: 'noprint', style: 'margin-bottom:18px' }, seg('Project', db.all().map((x) => [x.id, x.title]), r.id, (v) => app.go('page', v, true))),
    h('div', { class: 'side flip' }, h('article', { class: 'sheet' }, h('h2', {}, r.title), h('section', {}, h('h3', {}, 'What we promised'), h('p', {}, r.promise + '.')), h('section', {}, h('h3', {}, 'What we did'), h('p', { class: 'lead' }, line(r)), tape(r)), h('section', {}, h('h3', {}, 'What changed for people'), h('p', {}, r.after || 'Nobody measured this yet.')), h('section', {}, h('h3', {}, 'What we still do not know'), h('p', {}, g.length ? g.join(' ') : 'Nothing is missing from this page.'))),
      h('aside', { class: 'noprint' }, panel(g.length ? 'Before you share it' : 'Ready to share', g.length ? list(g.map((x) => row({ mark: '!', title: x }))) : note('ok', h('p', {}, 'Every number has a record behind it.')))))];
};
const edit = (id) => {
  const r = get(id) || {};
  return [head(r.id ? 'Edit ' + r.title : 'Add a project', 'Leave a number empty if you do not know it. An honest gap is better than a guess.'),
    panel(null, form([field('title', 'Project name', { value: r.title }), field('promise', 'What was promised?', { value: r.promise }), h('div', { class: 'grid' }, field('target', 'Number promised', { type: 'number', min: 0, value: r.target }), field('done', 'Number reached', { type: 'number', min: 0, value: r.done }), field('unit', 'What does the number count?', { value: r.unit, placeholder: 'people checked' })), h('div', { class: 'grid' }, field('proof', 'What proves it?', { options: KINDS, value: r.proof || 'Nothing yet' }), field('where', 'Where is the proof kept?', { value: r.where }), field('owner', 'Who can answer questions?', { value: r.owner })), field('after', 'What changed afterwards?', { area: true, value: r.after, hint: 'If nobody measured it, say so' })], 'Save', async (f) => { const x = { ...r, ...f }, b = validate(x); if (b) return b; const y = await db.put(x); app.go('page', y.id); toast('Saved.'); },
      { extra: r.id && (db.mode === 'browser' || db.me.role === 'lead') && btn('Delete', () => ask('Delete this project?', 'The page and its record are removed.', 'Delete', async () => { const old = await db.remove(r.id); app.go('projects'); toast('Deleted.', db.mode === 'browser' ? () => db.put(old).then(app.refresh) : null); }), { class: 'danger' }) }))];
};
const year = () => { const s = sum(db.all()); return [head('All results', 'One sheet for a board or a report. Proven results first.', main('Print', () => print(), { icon: 'printer' })), h('article', { class: 'sheet' }, h('h2', {}, 'What our projects did'), h('p', { class: 'lead' }, `${s.proven} of ${s.all} projects have a record behind the result.`), ['proven', 'unproven', 'unknown'].map((v) => { const x = db.all().filter((r) => verdict(r) === v); return x.length > 0 && h('section', {}, h('h3', {}, WORD[v]), h('ul', {}, x.map((r) => h('li', {}, h('b', {}, r.title + '. '), line(r))))); }), h('p', { class: 'sub', style: 'margin-top:24px' }, 'The numbers count different things, so this sheet does not add them together.'))]; };
app = shell({ name: 'Proof Page', mark: 'badge-check', db, demo: 'Prototype. Every project here is made up.',
  home: { title: 'Good work deserves honest numbers.', lead: 'One page for each community project: what was promised, what was done, how you know, and what is still unknown.', start: 'projects', cta: 'See the projects',
    live: () => { const s = sum(db.all()); return [h('b', {}, `${s.proven} of ${s.all} results have proof`), h('span', {}, `${s.open} things to fix before sharing`)]; },
    roles: [['folder-check', 'Project officer', 'Writes the result and where the record is kept.', 'edit'], ['file-text', 'Communications', 'Shares a page that can survive a hard question.', 'page'], ['landmark', 'Board or donor', 'Reads every project on one sheet.', 'year']],
    how: ['Write the promise and the number reached.', 'Choose what proves it. A photo is not enough for a count.', 'Fix the gaps, then print the page or share it.'] },
  nav: [{ id: 'projects', label: 'Projects', icon: 'layout-grid', view: projects }, { id: 'page', label: 'Results page', icon: 'file-text', view: page }, { id: 'year', label: 'All results', icon: 'files', view: year }, { id: 'edit', label: 'Add', icon: 'plus', view: edit }],
  tour: [['projects', '.stats', 'The first thing you see is what can be proven, not the biggest number.'], ['projects', '.cards', 'This tape compares the result with the promise.'], ['page', '.side', 'The page on the left is for the public. The list beside it tells you what to fix.'], ['year', '.sheet', 'All projects on one sheet for a board meeting.']],
});
app.start();
