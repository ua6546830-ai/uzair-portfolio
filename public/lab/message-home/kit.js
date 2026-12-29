// Small shared helpers. No framework and no outside requests.
export const h=(tag,props={},...kids)=>{const e=document.createElement(tag);
  for(const[k,v]of Object.entries(props||{})){if(v==null||v===false)continue;
    if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;
    else if(k in e&&!['list','type','lang','dir','for','role'].includes(k)&&typeof v!=='string')e[k]=v;else if(k==='value')e.value=v;else e.setAttribute(k,v===true?'':v)}
  e.append(...kids.flat(9).filter(x=>x!=null&&x!==false).map(x=>x instanceof Node?x:String(x)));return e};
export const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
export const addDays=(iso,n)=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
export const daysBetween=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5);
export const nice=iso=>iso?new Date(iso+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}):'no date';
export const uid=()=>crypto.randomUUID();
export const say=t=>{let r=document.getElementById('live');if(!r){r=h('p',{id:'live',role:'status',class:'hint'});document.querySelector('main').append(r)}r.textContent=t};
export const field=(id,label,o={})=>{const{hint,options,area,...rest}=o;const c=options?h('select',{id,name:id,...rest},options.map(x=>{const[v,t]=Array.isArray(x)?x:[x,x];return h('option',{value:v},t)})):h(area?'textarea':'input',{id,name:id,...rest});if(options&&rest.value!=null)c.value=rest.value;
  return h('div',{},h('label',{for:id},label,hint&&h('small',{},hint)),c)};
export const formData=f=>Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,String(v).trim()]));
const cell=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v}; // the quote stops spreadsheet formulas
export const toCsv=(rows,cols)=>[cols.join(','),...rows.map(r=>cols.map(c=>cell(r[c])).join(','))].join('\r\n');
export const download=(name,text,type='text/csv')=>{const a=h('a',{href:URL.createObjectURL(new Blob(['\ufeff'+text],{type})),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e3)};
export const tabs=(items,start,root)=>{const box=h('div'),nav=h('nav',{'aria-label':'Sections'});
  const go=id=>{for(const b of nav.children)b.dataset.id===id?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');box.replaceChildren(items.find(i=>i[0]===id)[2]());history.replaceState(null,'',location.pathname+'#'+id)};
  for(const[id,t]of items)nav.append(h('button',{'data-id':id,onclick:()=>go(id)},t));root.append(nav,box);const w=location.hash.slice(1);go(items.some(i=>i[0]===w)?w:start);return go};
// Records live in this browser, or on the project's own server when it runs there.
export const openStore=async(key,seed)=>{
  let server=false;try{const r=await fetch('api/health',{headers:{accept:'application/json'}});server=r.ok&&(await r.json()).app===key}catch{}
  if(server)return remote();
  const K='lab:'+key;let rows;try{rows=JSON.parse(localStorage.getItem(K))}catch{}if(!Array.isArray(rows))rows=seed();
  const save=()=>{try{localStorage.setItem(K,JSON.stringify(rows))}catch{say('This browser would not save. Download your list before you close the page.')}};
  return{mode:'browser',all:()=>rows,put:async r=>{r={...r,id:r.id||uid(),version:(r.version||0)+1};const i=rows.findIndex(x=>x.id===r.id);i<0?rows.push(r):rows[i]=r;save();return r},
    remove:async id=>{rows=rows.filter(r=>r.id!==id);save()},reset:()=>{rows=seed();save()}}};
async function remote(){let rows=[];const api=async(m,p,b)=>{const r=await fetch('api/'+p,{method:m,headers:{'content-type':'application/json'},body:b&&JSON.stringify(b)});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'The server did not answer.'),{status:r.status});return j};
  const load=async()=>{rows=(await api('GET','records')).rows};
  try{await load()}catch(e){if(e.status!==401)throw e;await new Promise(done=>{const err=h('p',{class:'err',role:'alert'});const f=h('form',{onsubmit:async v=>{v.preventDefault();try{await api('POST','login',formData(f));d.close();d.remove();await load();done()}catch(x){err.textContent=x.message}}},h('h2',{},'Sign in'),field('user','Name',{autocomplete:'username',required:true}),field('password','Password',{type:'password',autocomplete:'current-password',required:true}),err,h('p',{}),h('button',{class:'main'},'Sign in'));const d=h('dialog',{oncancel:v=>v.preventDefault()},f);document.body.append(d);d.showModal()})}
  return{mode:'server',all:()=>rows,put:async r=>{const s=(await api('PUT','records/'+(r.id||uid()),r)).row;const i=rows.findIndex(x=>x.id===s.id);i<0?rows.push(s):rows[i]=s;return s},remove:async id=>{await api('DELETE','records/'+id);rows=rows.filter(r=>r.id!==id)}}}
export const frame=({title,lead,demo='Prototype with made-up people. Do not enter real patient details.',foot})=>{const m=h('main',{class:'wrap'},h('header',{},h('h1',{},title),h('p',{class:'lead'},lead)));document.body.prepend(h('p',{class:'demo'},demo),m,h('footer',{class:'wrap'},foot||'',h('p',{},'Built by Uzair Ahmad, Pharm.D. An independent proposal, not a company product.')));return m};
