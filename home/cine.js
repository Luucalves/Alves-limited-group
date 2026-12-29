/* Cinematic fades with a gold line sweep. Updates on scroll and resize only. */
(()=>{
const calmMq=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const headerH=()=>document.querySelector('nav')?.offsetHeight||76;
const cookieH=()=>{const ck=document.getElementById('ck');return ck&&!ck.hidden?ck.offsetHeight+24:0};

const main=document.querySelector('main');
if(!main)return;

const wrapRole=()=>{
  const role=document.getElementById('role');
  if(!role||role.closest('.sc'))return;
  const sc=document.createElement('div');
  sc.className='sc sc-role';
  const inn=document.createElement('div');
  inn.className='in';
  role.before(sc);inn.appendChild(role);sc.appendChild(inn);
  inn.style.paddingTop=headerH()+12+'px';
  inn.style.background='var(--cream)';
  inn.style.minHeight='100%';
};
wrapRole();

const scenes=[
  document.getElementById('top'),
  document.querySelector('.sc-role'),
  document.getElementById('services'),
  document.getElementById('enquiry'),
  document.getElementById('people'),
  document.getElementById('contact'),
  document.getElementById('vsf'),
  document.querySelector('.alg-partners')
].filter(Boolean);

const preserveLayout=(sc,inn)=>{
  const cs=getComputedStyle(sc);
  inn.style.display=cs.display==='inline'?'block':cs.display;
  inn.style.gridTemplateColumns=cs.gridTemplateColumns;
  inn.style.gridTemplateRows=cs.gridTemplateRows;
  inn.style.gap=cs.gap;
  inn.style.alignItems=cs.alignItems;
  inn.style.justifyItems=cs.justifyItems;
  inn.style.alignContent=cs.alignContent;
  inn.style.justifyContent=cs.justifyContent;
  inn.style.flexWrap=cs.flexWrap;
  inn.style.padding=cs.padding;
  inn.style.background=cs.background;
  inn.style.color=cs.color;
  inn.style.minHeight=cs.minHeight;
  if(sc.id!=='top'){
    const need=headerH()+12;
    const cur=parseFloat(inn.style.paddingTop||cs.paddingTop)||0;
    if(sc.id==='enquiry' && innerWidth<=1000){
      /* Phone enquiry keeps a compact heading so the mockup and step fit one screen. */
    }else if(cur<need)inn.style.paddingTop=need+'px';
  }
  sc.style.display='block';
  sc.style.padding='0';
};

scenes.forEach(sc=>{
  sc.classList.add('sc');
  if(!sc.querySelector(':scope > .in')){
    const inn=document.createElement('div');
    inn.className='in';
    preserveLayout(sc,inn);
    while(sc.firstChild)inn.appendChild(sc.firstChild);
    sc.appendChild(inn);
  }
  if(sc.id==='top'){
    const pin=sc.querySelector('.pin');
    if(pin)pin.classList.add('bg');
  }
  if(!sc.querySelector(':scope > .wipe')){
    const w=document.createElement('div');
    w.className='wipe';w.setAttribute('aria-hidden','true');
    sc.appendChild(w);
  }
});

const footer=document.querySelector('footer');
if(footer&&!footer.classList.contains('sc')){
  footer.classList.add('sc');
  if(!footer.querySelector(':scope > .in')){
    const inn=document.createElement('div');
    inn.className='in';
    preserveLayout(footer,inn);
    while(footer.firstChild)inn.appendChild(footer.firstChild);
    footer.appendChild(inn);
  }
  scenes.push(footer);
}

let cine=false,stage=null,line=null,raf=0,holds=[],starts=[],nats=[];
const N=()=>scenes.length;
const TR=0.8;

const sceneOf=el=>{
  if(!el)return null;
  if(el.id==='role')return document.querySelector('.sc-role');
  return el.closest('.sc')||el;
};

const measure=()=>{
  const U=innerHeight;
  nats=scenes.map(sc=>{
    const inn=sc.querySelector(':scope > .in');
    const h=Math.max(inn?inn.scrollHeight:sc.scrollHeight,sc.id==='top'?U:0);
    return Math.max(U,h);
  });
  holds=nats.map((h,i)=>h+(scenes[i].id==='enquiry'?Math.round(U*1.15):0));
  starts=[];
  let y=0;
  for(let i=0;i<scenes.length;i++){
    starts[i]=y;
    y+=holds[i];
    if(i<scenes.length-1)y+=TR*U;
  }
  if(stage)stage.style.height=y+'px';
  document.documentElement.style.setProperty('--head',headerH()+'px');
  document.documentElement.style.setProperty('--cookie',cookieH()+'px');
};

const innerShift=(i,y,U)=>{
  const extra=Math.max(0,nats[i]-U);
  if(extra<=0)return 0;
  const local=clamp(y-starts[i],0,holds[i]);
  const usable=Math.max(1,holds[i]-(scenes[i].id==='enquiry'?Math.round(U*1.15):0)-U);
  return clamp(local/Math.max(usable,extra))*extra;
};

const render=()=>{
  raf=0;
  if(!cine)return;
  const y=scrollY,U=innerHeight,n=scenes.length;
  scenes.forEach((s,i)=>{
    const startIn=i===0?0:starts[i]-TR*U;
    const pIn=i===0?1:clamp((y-startIn)/(TR*U));
    const startOut=starts[i]+holds[i];
    const pOut=i===n-1?0:clamp((y-startOut)/(TR*U));
    const a=i===0?1:ease(clamp((pIn-0.42)/0.58));
    const b=ease(clamp(pOut/0.58));
    s.style.opacity=(a*(1-b)).toFixed(3);
    s.style.visibility=(a<=0.001||b>=0.999)?'hidden':'visible';
    s.style.zIndex=String(i+1);
    s.style.pointerEvents=(a>0.55&&b<0.45)?'auto':'none';
    const inn=s.querySelector(':scope > .in');
    const shift=innerShift(i,y,U);
    if(inn)inn.style.transform='translateY('+((-shift)+((1-a)*46)+(-b*36)).toFixed(1)+'px) scale('+(0.985+0.015*a).toFixed(4)+')';
    const bg=s.querySelector('.bg');
    if(bg)bg.style.transform='translateY('+(((pIn-1)*50)+(-pOut*50)).toFixed(1)+'px) scale('+(1.05+0.06*pOut+0.04*(1-pIn)).toFixed(3)+')';
    const w=s.querySelector(':scope > .wipe');
    if(w&&i>0){
      const t=pIn,vis=t>0.02&&t<0.98;
      w.style.opacity=vis?Math.min(1,Math.sin(Math.PI*t)*1.6).toFixed(3):0;
      w.style.transform='translateY('+((0.5-ease(t))*U*1.0).toFixed(1)+'px) scaleX('+(0.3+0.7*Math.sin(Math.PI*t)).toFixed(3)+')';
    }
  });
  let best=0,bt=0;
  for(let i=1;i<n;i++){
    const st=starts[i]-TR*U;
    const t=clamp((y-st)/(TR*U));
    const v=(t>0&&t<1)?Math.sin(Math.PI*t):0;
    if(v>best){best=v;bt=t}
  }
  if(line){
    line.style.opacity=Math.min(1,best*1.8).toFixed(3);
    line.style.transform='translateY('+((0.5-ease(bt))*U*0.9).toFixed(1)+'px) scaleX('+(0.25+0.75*best).toFixed(3)+')';
  }
  const nav=document.querySelector('nav');
  if(nav)nav.classList.toggle('on',y>U*0.55);
  driveEnquiry(y,U);
};

const request=()=>{if(!raf)raf=requestAnimationFrame(render)};

const enable=()=>{
  if(cine)return;
  cine=true;
  document.documentElement.classList.add('cine');
  document.documentElement.classList.remove('reduced');
  stage=document.createElement('div');stage.className='stage';
  scenes[0].before(stage);scenes.forEach(s=>stage.appendChild(s));
  if(footer&&footer.parentNode!==stage)stage.appendChild(footer);
  line=document.createElement('div');line.className='goldline';line.setAttribute('aria-hidden','true');
  document.body.appendChild(line);
  measure();render();
};

const disable=()=>{
  cine=false;
  document.documentElement.classList.remove('cine');
  document.documentElement.classList.add('reduced');
  scenes.forEach(s=>{
    s.style.opacity='';s.style.visibility='';s.style.zIndex='';s.style.pointerEvents='';
    const inn=s.querySelector(':scope > .in');if(inn)inn.style.transform='';
    const bg=s.querySelector('.bg');if(bg)bg.style.transform='';
    const w=s.querySelector(':scope > .wipe');if(w){w.style.opacity='';w.style.transform=''}
  });
  if(stage){
    scenes.forEach(s=>stage.before(s));
    if(footer)stage.before(footer);
    stage.remove();stage=null;
  }
  if(line){line.remove();line=null}
  document.documentElement.style.removeProperty('--cookie');
};

const scrollToScene=(el,innerY=0)=>{
  const sc=sceneOf(el);
  const i=scenes.indexOf(sc);
  if(i<0){el.scrollIntoView();return}
  if(!cine){
    const top=el.getBoundingClientRect().top+scrollY-headerH()-12;
    scrollTo({top:Math.max(0,top),behavior:calmMq.matches?'auto':'smooth'});
    return;
  }
  const U=innerHeight;
  const extra=Math.max(0,nats[i]-U);
  const into=clamp(innerY,0,extra);
  scrollTo({top:starts[i]+into,behavior:calmMq.matches?'auto':'smooth'});
};

document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a)return;
  const id=decodeURIComponent(a.getAttribute('href').slice(1));
  if(!id)return;
  const target=document.getElementById(id);
  if(!target)return;
  e.preventDefault();
  history.pushState(null,'', '#'+id);
  scrollToScene(target);
});

document.addEventListener('focusin',e=>{
  if(!cine)return;
  const sc=e.target.closest('.sc');
  if(!sc)return;
  const i=scenes.indexOf(sc);
  if(i<0)return;
  const inn=sc.querySelector(':scope > .in');
  const er=e.target.getBoundingClientRect();
  const head=headerH()+8;
  if(er.top>=head&&er.bottom<=innerHeight-12)return;
  const offset=e.target.getBoundingClientRect().top-(inn?inn.getBoundingClientRect().top:0);
  scrollToScene(sc,Math.max(0,offset-head));
});

/* Enquiry: scroll or tap drives the four steps. */
const eq=document.querySelector('.eq');
const stepBtns=eq?[...eq.querySelectorAll('.tx li button')]:[];
let eqNow=null,eqHand=false;
const ensureNow=()=>{
  if(!eq||eqNow)return;
  const ph=eq.querySelector('.ph1');
  if(!ph)return;
  eqNow=document.createElement('div');
  eqNow.className='eq-now';
  eqNow.innerHTML='<time></time><strong></strong><small></small><div class="eq-dots"></div>';
  const dots=eqNow.querySelector('.eq-dots');
  stepBtns.forEach((_,i)=>{
    const b=document.createElement('button');
    b.type='button';b.setAttribute('aria-label',stepBtns[i].querySelector('strong')?.textContent||('Step '+(i+1)));
    b.addEventListener('click',ev=>{ev.stopPropagation();eqHand=true;setStep(i)});
    dots.appendChild(b);
  });
  ph.appendChild(eqNow);
  ph.addEventListener('click',()=>{
    eqHand=true;
    const cur=+(eq.dataset.step||0);
    setStep((cur+1)%stepBtns.length);
  });
};
let eqLock=false;
const setStep=i=>{
  if(!eq||!stepBtns.length)return;
  const btn=stepBtns[i];
  if(!btn)return;
  eqLock=true;btn.click();eqLock=false;paintNow();
};
const paintNow=()=>{
  if(!eqNow||!eq)return;
  const i=+(eq.dataset.step||0);
  const btn=stepBtns[i];
  if(!btn)return;
  eqNow.querySelector('time').textContent=btn.querySelector('time')?.textContent||'';
  eqNow.querySelector('strong').textContent=btn.querySelector('strong')?.textContent||'';
  eqNow.querySelector('small').textContent=btn.querySelector('small')?.textContent||'';
  [...eqNow.querySelectorAll('.eq-dots button')].forEach((b,k)=>b.setAttribute('aria-current',k===i?'step':'false'));
};
const driveEnquiry=(y,U)=>{
  if(!eq||!stepBtns.length)return;
  ensureNow();paintNow();
  if(eqHand)return;
  let p=0;
  if(cine){
    const i=scenes.indexOf(eq);
    if(i<0)return;
    const local=y-starts[i];
    if(local<0||local>holds[i])return;
    p=clamp(local/Math.max(1,holds[i]));
  }else{
    const r=eq.getBoundingClientRect();
    const span=Math.max(1,r.height-U*0.35);
    p=clamp((-r.top+U*0.2)/span);
  }
  const idx=clamp(Math.floor(p*stepBtns.length),0,stepBtns.length-1);
  if(String(idx)!==eq.dataset.step){
    eqHand=false;
    setStep(idx);
  }
  fitPhone();
};
const fitPhone=()=>{
  if(!eq)return;
  const tel=eq.querySelector('.tel');
  const ph=eq.querySelector('.ph1');
  if(!tel||!ph||innerWidth>1000)return;
  const head=headerH();
  const cookie=cookieH();
  const cap=eq.querySelector('.tx h2');
  const used=head+(cap?cap.offsetHeight+28:88)+cookie+36;
  const avail=Math.max(240,innerHeight-used);
  const scale=clamp(Math.min(avail/706,(innerWidth*0.42)/338),0.34,0.56);
  eq.style.setProperty('--tel-scale',scale.toFixed(3));
};

stepBtns.forEach(b=>b.addEventListener('click',()=>{if(!eqLock)eqHand=true;queueMicrotask(paintNow)}));

const applyMode=()=>{
  if(calmMq.matches)disable();
  else enable();
  measure();
  if(cine)render();
  else driveEnquiry(scrollY,innerHeight);
  fitPhone();
};

addEventListener('scroll',()=>{
  eqHand=false;
  if(cine)request();
  else driveEnquiry(scrollY,innerHeight);
},{passive:true});
addEventListener('resize',()=>{measure();if(cine)render();else{driveEnquiry(scrollY,innerHeight);fitPhone()}});
document.getElementById('ck')?.addEventListener('click',()=>setTimeout(()=>{measure();fitPhone();if(cine)render()},0));
calmMq.addEventListener?.('change',applyMode);

applyMode();
if(location.hash){
  const t=document.getElementById(location.hash.slice(1));
  if(t)requestAnimationFrame(()=>scrollToScene(t));
}

addEventListener('load',()=>{measure();if(cine)render();fitPhone()});
document.fonts?.ready.then(()=>{measure();if(cine)render()});
})();
