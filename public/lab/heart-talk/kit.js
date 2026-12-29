// Shared app kit: elements, records, dialogs, small charts and the app shell.
// No framework and no outside requests.
import { ICONS } from './icons.js';
import { ABOUT } from './about.js';

/* ---------- elements ---------- */
export const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value') e.value = v;
    else if (['checked', 'disabled', 'required', 'open', 'noValidate'].includes(k)) e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter((x) => x != null && x !== false && x !== '').map((x) => (x instanceof Node ? x : String(x))));
  return e;
};
export const s = (tag, props = {}, ...kids) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(props)) if (v != null && v !== false) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v);
  e.append(...kids.flat(9).filter((x) => x != null && x !== false).map((x) => (x instanceof Node ? x : String(x))));
  return e;
};
export const icon = (name, size = 20) => {
  const e = s('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'i' });
  e.innerHTML = ICONS[name] || '';
  return e;
};

export * from './dates.js';
import { plural } from './dates.js';

/* ---------- small parts ---------- */
export const btn = (label, onclick, o = {}) =>
  h('button', { type: 'button', ...o, class: ['btn', o.class].filter(Boolean).join(' '), onclick, icon: null }, o.icon && icon(o.icon), label);
export const main = (label, onclick, o = {}) => btn(label, onclick, { ...o, class: 'main ' + (o.class || '') });
export const tag = (t, tone = '') => h('span', { class: 'tag ' + tone }, t);
export const panel = (title, ...kids) => h('section', { class: 'panel' }, title && h('h2', {}, title), kids);
export const head = (title, sub, ...actions) =>
  h('header', { class: 'head' }, h('div', {}, h('h1', { tabindex: -1 }, title), sub && h('p', { class: 'lead' }, sub)), actions.length > 0 && h('div', { class: 'row noprint' }, actions));
export const stats = (items) => h('dl', { class: 'stats' }, items.map(([n, t, tone]) => h('div', { class: tone || '' }, h('dt', {}, t), h('dd', {}, n))));
export const empty = (ic, title, text, action) => h('div', { class: 'empty' }, icon(ic, 34), h('h3', {}, title), text && h('p', {}, text), action);
export const note = (tone, ...kids) => h('div', { class: 'note ' + tone, role: tone === 'bad' ? 'alert' : null }, icon(tone === 'bad' ? 'triangle-alert' : tone === 'ok' ? 'circle-check' : 'info', 22), h('div', {}, kids));
export const row = ({ mark, title, sub, tags, onopen, side, tone }) => {
  const inner = [mark != null && h('span', { class: 'mark ' + (tone || ''), 'aria-hidden': 'true' }, mark), h('span', { class: 'grow' }, h('b', {}, title), sub && h('span', { class: 'sub' }, sub)), tags, onopen && icon('chevron-right')];
  return h('li', { class: 'line' }, onopen ? h('button', { type: 'button', class: 'open', onclick: onopen }, inner) : h('div', { class: 'open' }, inner), side);
};
export const list = (rows) => h('ul', { class: 'list' }, rows);
export const seg = (label, options, value, onpick) =>
  h('div', { class: 'seg', role: 'group', 'aria-label': label }, options.map(([v, t, n]) => h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: () => onpick(v) }, t, n != null && h('small', {}, n))));
export const search = (label, oninput, value = '') => h('label', { class: 'search' }, icon('search'), h('input', { type: 'search', 'aria-label': label, placeholder: label, value, oninput: (e) => oninput(e.target.value) }));
export const steps = (n, total, label) => h('div', { class: 'steps', role: 'img', 'aria-label': label }, Array.from({ length: total }, (_, i) => h('i', { class: i < n ? 'done' : i === n ? 'now' : '' })));

/* ---------- charts ---------- */
export const bars = (rows, unit = '') => {
  const top = Math.max(1, ...rows.map((r) => r[1]));
  return h('ul', { class: 'bars' }, rows.map(([t, n, tone]) => h('li', {}, h('span', {}, t), h('span', { class: 'track' }, h('i', { class: tone || '', style: `width:${(n / top) * 100}%` })), h('b', {}, n + unit))));
};
export const ring = (part, all, label) => {
  const c = 2 * Math.PI * 42, p = all ? part / all : 0;
  return h('div', { class: 'ring', role: 'img', 'aria-label': `${part} of ${all} ${label}` },
    s('svg', { viewBox: '0 0 100 100' }, s('circle', { cx: 50, cy: 50, r: 42, class: 'ring-bg' }), p > 0 && s('circle', { cx: 50, cy: 50, r: 42, class: 'ring-on', 'stroke-dasharray': `${c * p} ${c}`, transform: 'rotate(-90 50 50)' })),
    h('span', {}, h('b', {}, part), h('small', {}, 'of ' + all)));
};
export const timeline = (events) => h('ol', { class: 'time' }, events.map(([d, t]) => h('li', {}, h('time', {}, d), h('span', {}, t))));

/* ---------- forms ---------- */
export const field = (id, label, o = {}) => {
  const { hint, options, area, ...rest } = o;
  const c = options
    ? h('select', { id, name: id, ...rest, value: null }, options.map((x) => { const [v, t] = Array.isArray(x) ? x : [x, x]; return h('option', { value: v }, t); }))
    : h(area ? 'textarea' : 'input', { id, name: id, ...rest });
  if (options && rest.value != null) c.value = rest.value;
  if (hint) c.setAttribute('aria-describedby', id + '-hint');
  return h('div', { class: 'field' }, h('label', { for: id }, label), hint && h('small', { id: id + '-hint' }, hint), c);
};
export const pick = (name, label, options, value, o = {}) =>
  h('fieldset', { class: 'pick' }, h('legend', {}, label), h('div', { class: 'row' }, options.map(([v, t]) => h('label', {}, h('input', { type: o.many ? 'checkbox' : 'radio', name, value: v, checked: o.many ? (value || []).includes(v) : v === value, onchange: o.onchange }), h('span', {}, t)))));
export const check = (name, label, checked, onchange) => h('label', { class: 'check' }, h('input', { type: 'checkbox', name, value: 'yes', checked: !!checked, onchange }), h('span', {}, label));
export const formData = (f) => Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, String(v).trim()]));
// save(data, formElement) returns an error text, or nothing when it worked
export const form = (kids, label, save, o = {}) => {
  const err = h('p', { class: 'err', role: 'alert' });
  return h('form', { class: o.class || '', noValidate: true, onsubmit: async (e) => {
    e.preventDefault(); err.textContent = '';
    try { const bad = await save(formData(e.target), e.target); if (bad) err.textContent = bad; } catch (x) { err.textContent = x.message; }
  } }, kids, err, h('div', { class: 'row' }, h('button', { class: 'btn main' }, label), o.extra));
};

/* ---------- files ---------- */
const cell = (v) => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v; }; // the quote stops spreadsheet formulas
export const toCsv = (rows, cols) => [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n');
export const readCsv = (text) => {
  const out = [[]]; let v = '', q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { v += '"'; i++; } else if (c === '"') q = false; else v += c; }
    else if (c === '"') q = true; else if (c === ',') { out.at(-1).push(v.trim()); v = ''; }
    else if (c === '\n') { out.at(-1).push(v.trim()); v = ''; out.push([]); } else if (c !== '\r') v += c; }
  out.at(-1).push(v.trim());
  return out.filter((r) => r.some(Boolean));
};
export const save = (name, data, type = 'text/csv') => {
  const blob = data instanceof Blob ? data : new Blob([type === 'text/csv' ? '\ufeff' + data : data], { type });
  const a = h('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
};
export const copy = async (text, ok = 'Copied.') => { try { await navigator.clipboard.writeText(text); toast(ok); } catch { toast('Copying is blocked here. Select the text and copy it.'); } };

/* ---------- messages and dialogs ---------- */
let bar;
export const toast = (text, undo) => {
  bar ??= document.body.appendChild(h('div', { id: 'toast', role: 'status' }));
  clearTimeout(bar.t); bar.replaceChildren(h('span', {}, text), undo ? btn('Undo', () => { bar.className = ''; undo(); }) : ''); bar.className = 'on';
  bar.t = setTimeout(() => (bar.className = ''), undo ? 8000 : 4500);
};
export const drawer = (title, build, o = {}) => {
  const d = h('dialog', { class: o.small ? 'small' : 'drawer', 'aria-label': title });
  const close = () => { d.close(); };
  d.addEventListener('close', () => { d.remove(); o.onclose?.(); });
  if (!o.stay) d.addEventListener('click', (e) => { if (e.target === d) close(); });
  const draw = () => d.replaceChildren(h('div', { class: 'in' }, h('header', {}, h('h2', {}, title), !o.stay && h('button', { type: 'button', class: 'x', 'aria-label': 'Close', onclick: close }, icon('x', 24))), build({ close, draw })));
  draw(); document.body.append(d); d.showModal(); return { close, draw };
};
export const ask = (title, text, yes, run) => drawer(title, ({ close }) => [h('p', {}, text), h('div', { class: 'row' }, main(yes, () => { close(); run(); }), btn('Cancel', close))], { small: true });

/* ---------- records: this browser, or the project's own server ---------- */
export const uid = () => crypto.randomUUID();
export const openStore = async (key, seed) => {
  let server = false;
  try { const r = await fetch('api/health', { headers: { accept: 'application/json' } }); server = r.ok && (await r.json()).app === key; } catch { /* no server: use the browser */ }
  if (server) return remote();
  const K = 'lab2:' + key, L = K + ':log';
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('This browser would not save. Download a backup before you close the page.'); } };
  let rows = read(K), log = read(L) || [];
  if (!Array.isArray(rows)) rows = seed();
  const did = (what, record) => { log = [{ at: Date.now(), who: 'This browser', did: what, record }, ...log].slice(0, 200); write(L, log); };
  return {
    mode: 'browser', me: null, all: () => rows, log: async () => log,
    put: async (r) => { const i = rows.findIndex((x) => x.id === r.id), x = { ...r, id: r.id || uid(), version: (r.version || 0) + 1 }; i < 0 ? rows.push(x) : (rows[i] = x); write(K, rows); did(i < 0 ? 'added' : 'changed', x.name || x.title || x.id); return x; },
    remove: async (id) => { const r = rows.find((x) => x.id === id); rows = rows.filter((x) => x.id !== id); write(K, rows); did('removed', r?.name || r?.title || id); return r; },
    load: (x) => { rows = x; write(K, rows); did('restored a backup', plural(x.length, 'record')); },
    clear: () => { rows = []; write(K, rows); did('cleared everything', ''); },
    reset: () => { rows = seed(); localStorage.removeItem(K); log = []; localStorage.removeItem(L); },
  };
};
async function remote() {
  let rows = [], me = null;
  const api = async (m, p, b) => { const r = await fetch('api/' + p, { method: m, headers: { 'content-type': 'application/json' }, body: b && JSON.stringify(b) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'The server did not answer.'), { status: r.status }); return j; };
  const load = async () => { const j = await api('GET', 'records'); rows = j.rows; me = j.me; };
  try { await load(); } catch (e) {
    if (e.status !== 401) throw e;
    await new Promise((done) => { const d = drawer('Sign in', ({ close }) => form([field('user', 'Name', { autocomplete: 'username' }), field('password', 'Password', { type: 'password', autocomplete: 'current-password' })], 'Sign in', async (f) => { await api('POST', 'login', f); await load(); close(); done(); }), { small: true, stay: true }); document.querySelector('dialog').addEventListener('cancel', (v) => v.preventDefault()); });
  }
  return {
    mode: 'server', get me() { return me; }, api, all: () => rows, log: async () => (await api('GET', 'log')).rows, reload: load,
    put: async (r) => { const x = (await api('PUT', 'records/' + (r.id || uid()), r)).row, i = rows.findIndex((y) => y.id === x.id); i < 0 ? rows.push(x) : (rows[i] = x); return x; },
    remove: async (id) => { await api('DELETE', 'records/' + id); const r = rows.find((x) => x.id === id); rows = rows.filter((x) => x.id !== id); return r; },
  };
}

/* ---------- the app shell ---------- */
// home: {title, lead, start, live, roles, how}   nav: [{id, label, icon, view, badge}]   tour: [[view, selector, text]]
// Any label can be 'text' or ['English', 'Urdu'] when the app has both languages.
export const shell = ({ name, mark, home, nav, tour = [], db, ur, demo = ABOUT.demo, lang = 'en' }) => {
  const app = { lang, arg: null };
  app.t = (en, u) => (Array.isArray(en) ? en[app.lang === 'ur' ? 1 : 0] ?? en[0] : app.lang === 'ur' && u ? u : en);
  const t = app.t, W = { home: ['Home', 'شروع'], more: ['More', 'مزید'], tour: ['Take the one-minute tour', 'ایک منٹ میں دیکھیں'] };
  const views = { home: { view: homeView }, about: { view: aboutView }, ...(db ? { activity: { view: activityView } } : {}), ...(db?.mode === 'server' ? { team: { view: teamView } } : {}) };
  for (const n of nav) views[n.id] = n;
  const box = h('main', { id: 'main', class: 'wrap' }), bar = h('nav', { class: 'tabs noprint' }), tools = h('div', { class: 'tools' }), banner = h('p', { class: 'demo noprint' });
  const brand = h('a', { class: 'brand', href: '#home', onclick: (e) => { e.preventDefault(); app.go('home'); } }, h('span', { class: 'logo' }, icon(mark, 22)), h('b', {}, name));

  const chrome = () => {
    document.documentElement.lang = app.lang; document.documentElement.dir = app.lang === 'ur' ? 'rtl' : 'ltr';
    banner.replaceChildren(h('span', {}, t(demo)), ' ', h('a', { href: '#about', onclick: (e) => { e.preventDefault(); app.go('about'); } }, t('What works and what does not', 'کیا بنا ہے اور کیا نہیں')));
    bar.setAttribute('aria-label', t('Sections', 'حصے'));
    bar.replaceChildren(...[{ id: 'home', label: W.home, icon: 'house' }, ...nav.filter((n) => !n.hidden)].map((n) => { const c = n.badge?.() || 0;
      return h('button', { type: 'button', 'data-id': n.id, 'aria-current': n.id === app.at ? 'page' : null, onclick: () => app.go(n.id) }, h('span', { class: 'ic' }, icon(n.icon), c > 0 && h('i', { class: 'badge' }, c)), h('span', {}, t(n.label))); }));
    tools.replaceChildren(ur ? h('button', { type: 'button', class: 'btn ghost', lang: app.lang === 'ur' ? 'en' : 'ur', onclick: () => { app.lang = app.lang === 'ur' ? 'en' : 'ur'; app.refresh(); } }, app.lang === 'ur' ? 'English' : 'اردو') : '',
      h('button', { type: 'button', class: 'btn ghost', 'aria-label': t(W.more), onclick: menu }, icon('ellipsis')));
  };
  app.refresh = () => { app.leave?.(); app.leave = null; const y = scrollY; box.replaceChildren(...[views[app.at].view(app.arg)].flat(9).filter(Boolean)); chrome(); scrollTo(0, y); };
  app.go = (id, arg = null, quiet) => {
    if (!views[id]) id = 'home';
    app.leave?.(); app.leave = null; app.at = id; app.arg = arg; box.replaceChildren(...[views[id].view(arg)].flat(9).filter(Boolean)); chrome();
    history.replaceState(null, '', location.pathname + location.search + '#' + id + (arg ? '/' + arg : ''));
    document.title = id === 'home' ? name : `${t(views[id].label) || { about: 'About', activity: 'Activity', team: 'Team' }[id] || t(home.title)} | ${name}`;
    if (!quiet) { scrollTo(0, 0); box.querySelector('h1')?.focus({ preventScroll: true }); }
  };

  function homeView() {
    const start = nav.find((n) => n.id === home.start) || nav[0];
    return [h('section', { class: 'hero' },
      h('div', { class: 'say' }, h('h1', { tabindex: -1 }, t(home.title)), h('p', { class: 'lead' }, t(home.lead)),
        h('div', { class: 'row' }, main(t(home.cta || start.label), () => app.go(start.id), { icon: start.icon }), tour.length > 0 && btn(t(W.tour), runTour, { icon: 'circle-play' }))),
      h('div', { class: 'stage' }, h('img', { src: 'art.webp', alt: '', width: 1080, height: 911 }), home.live && h('img', { src: 'art.webp', alt: '', class: 'mirror' }), home.live && h('div', { class: 'glass' }, home.live()))),
    h('section', { class: 'roles' }, h('h2', {}, t('Who uses it', 'کون استعمال کرتا ہے')), h('ul', {}, home.roles.map(([ic, a, b, to]) => h('li', {}, icon(ic, 26), h('h3', {}, t(a)), h('p', {}, t(b)), to && btn(t(views[to].label), () => app.go(to), { class: 'link' }))))),
    h('section', { class: 'how' }, h('h2', {}, t('How it works', 'یہ کیسے کام کرتا ہے')), h('ol', {}, home.how.map((x) => h('li', {}, h('p', {}, t(x))))))];
  }
  function aboutView() {
    const A = ABOUT, li = (a) => h('ul', { class: 'plain' }, a.map((x) => h('li', {}, x)));
    return h('div', { lang: 'en', dir: 'ltr' }, head('What works and what does not', `${name} is a prototype. This page says exactly how far it goes.`),
      h('div', { class: 'two' }, panel('Working now', li(A.works)), panel('Needed before real use', li(A.needs))),
      h('div', { class: 'two' }, panel('It will never do this', li(A.never)), panel('Not proven yet', h('p', {}, 'These are assumptions. Nobody has confirmed them.'), li(A.assume))),
      panel('Where the facts come from', A.sources.length ? h('ul', { class: 'plain' }, A.sources.map(([x, u]) => h('li', {}, x, ' ', h('a', { href: u, rel: 'noopener' }, 'Source')))) : h('p', {}, 'This tool states no medical facts.')),
      panel('Who made it', h('p', {}, `Uzair Ahmad, Pharm.D., as an independent proposal. ${A.co} has not asked for, reviewed or approved it.`), h('p', {}, db ? (db.mode === 'server' ? 'Records are kept on your team’s own server.' : 'Records stay in this browser. Nothing is sent anywhere.') : 'It saves nothing and sends nothing.')));
  }
  function activityView() {
    const out = panel(null, h('p', {}, 'Loading.'));
    db.log().then((a) => out.replaceChildren(a.length ? h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ['When', 'Who', 'What', 'Record'].map((x) => h('th', { scope: 'col' }, x)))), h('tbody', {}, a.map((r) => h('tr', {}, h('td', {}, new Date(r.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })), h('td', {}, r.who), h('td', {}, r.did), h('td', {}, r.record || '')))))) : empty('history', 'Nothing yet', 'Changes appear here as soon as someone makes one.'))).catch((e) => out.replaceChildren(note('bad', h('p', {}, e.message))));
    return [head('Activity', 'Every change, newest first.'), out];
  }
  function teamView() {
    const out = h('div', {}), load = () => db.api('GET', 'users').then(({ rows }) => out.replaceChildren(list(rows.map((u) => row({ mark: u.name[0].toUpperCase(), title: u.name, sub: u.role === 'lead' ? 'Team lead' : 'Staff', side: u.name !== db.me.name && btn('Remove', () => ask('Remove ' + u.name + '?', 'They are signed out at once. The records they made stay.', 'Remove', async () => { await db.api('DELETE', 'users/' + encodeURIComponent(u.name)); load(); toast('Removed.'); })) }))))).catch((e) => out.replaceChildren(note('bad', h('p', {}, e.message))));
    load();
    return [head('Team', 'One account for each person, so the activity list shows who did what.'), panel('Accounts', out), panel('Add a person', form([h('div', { class: 'grid' }, field('name', 'Name'), field('password', 'First password', { type: 'password', hint: 'At least 10 characters', autocomplete: 'new-password' }), field('role', 'Role', { options: [['staff', 'Staff'], ['lead', 'Team lead']] }))], 'Add', async (f, e) => { await db.api('PUT', 'users/' + encodeURIComponent(f.name), f); e.reset(); load(); toast('Added.'); }))];
  }
  function menu() {
    drawer(t(W.more), ({ close }) => { const go = (f) => () => { close(); f(); }, item = (ic, x, f) => h('li', {}, h('button', { type: 'button', class: 'open', onclick: go(f) }, icon(ic), h('span', { class: 'grow' }, x)));
      return h('ul', { class: 'list' },
        item('info', t('What works and what does not', 'کیا بنا ہے اور کیا نہیں'), () => app.go('about')), tour.length > 0 && item('circle-play', t(W.tour), runTour),
        db && (db.mode === 'browser' || db.me.role === 'lead') && item('history', t('Activity', 'سرگرمی'), () => app.go('activity')),
        db?.mode === 'server' && db.me.role === 'lead' && item('users', 'Team', () => app.go('team')),
        db && (db.mode === 'browser' || db.me.role === 'lead') && item('download', t('Download a backup', 'بیک اپ محفوظ کریں'), () => save(`${ABOUT.key}-backup.json`, JSON.stringify({ app: ABOUT.key, rows: db.all() }, null, 1), 'application/json')),
        db?.load && item('upload', t('Restore a backup', 'بیک اپ واپس لائیں'), restore),
        db?.reset && item('rotate-ccw', t('Start the demo again', 'نمونہ دوبارہ شروع کریں'), () => { db.reset(); app.go('home'); toast(t('The demo is fresh again.', 'نمونہ دوبارہ تیار ہے۔')); }),
        db?.clear && item('trash-2', t('Clear everything', 'سب مٹا دیں'), () => ask(t('Clear everything?', 'سب مٹا دیں؟'), t('This removes every record from this browser. Download a backup first if you may need them.', 'اس براؤزر سے ہر چیز مٹ جائے گی۔'), t('Clear', 'مٹا دیں'), () => { db.clear(); app.refresh(); toast(t('Everything is cleared.', 'سب مٹ گیا۔')); })),
        db?.mode === 'server' && item('log-out', 'Sign out ' + db.me.name, async () => { await db.api('POST', 'logout'); history.replaceState(null, '', location.pathname); location.reload(); })); }, { small: true });
  }
  function restore() {
    const f = h('input', { type: 'file', accept: '.json', onchange: async () => { try { const j = JSON.parse(await f.files[0].text()); if (j.app !== ABOUT.key || !Array.isArray(j.rows) || !j.rows.every((r) => r && typeof r === 'object' && r.id)) throw 0; ask('Restore this backup?', `It holds ${plural(j.rows.length, 'record')} and replaces what is here now.`, 'Restore', () => { db.load(j.rows); app.refresh(); toast('Backup restored.'); }); } catch { toast('That file is not a backup from this tool.'); } } }); f.click();
  }
  function runTour() {
    let i = 0; const hole = h('div', { class: 'hole' }), card = h('div', { class: 'tip', role: 'dialog', 'aria-label': t(W.tour), tabindex: -1 }), end = () => { hole.remove(); card.remove(); removeEventListener('keydown', key); removeEventListener('resize', place); };
    const key = (e) => { if (e.key === 'Escape') end(); if (e.key === 'ArrowRight' && i < tour.length - 1) show(i + 1); if (e.key === 'ArrowLeft' && i) show(i - 1); };
    const place = () => { const e = box.querySelector(tour[i][1]) || box; const r = e.getBoundingClientRect(), p = 8; Object.assign(hole.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + p * 2 + 'px', height: Math.min(r.height, innerHeight * .55) + p * 2 + 'px' });
      const low = Math.min(r.bottom, r.top + innerHeight * .55) + 20, c = card.offsetHeight; card.style.top = Math.max(12, Math.min(innerHeight - c - 12, low + c < innerHeight - 90 ? low : r.top - c - 20 > 12 ? r.top - c - 20 : innerHeight - c - 96)) + 'px'; card.style.left = Math.max(14, Math.min(r.left, innerWidth - card.offsetWidth - 14)) + 'px'; };
    const show = (n) => { i = n; const [v, , x] = tour[i]; app.go(v, null, true); (box.querySelector(tour[i][1]) || box).scrollIntoView({ block: 'center' }); card.replaceChildren(h('p', {}, t(x)), h('div', { class: 'row' }, main(i === tour.length - 1 ? t('Finish', 'ختم') : t('Next', 'آگے'), () => (i === tour.length - 1 ? end() : show(i + 1))), i > 0 && btn(t('Back', 'پیچھے'), () => show(i - 1)), h('small', {}, `${i + 1} / ${tour.length}`), h('button', { type: 'button', class: 'x', 'aria-label': 'Close', onclick: end }, icon('x')))); place(); card.focus(); };
    document.body.append(hole, card); addEventListener('keydown', key); addEventListener('resize', place); show(0);
  }

  document.body.prepend(banner, h('header', { class: 'top noprint' }, h('div', { class: 'wrap' }, brand, bar, tools)), box, h('footer', { class: 'wrap noprint' }, h('p', {}, t('Built by Uzair Ahmad, Pharm.D. An independent proposal, not a company product.'))));
  addEventListener('hashchange', () => { const [v, a] = location.hash.slice(1).split('/'); if (v !== app.at) app.go(v, a); });
  app.start = () => { const [v, a] = location.hash.slice(1).split('/'); app.go(views[v] ? v : 'home', a || null, true); return app; };
  return app;
};
