import{addDays}from'./kit.js';
// Dates from the WHO list of global health days, read on 29 December 2026.
export const SRC='https://www.who.int/campaigns';
export const DAYS=[['01-30','World Neglected Tropical Diseases Day'],['03-24','World TB Day'],['04-07','World Health Day'],['04-25','World Malaria Day'],['05-31','World No Tobacco Day'],['06-14','World Blood Donor Day'],['07-28','World Hepatitis Day'],['08-01','World Breastfeeding Week begins'],['09-17','World Patient Safety Day'],['10-10','World Mental Health Day'],['11-14','World Diabetes Day'],['12-01','World AIDS Day']];
export const STAGES=['idea','written','checked','ready'];
export const plan=y=>DAYS.map(([d,title],i)=>({id:`d${i}`,version:1,date:`${y}-${d}`,title,fact:'',source:'',by:'',stage:'idea'}));
export const writeBy=r=>addDays(r.date,-21),checkBy=r=>addDays(r.date,-10);
export const blocked=(r,to)=>{const n=STAGES.indexOf(to);if(n>=1&&!r.fact)return'Write the one useful fact first.';if(n>=1&&!/^https:\/\//.test(r.source||''))return'Add a link to the source.';if(n>=2&&!r.by)return'Write who checked the fact.';return null};
export const validate=r=>!r.title||!/^\d{4}-\d\d-\d\d$/.test(r.date||'')||!STAGES.includes(r.stage)?'The post needs a day, a title and a stage.':blocked(r,r.stage);
export const late=(r,t)=>r.stage==='idea'?t>writeBy(r)&&t<=r.date:r.stage==='written'?t>checkBy(r)&&t<=r.date:false;
export const next=(rows,t)=>rows.filter(r=>r.date>=t&&r.stage!=='ready').sort((a,b)=>a.date.localeCompare(b.date))[0]||null;
