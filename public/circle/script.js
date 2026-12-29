// The easy call script: one page for the caller, made to be printed.
const LINES = [
  ["Check who it is", "Hello. Is this [first name]?", "السلام علیکم۔ کیا میری بات [نام] سے ہو رہی ہے؟"],
  ["Ask if they can talk", "This is the health centre, about your appointment. Is this a good time to talk?", "یہ کال ہیلتھ سینٹر سے ہے، آپ کی اپائنٹمنٹ کے بارے میں۔ کیا ابھی بات ہو سکتی ہے؟"],
  ["Ask why, then listen", "What makes it hard for you to come?", "آپ کو آنے میں کیا مشکل ہے؟"],
  ["Book one day", "Which day would be easiest for you?", "آپ کے لیے کون سا دن آسان رہے گا؟"],
  ["Repeat it and say thank you", "So we will see you on [day], in the [time]. Thank you.", "ٹھیک ہے، آپ [دن] کو [وقت] آئیں گے۔ شکریہ۔"],
];
const IFS = [
  ["Someone else answers", "Thank you. We will call again another time.", "شکریہ۔ ہم کسی اور وقت دوبارہ کال کریں گے۔"],
  ["They ask a medical question", "That is a question for the doctor. I will ask the doctor to call you.", "یہ سوال ڈاکٹر کے لیے ہے۔ ڈاکٹر آپ کو کال کریں گے۔"],
  ["They are busy", "No problem. When should we call you?", "کوئی بات نہیں۔ ہم آپ کو کب کال کریں؟"],
  ["They say do not call", "All right. We will not call you again.", "ٹھیک ہے۔ ہم آپ کو دوبارہ کال نہیں کریں گے۔"],
];
const ur = (t) => `<p class="ur" lang="ur" dir="rtl">${t}</p>`;
export const html = () => `<div class="page sheet script"><div class="top"><div><h1 tabindex="-1">Easy call script</h1><p class="hint">Five short lines. Speak slowly, and wait for the answer.</p></div><button class="solid noprint" data-do="print">Print this page</button></div>
<ol class="lines">${LINES.map(([h, e, u]) => `<li><h2>${h}</h2><p class="en">${e}</p>${ur(u)}</li>`).join("")}</ol>
<div class="ifs">${IFS.map(([h, e, u]) => `<div><h3>${h}</h3><p>${e}</p>${ur(u)}</div>`).join("")}</div>
<div class="never"><h2>Never</h2><p>Never name the illness or the test to anyone else. Never give advice about medicine or doses. Never blame the person for missing a visit.</p></div></div>`;
