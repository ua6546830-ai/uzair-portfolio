export const SRC='https://www.who.int/news-room/fact-sheets/detail/diabetes';
export const Q=[['family','Does a parent, brother or sister have diabetes?','کیا والدین، بہن یا بھائی میں سے کسی کو شوگر ہے؟'],['weight','Has a doctor said your weight is too high?','کیا ڈاکٹر نے کہا ہے کہ آپ کا وزن زیادہ ہے؟'],['move','Do you sit for most of the day?','کیا آپ دن کا زیادہ حصہ بیٹھ کر گزارتے ہیں؟'],['signs','Are you often very thirsty, very tired, or passing more urine than usual?','کیا اکثر بہت پیاس یا تھکن رہتی ہے، یا معمول سے زیادہ پیشاب آتا ہے؟'],['test','Has it been more than a year since your last blood sugar test, or have you never had one?','کیا شوگر کا ٹیسٹ ہوئے ایک سال سے زیادہ ہو گیا ہے، یا کبھی ہوا ہی نہیں؟']];
// There is no score. A "yes" means ask, and no answer ever means "you are safe".
export const advice=a=>Q.some(([k])=>a[k]==null)?'open':a.signs==='yes'?'soon':Q.some(([k])=>a[k]==='yes')?'ask':'keep';
export const SEATS=8;
// The table only ever learns what each person agreed to show.
export const shown=p=>p.show&&advice(p.a)!=='open'?advice(p.a):null;
export const toBook=people=>people.filter(p=>['ask','soon'].includes(shown(p)));
