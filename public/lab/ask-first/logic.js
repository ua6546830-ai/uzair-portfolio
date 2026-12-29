export const SRC='https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance';
export const MSG={share:{en:['Antibiotics are not sweets.','Do not share them.'],ur:['اینٹی بائیوٹک ٹافی نہیں ہے۔','کسی کے ساتھ نہ بانٹیں۔']},left:{en:['Some left from last time?','Do not take them. Ask first.'],ur:['پچھلی بار کی دوا بچی ہے؟','خود سے نہ لیں۔ پہلے پوچھیں۔']},stop:{en:['Feeling better?','Ask before you stop.'],ur:['طبیعت بہتر ہے؟','دوا بند کرنے سے پہلے پوچھیں۔']}};
export const CLIP=[['0 to 3 seconds','A hand offers a strip of tablets like a pack of sweets.'],['3 to 8 seconds','The friend pushes it back and says: "These were given to you, for your illness."'],['8 to 13 seconds','Both walk to the pharmacy counter and ask.'],['13 to 15 seconds','End card with the poster line.']];
export const clean=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,60);
export const brand=s=>/\b\d+\s?(mg|ml)\b|®|™/i.test(s||'');
