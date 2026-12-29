import{daysBetween}from'./kit.js';
export const KINDS=['Pharmacy','Clinic','Hospital','Charity or camp','Other'],STALE=90;
export const NEEDS=[['free','Free check'],['evening','Open after 6 pm'],['women','Female staff'],['steps','No stairs']];
export const validate=r=>!r.name?'Write the name of the place.':!r.area?'Write the area.':!KINDS.includes(r.kind)?'Choose the kind of place.':!/^\d{4}-\d\d-\d\d$/.test(r.seen||'')?'Write the day someone checked this.':null;
export const stale=(r,t)=>daysBetween(r.seen,t)>STALE;
export const areas=rows=>[...new Set(rows.map(r=>r.area))].sort();
export const gaps=(rows,t)=>areas(rows).map(a=>{const p=rows.filter(r=>r.area===a),live=p.filter(r=>!stale(r,t));return{area:a,places:live.length,old:p.length-live.length,missing:NEEDS.filter(([k])=>!live.some(r=>r[k]==='yes')).map(x=>x[1])}}).sort((a,b)=>b.missing.length-a.missing.length||a.places-b.places);
export const match=(rows,f,t)=>rows.filter(r=>!stale(r,t)&&(!f.area||r.area===f.area)&&NEEDS.every(([k])=>!f[k]||r[k]==='yes'));
