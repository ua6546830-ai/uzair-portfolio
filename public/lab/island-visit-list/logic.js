import{addDays,daysBetween}from'./dates.js';
export const REASONS=['Blood pressure','Diabetes','Mother and baby','Child vaccine','Wound or dressing','Other'];
const day=/^\d{4}-\d\d-\d\d$/;
export const validate=r=>!r.card?'Write the clinic card number.':!r.name?'Write a name or initials.':!REASONS.includes(r.reason)?'Choose why the person is coming back.':!day.test(r.due||'')?'Choose the date the clinic gave them.':null;
export const group=(r,t)=>!r.due||r.closed?'closed':r.due<t?'missed':r.due===t?'today':daysBetween(t,r.due)<=7?'week':'later';
export const split=(rows,t)=>{const o={missed:[],today:[],week:[],later:[],closed:[]};for(const r of rows)o[group(r,t)].push(r);for(const k in o)o[k].sort((a,b)=>(a.due||'').localeCompare(b.due||''));return o};
export const came=(r,t,next)=>{if(next&&next<=t)throw new Error('The next visit must be after today.');return{...r,visits:[...(r.visits||[]),t],due:next||null,closed:!next,asked:0}};
export const asked=(r,t)=>({...r,asked:(r.asked||0)+1,askedOn:t});
export const late=(r,t)=>Math.max(0,daysBetween(r.due,t));
export const strip=(rows,t,n=14)=>Array.from({length:n},(_,i)=>{const d=addDays(t,i);return[d,rows.filter(r=>r.due===d&&!r.closed).length]});
// Came back in time means: within seven days of the date the clinic gave.
export const back=(rows,t,days=30)=>{const from=addDays(t,-days),v=rows.flatMap(r=>r.log||[]).filter(x=>x.came>=from);const on=v.filter(x=>daysBetween(x.due,x.came)<=7).length;return{came:v.length,on,late:v.length-on,missing:rows.filter(r=>group(r,t)==='missed').length}};
export const record=(r,t,next)=>{const x=came(r,t,next);return{...x,log:[...(r.log||[]),{due:r.due,came:t}]}};
