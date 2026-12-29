import{addDays}from'./dates.js';
// WHO, Hypertension fact sheet, 25 September 2025: diagnosis needs 140/90 or more on two different days.
// The same page says to seek care immediately for symptoms with a very high reading (usually 180/120 or higher).
export const LIMITS={high:[140,90],very:[180,120]};
export const level=(s,d)=>s>=LIMITS.very[0]||d>=LIMITS.very[1]?'very':s>=LIMITS.high[0]||d>=LIMITS.high[1]?'high':'below';
export const DONE=['seen','refused','wrong'],MAX_TRIES=3;
export const validate=r=>{const s=+r.sys,d=+r.dia;
  if(!r.name)return'Write a name or initials.';if(!/^0\d{9,10}$/.test(String(r.phone||'').replace(/[\s-]/g,'')))return'Write a phone number that starts with 0.';
  if(!(s>=60&&s<=300)||!(d>=30&&d<=200)||d>=s)return'Check the reading. The first number is the larger one.';
  if(!/^\d{4}-\d\d-\d\d$/.test(r.camp||''))return'Choose the camp date.';if(r.consent!=='yes')return'Only add people who agreed to be called.';return null};
export const fresh=r=>({...r,status:'open',tries:0,due:level(+r.sys,+r.dia)==='very'?r.camp:addDays(r.camp,1)});
export const after=(r,result,day,visit)=>{const tries=r.tries+1;
  if(result==='noanswer')return{...r,tries,status:tries>=MAX_TRIES?'lead':'open',due:addDays(day,1),last:day};
  if(result==='booked'){if(!visit||visit<day)throw new Error('Choose a visit date from today onwards.');return{...r,tries,status:'booked',visit,due:addDays(visit,1),last:day}}
  return{...r,tries,status:result,due:null,last:day}};
export const queue=(rows,day)=>rows.filter(r=>r.due&&r.due<=day&&!DONE.includes(r.status)&&level(+r.sys,+r.dia)!=='below').sort((a,b)=>(level(+b.sys,+b.dia)==='very')-(level(+a.sys,+a.dia)==='very')||a.due.localeCompare(b.due)||b.sys-a.sys);
export const totals=rows=>{const high=rows.filter(r=>level(+r.sys,+r.dia)!=='below');return{checked:rows.length,high:high.length,spoken:high.filter(r=>['booked','seen','refused'].includes(r.status)).length,seen:high.filter(r=>r.status==='seen').length}};
export const NOW=['chest pain','trouble breathing','a severe headache','confusion','trouble seeing'];
export const urgent=(r,day)=>({...r,status:'urgent',due:day,last:day});
// one line per person: name, phone, first number, second number, camp date, agreed (yes)
export const readList=(lines,day)=>{const ok=[],bad=[];lines.forEach((c,i)=>{if(!i&&/name/i.test(c[0]))return;const r={name:c[0],phone:c[1],sys:c[2],dia:c[3],camp:c[4]||day,consent:/^(y|yes)$/i.test(c[5]||'')?'yes':''},b=validate(r);b?bad.push([i+1,b]):ok.push(fresh(r))});return{ok,bad}};
export const funnel=(rows,camp)=>{const x=rows.filter(r=>!camp||r.camp===camp),t=totals(x),high=x.filter(r=>level(+r.sys,+r.dia)!=='below');return{...t,reached:high.filter(r=>['booked','seen'].includes(r.status)).length,lost:high.filter(r=>['wrong','refused'].includes(r.status)).length}};
export const camps=rows=>[...new Set(rows.map(r=>r.camp))].sort().reverse();
