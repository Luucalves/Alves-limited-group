{
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:1000px)');
const fly=q('.fly');let prog=0;
const onScroll=()=>{const r=fly.getBoundingClientRect();prog=Math.max(0,Math.min(1,-r.top/r.height));q('nav').classList.toggle('on',r.bottom<78)};
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
const seen=(el,fn,o)=>new IntersectionObserver(e=>e.forEach(x=>fn(x.isIntersecting,x.target)),o).observe(el);

/* services: all closed; the panel under the pointer opens and its automation starts, and it closes when the pointer leaves */
const arts=qa('.rows article'),open=a=>arts.forEach(x=>{x.classList.toggle('on',x==a);x.querySelector('button').setAttribute('aria-expanded',x==a)});
arts.forEach(a=>{const b=a.querySelector('button');a.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse'&&!small.matches)open(a)});b.addEventListener('focus',()=>open(a));b.addEventListener('click',()=>open(a));seen(a,v=>a.classList.toggle('seen',v),{threshold:.3})});open(null);q('.rows').addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')open(null)});

/* the middle: a dark stage, kinetic heading, and a luminous network through the emblem */
const mid=q('.mid'),map=q('.map'),cv2=q('.map canvas'),cx=cv2&&cv2.getContext('2d'),fig=q('.map figure'),sides=qa('.map ul').map(u=>[...u.children]),verbs=qa('.verbs li');
const plays=[[0,3],[2],[1]],heat=new Float32Array(4),motionMQ=matchMedia('(prefers-reduced-motion:reduce)'),fineMQ=matchMedia('(pointer:fine)');
const lang=(document.documentElement.lang||'en').slice(0,2),holdSay={en:['Pause','Play'],pt:['Pausar','Continuar'],es:['Pausar','Continuar']}[lang]||['Pause','Play'];
const hiPhrase={en:'in the middle',pt:'entre os dois lados',es:'entre los dos lados'}[lang]||'';
let calmNow=motionMQ.matches,act=0,since=0,held=false,inView=false,paused=false,running=false,laid=false,intro=0,t0=0,enter=0,mx=0,my=0,sx=0,sy=0,scrollY=0;
let links=[],sparks=[],holdBtn=null,emblem=null;
const rnd=i=>{const x=Math.sin(i*127.1)*43758.5;return x-Math.floor(x)};
const ease=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3);
const pick=i=>{act=i;since=performance.now();sides.forEach(s=>s.forEach((l,k)=>l.classList.toggle('on',plays[i].includes(k))));verbs.forEach((v,k)=>{v.classList.toggle('on',k==i);v.querySelector('button').setAttribute('aria-pressed',k==i?'true':'false')})};
verbs.forEach((v,i)=>{const b=v.querySelector('button');b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>pick(i));v.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse'){held=true;pick(i)}});v.addEventListener('pointerleave',()=>{held=false;since=performance.now()})});
const splitKin=el=>{if(!el||el.dataset.kin)return;const text=el.textContent.trim();el.dataset.kin='1';const vh=document.createElement('span');vh.className='vh';vh.textContent=text;const kin=document.createElement('span');kin.className='kin';kin.setAttribute('aria-hidden','true');
 const words=text.split(/\s+/), hiWords=hiPhrase.split(/\s+/).filter(Boolean);let hiFrom=-1;for(let i=0;i<=words.length-hiWords.length;i++){if(hiWords.every((w,j)=>words[i+j]===w))hiFrom=i}words.forEach((w,i)=>{const wrap=document.createElement('span');wrap.className='w';wrap.style.setProperty('--d',(i*0.075)+'s');const inn=document.createElement('i');inn.textContent=w;if(hiFrom>=0&&i>=hiFrom&&i<hiFrom+hiWords.length)inn.classList.add('hi');wrap.appendChild(inn);kin.appendChild(wrap)});
 el.replaceChildren(vh,kin)};
if(mid){
 splitKin(q('.mid h2'));
 holdBtn=document.createElement('button');holdBtn.type='button';holdBtn.className='hold';holdBtn.textContent=holdSay[0];holdBtn.setAttribute('aria-pressed','false');
 holdBtn.addEventListener('click',()=>{paused=!paused;holdBtn.setAttribute('aria-pressed',paused?'true':'false');holdBtn.textContent=paused?holdSay[1]:holdSay[0];if(paused){halt();settle()}else kick()});
 mid.appendChild(holdBtn);
 mid.classList.add('ready');
}
const bez=(p,t)=>{const u=1-t;return{x:u*u*u*p[0].x+3*u*u*t*p[1].x+3*u*t*t*p[2].x+t*t*t*p[3].x,y:u*u*u*p[0].y+3*u*u*t*p[1].y+3*u*t*t*p[2].y+t*t*t*p[3].y}};
const sampleCubic=(p,n=48)=>{const pts=[];for(let i=0;i<=n;i++)pts.push(bez(p,i/n));return pts};
const pack=pts=>{const lengths=[0];for(let i=1;i<pts.length;i++)lengths.push(lengths[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));return{pts,lengths,total:lengths[lengths.length-1]||1}};
const pathPoint=(path,u)=>{const d=Math.max(0,Math.min(1,u))*path.total;let i=1;while(i<path.lengths.length-1&&path.lengths[i]<d)i++;const a=path.pts[i-1],b=path.pts[i],seg=path.lengths[i]-path.lengths[i-1],f=seg?(d-path.lengths[i-1])/seg:0;return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}};
const strokePath=(path,from,to,width,color,blur=0)=>{cx.beginPath();for(let i=0;i<=56;i++){const q=pathPoint(path,from+(to-from)*i/56);if(i===0)cx.moveTo(q.x,q.y);else cx.lineTo(q.x,q.y)}cx.strokeStyle=color;cx.lineWidth=width;cx.lineCap='round';cx.lineJoin='round';if(blur){cx.shadowColor='#efd58e';cx.shadowBlur=blur}cx.stroke();cx.shadowBlur=0};
const desktopPath=(li,side,idx,box,f)=>{const r=li.getBoundingClientRect();const a=side?{x:r.left-box.left-2,y:r.top+r.height/2-box.top}:{x:r.right-box.left+2,y:r.top+r.height/2-box.top};const b=side?{x:f.left-box.left+f.width*.92,y:f.top-box.top+f.height/2+(idx-1.5)*f.height*.16}:{x:f.left-box.left+f.width*.08,y:f.top-box.top+f.height/2+(idx-1.5)*f.height*.16};const c1={x:a.x+(b.x-a.x)*.42,y:a.y+(idx-1.5)*18},c2={x:a.x+(b.x-a.x)*.78,y:b.y+(idx-1.5)*8};return pack(sampleCubic([a,c1,c2,b]))};
const phonePath=(li,i,side,box,f)=>{const r=li.getBoundingClientRect();const bottom=side===1,outer=bottom?i>=2:i<2,left=(r.left+r.width/2)<(box.left+box.width/2);const cx0=f.left-box.left+f.width/2,cy0=f.top-box.top+f.height/2;const target={x:cx0+(left?-1:1)*(outer?f.width*.28:f.width*.12),y:bottom?f.bottom-box.top-4:f.top-box.top+4};const pts=[];const add=(x,y)=>{if(!pts.length||Math.hypot(pts[pts.length-1].x-x,pts[pts.length-1].y-y)>.4)pts.push({x,y})};const line=(a,b,n=10)=>{for(let k=pts.length?1:0;k<=n;k++){const u=k/n;add(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u)}};let entry;if(!outer){entry={x:r.left+r.width/2-box.left,y:(bottom?r.top:r.bottom)-box.top};const dy=(target.y-entry.y)*.55;sampleCubic([entry,{x:entry.x,y:entry.y+dy},{x:target.x,y:target.y-dy},target]).forEach(q=>add(q.x,q.y))}else{entry={x:(left?r.left:r.right)-box.left,y:r.top+r.height/2-box.top};const rail=left?12:box.width-12,dir=bottom?-1:1,sign=left?-1:1,rad=7;line(entry,{x:rail-sign*rad,y:entry.y});for(let k=1;k<=8;k++){const a=k/8*Math.PI/2;add(rail-sign*rad+sign*rad*Math.sin(a),entry.y+dir*rad-dir*rad*Math.cos(a))}const turn={x:rail,y:bottom?f.bottom-box.top+36:f.top-box.top-36};line(pts[pts.length-1],turn);const dy=(target.y-turn.y)*.6;sampleCubic([turn,{x:turn.x,y:turn.y+dy},{x:target.x,y:target.y-dy},target]).forEach(q=>add(q.x,q.y))}if(bottom)pts.reverse();const path=pack(pts);path.entry=bottom?pts[pts.length-1]:pts[0];path.bottom=bottom;path.i=i;return path};
const lay=()=>{if(!map||!cv2||!cx)return;const box=map.getBoundingClientRect(),f=fig.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.5),up=getComputedStyle(map).getPropertyValue('--up').trim()=='1';
 cv2.width=Math.max(1,Math.round(box.width*d));cv2.height=Math.max(1,Math.round(box.height*d));cx.setTransform(d,0,0,d,0,0);links=[];
 sides.forEach((side,s)=>side.forEach((li,i)=>{links.push(up?phonePath(li,i,s,box,f):desktopPath(li,s,i,box,f));links[links.length-1].i=i;links[links.length-1].s=s}));
 laid=true;paint(performance.now())};
let scene=0,ignited=false;
const paint=t=>{if(!cx||!map)return;const w=map.clientWidth,h=map.clientHeight;cx.clearRect(0,0,w,h);cx.lineCap='round';
 const up=getComputedStyle(map).getPropertyValue('--up').trim()=='1';
 const done=calmNow||paused;const clock=done?12:scene;
 links.forEach((path,n)=>{const i=path.i,bottom=!!path.bottom;const start=up?(bottom?5.35+i*.12:2.35+i*.16):2.55+n*.16;const travel=done?1:ease(Math.max(0,Math.min(1,(clock-start)/1.5)));const base=done?1:Math.max(0,Math.min(1,(clock-start)/.3));if(base<=0&&!done)return;
  strokePath(path,0,Math.max(travel,.02),1.35,`rgba(224,189,98,${.42*base})`);
  if(travel>0&&travel<1){strokePath(path,Math.max(0,travel-.2),travel,2.6,'rgba(255,236,180,.96)',14);const q=pathPoint(path,travel);const g=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,14);g.addColorStop(0,'rgba(255,244,210,.98)');g.addColorStop(.35,'rgba(224,189,98,.55)');g.addColorStop(1,'rgba(224,189,98,0)');cx.fillStyle=g;cx.beginPath();cx.arc(q.x,q.y,14,0,6.283);cx.fill()}
  else if(travel>=1){const on=plays[act].includes(i);strokePath(path,0,1,on?2.4:1.8,on?'rgba(255,236,180,.98)':'rgba(224,189,98,.78)',on?10:5);if(!done){const head=(clock*.35+n*.13+(bottom?.5:0))%1;strokePath(path,Math.max(0,head-.16),head,2.2,'rgba(255,236,180,.78)',8)}}
  if(path.entry){cx.beginPath();cx.fillStyle=travel>=1?'#ffe6ae':'#c9a84c';cx.arc(path.entry.x,path.entry.y,3.1,0,6.283);cx.fill()}
  const li=sides[path.s][i];if(li){const lit=done|| (bottom?travel>=.98:clock>=start);li.classList.toggle('lit',lit)}
 })};
const drawEmblem=t=>{if(emblem)emblem(t)};
const frame=t=>{if(!running)return;if(!t0)t0=t;const dt=Math.min(.05,(t-(frame.last||t))/1000);frame.last=t;
 intro=Math.min(1,intro+dt/1.15);enter=Math.min(1,enter+dt/.85);if(!frame.prev)frame.prev=t;scene+=Math.min(.25,Math.max(0,(t-frame.prev)/1000));frame.prev=t;
 if(scene>5.4&&!ignited){ignited=true;mid&&mid.classList.add('ignite')}
 for(let i=0;i<4;i++)heat[i]+=((plays[act].includes(i)?1:0)-heat[i])*.08;
 if(!held&&!paused&&scene>8.2&&t-since>4600)pick((act+1)%3);
 if(fineMQ.matches&&!small.matches){sx+=(mx-sx)*Math.min(1,dt*3);sy+=(my-sy)*Math.min(1,dt*3);if(Math.abs(mx-sx)<.002)sx=mx;if(Math.abs(my-sy)<.002)sy=my}else{sx=0;sy=0}
 if(mid){const r=mid.getBoundingClientRect();scrollY=Math.max(-1,Math.min(1,(innerHeight/2-r.top-r.height/2)/innerHeight));mid.style.setProperty('--px',(sx*8)+'px');mid.style.setProperty('--py',(sy*6+scrollY*6)+'px');mid.style.setProperty('--sy',(scrollY*10)+'px')}
 paint(t);drawEmblem(t);requestAnimationFrame(frame)};
const kick=()=>{if(running||!inView||paused||calmNow||document.hidden)return;running=true;frame.last=0;frame.prev=0;requestAnimationFrame(frame)};
const halt=()=>{running=false};
const settle=()=>{intro=1;enter=1;scene=12;ignited=true;mid&&mid.classList.add('ignite');for(let i=0;i<4;i++)heat[i]=plays[act].includes(i)?1:.35;paint(performance.now());drawEmblem(calmNow?0:performance.now());if(mid){mid.style.setProperty('--px','0px');mid.style.setProperty('--py','0px');mid.style.setProperty('--sy','0px')}};
pick(0);
if(map){new ResizeObserver(()=>{lay()}).observe(map);document.fonts?.ready.then(lay)}
if(mid){
 addEventListener('pointermove',e=>{if(!fineMQ.matches||small.matches)return;const r=mid.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5);my=((e.clientY-r.top)/r.height-.5)},{passive:true});
 seen(mid,v=>{inView=v;mid.classList.toggle('live',v);if(v){scene=0;ignited=false;mid.classList.remove('ignite');mid.classList.add('inv');sides.forEach((s,si)=>s.forEach((li,i)=>li.style.setProperty('--d',(0.55+si*.08+i*.07)+'s')));if(calmNow||paused){settle()}else kick()}else halt()},{threshold:.18});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();else if(inView)kick()});
const onMotion=()=>{calmNow=motionMQ.matches;if(mid)mid.classList.toggle('still',calmNow);if(calmNow){halt();mid&&mid.classList.add('inv');settle();if(holdBtn)holdBtn.hidden=true}else{if(holdBtn)holdBtn.hidden=false;if(inView)kick()}};
motionMQ.addEventListener('change',onMotion);onMotion();
if(mid){const r=mid.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>80){inView=true;mid.classList.add('inv');if(calmNow||paused)settle();else kick()}
 setTimeout(()=>{if(!mid.classList.contains('inv')){mid.classList.add('inv');settle()}},2800)}

/* the emblem itself: a solid piece in the metal of the opening gate; the drawn mark stays if WebGL is missing */
{const ec=q('#em'),g=ec&&ec.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true});
if(g){const fs=`#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float T;uniform float E;
float bx(vec2 p,vec2 a,vec2 b){vec2 c=(a+b)*.5,h=(b-a)*.5,d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float sg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float mk(vec2 p){float d=bx(p,vec2(111.,113.),vec2(289.,132.));d=min(d,bx(p,vec2(123.,113.),vec2(142.,289.)));d=min(d,bx(p,vec2(123.,270.),vec2(177.,289.)));d=min(d,bx(p,vec2(196.,113.),vec2(215.,289.)));
 vec2 q=p-vec2(245.,252.);float a=min(sg(p,vec2(272.5,125.),vec2(272.5,252.)),sg(p,vec2(200.,279.5),vec2(245.,279.5)));if(q.x>0.&&q.y>0.)a=abs(length(q)-27.5);return min(d,max(a-9.5,220.-p.x));}
float cl(vec2 p){float d=min(sg(p,vec2(113.,122.5),vec2(287.,122.5)),sg(p,vec2(132.5,122.5),vec2(132.5,279.5)));d=min(d,min(sg(p,vec2(132.5,279.5),vec2(175.,279.5)),sg(p,vec2(205.5,122.5),vec2(205.5,287.))));d=min(d,min(sg(p,vec2(272.5,122.5),vec2(272.5,252.)),sg(p,vec2(222.,279.5),vec2(245.,279.5))));vec2 q=p-vec2(245.,252.);if(q.x>0.&&q.y>0.)d=min(d,abs(length(q)-27.5));return d;}
const float D=15.;
float map(vec3 p){vec2 q=vec2(p.x+200.,201.-p.y);float d=mk(q);vec2 w=vec2(d,abs(p.z)-D)+1.6;float s=min(max(w.x,w.y),0.)+length(max(w,0.))-1.6;if(s<6.){float c=cl(q);float gr=max(c-2.2,D-3.4-abs(p.z));s=max(s,-gr);}return s;}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
vec3 env(vec3 d){float h=d.y*.5+.5;vec3 c=mix(vec3(.018,.024,.040),vec3(.62,.50,.32),smoothstep(.08,1.,h));c*=.50+.50*smoothstep(-.9,.6,d.x);
 float b1=smoothstep(.10,.0,abs(d.x+.62)-.12)*smoothstep(-.35,.1,d.y),b2=smoothstep(.08,.0,abs(d.x-.70)-.06)*smoothstep(-.6,-.1,d.y),b3=smoothstep(.12,0.,abs(d.y-.72)-.09);c+=vec3(1.,.94,.78)*(b1*.95+b2*1.15+b3*1.35);c*=1.-.72*smoothstep(.16,.0,abs(d.x-.12)-.12)*smoothstep(.5,.0,abs(d.y));return c;}
vec4 shot(vec2 f){vec2 u=(f-.5*R)/R.y;float e=clamp(E,0.,1.);mat3 M=ry(sin(T*.18)*(.04+.08*e)-.05)*rx(.07+.015*sin(T*.14));vec3 ro=M*vec3(0.,0.,760./(.86+.14*e)),rd=M*normalize(vec3(u*vec2(1.,1.),-2.62));
 float t=600.,s;bool hit=false;for(int i=0;i<72;i++){vec3 p=ro+rd*t;s=map(p);if(s<.10){hit=true;break;}t+=s*.95;if(t>940.)break;}if(!hit)return vec4(0.);
 vec3 p=ro+rd*t;vec2 ee=vec2(.35,-.35);vec3 nn=normalize(ee.xyy*map(p+ee.xyy)+ee.yyx*map(p+ee.yyx)+ee.yxy*map(p+ee.yxy)+ee.xxx*map(p+ee.xxx));
 vec2 q=vec2(p.x+200.,201.-p.y);float c=cl(q),gv=smoothstep(3.0,2.0,c)*step(abs(p.z),D-1.2)*step(D-5.,abs(p.z));
 mat3 I=transpose(M);float br=fract(sin(dot(floor(q*vec2(.9,7.)),vec2(12.9898,78.233)))*43758.5)-.5;vec3 nv=normalize(I*nn+vec3((q.x-200.)*.0030,(201.-q.y)*.0026+br*.028,0.)),vd=I*rd,rf=reflect(vd,nv);float fr=pow(1.-max(0.,-dot(nv,vd)),4.2);
 float ao=clamp(map(p+nn*7.)/7.,0.,1.)*.55+.45;vec3 Ev=env(rf),dif=env(nv)*.5;
 vec3 F=mix(vec3(.96,.68,.26),vec3(1.,.94,.76),fr),col=F*(Ev*.98+dif*.38);
 float al=(q.x-111.)*.55+(q.y-113.)*.8,w=fract(al/520.-T*.16),pu=pow(1.-w,7.)+pow(w,40.);col=mix(col,vec3(.46,.29,.08)+vec3(1.,.82,.46)*(.50+pu*1.7),gv);col+=vec3(1.,.74,.34)*pu*.20*exp(-max(0.,c-2.)*.32)*step(.9,abs(nn.z));
 col+=vec3(1.,.78,.40)*pow(fr,1.25)*.58;col*=ao;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);col=pow(col,vec3(1./2.05));return vec4(col*e,e);}
void main(){vec4 c=vec4(0.);for(int i=0;i<2;i++)c+=shot(gl_FragCoord.xy+(i==0?vec2(.25):vec2(-.25)));o=c*.5;}`;
const pr=g.createProgram();for(const[a,b]of[[35633,'#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}'],[35632,fs]]){const s=g.createShader(a);g.shaderSource(s,b);g.compileShader(s);if(!g.getShaderParameter(s,35713))throw Error(g.getShaderInfoLog(s));g.attachShader(pr,s)}g.linkProgram(pr);g.useProgram(pr);const u=k=>g.getUniformLocation(pr,k);let k=1,slow=0,cnt=0,last=0;
emblem=t=>{const d=Math.min(devicePixelRatio||1,1.5)*k,w=Math.max(1,Math.round(ec.clientWidth*d));if(ec.width!=w){ec.width=ec.height=w}g.viewport(0,0,w,w);g.uniform2f(u('R'),w,w);g.uniform1f(u('T'),(calmNow||paused)?0:t/1000);g.uniform1f(u('E'),calmNow?1:enter);g.drawArrays(4,0,3);fig.classList.add('ok');
  const gap=t-last;last=t;if(!calmNow&&gap<500&&++cnt>5){slow+=gap;if(cnt>=25){if(slow/20>30&&k>.45)k*=.75;slow=0;cnt=5}}};
if(calmNow)emblem(0)}
else if(fig){fig.classList.remove('ok')}
}

/* the phone: four moments, from night to morning */
const eq=q('.eq'),steps=qa('.eq li'),clock=qa('[data-clock]'),times=['03:12','03:13','08:30','08:45'];let tm=0,byHand=false;
const show=(i,auto)=>{clearTimeout(tm);eq.dataset.step=i;steps.forEach((s,k)=>s.querySelector('button').setAttribute('aria-current',k==i?'step':'false'));clock.forEach(c=>c.textContent=times[i]);eq.classList.toggle('auto',!!auto);if(auto)tm=setTimeout(()=>show((i+1)%4,true),i==3?7000:i==2?5200:3600)};
steps.forEach((s,i)=>s.querySelector('button').addEventListener('click',()=>{byHand=true;show(i)}));let going=false;
if(calm)show(2);else{show(0);seen(q('.ph1'),v=>{if(v&&!going){going=true;if(!byHand)show(0,true)}else if(!v&&going){going=byHand=false;clearTimeout(tm)}},{threshold:.35})}

/* opening: clean sea and gate, a ship that sails out towards us, light through the emblem, aircraft around it */
const cv=q('#gl'),gl=!calm&&cv.getContext('webgl2',{antialias:false,alpha:false});
if(gl){const load=s=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=()=>n(Error('Could not load '+s));i.src=s});
Promise.all(['home/img/gate-clean.jpg','home/img/gate-mask.png','home/img/ship-cut.jpg','home/img/ship-shape.png'].map(load)).then(im=>{
const vs='#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}',fs=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D t,m,s,D;uniform vec2 R,F,M;uniform float T,P;
const float ia=16./9.;const vec3 GOLD=vec3(1.,.74,.36);
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float box(vec2 u,vec4 b,float e){vec2 a=smoothstep(b.xy-e,b.xy+e,u)*(1.-smoothstep(b.zw-e,b.zw+e,u));return a.x*a.y;}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
// one aircraft: q in units of its half length, nose towards +x
vec4 jet(vec2 q,float e,float id){float b=min(seg(q,vec2(-1.,0.),vec2(1.,0.))-.095,min(seg(q,vec2(.22,0.),vec2(-.42,.86))-.07,seg(q,vec2(.22,0.),vec2(-.36,-.56))-.06));b=min(b,min(seg(q,vec2(-.85,0.),vec2(-1.14,.36))-.05,seg(q,vec2(-.85,0.),vec2(-1.08,-.26))-.045));
 float bl=pow(max(0.,sin(T*2.6+id*2.1)),24.);vec3 c=mix(vec3(.80,.78,.78),vec3(1.,.86,.68),smoothstep(.1,-.1,q.y));c+=GOLD*0.+vec3(1.,.95,.85)*bl*exp(-dot(q+vec2(.9,0.),q+vec2(.9,0.))*9.);return vec4(c,max((1.-smoothstep(-e,e,b))*.95,bl*exp(-dot(q+vec2(.9,0.),q+vec2(.9,0.))*5.)*.8));}
void orbit(inout vec3 k,vec2 u,vec2 C,float a,float b,float tilt,float th,float sz,float px,float gate,float id){
 vec2 q=(u-C)*vec2(ia,1.);float ct=cos(tilt),st=sin(tilt);q=vec2(q.x*ct+q.y*st,-q.x*st+q.y*ct);vec2 e=q/vec2(a,b);float r=length(e);if(r<.4||r>1.7)return;
 float ang=atan(e.y,e.x),d=(r-1.)*r/length(q/vec2(a*a,b*b)),back=mod(th-ang,6.28318),front=smoothstep(-.06,.10,e.y),near=.72+.34*sin(ang),vis=mix(1.-gate,1.,front);
 float w=px*.8+.0011*near+back*.0010;k=mix(k,vec3(1.,.82,.60),exp(-d*d/(w*w))*exp(-back*1.15)*.62*vis);
 vec2 pp=vec2(a*cos(th),b*sin(th)),dr=normalize(vec2(-a*sin(th),b*cos(th)));float fr=smoothstep(-.06,.10,sin(th)),z=sz*(.72+.34*sin(th));vec2 v=(q-pp)/z;if(dot(v,v)>9.)return;v=vec2(dot(v,dr),dot(v,vec2(-dr.y,dr.x)));vec4 j=jet(v,px/z,id);k=mix(k,j.rgb,j.a*mix(1.-gate,1.,fr));}
void line(inout vec3 k,vec2 u,vec2 at,vec2 dir,float sz,float px,float gate,float id){vec2 d=normalize(dir*vec2(ia,1.)),q=(u-at)*vec2(ia,1.),p=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)))/sz;
 float tr=smoothstep(-46.,-1.5,p.x)*step(p.x,-.9),w=.10+(-p.x)*.012;k=mix(k,vec3(.95,.78,.66),exp(-pow((abs(p.y)-.16)/w,2.))*tr*.4*(1.-gate));if(dot(p,p)<9.){vec4 j=jet(p,px/sz,id);k=mix(k,j.rgb,j.a*.85*(1.-gate));}}
vec4 stx(vec2 v,float l){v=clamp(v,vec2(.003),vec2(.997,.994));vec3 c=textureLod(s,vec2(v.x,v.y*.5),l).rgb;return vec4(c,textureLod(s,vec2(v.x,v.y*.5+.5),l).r);}
// slope of a travelling sea at a point of the water plane (x across, y away from us, in eye heights)
vec2 SL;
vec2 sea(vec2 w,float t){vec2 g=vec2(0.);float f=.16,a=1.,an=.5;for(int i=0;i<6;i++){vec2 d=vec2(sin(an),cos(an));float ph=dot(w,d)*f+t*1.9*sqrt(f)+n(w*f*.35+float(i)*7.)*3.2,e=exp(sin(ph)-1.)*cos(ph),fade=1.-smoothstep(.25,1.1,f*w.y*w.y*.0011);g+=d*e*a*fade;a*=.80;f*=1.83;an+=2.1*(mod(float(i),2.)<.5?.45:-.38);}return g;}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+3.7)*.29+n(p*4.3+9.1)*.16;}
// where the hull meets the water in the picture, raised over the bow wave
float wl(float x){return mix(.800,.897,smoothstep(.12,.42,x))-.098*exp(-pow((x-.645)/.078,2.))-.040*smoothstep(.70,.80,x);}
vec3 grade(vec3 c,vec2 v,float hz){vec3 g=c*vec3(1.12,.93,.80)*.92+vec3(1.,.62,.32)*.11*smoothstep(.45,.95,v.x)*(1.-v.y*.6);return mix(g,vec3(.33,.29,.28),hz*.42);}
// a ship on a straight course along its own bow: w px under the horizon, so it grows as it comes closer
void ship(inout vec3 k,vec2 p,float w,float left,float tp,float id){
 float sc=w*3.2/605.,ap=smoothstep(47.,57.,w)*(1.-left);if(ap<=0.)return;vec2 c=vec2(952.+9.8*w,1192.+w),d0=p-c;float hz=1.-smoothstep(50.,96.,w),wp=p.y-1192.;
 // slow, uneven pitch and heave of a heavy ship
 float pit=.0050*sin(T*.46+id)+.0030*sin(T*.71+1.3+id),hv=w*(.013*sin(T*.38+id)+.008*sin(T*.59+2.));
 // yaw and pitch: the shape map says how far forward each part is, so bow, cargo and bridge move by different amounts
 vec2 turn=vec2(.0070*sin(T*.31+id)+.016*(w-95.)/100.,.0085*sin(T*.62+id)+.0040*sin(T*.97+1.+id));
 // wake: two bow waves opening behind it and churned water astern, fixed to the sea while the ship moves on
 if(wp>5.){float X=(p.x-952.)/wp-9.8,B=3516./wp-3516./w,bow=B+11.,ast=B-10.;vec2 W=vec2(X*1.7,3516./wp*.55);float nz=fbm(W+vec2(id*3.,-T*.05)),fz=fbm(W*2.7+vec2(T*.10,0.));
  if(bow>0.){float ax=abs(X)-1.7-.30*bow,arm=exp(-pow(ax/(.35+.050*bow),2.))*exp(-bow*.040)*smoothstep(0.,2.,bow),tr=exp(-pow(max(0.,abs(X)-1.2)/(.8+.03*max(ast,0.)),2.))*smoothstep(-2.,3.,ast)*exp(-max(ast,0.)*.022);
   float fo=clamp(arm*smoothstep(.40,.72,nz)*1.15+tr*smoothstep(.36,.70,fz)*.9,0.,1.);k*=1.-arm*.16*(1.-nz);k=mix(k,vec3(.60,.55,.55)*(.75+.5*nz),fo*ap*.62*(1.-hz*.6));}}
 vec2 d=d0-vec2(0.,hv);d=vec2(d.x+d.y*pit,d.y-d.x*pit);const vec2 O=vec2(770.,790.),Z=vec2(1480.,880.);vec2 v=(d/sc+O)/Z,v0=(d0/sc+O)/Z;
 if(v0.x<-.05||v0.x>1.05||v0.y<-.05||v0.y>1.9)return;float l=max(0.,log2(tp*(1960./1480.)/sc));
 // the hull darkens and doubles on the water
 if(p.y>1192.){float base=.885-.045*smoothstep(.75,.1,v0.x);vec2 rv=vec2(v0.x+SL.x*.018,2.*base-v0.y+SL.y*.045);if(v0.y>.78&&rv.y>0.&&rv.y<1.&&rv.x>0.&&rv.x<1.){vec4 r=stx(rv+vec2(fbm(v0*vec2(18.,60.)-vec2(0.,T*.5))-.5,0.)*.035,l+4.4);k=mix(k,r.rgb*vec3(.50,.42,.40)*(1.+SL.y*.3),r.a*ap*.66*(1.-smoothstep(.88,1.55,v0.y)));}
  k*=1.-ap*.45*exp(-pow((v0.y-wl(v0.x)-.015)/.035,2.))*smoothstep(.10,.18,v0.x)*(1.-smoothstep(.70,.80,v0.x));}
 float sea=(fbm(vec2(v0.x*26.+T*.55,v0.y*30.-T*.2))-.5),lap=smoothstep(-.010,.012,v0.y-wl(v0.x)+sea*.030);
 // hull, cut by the moving water
 if(v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){vec2 vs=v;for(int i=0;i<3;i++)vs=v-(textureLod(D,vs,0.).r-.5)*turn;v=vs;vec4 a=stx(v,l);vec3 g=grade(a.rgb,v,hz),sh=textureLod(D,v,0.).rgb;
  // low sun from the right: faces turned to it warm up, the long side stays in shade, the steel shows a sheen that slides as the ship turns
  float lm=dot(a.rgb,vec3(.35,.5,.15));g*=mix(vec3(.88,.91,.98),vec3(1.34,1.22,1.08),smoothstep(.12,.64,sh.g));g+=vec3(1.,.58,.28)*smoothstep(.72,.93,sh.g)*(.035+lm*.35);
  g+=vec3(.62,.56,.58)*sh.b*pow(max(0.,1.-abs(sh.g-.31-turn.x*7.)*7.),2.)*(.045+lm*.12);
  // light thrown up from the waves plays on the overhanging hull
  vec2 cq=vec2(v.x*30.+sin(v.y*24.+T*.8)*.5,v.y*44.+T*.55);float cs=pow(1.-abs(2.*n(cq+n(cq*.7-T*.3)*1.4)-1.),5.);g+=vec3(1.,.70,.46)*cs*sh.b*smoothstep(.56,.84,v.y)*(.05+lm*.20)*(1.-hz);
  vec2 e=vec2(1.6/1120.,1.6/666.);vec3 L=vec3(.35,.5,.15);float ed=abs(dot(stx(v+vec2(e.x,0.),l).rgb-stx(v-vec2(e.x,0.),l).rgb,L))+abs(dot(stx(v+vec2(0.,e.y),l).rgb-stx(v-vec2(0.,e.y),l).rgb,L));ed=smoothstep(.05,.30,ed);
  // the emblem reads the cargo while the ship is still between its legs
  float X=p.x/2560.,sy=.5+.5*sin(T*.7),bay=smoothstep(.553,.566,X)*(1.-smoothstep(.66,.74,X))*(1.-smoothstep(92.,120.,w)),row=v.y-(.12+.62*sy);g+=GOLD*bay*(ed*(1.-smoothstep(.50,.60,v.y))*(.10+.9*exp(-row*row*110.)));
  g+=vec3(1.,.8,.5)*smoothstep(.72,.95,a.r)*step(v.y,.3)*.55;k=mix(k,g,a.a*ap*(1.-lap));}
 // foam: streams aft along the side and away from the bow, never still
 if(v0.x>0.&&v0.x<1.&&v0.y>.74&&v0.y<1.){float bw=exp(-pow((v0.x-.665)/.13,2.)),st=1.+bw*(.16*sin(T*.71+2.9+id)+.10*sin(T*1.13));vec2 vf=vec2(v0.x,.93+(v0.y-.93)/st);
  vec2 fl=mix(vec2(-.085,.012),vec2(.050,.020),smoothstep(.69,.76,v0.x));float q=T*.42,f1=fract(q),f2=fract(q+.5);vec2 wo=(vec2(fbm(v0*vec2(30.,24.)+vec2(T*.9,0.)),fbm(v0*vec2(28.,30.)-vec2(0.,T*.8)))-.5)*vec2(.018,.022);
  vec4 F=mix(stx(vf-fl*(f1-.5)+wo,l),stx(vf-fl*(f2-.5)+wo,l),abs(2.*f1-1.));float br=fbm(vec2(v0.x*22.+T*(v0.x<.70?1.9:-1.1),v0.y*46.-T*.5)),white=smoothstep(.20,.55,dot(F.rgb,vec3(.333)));
  k=mix(k,grade(F.rgb,v0,hz)*(.82+.4*br),F.a*ap*lap*mix(.55,1.,white)*smoothstep(.12,.46,br+white*.32));
  // spray thrown up by the bow
  vec2 sp=(v0-vec2(.640,.835-.012*st))/vec2(.085,.062*st);float mi=exp(-dot(sp,sp)*1.4)*smoothstep(.42,.80,fbm(vec2(v0.x*34.+T*.7,v0.y*40.+T*1.9)));k=mix(k,vec3(.78,.74,.74),mi*ap*.50*(1.-hz*.5));}}
void main(){vec2 z0=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;float sa=R.x/R.y;vec2 sc=sa>ia?vec2(1.,ia/sa):vec2(sa/ia,1.);vec2 u=z0*sc+(1.-sc)*F;
 float z=1.+.03*(1.-exp(-T*.09))+P*.14;vec2 c=vec2(.68,.62);u=c+(u-c)/z;u+=M*.004;float y=u.y,tp=2560.*sc.x/(R.x*z),px=1.2/(R.y*z)*sc.y;
 vec2 mk=texture(m,u).rg;float gate=smoothstep(.3,.7,mk.r),left=smoothstep(.3,.7,mk.g);
 float wet=smoothstep(.829,.842,y)*(1.-gate),dep=clamp((y-.82)/.18,0.,1.);
 // the sea: swell and chop travel towards us and tilt the photographed water, which drifts with them
 vec2 sl=vec2(0.);if(y>.829)sl=sea(vec2((u.x-.37)*2560./((y-.8278)*1440.),2400./((y-.8278)*1440.)),T);SL=sl*wet;
 vec2 dr=vec2(-.010,.0035)*dep*wet,wob=sl*vec2(.0035,.0060)*wet*(.10+dep);float q=T*.11,f1=fract(q),f2=fract(q+.5);
 vec2 uv=u+wob;vec3 k=mix(texture(t,uv-dr*(f1-.5)).rgb,texture(t,uv-dr*(f2-.5)).rgb,abs(2.*f1-1.));
 k*=1.+wet*clamp(sl.y*.55+sl.x*.18,-.42,.75)*(.35+.65*dep);float a=n(vec2(u.x*ia*40.+T*.3,y*300.-T*.8)),b=n(vec2(u.x*ia*70.-T*.4,y*420.+T*.9));
 k+=wet*vec3(1.,.62,.30)*smoothstep(.45,1.35,sl.y+a*.5)*.30*smoothstep(.52,1.,u.x)*(1.-dep*.45);
 // the emblem: powers up, then light keeps travelling through it
 vec3 l1=textureLod(t,uv,.6).rgb,l3=textureLod(t,uv,2.6).rgb,l5=textureLod(t,uv,5.2).rgb;float g=gate*box(u,vec4(.468,.05,.888,.875),.004),hp=max(0.,dot(l1-l5,vec3(.5,.4,-.1))-.045),gw=max(0.,dot(l3-l5,vec3(.5,.4,-.1))-.010);
 float top=1.-smoothstep(.2,.27,y),run=mix((.87-y)*1.15,.8+(u.x-.47)*2.1,top),up=T*.62-.15,lit=smoothstep(run-.05,run+.25,up),ph=mod(T*.42,2.6)-.35,ph2=mod(T*.42+1.3,2.6)-.35,pu=exp(-pow((run-ph)*5.,2.))+exp(-pow((run-ph2)*5.,2.)),first=exp(-pow((run-up)*3.2,2.));
 k*=1.-gate*.10*(1.-lit);k+=GOLD*g*(hp*(lit*2.3+pu*7.+first*8.)+gw*(lit*1.5+pu*6.5+first*8.));
 k+=GOLD*g*pu*.045;
 // its light on the water
 if(y>.865){float rc=box(u,vec4(.508,.865,.556,1.),.012)+box(u,vec4(.690,.865,.737,1.),.012)+box(u,vec4(.80,.865,.87,1.),.02)*.8,rr=(y-.87)*1.1,p2=exp(-pow((rr-ph)*3.,2.))+exp(-pow((rr-ph2)*3.,2.));k+=GOLD*rc*(.05*lit+p2*.34)*smoothstep(.42,.8,a*.6+b*.5)*(1.-smoothstep(.93,1.,y));}
 // aircraft
 if(y<.62){for(int i=0;i<3;i++){float f=float(i),q=fract(T/(44.+f*13.)+.13+f*.37),dirn=i==1?-1.:1.;vec2 A=vec2(dirn>0.?-.15:1.2,.13+f*.105),B=vec2(dirn>0.?1.2:-.35,.07+f*.10);line(k,u,mix(A,B,q),B-A,.0088-f*.0014,px,gate,f);}
 orbit(k,u,vec2(.675,.330),.60,.135,.10,T*.155+2.2,.0150,px,gate,4.);orbit(k,u,vec2(.690,.265),.50,.085,.20,T*.128+5.1,.0115,px,gate,5.);orbit(k,u,vec2(.668,.415),.66,.10,.05,T*.112+.3,.0135,px,gate,6.);}
 // far traffic on the horizon, then the two crossings
 vec2 p=u*vec2(2560.,1440.);for(int i=0;i<2;i++){float f=float(i),x=mod(2700.-T*(2.2+f)-f*1500.,3400.)-300.;vec2 v=((p-vec2(x,1197.+f*3.))*vec2(-1.,1.)/(.052+f*.02)+vec2(770.,790.))/vec2(1480.,880.);if(v.x>0.&&v.x<1.&&v.y>0.&&v.y<.9){vec4 e=stx(v,4.8);e.rgb=mix(e.rgb,vec3(.13,.13,.16),box(v,vec4(.18,.62,.60,.80),.02));k=mix(k,mix(e.rgb,vec3(.30,.25,.25),.62),e.a*.85*(1.-gate));}}
 float TT=118.,PR=80.,s1=mod(T+64.,PR),A=1./46.,B=1./262.,q1=s1/TT,q2=(s1+PR)/TT;if(q1<1.)ship(k,p,1./mix(A,B,q1),left,tp,0.);if(q2<1.)ship(k,p,1./mix(A,B,q2),left,tp,2.);
 k*=1.-P*.35;k+=(h(gl_FragCoord.xy+fract(T))-.5)*.012;o=vec4(k,1.);}`;
const pr=gl.createProgram();for(const[a,b]of[[35633,vs],[35632,fs]]){const s=gl.createShader(a);gl.shaderSource(s,b);gl.compileShader(s);if(!gl.getShaderParameter(s,35713))throw Error(gl.getShaderInfoLog(s));gl.attachShader(pr,s)}gl.linkProgram(pr);gl.useProgram(pr);const U=k=>gl.getUniformLocation(pr,k),u={R:U('R'),F:U('F'),M:U('M'),T:U('T'),P:U('P')};
im.forEach((i,k)=>{gl.activeTexture(33984+k);gl.bindTexture(3553,gl.createTexture());gl.texImage2D(3553,0,6408,6408,5121,i);gl.generateMipmap(3553);gl.texParameteri(3553,10241,9987);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);gl.uniform1i(U('tmsD'[k]),k)});
let sharp=1,slow=0,seenN=0,t0=0,p=0,mx=0,my=0,sx=0,sy=0,last=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const frame=now=>{requestAnimationFrame(frame);if(fly.getBoundingClientRect().bottom<0)return;t0=t0||now;const gap=now-last,dt=Math.min(.1,gap/1000);last=now;
 // a device that cannot keep up gets a slightly softer picture instead of a slow one
 if(gap<1500&&++seenN>8){slow+=gap;if(seenN>=24){if(slow/16>42&&sharp>.4)sharp*=.72;slow=0;seenN=8}}
 const d=Math.min(devicePixelRatio||1,1.5)*sharp,w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 p+=(prog-p)*(1-Math.exp(-dt*7));sx+=(mx-sx)*Math.min(1,dt*2);sy+=(my-sy)*Math.min(1,dt*2);gl.viewport(0,0,w,h);gl.uniform2f(u.R,w,h);gl.uniform2f(u.F,innerWidth<641?.80:.76,.6);gl.uniform2f(u.M,sx,sy);gl.uniform1f(u.T,(now-t0)/1000);gl.uniform1f(u.P,p);gl.drawArrays(4,0,3);cv.classList.add('ok')};requestAnimationFrame(frame)})}

/* contact form: Netlify Forms */
const say={en:['Sending…','Thank you. We have your message and will write back to arrange the call.','Your message was not sent. Please try again, or write to contact@alveslimitedgroup.com.'],pt:['Enviando…','Obrigado. Recebemos sua mensagem e vamos responder para combinar a conversa.','Sua mensagem não foi enviada. Tente de novo ou escreva para contact@alveslimitedgroup.com.'],es:['Enviando…','Gracias. Hemos recibido tu mensaje y te escribiremos para acordar la llamada.','Tu mensaje no se ha enviado. Inténtalo de nuevo o escribe a contact@alveslimitedgroup.com.']}[document.documentElement.lang.slice(0,2)];
{const f=q('form'),b=f.querySelector('button'),n=f.querySelector('[data-note]');f.addEventListener('submit',async e=>{e.preventDefault();b.disabled=true;n.textContent=say[0];
try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(f)).toString()});if(!r.ok)throw r.status;f.classList.add('sent');n.textContent=say[1]}
catch(x){b.disabled=false;n.textContent=say[2]}})}
/* cookie choice: same stored value as the other pages */
{const ck=q('#ck'),an=q('#ck-an'),ad=q('#ck-ad'),cp=q('#ck .cp'),more=q('#ck-more'),read=()=>{try{const c=JSON.parse(localStorage.getItem('al_consent')||'null');return c&&c.v===1?c:null}catch(e){return null}},prefs=o=>{cp.hidden=!o;more.setAttribute('aria-expanded',o)};
const drop=()=>document.cookie.split(';').forEach(c=>{const n=c.split('=')[0].trim();if(/^_ga|^_gid|^_gcl/.test(n))['','domain='+location.hostname,'domain=.'+location.hostname].forEach(d=>document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;'+d)});
const save=(a,d)=>{try{localStorage.setItem('al_consent',JSON.stringify({v:1,analytics:a,ad:d,ts:Date.now()}))}catch(e){}if(!a)drop();const g=x=>x?'granted':'denied';gtag('consent','update',{analytics_storage:g(a),ad_storage:g(d),ad_user_data:g(d),ad_personalization:g(d)});ck.hidden=true};
qa('[data-ck]').forEach(b=>b.addEventListener('click',()=>save(b.dataset.ck[0]=='1',b.dataset.ck[1]=='1')));q('#ck-save').addEventListener('click',()=>save(an.checked,ad.checked));more.addEventListener('click',()=>prefs(cp.hidden));
q('#ck-open').addEventListener('click',()=>{const c=read()||{};an.checked=!!c.analytics;ad.checked=!!c.ad;prefs(true);ck.hidden=false;ck.querySelector('button').focus()});if(!read())ck.hidden=false}
}
