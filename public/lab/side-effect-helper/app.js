import { h, icon, shell, head, panel, row, list, tag, btn, main, note, empty, field, check, pick, form, copy, save, steps, ring } from './kit.js';
import { STEPS, URGENT, stop, summary, parts, followUp } from './logic.js';
import { W } from './words.js';

let app, at = 0, r = {};
const L = () => W[app.lang], F = (id, label, o = {}) => field(id, label, { value: r[id] ?? '', ...o });
const sample = { initials: 'S.A.', age: '46', sex: 'female', medicine: 'Medicine Blue', batch: '', why: 'joint pain', others: 'none', what: 'My arms itched all night and I could not sleep.', started: 'last Tuesday, two hours after the first tablet', now: 'better', contact: '0300 0000000' };

const body = {
  urgent: (l) => [URGENT.map((k) => check(k, l[k], r[k] === 'yes', (e) => { r[k] = e.target.checked ? 'yes' : ''; app.refresh(); })), stop(r) && note('bad', h('p', {}, l.stopnow))],
  who: (l) => [h('div', { class: 'grid' }, F('initials', l.initials), F('age', l.age, { type: 'number', min: 0, max: 120, inputmode: 'numeric' })), pick('sex', l.sex, [['female', l.female], ['male', l.male]], r.sex)],
  medicine: (l) => [F('medicine', l.medname), F('batch', l.batch, { hint: l.batchh }), h('div', { class: 'grid' }, F('why', l.why), F('others', l.others))],
  what: (l) => [F('what', l.t.what, { area: true, hint: l.whath, rows: 5 }), F('started', l.started), pick('now', l.now, [['better', l.better], ['same', l.same], ['worse', l.worse]], r.now)],
  you: (l) => [F('contact', l.contact, { hint: l.contacth })],
};
const write = () => {
  const l = L(), k = STEPS[at];
  if (k === 'check') return ready();
  return [h('div', { class: 'talk' }, steps(at, STEPS.length - 1, app.t(`Step ${at + 1} of ${STEPS.length - 1}`, `${at + 1} / ${STEPS.length - 1}`)), h('div', { class: 'bubble' }, h('h1', { tabindex: -1 }, l.t[k])),
    form(body[k](l), l.next, (f) => { Object.assign(r, f); at++; app.go('write'); }, { class: 'answer', extra: at > 0 && btn(l.back, () => { at--; app.go('write'); }) }))];
};
function ready() {
  const l = L(), p = parts(r), n = p.filter((x) => x[1]).length, text = summary(r, l);
  return [head(l.t.check, l.nothing), stop(r) && note('bad', h('p', {}, l.stopnow)),
    h('div', { class: 'side flip' }, h('article', { class: 'sheet' }, text ? text.split('\n').map((x) => { const i = x.indexOf(': '); return h('section', {}, h('h3', {}, x.slice(0, i)), h('p', { class: x.startsWith(l.happened) ? 'lead' : '' }, h('bdi', {}, x.slice(i + 2)))); }) : h('p', {}, app.t('Nothing written yet.', 'ابھی کچھ نہیں لکھا گیا۔'))),
      h('aside', { class: 'noprint' }, panel(null, h('div', { class: 'row', style: 'gap:20px;margin-bottom:10px' }, ring(n, 4, 'parts ready'), h('h3', { style: 'flex:1' }, n === 4 ? app.t('All four parts are here', 'چاروں باتیں موجود ہیں') : l.miss)), list(p.map(([k, ok]) => row({ mark: ok ? '✓' : '!', tone: ok ? 'ok' : 'bad', title: l.t[k], onopen: () => { at = STEPS.indexOf(k); app.go('write'); } })))),
        h('div', { class: 'row' }, main(l.copy, () => copy(text, app.t('Copied.', 'کاپی ہو گئی۔')), { icon: 'copy', disabled: !text }), btn(l.print, () => print(), { icon: 'printer' }), btn(app.t('Save as a file', 'فائل محفوظ کریں'), () => save('side-effect-report.txt', text, 'text/plain'), { icon: 'download' })), h('p', { style: 'margin-top:16px' }, l.dont), btn(l.again, () => { r = {}; at = 0; app.go('write'); }, { class: 'link' }))) ];
}
const team = () => {
  const en = W.en, x = Object.keys(r).some((k) => r[k]) ? r : null;
  return h('div', { lang: 'en', dir: 'ltr' }, head('What the safety team sees', 'The same report, sorted for a drug safety officer. This is a picture of the idea. No report is sent.', !x && main('Fill in an example', () => { r = { ...sample }; app.refresh(); })),
    x ? [h('div', { class: 'row', style: 'margin-bottom:18px' }, stop(x) ? tag('Urgent sign reported', 'bad') : tag('No urgent sign reported', 'ok'), tag(`${parts(x).filter((y) => y[1]).length} of 4 basic parts`)), h('div', { class: 'two' }, panel('In the person’s own words', h('blockquote', { dir: 'auto' }, x.what || 'Not written yet.'), h('p', { class: 'sub' }, 'The officer never edits this box.')), panel('Still to ask', followUp(x).length ? list(followUp(x).map((q) => row({ mark: '?', title: q }))) : h('p', {}, 'Nothing. The report is complete.'))), panel('The rest of the report', h('dl', { class: 'facts' }, summary({ ...x, what: '' }, en).split('\n').filter(Boolean).map((y) => { const i = y.indexOf(': '); return [h('dt', {}, y.slice(0, i)), h('dd', { dir: 'auto' }, y.slice(i + 2))]; })))]
      : panel(null, empty('inbox', 'No report yet', 'Write one, or fill in the made-up example.')));
};
const send = () => [head(app.t('Where to send it', 'رپورٹ کہاں دیں'), app.t('Any one of these is fine.', 'ان میں سے کوئی بھی ٹھیک ہے۔')), h('div', { class: 'roles', style: 'margin-top:0' }, h('ul', {}, [['landmark', 'The national centre', 'قومی مرکز', 'DRAP takes reports from patients. Its page explains how.', 'ڈریپ مریضوں سے رپورٹ لیتا ہے۔ اس کے صفحے پر طریقہ لکھا ہے۔', 'https://www.dra.gov.pk/safety-information/safety-communication/how-to-report-adrs'], ['factory', 'The company', 'کمپنی', 'The company’s name and phone are on the pack.', 'کمپنی کا نام اور فون پیکٹ پر لکھا ہوتا ہے۔'], ['pill-bottle', 'Your pharmacist or doctor', 'فارماسسٹ یا ڈاکٹر', 'Show them the printed page. They can help you send it.', 'انہیں پرنٹ کیا ہوا صفحہ دکھائیں۔ وہ بھیجنے میں مدد کر سکتے ہیں۔']].map(([i, a, ua, b, ub, u]) => h('li', {}, icon(i, 28), h('h3', {}, app.t(a, ua)), h('p', {}, app.t(b, ub)), u && h('a', { class: 'btn', style: 'margin-top:14px', href: u, rel: 'noopener' }, app.t('Open the DRAP page', 'ڈریپ کا صفحہ کھولیں')))))), note('', h('p', {}, L().dont))];

app = shell({ name: 'Say It Your Way', mark: 'message-circle', ur: true, lang: 'en', demo: ['Prototype. Nothing you type leaves this phone.', 'نمونہ۔ آپ جو لکھیں گے وہ اسی فون میں رہے گا۔ اردو ابھی مسودہ ہے۔'],
  home: { title: ['Say it in your own words.', 'اپنے لفظوں میں بتائیں۔'], lead: ['A medicine made you feel unwell? Answer five short questions in Urdu or English, and get one clear page for the safety team.', 'دوا سے طبیعت خراب ہوئی؟ پانچ آسان سوالوں کے جواب دیں اور ٹیم کے لیے ایک صاف صفحہ حاصل کریں۔'], start: 'write', cta: ['Tell us what happened', 'بتائیں کیا ہوا'],
    live: () => [h('b', { dir: 'auto' }, app.t('“My arms itched all night.”', '”ساری رات بازوؤں میں خارش رہی۔“')), h('span', {}, app.t('Your exact words stay on the report.', 'رپورٹ میں آپ کے اپنے لفظ رہتے ہیں۔'))],
    roles: [['user', ['Patient or family', 'مریض یا گھر والے'], ['Answers one question at a time.', 'ایک وقت میں ایک سوال کا جواب دیتے ہیں۔'], 'write'], ['store', ['Pharmacy counter', 'فارمیسی کاؤنٹر'], ['Fills it in with the customer and prints it.', 'گاہک کے ساتھ بھر کر پرنٹ کرتا ہے۔'], 'send'], ['shield-check', ['Drug safety officer', 'ڈرگ سیفٹی افسر'], ['Gets the four basic parts, and a list of what to ask next.', 'چار ضروری باتیں اور اگلے سوالوں کی فہرست ملتی ہے۔'], 'team']],
    how: [['Say first if something is urgent. The page tells you to get help now.', 'پہلے بتائیں کہ کوئی ہنگامی علامت تو نہیں۔'], ['Tell us who, which medicine, and what happened.', 'بتائیں: کون، کون سی دوا، اور کیا ہوا۔'], ['Copy or print the page and give it to someone who can act.', 'صفحہ کاپی یا پرنٹ کر کے متعلقہ فرد کو دیں۔']] },
  nav: [{ id: 'write', label: ['Report', 'رپورٹ'], icon: 'message-circle', view: write }, { id: 'send', label: ['Where to send it', 'کہاں دیں'], icon: 'send', view: send }, { id: 'team', label: ['Safety team view', 'ٹیم کا صفحہ'], icon: 'shield-check', view: team }],
  tour: [['write', '.bubble', ['One question at a time, like a conversation.', 'ایک وقت میں ایک سوال، بات چیت کی طرح۔']], ['write', '.answer', ['Urgent signs come first. Tick one and the page says to get help now.', 'ہنگامی علامات سب سے پہلے۔']], ['team', '.head', ['The officer sees the same words, plus what is still missing.', 'افسر وہی الفاظ دیکھتا ہے، اور یہ بھی کہ کیا باقی ہے۔']]],
});
app.start();
