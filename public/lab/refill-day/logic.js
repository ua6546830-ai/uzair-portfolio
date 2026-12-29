import{addDays,daysBetween}from'./dates.js';export const NOTICE=2;
const num=v=>Number(v);
export const validate=r=>!r.name?'Write a name or initials.':!/^0\d{9,10}$/.test(String(r.phone||'').replace(/[\s-]/g,''))?'Write a phone number that starts with 0.':!(num(r.count)>0)?'Write how many tablets the customer took home.':!(num(r.perday)>0&&num(r.perday)<=20)?'Write how many tablets the prescription says to take in one day.':!/^\d{4}-\d\d-\d\d$/.test(r.start||'')?'Choose the day they bought it.':r.consent!=='yes'?'Only add customers who agreed to be called.':null;
export const lastDay=r=>addDays(r.start,Math.floor(num(r.count)/num(r.perday))-1);
export const callOn=r=>r.retry||addDays(lastDay(r),-NOTICE);
export const queue=(rows,t)=>rows.filter(r=>r.status==='active'&&callOn(r)<=t).sort((a,b)=>lastDay(a).localeCompare(lastDay(b)));
export const left=(r,t)=>daysBetween(t,lastDay(r))+1;
export const after=(r,k,t,count)=>k==='refilled'?{...r,start:addDays(lastDay(r),1)>t?addDays(lastDay(r),1):t,count:count||r.count,retry:null,tries:0}:k==='noanswer'?{...r,tries:(r.tries||0)+1,retry:(r.tries||0)>=2?null:addDays(t,1),status:(r.tries||0)>=2?'pharmacist':'active'}:k==='stopped'?{...r,status:'pharmacist',note:'The customer says the medicine was stopped or changed. Check with them.'}:{...r,status:'left'};
export const ahead=(rows,t,n=7)=>Array.from({length:n},(_,i)=>{const d=addDays(t,i);return[d,rows.filter(r=>r.status==='active'&&(i?callOn(r)===d:callOn(r)<=d)).length]});
// In time means the new pack was recorded on or before the last tablet's day.
export const note=(r,t)=>({day:t,intime:t<=lastDay(r)});
export const score=(rows,t,days=30)=>{const x=rows.flatMap(r=>r.refills||[]).filter(e=>e.day>=addDays(t,-days));return{all:x.length,intime:x.filter(e=>e.intime).length}};
