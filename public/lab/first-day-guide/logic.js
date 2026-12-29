export const ITEMS=[['id','Identity card of the patient','مریض کا شناختی کارڈ'],['letter','Referral letter or hospital slip','ریفرل خط یا ہسپتال کی پرچی'],['reports','Test reports and scans','ٹیسٹ رپورٹیں اور اسکین'],['list','List of medicines taken now','اس وقت لی جانے والی دواؤں کی فہرست'],['phone','A family phone number that is always on','گھر کا فون نمبر جو کھلا رہتا ہو'],['person','One adult to come with the patient','مریض کے ساتھ ایک بڑا فرد'],['copies','Photocopies of the papers','کاغذات کی فوٹو کاپیاں']];
export const FACTS=['place','desk','time','contact'];
export const answered=r=>ITEMS.filter(([k])=>['yes','no'].includes(r.items?.[k])).length;
export const ready=r=>FACTS.every(k=>r[k])&&!!r.by&&!!r.on&&answered(r)===ITEMS.length;
export const todo=r=>[...FACTS.filter(k=>!r[k]).map(k=>({place:'Building and ward',desk:'Which desk to go to first',time:'Opening time',contact:'Phone number for questions'})[k]),...ITEMS.filter(([k])=>!['yes','no'].includes(r.items?.[k])).map(x=>x[1]),...(!r.by?['Name of the hospital person who confirmed it']:[]),...(!r.on?['Date it was confirmed']:[])];
export const bring=r=>ITEMS.filter(([k])=>r.items?.[k]==='yes');
