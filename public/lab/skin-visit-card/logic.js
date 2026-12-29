export const SRC='https://www.who.int/news-room/fact-sheets/detail/depression';
export const LIFE=[['out','Going out','باہر جانا'],['photo','Photos or video calls','تصویر یا ویڈیو کال'],['study','Study or work','پڑھائی یا کام'],['sleep','Sleep','نیند'],['none','None of these','ان میں سے کچھ نہیں']];
export const missing=r=>['long','tried','want','low'].filter(k=>!r[k]);
// Low mood always goes to the top of the card. The card never names a condition or a treatment.
export const order=r=>r.low==='yes'?['low','want','long','tried','life']:['want','long','tried','life','low'];
export const life=a=>a.includes('none')?['none']:a;
