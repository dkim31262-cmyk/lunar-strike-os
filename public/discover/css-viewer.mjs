// Six-face CSS 3D renderer used when WebGL is unavailable. Updates only an existing
// same-origin stylesheet through CSSOM: no inline style attributes or CSP changes.
const palette={midnight:'#183b57',sage:'#7c9789',rose:'#b58085',ivory:'#e1d5b8'};
export function makeCSSViewer(canvas,options={}){
 const sheet=[...document.styleSheets].find(s=>s.href&&new URL(s.href,location.href).pathname==='/discover/discovery.css');
 let dynamicRule;try{dynamicRule=[...sheet.cssRules].find(r=>r.selectorText==='.css-book-stage');}catch{}
 if(!dynamicRule||!CSS.supports('transform-style','preserve-3d')){canvas.hidden=true;options.onUnavailable?.();return {available:false,setProduct(){},reset(){},setColor(){},setMaterial(){},setLight(){},zoom(){},setAuto(){},focus(){}};}
 const style=dynamicRule.style;
 const node=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const stage=node('div','css-book-stage');stage.tabIndex=0;stage.setAttribute('role','img');stage.setAttribute('aria-label','รูปเล่มสามมิติแบบเบา ลากเพื่อหมุน จีบสองนิ้วเพื่อซูม ใช้ปุ่มลูกศรหมุน บวกหรือลบซูม และ R คืนมุมมอง');
 const orbit=node('div','css-book-orbit'),front=node('div','css-book-face css-book-front'),back=node('div','css-book-face css-book-back');
 const frontImg=node('img','css-cover-art'),backImg=node('img','css-cover-art');frontImg.alt='';backImg.alt='';
 const frontTitle=node('span','css-cover-title'),backTitle=node('span','css-cover-title','ภาพแนวคิด'),credit=node('span','css-cover-credit','MOON / DRBLUEGRAY');
 front.append(frontImg,frontTitle,credit);back.append(backImg,backTitle,node('span','css-cover-credit','ยังไม่ใช่รูปเล่มจริง'));
 const right=node('div','css-book-face css-book-side css-book-pages'),left=node('div','css-book-face css-book-side css-book-spine','MOONLIGHT'),top=node('div','css-book-face css-book-top'),bottom=node('div','css-book-face css-book-bottom');
 orbit.append(front,back,right,left,top,bottom);stage.append(orbit);canvas.before(stage);canvas.hidden=true;canvas.dataset.renderer='css3d';canvas.dataset.auto='false';stage.dataset.material='linen';
 let x=-.08,y=-.38,distance=6.5,color='midnight',material='linen',angle=35,power=1,auto=false,visible=true,last=0,raf=0,dirty=true;const reduced=matchMedia('(prefers-reduced-motion: reduce)'),pointers=new Map();let pinch=0;
 function paint(now){raf=0;if(document.hidden||!visible)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(auto&&!reduced.matches&&!pointers.size){y+=dt*.23;dirty=true;}
  if(dirty){style.setProperty('--book-x',x+'rad');style.setProperty('--book-y',y+'rad');style.setProperty('--book-scale',String(6.5/distance));style.setProperty('--book-color',palette[color]);
   const a=angle*Math.PI/180,l=[Math.sin(a)*1.3,1.4,Math.cos(a)*1.4],len=Math.hypot(...l),cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);
   const faces={front:[0,0,1],back:[0,0,-1],right:[1,0,0],left:[-1,0,0],top:[0,1,0],bottom:[0,-1,0]};
   for(const [name,n] of Object.entries(faces)){const yy=cx*n[1]-sx*n[2],zz=sx*n[1]+cx*n[2],xx=cy*n[0]+sy*zz,z=-sy*n[0]+cy*zz;const diffuse=Math.max(0,(xx*l[0]+yy*l[1]+z*l[2])/len);style.setProperty('--'+name+'-light',String(.48+.7*diffuse*power));}
   style.setProperty('--foil-angle',angle+'deg');style.setProperty('--foil-alpha',material==='foil'?String(.2+.2*power):'0');stage.dataset.material=material;canvas.dataset.rendered='true';canvas.dataset.rotation=y.toFixed(3);canvas.dataset.distance=distance.toFixed(2);canvas.dataset.color=color;canvas.dataset.material=material;canvas.dataset.lightAngle=String(angle);canvas.dataset.lightPower=String(power);dirty=false;
  }
  if(auto&&!reduced.matches&&!pointers.size)raf=requestAnimationFrame(paint);
 }
 function request(){dirty=true;if(!raf&&!document.hidden&&visible){last=0;raf=requestAnimationFrame(paint);}}
 function setAuto(value){auto=Boolean(value)&&!reduced.matches;canvas.dataset.auto=String(auto);options.onAuto?.(auto);request();}
 function zoom(delta){distance=Math.max(4.2,Math.min(10,distance+delta));request();}
 function reset(){x=-.08;y=-.38;distance=6.5;request();}
 stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;stage.focus({preventScroll:true});pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});try{stage.setPointerCapture(e.pointerId);}catch{}if(pointers.size===2){const [a,b]=[...pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}setAuto(false);});
 stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){y+=(e.clientX-old.x)*.009;x=Math.max(-1.15,Math.min(1.15,x+(e.clientY-old.y)*.006));}else if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)distance=Math.max(4.2,Math.min(10,distance+(pinch-d)*.018));pinch=d;}request();});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{pointers.delete(e.pointerId);pinch=0;request();});
 stage.addEventListener('wheel',e=>{if(document.activeElement!==stage&&!e.ctrlKey)return;e.preventDefault();zoom(Math.sign(e.deltaY)*.3);},{passive:false});stage.addEventListener('dblclick',reset);
 stage.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','r','R'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')y-=.12;if(e.key==='ArrowRight')y+=.12;if(e.key==='ArrowUp')x=Math.max(-1.15,x-.1);if(e.key==='ArrowDown')x=Math.min(1.15,x+.1);if(e.key==='+'||e.key==='=')zoom(-.3);if(e.key==='-')zoom(.3);if(e.key.toLowerCase()==='r')reset();request();});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:.01}).observe(stage);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else request();});reduced.addEventListener('change',()=>{if(reduced.matches)setAuto(false);});
 request();options.onMode?.('css3d');
 return {available:true,focus(){stage.focus({preventScroll:true});},setProduct(p){frontImg.src=backImg.src='/assets/public/art/'+p.art+'.webp';frontTitle.textContent=p.name;stage.setAttribute('aria-label',p.name+' รูปเล่มสามมิติแบบเบา ลากหรือลูกศรเพื่อหมุน บวกหรือลบเพื่อซูม และ R เพื่อคืนมุมมอง');request();},reset,setAuto,zoom,setColor(v){if(palette[v])color=v;request();},setMaterial(v){if(['linen','matte','foil'].includes(v))material=v;request();},setLight(a,p){angle=a;power=p;request();}};
}
