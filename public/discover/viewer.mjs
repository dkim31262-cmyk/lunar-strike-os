import {makeCSSViewer} from './css-viewer.mjs';
// Native WebGL book geometry. No remote libraries, APIs, model downloads or telemetry.
const VERTEX=`attribute vec3 aPosition;attribute vec3 aNormal;attribute vec2 aUV;uniform mat4 uMVP;uniform mat4 uModel;varying mediump vec3 vNormal;varying mediump vec3 vPosition;varying mediump vec2 vUV;void main(){vNormal=mat3(uModel)*aNormal;vPosition=(uModel*vec4(aPosition,1.0)).xyz;vUV=aUV;gl_Position=uMVP*vec4(aPosition,1.0);}`;
const FRAGMENT=`precision mediump float;varying mediump vec3 vNormal;varying mediump vec3 vPosition;varying mediump vec2 vUV;uniform sampler2D uTexture;uniform vec3 uLight;uniform vec3 uTint;uniform float uPower;uniform float uGloss;uniform float uLinen;uniform float uDistance;void main(){vec3 n=normalize(vNormal);vec3 l=normalize(uLight);float diffuse=max(dot(n,l),0.0);vec3 view=normalize(vec3(0.0,0.0,uDistance)-vPosition);float spec=pow(max(dot(n,normalize(l+view)),0.0),uGloss);vec4 tex=texture2D(uTexture,vUV);float weave=1.0+uLinen*0.035*(sin(vUV.x*720.0)+sin(vUV.y*900.0));vec3 base=tex.rgb*uTint*weave;vec3 lit=base*(0.36+0.7*diffuse*uPower)+vec3(1.0,0.9,0.7)*spec*(uGloss>40.0?0.45:0.12)*uPower;gl_FragColor=vec4(lit,1.0);}`;
const identity=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function multiply(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)out[c*4+r]+=a[k*4+r]*b[c*4+k];return out;}
function perspective(aspect){const f=1/Math.tan(43*Math.PI/360),near=.1,far=100;return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);}
function rotation(x,y){const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);return multiply(new Float32Array([cy,0,-sy,0,0,1,0,0,sy,0,cy,0,0,0,0,1]),new Float32Array([1,0,0,0,0,cx,sx,0,0,-sx,cx,0,0,0,0,1]));}
const COLORS={midnight:[.20,.34,.45],sage:[.52,.65,.56],rose:[.69,.42,.45],ivory:[.92,.85,.67]};
export function makeViewer(canvas,options={}){
 let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});}catch{}
 const unavailable=()=>{canvas.hidden=true;options.onUnavailable?.();};
 if(!gl){console.info('Moonlight 3D: WebGL context unavailable; CSS 3D renderer selected.');return makeCSSViewer(canvas,options);}
 let program,buffer,locations;const shaders=[];try{
  const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('shader: '+(gl.getShaderInfoLog(s)||'compile failed'));shaders.push(s);return s;};
  program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,VERTEX));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FRAGMENT));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('program: '+(gl.getProgramInfoLog(program)||'link failed'));gl.useProgram(program);buffer=gl.createBuffer();locations={};for(const n of ['uMVP','uModel','uLight','uTint','uPower','uGloss','uLinen','uDistance','uTexture'])locations[n]=gl.getUniformLocation(program,n);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [n,size,offset] of [['aPosition',3,0],['aNormal',3,12],['aUV',2,24]]){const a=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,32,offset);}gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 }catch(error){console.warn('Moonlight 3D initialization: '+String(error.message).slice(0,200)+'; CSS 3D renderer selected.');return makeCSSViewer(canvas,options);}
 let fallback=null;canvas.dataset.renderer='webgl';canvas.dataset.auto='false';options.onMode?.('webgl');
 let x=-.08,y=-.38,distance=6.5,color='midnight',material='linen',angle=35,power=1,auto=false,visible=true,lastTime=0,raf=0,dirty=true,stopped=false,textureRequest=0,product=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const activePointers=new Map();let pinchDistance=0;const textureCache=new Map();
 const makeTexture=(draw)=>{const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d');draw(ctx,c);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;};
 const plain=makeTexture((c)=>{c.fillStyle='#fff';c.fillRect(0,0,512,512);});
 const pages=makeTexture(c=>{c.fillStyle='#e6dfcc';c.fillRect(0,0,512,512);for(let i=0;i<512;i+=4){c.fillStyle=i%12===0?'#cfc6b3':'#dad1bd';c.fillRect(0,i,512,1);}});
 let front=makeTexture(c=>{c.fillStyle='#213e52';c.fillRect(0,0,512,512);c.strokeStyle='#d5b778';c.lineWidth=4;c.strokeRect(26,26,460,460);c.fillStyle='#e4ca94';c.font='28px serif';c.textAlign='center';c.fillText('MOONLIGHT',256,245);});
 let back=plain;
 function box(cx,cy,cz,w,h,d,textures,tints){
  const X=w/2,Y=h/2,Z=d/2;
  const faces=[
   [[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z],[0,0,1]],
   [[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z],[0,0,-1]],
   [[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z],[1,0,0]],
   [[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z],[-1,0,0]],
   [[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z],[0,1,0]],
   [[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z],[0,-1,0]]
  ];
  for(let i=0;i<6;i++){const f=faces[i],uv=[[0,0],[1,0],[1,1],[0,1]],verts=[];for(const j of [0,1,2,0,2,3])verts.push(f[j][0]+cx,f[j][1]+cy,f[j][2]+cz,...f[4],...uv[j]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.uniform3fv(locations.uTint,tints[i]);gl.drawArrays(gl.TRIANGLES,0,6);}
 }
 function size(){const ratio=Math.min(devicePixelRatio||1,1.75);const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);return w/h;}
 function draw(now){raf=0;if(stopped||document.hidden||!visible)return;const dt=lastTime?Math.min((now-lastTime)/1000,.05):0;lastTime=now;if(auto&&!reduced.matches&&!activePointers.size){y+=dt*.23;dirty=true;}
  if(dirty){const aspect=size(),model=rotation(x,y),view=identity();view[14]=-distance;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniformMatrix4fv(locations.uMVP,false,multiply(perspective(aspect),multiply(view,model)));gl.uniformMatrix4fv(locations.uModel,false,model);const rad=angle*Math.PI/180;gl.uniform3fv(locations.uLight,[Math.sin(rad)*1.3,1.4,Math.cos(rad)*1.4]);gl.uniform1f(locations.uPower,power);gl.uniform1f(locations.uGloss,material==='foil'?72:material==='matte'?18:10);gl.uniform1f(locations.uLinen,material==='linen'?1:0);gl.uniform1f(locations.uDistance,distance);gl.uniform1i(locations.uTexture,0);
   const tint=COLORS[color],white=[1,1,1],gold=[.72,.57,.31];
   box(.035,0,0,1.99,2.86,.31,[pages,pages,pages,plain,pages,pages],[white,white,white,tint,white,white]);
   box(0,0,.185,2.16,3.04,.055,[front,plain,plain,plain,plain,plain],[white,tint,tint,tint,tint,tint]);
   box(0,0,-.185,2.16,3.04,.055,[plain,back,plain,plain,plain,plain],[tint,white,tint,tint,tint,tint]);
   box(-1.045,0,0,.085,3.04,.41,[plain,plain,plain,plain,plain,plain],[tint,tint,tint,tint,tint,tint]);
   dirty=false;canvas.dataset.rendered='true';canvas.dataset.rotation=String(y.toFixed(3));canvas.dataset.distance=String(distance.toFixed(2));canvas.dataset.material=material;canvas.dataset.color=color;canvas.dataset.lightAngle=String(angle);canvas.dataset.lightPower=String(power);
  }
  if(auto&&!reduced.matches&&!activePointers.size)raf=requestAnimationFrame(draw);
 }
 function request(){dirty=true;if(!raf&&!stopped&&visible&&!document.hidden){lastTime=0;raf=requestAnimationFrame(draw);}}
 function setAuto(value){auto=Boolean(value)&&!reduced.matches;canvas.dataset.auto=String(auto);options.onAuto?.(auto);request();}
 function zoom(delta){distance=Math.min(10,Math.max(4.2,distance+delta));request();}
 function reset(){x=-.08;y=-.38;distance=6.5;request();}
 function textureFor(p){const req=++textureRequest;const key=p.id;if(textureCache.has(key)){[front,back]=textureCache.get(key);request();return;}const image=new Image();image.onload=()=>{if(stopped)return;const drawCover=(ctx,isBack)=>{ctx.fillStyle='#182f43';ctx.fillRect(0,0,512,512);const ratio=Math.max(512/image.width,512/image.height),w=image.width*ratio,h=image.height*ratio;ctx.drawImage(image,(512-w)/2,(512-h)/2,w,h);const gradient=ctx.createLinearGradient(0,180,0,512);gradient.addColorStop(0,'#06152200');gradient.addColorStop(.6,'#061522d9');gradient.addColorStop(1,'#061522');ctx.fillStyle=gradient;ctx.fillRect(0,0,512,512);ctx.strokeStyle='#e2c994';ctx.lineWidth=2;ctx.strokeRect(20,20,472,472);ctx.fillStyle='#ead5ae';ctx.textAlign='center';ctx.font='17px MoonSans, sans-serif';ctx.fillText('MOON / DRBLUEGRAY',256,464);if(!isBack){ctx.fillStyle='#fff3d6';ctx.font='28px MoonSans, sans-serif';const title=p.name.split(' · ')[0];const split=title.length>28?title.lastIndexOf(' ',26):-1;if(split>0){ctx.fillText(title.slice(0,split),256,350,440);ctx.fillText(title.slice(split+1),256,394,440);}else ctx.fillText(title,256,375,440);}else{ctx.font='18px MoonSans, sans-serif';ctx.fillText('ภาพแนวคิด · ยังไม่ใช่รูปเล่มจริง',256,370,430);}};const f=makeTexture(c=>drawCover(c,false)),b=makeTexture(c=>drawCover(c,true));textureCache.set(key,[f,b]);if(req===textureRequest){front=f;back=b;request();}};image.onerror=()=>{options.onStatus?.('ภาพปกยังโหลดไม่สำเร็จ แต่ยังหมุนรูปเล่มจำลองได้');};image.src='/assets/public/art/'+p.art+'.webp';}
 const pointerDown=e=>{if(e.button!==0&&e.pointerType==='mouse')return;canvas.focus({preventScroll:true});activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});try{canvas.setPointerCapture(e.pointerId);}catch{}if(activePointers.size===2){const [a,b]=[...activePointers.values()];pinchDistance=Math.hypot(a.x-b.x,a.y-b.y);}setAuto(false);};
 const pointerMove=e=>{if(!activePointers.has(e.pointerId))return;const old=activePointers.get(e.pointerId);activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size===1){y+=(e.clientX-old.x)*.009;x=Math.min(1.15,Math.max(-1.15,x+(e.clientY-old.y)*.006));}else if(activePointers.size===2){const [a,b]=[...activePointers.values()],n=Math.hypot(a.x-b.x,a.y-b.y);if(pinchDistance)distance=Math.min(10,Math.max(4.2,distance+(pinchDistance-n)*.018));pinchDistance=n;}request();};
 const pointerUp=e=>{activePointers.delete(e.pointerId);pinchDistance=0;request();};
 canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,pointerUp);
 canvas.addEventListener('wheel',e=>{if(document.activeElement!==canvas&&!e.ctrlKey)return;e.preventDefault();zoom(Math.sign(e.deltaY)*.3);},{passive:false});canvas.addEventListener('dblclick',reset);
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','r','R'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')y-=.12;if(e.key==='ArrowRight')y+=.12;if(e.key==='ArrowUp')x=Math.max(-1.15,x-.1);if(e.key==='ArrowDown')x=Math.min(1.15,x+.1);if(e.key==='+'||e.key==='=')zoom(-.3);if(e.key==='-')zoom(.3);if(e.key.toLowerCase()==='r')reset();request();}});
 const resize=new ResizeObserver(request);resize.observe(canvas);
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:.01});observer.observe(canvas);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else request();});reduced.addEventListener('change',()=>{if(reduced.matches)setAuto(false);});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stopped=true;if(raf)cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();fallback=makeCSSViewer(canvas,options);if(product)fallback.setProduct(product);fallback.setColor(color);fallback.setMaterial(material);fallback.setLight(angle,power);fallback.setAuto(false);options.onStatus?.('เปลี่ยนเป็น 3D แบบเบาแล้ว ยังหมุนและปรับรูปเล่มได้ตามเดิม');});
 request();
 return {get available(){return fallback?fallback.available:true;},focus(){if(fallback)fallback.focus();else canvas.focus({preventScroll:true});},setProduct(p){product=p;if(fallback)fallback.setProduct(p);else textureFor(p);},reset(){fallback?fallback.reset():reset();},setAuto(v){fallback?fallback.setAuto(v):setAuto(v);},zoom(v){fallback?fallback.zoom(v):zoom(v);},setColor(v){if(fallback)return fallback.setColor(v);if(COLORS[v])color=v;request();},setMaterial(v){if(fallback)return fallback.setMaterial(v);if(['linen','matte','foil'].includes(v))material=v;request();},setLight(a,p){if(fallback)return fallback.setLight(a,p);angle=a;power=p;request();}};
}
