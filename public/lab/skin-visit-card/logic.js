export const SRC='https://www.who.int/news-room/fact-sheets/detail/depression';
export const LIFE=[['out','Going out','باہر جانا'],['photo','Photos or video calls','تصویر یا ویڈیو کال'],['study','Study or work','پڑھائی یا کام'],['sleep','Sleep','نیند'],['none','None of these','ان میں سے کچھ نہیں']];
export const missing=r=>['long','tried','want','low'].filter(k=>!r[k]);
// Low mood always goes to the top of the card. The card never names a condition or a treatment.
export const order=r=>r.low==='yes'?['low','want','where','long','tried','life']:['want','where','long','tried','life','low'];
export const life=a=>a.includes('none')?['none']:a;
export const ASK=[['Will the marks go away?','کیا نشان ختم ہو جائیں گے؟'],['How long before I see a change?','فرق کتنے عرصے میں نظر آئے گا؟'],['Does the sun make it worse?','کیا دھوپ سے یہ بڑھتا ہے؟'],['Can anyone catch it from me?','کیا یہ مجھ سے کسی اور کو لگ سکتا ہے؟'],['Which of my creams should I keep using?','میری کون سی کریم جاری رکھنی چاہیے؟']];
export const PARTS=[['face','Face','چہرہ'],['neck','Neck','گردن'],['chest','Chest or back','سینہ یا کمر'],['arms','Arms or hands','بازو یا ہاتھ'],['legs','Legs or feet','ٹانگیں یا پاؤں'],['hair','Scalp','سر کی جلد']];
export const STEPS=['want','where','long','tried','life','low'];
