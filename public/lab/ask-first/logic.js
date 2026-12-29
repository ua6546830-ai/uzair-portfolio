export const SRC='https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance';
export const MSG={share:{en:['Antibiotics are not sweets.','Do not share them.'],ur:['اینٹی بائیوٹک ٹافی نہیں ہے۔','کسی کے ساتھ نہ بانٹیں۔']},left:{en:['Some left from last time?','Do not take them. Ask first.'],ur:['پچھلی بار کی دوا بچی ہے؟','خود سے نہ لیں۔ پہلے پوچھیں۔']},stop:{en:['Feeling better?','Ask before you stop.'],ur:['طبیعت بہتر ہے؟','دوا بند کرنے سے پہلے پوچھیں۔']}};
export const CLIP=[['0 to 3 seconds','A hand offers a strip of tablets like a pack of sweets.'],['3 to 8 seconds','The friend pushes it back and says: "These were given to you, for your illness."'],['8 to 13 seconds','Both walk to the pharmacy counter and ask.'],['13 to 15 seconds','End card with the poster line.']];
export const clean=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,60);
export const brand=s=>/\b\d+\s?(mg|ml)\b|®|™/i.test(s||'');
export const SIZES={a4:['A4 poster',1240,1754],square:['Square post',1080,1080],story:['Phone story',1080,1920]};
export const COUNTER=[
{he:'My cousin had the same cough. Give me the strip she took.',best:2,say:['Sure, here you go.','No. Next, please.','Those were given for her illness. Let me ask the pharmacist to talk to you.'],why:'You explained the reason, and you gave the person someone to talk to.'},
{he:'I have four capsules left from last year. Can I start them?',best:0,say:['Please do not start them. A doctor should see you first.','Yes, better than nothing.','Buy six more and you have a full pack.'],why:'Leftover medicine was chosen for a different illness on a different day.'},
{he:'I feel better. I will stop today.',best:1,say:['Good, save the rest for next time.','Please call the doctor who gave them before you stop.','You must finish it, whatever happens.'],why:'The person who prescribed it decides when to stop. You sent the question to the right place.'},
{he:'It is a cold. I want an antibiotic to be safe.',best:2,say:['Which one would you like?','Colds are not real illnesses.','Antibiotics do not work on viruses, and most colds come from viruses. Let us ask the pharmacist what would help.'],why:'You gave one true fact and offered help. Nobody left with nothing.'}];
export const marks=a=>COUNTER.filter((c,i)=>a[i]===c.best).length;
