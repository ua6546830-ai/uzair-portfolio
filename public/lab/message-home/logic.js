export const SRC='https://www.who.int/news-room/fact-sheets/detail/breast-cancer';
export const SIGNS=[['A lump or thick area, often without pain','گلٹی یا موٹا حصہ، جس میں اکثر درد نہیں ہوتا'],['A change in size, shape or look','سائز، شکل یا بناوٹ میں تبدیلی'],['Dimples, redness or other skin changes','جلد میں گڑھے، سرخی یا کوئی اور تبدیلی'],['A change in the nipple or the skin around it','نپل یا اس کے گرد جلد میں تبدیلی'],['Bloody or unusual fluid from the nipple','نپل سے خون یا غیر معمولی پانی آنا']];
export const TALKS=[
{she:'I feel fine. Why talk about this?',best:1,say:['You must go for a test tomorrow.','I am glad you feel fine. Many lumps do not hurt, so it helps to know what to look for.','Never mind, forget it.'],why:'You agreed with her first, then gave one clear fact.'},
{she:'I found a lump. It is probably nothing.',best:2,say:['It is cancer.','Yes, it is nothing.','Most lumps are not cancer, but a doctor should check it even if it does not hurt. I will come with you.'],why:'You did not frighten her, you did not guess, and you offered to go along.'},
{she:'I am too shy to show a doctor.',best:0,say:['Many women feel that. We can ask for a female doctor.','There is nothing to be shy about.','Then look it up online.'],why:'You respected her feeling and solved the real problem.'}];
export const score=a=>TALKS.filter((t,i)=>a[i]===t.best).length;
