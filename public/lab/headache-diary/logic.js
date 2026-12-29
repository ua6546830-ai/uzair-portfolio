export const SRC='https://www.who.int/news-room/fact-sheets/detail/headache-disorders',CVD='https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)';
export const BAD=['mild','medium','severe'];
export const validate=(r,today)=>!/^\d{4}-\d\d-\d\d$/.test(r.date||'')||r.date>today?'date':!(Number(r.hours)>0&&Number(r.hours)<=24)?'hours':!BAD.includes(r.bad)?'bad':!['yes','no'].includes(r.med)?'med':null;
// It counts. It never names a type of headache and never says what to take.
export const month=(rows,m)=>{const x=rows.filter(r=>r.date.startsWith(m)).sort((a,b)=>a.date.localeCompare(b.date)),d=f=>new Set(x.filter(f).map(r=>r.date)).size;return{rows:x,days:d(()=>1),med:d(r=>r.med==='yes'),severe:d(r=>r.bad==='severe'),hours:x.reduce((n,r)=>n+Number(r.hours),0)}};
export const cells=(rows,m)=>{const[y,n]=m.split('-').map(Number),days=new Date(Date.UTC(y,n,0)).getUTCDate(),pad=(new Date(Date.UTC(y,n-1,1)).getUTCDay()+6)%7;return{pad,days:Array.from({length:days},(_,i)=>{const d=`${m}-${String(i+1).padStart(2,'0')}`,x=rows.filter(r=>r.date===d);return{date:d,worst:x.reduce((w,r)=>Math.max(w,BAD.indexOf(r.bad)+1),0),med:x.some(r=>r.med==='yes')}})}};
export const shift=(m,n)=>{const[y,k]=m.split('-').map(Number),d=new Date(Date.UTC(y,k-1+n,1));return d.toISOString().slice(0,7)};
