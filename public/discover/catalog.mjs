// Deliberately curated public teaser data. No private registry, user profiles or external writes.
export const products = [
 {id:'spark',name:'One Tiny Spark · สำหรับทุกคน',lane:'free',status:'available',kind:'อาร์ตบุ๊กภาพและเสียง',description:'เรื่องสั้น ภาพ และเสียงเล่า เปิดอ่านหรือฟังได้ตามเวลาที่คุณมี',art:'spark-universal',tags:['rest','story','listen','short','gentle','everyday','light','visual'],href:'https://one-tiny-spark-audio-artbook.dkim31262.chatgpt.site/universal/'},
 {id:'spark-family',name:'One Tiny Spark · ครอบครัวชาวหมอ',lane:'free',status:'available',kind:'อาร์ตบุ๊กภาพและเสียง',description:'เรื่องเล่าของคนดูแลคน และชีวิตที่ยังมีความหมายอยู่ข้างงาน',art:'spark-family',tags:['rest','story','listen','short','gentle','clinical','light','visual'],href:'https://one-tiny-spark-audio-artbook.dkim31262.chatgpt.site/family/'},
 {id:'clinical',name:'หมอชายเล',requiresContext:'clinical',lane:'free',status:'review',kind:'ความรู้สำหรับงานแพทย์',description:'คู่มือเพื่อคนดูแลคน กำลังเตรียมเนื้อหาและตรวจทานก่อนเผยแพร่',art:'clinical',tags:['learn','read','deep','clinical','practical','long'],href:null},
 {id:'returning',name:'ยึดแล้วคืน · Pocket Book',lane:'paid',status:'planned',kind:'หนังสือความคิดและชีวิต',description:'เรื่องของการเข้าใจสิ่งที่ยึดไว้ และค่อย ๆ กลับไปใช้ชีวิต',art:'returning',tags:['rest','learn','read','deep','gentle','everyday','long'],href:null},
 {id:'novel',name:'ร้ายนัก ก็รักครับผม',lane:'paid',status:'planned',kind:'นิยายรักและจิตวิทยาระทึกขวัญ',description:'ความรัก การควบคุม และเกมทางใจที่ไม่มีคำตอบง่าย ๆ',art:'novel',tags:['story','read','long','dark','deep','everyday'],href:null},
 {id:'ai',name:'AI สำหรับใจคุณ',lane:'undecided',status:'planned',kind:'แนวทางการเรียนรู้ AI',description:'ใช้ AI อย่างเข้าใจ มีพื้นที่ให้คิดเอง และนำกลับไปทำสิ่งที่ตั้งใจ',art:'ai',tags:['learn','make','practical','digital','deep','read','long'],href:null},
 {id:'english',name:'English Living Tutor',lane:'undecided',status:'planned',kind:'การเรียนภาษาอังกฤษ',description:'แนวทางฝึกภาษาอังกฤษจากการใช้งานจริง ยังอยู่ระหว่างเตรียมการ',art:'english',tags:['learn','listen','practical','language','short','light'],href:null},
 {id:'kintsugi',name:'Kintsugi Roller Coaster Prose',lane:'undecided',status:'planned',kind:'ร้อยแก้วและงานเขียน',description:'งานเขียนที่ให้เวลากับความรู้สึก ความเปราะบาง และการเปลี่ยนผ่าน',art:'kintsugi',tags:['story','read','deep','gentle','everyday','long'],href:null},
 {id:'music',name:'BlueGray Moon',lane:'undecided',status:'planned',kind:'ดนตรีและศิลปะภาพ',description:'เรื่องราวที่เล่าผ่านเพลง ภาพ และบรรยากาศ ยังไม่กำหนดรูปแบบจำหน่าย',art:'music',tags:['rest','make','listen','visual','gentle','light','short'],href:null},
 {id:'being',name:'The Art of Being With',lane:'undecided',status:'longterm',kind:'จิตวิทยาและความเป็นมนุษย์',description:'งานระยะยาวเพื่อเข้าใจการอยู่กับตัวเองและผู้อื่น กำลังพัฒนาองค์ความรู้',art:'being',tags:['learn','rest','read','deep','everyday','gentle','long'],href:null}
];
export const questions = [
 {id:'intent',label:'วันนี้อยากได้อะไรกลับไป?',aside:'เลือกจากตอนนี้ก็พอ ไม่ต้องเป็นคำตอบตลอดชีวิต',options:[{id:'rest',icon:'☾',label:'พักหัวสักหน่อย',hint:'มีอะไรให้อ่านหรือฟังเพลิน ๆ',tags:['rest']},{id:'story',icon:'✦',label:'หลุดเข้าไปในเรื่องสักเรื่อง',hint:'อยากเจอเรื่องเล่าที่ชวนตามต่อ',tags:['story']},{id:'learn',icon:'⌘',label:'เข้าใจอะไรให้มากขึ้น',hint:'ชอบเวลาความสงสัยเริ่มมีคำตอบ',tags:['learn']},{id:'make',icon:'✧',label:'หาแรงไปสร้างงาน',hint:'อยากลองคิด ลองทำอะไรด้วยตัวเอง',tags:['make']}]},
 {id:'time',label:'มีเวลาให้ตัวเองเท่าไรดี?',aside:'แวะมาสั้น ๆ ก็ได้ ไม่มีอะไรต้องรีบทำให้ครบ',options:[{id:'short',icon:'◔',label:'สัก 5–10 นาที',hint:'ขอเริ่มจากชิ้นเล็กที่ไม่ต้องตั้งท่า',tags:['short']},{id:'long',icon:'◕',label:'ครึ่งชั่วโมงขึ้นไป',hint:'อยากมีอะไรให้อยู่ด้วยนานหน่อย',tags:['long']},{id:'either',icon:'∞',label:'ค่อยดูไปตามอารมณ์',hint:'เวลาไม่ใช่เรื่องที่ใช้เลือกวันนี้',tags:[]}]},
 {id:'format',label:'อยากเจองานแบบไหน?',aside:'เลือกวิธีที่ใช้แล้วสบายที่สุด',options:[{id:'read',icon:'▤',label:'อ่านด้วยตัวเอง',hint:'ขอมีข้อความให้ค่อย ๆ ตามไป',tags:['read']},{id:'listen',icon:'♫',label:'เปิดเสียงฟัง',hint:'อยากพักสายตา แล้วปล่อยเสียงเล่า',tags:['listen']},{id:'visual',icon:'◈',label:'ดูภาพแล้วค่อยอ่าน',hint:'ภาพสวย ๆ ชวนให้อยากอยู่ต่อ',tags:['visual']},{id:'mixed',icon:'⊕',label:'สลับกันได้ยิ่งดี',hint:'ไม่อยากเลือกแค่วิธีเดียว',tags:['read','listen','visual']}]},
 {id:'tone',label:'วันนี้รับรสเรื่องราวแบบไหนดี?',aside:'เรื่องที่ชอบในบางวัน อาจไม่ใช่เรื่องที่อยากเจอวันนี้',options:[{id:'gentle',icon:'❋',label:'อ่อนโยน มีที่ให้หายใจ',hint:'ไม่อยากเจอความหนักมากนัก',tags:['gentle']},{id:'dark',icon:'◐',label:'เข้มข้น ชวนตั้งคำถาม',hint:'รับความซับซ้อนและด้านมืดของตัวละครได้',tags:['dark']},{id:'practical',icon:'◇',label:'ชัดเจน เอาไปลองใช้',hint:'อยากเห็นว่าจะนำไปทำอะไรต่อได้',tags:['practical']}]},
 {id:'depth',label:'อยากลงลึกแค่ไหน?',aside:'ความเบาและความลึกมีที่ของมันพอ ๆ กัน',options:[{id:'light',icon:'☼',label:'เบา ๆ ก่อน',hint:'เข้าเรื่องง่าย ไม่ต้องมีพื้นฐาน',tags:['light']},{id:'deep',icon:'⊙',label:'ค่อย ๆ เข้าไปให้ลึก',hint:'มีเวลาทำความเข้าใจและคิดตาม',tags:['deep']},{id:'either',icon:'≈',label:'แล้วแต่งานเลย',hint:'ถ้าชวนติดตาม ก็ไปต่อได้',tags:[]}]},
 {id:'context',label:'มีเรื่องไหนที่สนใจเป็นพิเศษไหม?',aside:'ข้อนี้ข้ามได้ ไม่ต้องบอกอาชีพหรือข้อมูลส่วนตัว',options:[{id:'everyday',icon:'⌂',label:'ชีวิตและความสัมพันธ์',hint:'เรื่องของคน ความรู้สึก และการใช้ชีวิต',tags:['everyday']},{id:'clinical',icon:'✚',label:'การเรียนและงานแพทย์',hint:'สนใจเนื้อหาสำหรับบุคลากรทางการแพทย์',tags:['clinical']},{id:'digital',icon:'⌗',label:'AI และการสร้างสรรค์',hint:'เทคโนโลยีที่ช่วยให้ได้ลงมือทำ',tags:['digital']},{id:'language',icon:'◎',label:'ภาษาอังกฤษ',hint:'อยากฝึกไว้ใช้ในชีวิตจริง',tags:['language']}]}
];
const weights={intent:5,time:2,format:3,tone:4,depth:2,context:4};
export function validAnswers(answers={}){const out={};for(const q of questions){const match=q.options.find(o=>o.id===answers[q.id]);if(match)out[q.id]=match.id;}return out;}
export function rankProducts(answers={}){
 const clean=validAnswers(answers);
 return products.map((p,index)=>{let score=0;const reasons=[];
  for(const q of questions){const choice=q.options.find(o=>o.id===clean[q.id]);if(!choice||!choice.tags.length)continue;
   const n=choice.tags.filter(t=>p.tags.includes(t)).length;if(n){score+=weights[q.id]*(n/choice.tags.length);reasons.push(choice.label);}
  }
  // An explicit gentle preference should not be overridden by general format matches.
  if(clean.tone==='gentle'&&p.tags.includes('dark'))score-=12;
  if(clean.depth==='light'&&p.tags.includes('deep')&&!p.tags.includes('light'))score-=2;
  return {...p,score,reasons,index};
 }).sort((a,b)=>b.score-a.score||a.index-b.index);
}
export function recommendationLanes(answers={}){
 const clean=validAnswers(answers),personalized=Object.keys(clean).length>0;
 const ranked=rankProducts(clean).filter(p=>{
  if(p.requiresContext&&clean.context!==p.requiresContext)return false;
  if(clean.tone==='gentle'&&p.tags.includes('dark'))return false;
  if(!personalized)return p.status==='available'&&p.lane==='free';
  return p.score>0;
 });
 return {personalized,free:ranked.filter(p=>p.lane==='free'),paid:ranked.filter(p=>p.lane==='paid'),other:ranked.filter(p=>p.lane==='undecided')};
}
export function productById(id){return products.find(p=>p.id===id)||products[0];}
