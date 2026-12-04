(()=>{'use strict';
const rooms=window.KINGDOM_ROOMS||[],$=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(key,fallback)=>{try{const x=localStorage.getItem(key);return x===null?fallback:JSON.parse(x)}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
const DRAFT='moonlight_kingdom_forge_draft_v1',NOTES='moonlight_kingdom_maker_notes_v1';
const validShape=x=>['ring','star','orb'].includes(x)?x:'ring',validMaterial=x=>['silver','gold','blue'].includes(x)?x:'silver';
const bounded=(x,a,b,f)=>Number.isFinite(Number(x))?Math.max(a,Math.min(b,Number(x))):f;
const raw=load(DRAFT,null);const old=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
const state={shape:validShape(old.shape),material:validMaterial(old.material),light:bounded(old.light,25,100,75),rotation:bounded(old.rotation,0,360,25),zoom:bounded(old.zoom,25,70,45),auto:!matchMedia('(prefers-reduced-motion: reduce)').matches};
let dispose=()=>{},current='';
const shapeNames={ring:'วงแหวนจันทร์',star:'ดาวพกแสง',orb:'ลูกแก้วแสงจันทร์'},materials={silver:'เงินจันทร์ · SILVER MOON',gold:'ทองอุ่น · WARM GOLD',blue:'บลูเกรย์ · BLUEGRAY'};
function drawRooms(filter='all'){
 const include={create:['forge','lore','manual','builder'],learn:['tutor','library','university'],return:['spark']};
 $('#roomGrid').innerHTML=rooms.filter(r=>filter==='all'||include[filter]?.includes(r.id)).map(r=>`<a class="room-card" href="#${esc(r.id)}"><div class="card-top"><span>${esc(r.number)} / ${esc(r.wing)}</span><span aria-hidden="true">${esc(r.icon)}</span></div><h2>${esc(r.title)}</h2><p>${esc(r.description)}</p><div class="card-foot"><span>${esc(r.status)}</span><b aria-hidden="true">↗</b></div></a>`).join('');
}
const details={
 tutor:{body:'ห้องเรียนของภาคิณช่วยให้เห็นความสัมพันธ์ ฝึกหาหลักฐาน และลองอธิบายกลับด้วยภาษาของตัวเอง เริ่มจากบทเรียนที่เปิดอยู่ แล้วค่อยพัฒนาวิธีช่วยสอนจากสิ่งที่ผู้เรียนใช้ได้จริง',note:'บทเรียนโต้ตอบเปิดใช้ได้ ส่วนห้องสนทนา AI ยังทดสอบตอบไม่สำเร็จตามสถานะการตรวจครั้งก่อน การมีประตูเชื่อมไม่ได้ทำให้เว็บเข้าถึงความจำของ ChatGPT อัตโนมัติ',cta:'ไปเรียนกับภาคิณ'},
 spark:{body:'วันที่ยังไม่รู้ว่าต้องทำอะไร เริ่มจากสิ่งที่อยากพูด หรือเช็กอินสั้น ๆ เลือกก้าวที่หยุดได้ แล้วค่อยกลับมาดูว่าโลกจริงตอบอย่างไร',note:'Lunar Spark เป็นแอปอิสระรุ่น review มีแกนกำกับ Lunar Mind และ Human Door บทสนทนาปัจจุบันเป็นกติกาท้องถิ่น ยังไม่ได้เชื่อม LLM ภายนอก ข้อมูลในเบราว์เซอร์ไม่ได้ย้ายข้ามแอปเอง',cta:'เปิด Lunar Spark'},
 library:{body:'ของขวัญฉบับอ่านจบในตัว มีภาพ เสียงรายหน้า เสียงทั้งเล่ม และ PDF ฟรี ไม่ต้องสมัคร',note:'ฉบับทั่วไปของนิลภาสจากต้นฉบับมุน 14 หน้า ไม่รวมฉบับครอบครัวชาวหมอหรือเล่มวิชาการส่วนตัว',cta:'เปิดอ่านและฟัง'},
 university:{body:'MoonBright คือบ้านของระบบเรียนส่วนตัวของมุน โดยมี Diamond GP Academy เป็นคณะแรก หลักสูตรเดินจากเคสจริงไปหาแหล่งความรู้ การซ้อมคิด และการทบทวน ภาคิณรับหน้าที่ช่วยฝึก Clinical Reasoning บน GPT ตามบทบาทที่มุนมอบหมาย',note:'เข้าห้องมหาวิทยาลัยใน Living Tutor เดิม ความสัมพันธ์ระหว่างชื่อ MoonBright กับ Moonlight University ยังต้องตรวจจากธรรมนูญ ไม่ตัดสินจากชื่อที่คล้ายกัน',cta:'เปิดมหาวิทยาลัยใน Living Tutor'},
 manual:{body:'เริ่มจากผลลัพธ์ที่อยากได้ เลือกวิธีทำงานที่เหมาะ แล้วหลอมคำสั่งเพื่อนำไปใช้กับ ChatGPT หรือเครื่องมือที่ได้รับสิทธิ์',note:'Living Manual คือคู่มือและตัวเตรียมคำสั่ง ส่วน Living Tutor คือห้องเรียน ชื่อ URL ของคู่มือเป็นมรดกจากระบบเดิม',cta:'เปิด Living Manual · เครื่องมือเดิม'}
};
function renderDetail(id){const r=rooms.find(x=>x.id===id),d=details[id];if(!r||!d)return;$('#roomDetail').innerHTML=`<div class="detail-layout"><div><p class="eyebrow">${esc(r.wing)} · ${esc(r.en)}</p><h1>${esc(r.title)}</h1><span class="detail-status">${esc(r.status)}</span><p>${esc(d.body)}</p><a class="solid-button" href="${esc(r.url)}" ${r.url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>${esc(d.cta)} ↗</a><p class="detail-note">${esc(d.note)}</p></div><div class="detail-icon" aria-hidden="true">${esc(r.icon)}</div></div>`;}
function route(initial=false){
 const id=location.hash.slice(1)||'gate',dynamic=Object.hasOwn(details,id);let view=dynamic?'room':id;
 if(id==='what-if'||id==='content')view='gate';if(!['gate','house','forge','vault','atelier','lore','builder','room'].includes(view))view='house';
 dispose();dispose=()=>{};$$('.view').forEach(x=>x.hidden=x.id!==view);document.body.classList.toggle('inside',view!=='gate');
 $$('.masthead nav a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(dynamic)renderDetail(id);if(view==='atelier')renderDraft();
 if(view==='forge'){syncControls();if(window.KingdomShowroom)dispose=window.KingdomShowroom.start($('#jewelCanvas'),state,$('#jewelFallback'));}
 document.title=(id==='gate'?'Moonlight Kingdom':rooms.find(r=>r.id===id)?.title||({vault:'คลังแร่แสง',atelier:'ห้องแบบร่าง',house:'ห้องของบ้าน',lore:'เรื่องของบ้าน'}[view]||'Moonlight Kingdom'))+' · LUNAR STRIKE OS';
 if(!initial){if(id==='what-if')$('#what-if').scrollIntoView();else{window.scrollTo({top:0,behavior:'instant'});$('#content').focus({preventScroll:true})}}
 current=view;
}
function syncControls(){for(const key of ['shape','light','rotation','zoom'])$('#'+key).value=state[key];$('#materialName').textContent=materials[state.material];$$('[data-material]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.material===state.material)));$('#autoRotate').setAttribute('aria-pressed',String(state.auto));$('#autoRotate').textContent=state.auto?'หยุดหมุน':'หมุนอัตโนมัติ';$('#objectName').textContent={ring:'01 · MOON RING',star:'02 · POCKET STAR',orb:'03 · LUNAR ORB'}[state.shape];}
function renderDraft(){$('#draftSummary').textContent=shapeNames[state.shape]+' / '+materials[state.material]+' / แสง '+state.light+'%';}
function download(name,value){const b=new Blob([typeof value==='string'?value:JSON.stringify(value,null,2)],{type:'application/json;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
drawRooms();$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawRooms(b.dataset.filter)}));
for(const key of ['shape','light','rotation','zoom'])$('#'+key).addEventListener('input',e=>{state[key]=key==='shape'?validShape(e.target.value):Number(e.target.value);if(key==='rotation')state.auto=false;syncControls()});
$$('[data-material]').forEach(b=>b.addEventListener('click',()=>{state.material=validMaterial(b.dataset.material);syncControls()}));
$$('[data-pick]').forEach(b=>b.addEventListener('click',()=>{state.material=validMaterial(b.dataset.pick);history.pushState(null,'','#forge');route()}));
$('#autoRotate').addEventListener('click',()=>{state.auto=!state.auto;syncControls()});
$('#toAtelier').addEventListener('click',renderDraft);
$('#draftTitle').value=typeof old.title==='string'?old.title.slice(0,100):'';$('#draftMeaning').value=typeof old.meaning==='string'?old.meaning.slice(0,1000):'';
const draft=()=>({schema:'moonlight-forge-draft/v1',shape:state.shape,material:state.material,light:state.light,rotation:state.rotation,zoom:state.zoom,title:$('#draftTitle').value.trim(),meaning:$('#draftMeaning').value.trim(),updatedAt:new Date().toISOString(),status:'local_concept_only_not_an_order'});
$('#draftForm').addEventListener('submit',e=>{e.preventDefault();$('#draftStatus').textContent=save(DRAFT,draft())?'เก็บแบบร่างแล้ว · อยู่ในเบราว์เซอร์นี้เท่านั้น':'เบราว์เซอร์นี้บันทึกไม่ได้ กรุณาดาวน์โหลดแบบร่างแทน'});
$('#exportDraft').addEventListener('click',()=>{download('moonlight-forge-draft.json',draft());$('#draftStatus').textContent='ส่งออกแบบร่าง JSON แล้ว'});
$('#clearDraft').addEventListener('click',()=>{try{localStorage.removeItem(DRAFT);$('#draftTitle').value='';$('#draftMeaning').value='';$('#draftStatus').textContent='ลบแบบร่างในเครื่องนี้แล้ว'}catch{$('#draftStatus').textContent='เบราว์เซอร์นี้ลบไม่ได้'}});
let notes=load(NOTES,[]);notes=Array.isArray(notes)?notes.filter(x=>typeof x==='string').map(x=>x.slice(0,240)).slice(-40):[];
function renderNotes(){const host=$('#makerNotes');host.replaceChildren();if(!notes.length){const li=document.createElement('li');li.textContent='ยังไม่มีบันทึกงานในเครื่องนี้';host.append(li)}notes.forEach((n,i)=>{const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');s.textContent=n;b.type='button';b.textContent='ลบ';b.setAttribute('aria-label','ลบบันทึกงานที่ '+(i+1));b.addEventListener('click',()=>{notes.splice(i,1);const ok=save(NOTES,notes);$('#notesStatus').textContent=ok?'ลบบันทึกแล้ว':'แก้รายการในหน้านี้แล้ว แต่บันทึกลงเครื่องไม่ได้';renderNotes()});li.append(s,b);host.append(li)})}
$('#noteForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#makerNote').value.trim();if(!v)return;notes.push(v);notes=notes.slice(-40);const ok=save(NOTES,notes);$('#makerNote').value='';$('#notesStatus').textContent=ok?'เก็บบันทึกงานในเครื่องนี้แล้ว':'บันทึกลงเครื่องไม่ได้ ส่งออก JSON เพื่อเก็บแทนได้';renderNotes()});
$('#exportNotes').addEventListener('click',()=>download('moonlight-kingdom-workbench.json',{schema:'moonlight-workbench/v1',notes,exportedAt:new Date().toISOString()}));
$('#routeList').innerHTML=rooms.map(r=>`<div class="route-row"><a href="#${esc(r.id)}">${esc(r.title)}</a><code>#${esc(r.id)}</code></div>`).join('');
const handoff=`LUNAR STRIKE OS · PUBLIC DOOR\nOwner: Moon / DrBlueGray.\nCanonical repo: https://github.com/dkim31262-cmyk/lunar-strike-os\nOne Tiny Spark is mounted at artifacts/one-tiny-spark/ unchanged from Nilphas. Preserve content, credits and rights. Never include HQ, companion, patient data or credentials. Check actual browser/device scope and verify the deployment. Do not create a second OS.\n`;
$('#copyHandoff').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(handoff);$('#handoffStatus').textContent='คัดลอกคำส่งต่อแล้ว · นำไปแนบให้ AI หรือนักพัฒนาได้เลย'}catch{const ta=document.createElement('textarea');ta.value=handoff;ta.setAttribute('aria-label','คำส่งต่อให้ AI');$('#handoffStatus').replaceChildren(ta);ta.focus();ta.select()}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);route()});
renderNotes();window.addEventListener('hashchange',()=>route());window.addEventListener('popstate',()=>route());document.addEventListener('visibilitychange',()=>{if(document.hidden){dispose();dispose=()=>{}}else if(current==='forge'&&window.KingdomShowroom)dispose=window.KingdomShowroom.start($('#jewelCanvas'),state,$('#jewelFallback'))});route(true);
})();

