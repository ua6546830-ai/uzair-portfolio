const HA='https://www.who.int/news-room/fact-sheets/detail/heart-attack',CV='https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)',BP='https://www.who.int/news-room/fact-sheets/detail/hypertension',DI='https://www.who.int/news-room/fact-sheets/detail/healthy-diet';
// s = seconds. src = where the medical statement comes from.
export const CARDS=[
{s:45,en:['Ten minutes for your heart','Who here knows someone who has had a heart attack? You do not need to name them.'],ur:['دل کے لیے دس منٹ','کیا آپ کسی کو جانتے ہیں جسے دل کا دورہ پڑا ہو؟ نام بتانے کی ضرورت نہیں۔']},
{s:60,src:HA,en:['Most heart attacks can be prevented','A small number of habits and health problems cause most of the risk. Today we look at the ones we can change.'],ur:['زیادہ تر دل کے دوروں سے بچا جا سکتا ہے','زیادہ تر خطرہ چند عادتوں اور بیماریوں سے ہوتا ہے۔ آج ہم اُن کی بات کریں گے جو بدلی جا سکتی ہیں۔']},
{s:60,src:BP,en:['High blood pressure is often silent','Most people with high blood pressure feel nothing. The only way to know is to measure it.'],ur:['ہائی بلڈ پریشر اکثر خاموش ہوتا ہے','زیادہ تر لوگوں کو کچھ محسوس نہیں ہوتا۔ جاننے کا طریقہ صرف ناپنا ہے۔']},
{s:60,src:BP,en:['One high reading is a reason to check again','A doctor needs 140/90 or more on two different days before calling it high blood pressure.'],ur:['ایک بار زیادہ آئے تو دوبارہ چیک کروائیں','ڈاکٹر دو مختلف دنوں میں 140/90 یا زیادہ دیکھ کر ہی اسے ہائی بلڈ پریشر کہتے ہیں۔']},
{s:60,src:HA,en:['Tobacco harms the heart','If you use it, ask a doctor for help to stop. Asking is the first step.'],ur:['تمباکو دل کو نقصان پہنچاتا ہے','اگر آپ استعمال کرتے ہیں تو چھوڑنے کے لیے ڈاکٹر سے مدد مانگیں۔ پوچھنا پہلا قدم ہے۔']},
{s:60,src:DI,en:['Less than one teaspoon of salt a day','WHO says adults should stay under 5 grams. That includes the salt already in pickles, chips and bread.'],ur:['دن میں ایک چائے کے چمچ سے کم نمک','عالمی ادارہ صحت کے مطابق بالغ افراد 5 گرام سے کم نمک لیں۔ اس میں اچار، چپس اور ڈبل روٹی کا نمک بھی شامل ہے۔']},
{s:50,src:CV,en:['Move a little every day','Not moving enough is a main risk for the heart. If you have a heart problem, ask your doctor what is safe for you.'],ur:['روز تھوڑا چلیں پھریں','کم حرکت دل کے بڑے خطروں میں سے ہے۔ دل کی بیماری ہو تو پہلے ڈاکٹر سے پوچھیں کہ آپ کے لیے کیا ٹھیک ہے۔']},
{s:75,src:HA,en:['Know the signs','Pain or pressure in the middle of the chest. Pain in the arms, shoulders, jaw, neck or back. Short breath, vomiting, a cold sweat or feeling faint.'],ur:['علامات پہچانیں','سینے کے درمیان درد یا دباؤ۔ بازو، کندھے، جبڑے، گردن یا کمر میں درد۔ سانس پھولنا، قے، ٹھنڈا پسینہ یا چکر۔']},
{s:60,src:HA,en:['Do not wait for it to pass','Get emergency care right away. Call 1122 where it is available, or go to the nearest emergency department.'],ur:['انتظار نہ کریں','فوراً ہنگامی مدد لیں۔ جہاں سہولت ہو 1122 پر کال کریں، یا قریب ترین ایمرجنسی جائیں۔']},
{s:70,en:['One thing before you go','Choose one step for this week: get your blood pressure checked, or take someone at home to get theirs checked.'],ur:['جانے سے پہلے ایک کام','اس ہفتے کے لیے ایک قدم چنیں: اپنا بلڈ پریشر چیک کروائیں، یا گھر میں کسی کو لے جائیں۔']}];
export const total=CARDS.reduce((a,c)=>a+c.s,0);
export const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
export const planned=i=>CARDS.slice(0,i+1).reduce((a,c)=>a+c.s,0);
export const pace=(spent,i)=>{const lo=planned(i)-CARDS[i].s;return spent>planned(i)+20?'behind':spent<lo-20?'ahead':'on time'};
// Questions people ask after the talk. A speaker who is not a doctor gives a fact with a source, or sends the person to a doctor.
export const ASKED=[
['Can I stop my blood pressure medicine when I feel fine?','Please do not stop on your own. Most people with high blood pressure feel nothing, so feeling fine does not tell us the pressure is fine. Ask your doctor.',BP],
['My reading was high once. Do I have high blood pressure?','One reading is not enough. A doctor needs 140/90 or more on two different days.',BP],
['How much salt is safe?','WHO says less than 5 grams a day for adults, which is less than one teaspoon. If you have kidney or heart disease, ask your doctor what is right for you.',DI],
['Which medicine should I take?','I cannot answer that. Please ask your doctor or pharmacist.',null]];
export const READY=['A doctor has checked the cards this year','The room, the time and the language are agreed','Someone has the emergency number for this place','The take-home sheets are printed'];
export const validate=r=>!r.place?'Write where the talk was.':!/^\d{4}-\d\d-\d\d$/.test(r.date||'')?'Choose the day.':!(Number(r.people)>=1)?'Write how many people came.':r.pledge&&(Number(r.pledge)<0||Number(r.pledge)>Number(r.people))?'More people chose a step than came. Check the numbers.':null;
