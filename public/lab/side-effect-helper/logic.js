export const STEPS=['urgent','who','medicine','what','you','check'];
export const URGENT=['breath','swell','faint','rash'];
export const missing=r=>[!r.what&&'what',!r.medicine&&'medicine',!(r.initials||r.age||r.sex)&&'who',!r.contact&&'you'].filter(Boolean);
export const stop=r=>URGENT.some(k=>r[k]==='yes');
export const summary=(r,L)=>[[L.happened,r.what],[L.started,r.started],[L.now,r.now&&L[r.now]],[L.med,r.medicine],[L.batch,r.batch],[L.why,r.why],[L.person,[r.initials,r.age&&`${L.age} ${r.age}`,r.sex&&L[r.sex]].filter(Boolean).join(', ')],[L.others,r.others],[L.from,r.contact]].filter(x=>x[1]).map(([a,b])=>`${a}: ${b}`).join('\n');
