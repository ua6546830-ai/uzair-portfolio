export const STEPS=['urgent','who','medicine','what','you','check'];
export const URGENT=['breath','swell','faint','rash'];
export const missing=r=>[!r.what&&'what',!r.medicine&&'medicine',!(r.initials||r.age||r.sex)&&'who',!r.contact&&'you'].filter(Boolean);
export const stop=r=>URGENT.some(k=>r[k]==='yes');
export const summary=(r,L)=>[[L.happened,r.what],[L.started,r.started],[L.now,r.now&&L[r.now]],[L.med,r.medicine],[L.batch,r.batch],[L.why,r.why],[L.person,[r.initials,r.age&&`${L.age} ${r.age}`,r.sex&&L[r.sex]].filter(Boolean).join(', ')],[L.others,r.others],[L.from,r.contact]].filter(x=>x[1]).map(([a,b])=>`${a}: ${b}`).join('\n');
export const PARTS=['who','medicine','what','you'];
export const parts=r=>{const m=missing(r);return PARTS.map(k=>[k,!m.includes(k)])};
// Questions a safety officer would still need to ask. Only what is empty, in plain words.
export const followUp=r=>[!r.medicine&&'Which medicine was it?',!r.batch&&'What is the batch number on the pack?',!r.started&&'When did the problem start?',!r.now&&'How is the person now?',!r.why&&'What was the medicine taken for?',!r.others&&'Were any other medicines taken at the same time?',!r.contact&&'How can we reach the person who reported it?'].filter(Boolean);
