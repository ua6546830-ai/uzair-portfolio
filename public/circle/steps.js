// The words of the patient guide. Every line is [Urdu, English]. Medical lines follow the WHO hepatitis C fact sheet.
// answers: [words, where it goes]. at: which of the five steps. end: nothing left to press.
export const STEPS = {
  first: { at: 0, title: ["پہلا ٹیسٹ", "The first blood test"], text: ["یہ ٹیسٹ بتاتا ہے کہ وائرس کبھی آپ کے جسم میں آیا یا نہیں۔ نتیجہ کیا آیا؟", "It shows if the virus has ever been in your body. What was the result?"], answers: [[["مثبت", "Positive"], "second"], [["منفی", "Negative"], "clear"], [["ابھی ٹیسٹ نہیں ہوا", "Not tested yet"], "test"]] },
  test: { at: 0, title: ["ٹیسٹ کروائیں", "Get tested"], text: ["قریبی سرکاری اسپتال یا مرکزِ صحت سے پوچھیں کہ یہ ٹیسٹ کہاں ہوتا ہے۔", "Ask your nearest government hospital or health centre where to get this test."], answers: [[["ٹیسٹ ہو گیا", "I have been tested"], "first"]] },
  clear: { at: 0, end: 1, title: ["غالباً آپ کو یہ وائرس نہیں", "You probably do not have it"], text: ["اگر حال ہی میں استعمال شدہ سوئی لگی ہو یا کسی کا خون لگا ہو تو ڈاکٹر کو بتائیں۔ دوبارہ ٹیسٹ کی ضرورت ہو سکتی ہے۔", "If you recently had contact with a used needle or someone's blood, tell a doctor. You may need another test."] },
  second: { at: 1, title: ["دوسرا ٹیسٹ (PCR)", "The second test (PCR)"], text: ["پہلا ٹیسٹ کافی نہیں۔ کچھ لوگوں میں وائرس خود ختم ہو جاتا ہے۔ یہ ٹیسٹ بتاتا ہے کہ وائرس ابھی موجود ہے یا نہیں۔", "The first test is not enough. In some people the virus goes away by itself. This test shows if it is still there."], answers: [[["وائرس موجود ہے", "The virus is there"], "start"], [["وائرس نہیں ملا", "No virus found"], "gone"], [["ابھی نہیں ہوا", "Not done yet"], "ask"]] },
  ask: { at: 1, title: ["یہ ٹیسٹ ضرور کروائیں", "Please get this test"], text: ["جہاں پہلا ٹیسٹ ہوا تھا، وہیں پوچھیں: میرا PCR ٹیسٹ کب اور کہاں ہوگا؟", "Ask where you had the first test: when and where is my PCR test?"], answers: [[["نتیجہ آ گیا", "I have the result"], "second"]] },
  gone: { at: 1, end: 1, title: ["ابھی وائرس نہیں ملا", "No virus found now"], text: ["یہ رپورٹ ایک بار ڈاکٹر کو ضرور دکھائیں۔", "Show this report to a doctor once."] },
  start: { at: 2, title: ["علاج شروع کریں", "Start treatment"], text: ["طبیعت ٹھیک لگے تب بھی مرکز جائیں۔ یہ وائرس خاموشی سے جگر کو نقصان پہنچا سکتا ہے۔ ڈاکٹر کو اپنی سب دوائیں، حمل اور ہیپاٹائٹس بی کے بارے میں بتائیں۔", "Go to the clinic even if you feel well. The virus can harm the liver quietly. Tell the doctor about all your medicines, pregnancy and hepatitis B."], answers: [[["دوا شروع ہو گئی", "I have started"], "take"], [["میرے لیے جانا مشکل ہے", "It is hard for me to go"], "hard"]] },
  hard: { at: 2, title: ["مرکز سے کال منگوائیں", "Ask the clinic to call you"], help: 1, text: ["مرکز آپ کو کال کرے گا اور آسان دن طے کرے گا۔ مشکل کیا ہے؟", "The clinic will call you and agree an easier day. What makes it hard?"] },
  take: { at: 3, title: ["دوا پوری کریں", "Finish your medicine"], text: ["ڈاکٹر کے کہنے کے مطابق لیں۔ طبیعت ٹھیک لگے تب بھی خود سے بند نہ کریں۔ دوا چھوٹ جائے یا کوئی تکلیف ہو تو ڈاکٹر یا فارماسسٹ سے پوچھیں۔", "Take it the way your doctor said. Do not stop by yourself, even if you feel well. If you miss some or feel unwell, ask a doctor or pharmacist."], answers: [[["دوا پوری ہو گئی", "I have finished"], "cure"]] },
  cure: { at: 4, date: 1, title: ["آخری ٹیسٹ", "The last test"], text: ["یہ ٹیسٹ عام طور پر دوا ختم ہونے کے 12 ہفتے بعد ہوتا ہے۔ آپ کی دوا کب ختم ہوئی؟", "It is usually done 12 weeks after the medicine ends. When did yours end?"], answers: [[["وائرس نہیں ملا", "No virus found"], "done"], [["وائرس موجود ہے", "The virus is there"], "again"]] },
  done: { at: 5, end: 1, title: ["دائرہ پورا ہو گیا", "The circle is complete"], text: ["رپورٹ ڈاکٹر کو دکھائیں اور پوچھیں کہ کیا جگر کا کوئی اور ٹیسٹ چاہیے۔ وائرس دوبارہ لگ سکتا ہے، اس لیے ہمیشہ نئی سرنج مانگیں۔", "Show the report to your doctor and ask if your liver needs more checks. You can catch the virus again, so always ask for a new syringe."] },
  again: { at: 4, end: 1, title: ["ہمت نہ ہاریں", "Do not lose hope"], text: ["ڈاکٹر کے پاس واپس جائیں۔ دوسرا علاج ہو سکتا ہے۔", "Go back to your doctor. Another treatment may be possible."] },
};
export const NAMES = [["پہلا ٹیسٹ", "First test"], ["دوسرا ٹیسٹ", "Second test"], ["علاج شروع", "Start"], ["دوا پوری", "Finish"], ["آخری ٹیسٹ", "Last test"]];
export const FAQ = [
  [["کیا ہاتھ ملانے یا ساتھ کھانے سے لگتا ہے؟", "Can I catch it by shaking hands or eating together?"], ["نہیں۔ یہ خون سے پھیلتا ہے، جیسے استعمال شدہ سوئی سے۔", "No. It spreads through blood, for example from a used needle."]],
  [["طبیعت ٹھیک ہے، پھر علاج کیوں؟", "I feel well. Why get treated?"], ["زیادہ تر لوگوں کو شروع میں کچھ محسوس نہیں ہوتا، لیکن برسوں بعد جگر خراب ہو سکتا ہے۔", "Most people feel nothing at first, but the liver can be harmed years later."]],
  [["کیا یہ ٹھیک ہو جاتا ہے؟", "Can it be cured?"], ["جی ہاں۔ دوا سے 100 میں سے 95 سے زیادہ لوگ ٹھیک ہو سکتے ہیں۔", "Yes. Medicine can cure more than 95 in 100 people."]],
  [["کیا اس کی ویکسین ہے؟", "Is there a vaccine?"], ["نہیں۔ نئی سرنج اور صاف اوزار ہی بچاؤ ہیں۔", "No. New syringes and clean tools are the protection."]],
  [["کیا ماں بچے کو دودھ پلا سکتی ہے؟", "Can a mother breastfeed?"], ["یہ وائرس ماں کے دودھ سے نہیں پھیلتا۔ دوا کے دوران ڈاکٹر سے پوچھیں۔", "The virus does not spread through breast milk. During treatment, ask your doctor."]],
];
export const DATES = [["t1", ["پہلا ٹیسٹ", "First test"]], ["t2", ["دوسرا ٹیسٹ", "Second test"]], ["visit", ["ڈاکٹر سے ملاقات", "Doctor's visit"]], ["end", ["دوا ختم ہوئی", "Medicine finished"]], ["t3", ["آخری ٹیسٹ", "Last test"]]];
// 12 weeks after the last day of medicine
export const lastTest = (day) => { const [y, m, d] = day.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d + 84)); return t.toISOString().slice(0, 10); };
export const WHY = { work: ["کام سے چھٹی نہیں ملتی", "I cannot miss work"], travel: ["سفر مشکل یا مہنگا ہے", "Travel is hard or costly"], fear: ["ڈر لگتا ہے", "I am afraid"], family: ["گھر یا رازداری کی بات", "Family or privacy"], other: ["کوئی اور وجہ", "Another reason"] };
export const WHEN = { Morning: ["صبح", "Morning"], Afternoon: ["دوپہر", "Afternoon"], Evening: ["شام", "Evening"] };
export const ICONS = [
  '<path d="M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12z"/>',
  '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6M10 7v6M7 10h6"/>',
  '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8M12 15v4M10 17h4"/>',
  '<path d="M6 14l8-8a4 4 0 0 1 6 6l-8 8a4 4 0 0 1-6-6zM10 10l6 6"/>',
  '<path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M8 15l3 3 5-5"/>',
];
