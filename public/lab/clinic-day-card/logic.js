import{addDays,daysBetween}from'./dates.js';
export const valid=(r,t)=>!r.date?'date':r.date<t?'past':!r.place?'place':!r.phone?'phone':null;
export const countdown=(d,t)=>daysBetween(t,d);
const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/\r?\n/g,'\\n'),c=d=>d.replaceAll('-','');
// The file says "Clinic visit" only, so a shared phone does not show why.
export const ics=(r,stamp)=>['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//clinic-day-card//EN','BEGIN:VEVENT','UID:'+c(r.date)+'-visit@clinic-day-card','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+c(r.date),'DTEND;VALUE=DATE:'+c(addDays(r.date,1)),'SUMMARY:Clinic visit','LOCATION:'+esc(r.place),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Clinic visit','TRIGGER:-P2D','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
export const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
export const packed=r=>lines(r.bring).filter(x=>(r.done||[]).includes(x)).length;
// Closing a visit keeps a short diary line and empties the card for the next date.
export const finish=(r,t,told)=>({...r,date:'',done:[],questions:'',past:[{date:t,told:String(told||'').slice(0,300)},...(r.past||[])].slice(0,24)});
