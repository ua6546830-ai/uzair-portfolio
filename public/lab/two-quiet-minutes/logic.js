export const SRC='https://www.who.int/publications/i/item/9789240003927',DEP='https://www.who.int/news-room/fact-sheets/detail/depression';
export const TOTAL=120,IN=4,OUT=6;
export const breath=s=>{const t=s%(IN+OUT);return t<IN?'in':'out'};
export const left=(start,now)=>Math.max(0,TOTAL-Math.floor((now-start)/1000));
export const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
export const BREAKS={breathe:['Breathe slowly','آہستہ سانس لیں'],notice:['Look around you','اپنے اردگرد دیکھیں'],write:['Write one worry down','ایک پریشانی لکھیں']};
export const NOTICE=[['Name three things you can see.','تین چیزیں بتائیں جو آپ دیکھ سکتے ہیں۔'],['Name two things you can hear.','دو آوازیں بتائیں جو آپ سن سکتے ہیں۔'],['Feel both feet on the floor.','دونوں پاؤں زمین پر محسوس کریں۔'],['Let your shoulders drop.','کندھے ڈھیلے چھوڑ دیں۔']];
export const step=s=>NOTICE[Math.min(NOTICE.length-1,Math.floor(s/(TOTAL/NOTICE.length)))];
