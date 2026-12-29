/* Destination copilot (Study A Broad): radar map + rule-based language/region filter.
   Mount point: <div class="dcp" id="destCopilot" data-exclude="PT"></div>  (data-exclude optional, a country code). */
(function(){
'use strict';
var root = document.getElementById('destCopilot');
if(!root) return;

var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- strings per page language ---------- */
var I18N = {
 en:{
  title:'Destination copilot', example:'EXAMPLE',
  q1:'What language do you want to study in?', q2:'Where?', any:'No preference',
  regs:{eu:'Europe', na:'North America'},
  langs:{en:'English', pt:'Portuguese', es:'Spanish', fr:'French', it:'Italian'},
  radar:'RADAR', destinations:'DESTINATIONS', sweep:'SWEEP', active:'ACTIVE', focus:'FOCUS',
  analysing:'Analysing {N} destinations…', idle:'Pick above, or watch the copilot work on its own.',
  lang:'language', region:'region', rule:'rule: language + region',
  matchOf:'of {N} destinations match',
  none:'None of the {N} destinations match {L} + {R}.', closest:'Closest to what you asked: <b>{X}</b> (same language, other region).',
  closestBadge:'closest', matchBadge:'match',
  offNote:'This destination does not match the current filter (language + region). Pick another answer above to run the analysis again.',
  dCities:'Cities', dLang:'Language', dRoute:'How to apply', dDeadline:'Deadline 2027',
  cta:'Book a free call', ctaHref:'#contact', ctaNote:'30-minute discovery call, free and with no obligation.',
  map:'Map with the {N} study destinations: {X}. Tap a destination to see the details.'
 },
 pt:{
  title:'Copiloto de destinos', example:'EXEMPLO',
  q1:'Em que língua queres estudar?', q2:'Onde?', any:'Tanto faz',
  regs:{eu:'Europa', na:'América do Norte'},
  langs:{en:'Inglês', pt:'Português', es:'Espanhol', fr:'Francês', it:'Italiano'},
  radar:'RADAR', destinations:'DESTINOS', sweep:'VARREDURA', active:'ATIVOS', focus:'FOCO',
  analysing:'A analisar {N} destinos…', idle:'Escolhe acima, ou vê o copiloto a trabalhar sozinho.',
  lang:'língua', region:'região', rule:'regra: língua + região',
  matchOf:'de {N} destinos compatíveis',
  none:'Nenhum dos {N} destinos corresponde a {L} + {R}.', closest:'Mais próximo do que pediste: <b>{X}</b> (mesma língua, noutra região).',
  closestBadge:'mais próximo', matchBadge:'compatível',
  offNote:'Este destino não corresponde ao filtro atual (língua + região). Escolhe outra resposta acima para refazer a análise.',
  dCities:'Cidades', dLang:'Língua', dRoute:'Como candidatar', dDeadline:'Prazo 2027',
  cta:'Marcar chamada gratuita', ctaHref:'#contacto', ctaNote:'Chamada de diagnóstico de 30 minutos, gratuita e sem compromisso.',
  map:'Mapa com os {N} destinos de estudo: {X}. Toca num destino para ver os detalhes.'
 },
 es:{
  title:'Copiloto de destinos', example:'EJEMPLO',
  q1:'¿En qué idioma quieres estudiar?', q2:'¿Dónde?', any:'Me da igual',
  regs:{eu:'Europa', na:'Norteamérica'},
  langs:{en:'Inglés', pt:'Portugués', es:'Español', fr:'Francés', it:'Italiano'},
  radar:'RADAR', destinations:'DESTINOS', sweep:'BARRIDO', active:'ACTIVOS', focus:'FOCO',
  analysing:'Analizando {N} destinos…', idle:'Elige arriba, o mira al copiloto trabajar solo.',
  lang:'idioma', region:'región', rule:'regla: idioma + región',
  matchOf:'de {N} destinos compatibles',
  none:'Ninguno de los {N} destinos coincide con {L} + {R}.', closest:'Lo más cercano a lo que pides: <b>{X}</b> (mismo idioma, en otra región).',
  closestBadge:'más cercano', matchBadge:'compatible',
  offNote:'Este destino no coincide con el filtro actual (idioma + región). Elige otra respuesta arriba para repetir el análisis.',
  dCities:'Ciudades', dLang:'Idioma', dRoute:'Cómo aplicar', dDeadline:'Plazo 2027',
  cta:'Agendar llamada gratuita', ctaHref:'#contacto', ctaNote:'Llamada de diagnóstico de 30 minutos, gratuita y sin compromiso.',
  map:'Mapa con los {N} destinos de estudio: {X}. Toca un destino para ver los detalles.'
 }
};
var LC = (document.documentElement.lang || '').slice(0,2).toLowerCase();
var S = I18N[LC];
if(!S) throw new Error('destinations-copilot: unsupported page language "' + document.documentElement.lang + '" (expected en, pt or es)');

/* ---------- destination data ---------- */
/* id = airport/city code shown in the UI, cc = country code for data-exclude, langs = study languages offered (filter keys) */
var ALL = [
 {id:'LIS',cc:'PT',reg:'eu',langs:['pt'],lon:-9.14,lat:38.72,lab:{a:'r',dx:-14,dy:15},
  en:{n:'Portugal',c:'Lisbon, Porto, Coimbra',l:'Portuguese',r:'Direct application to the university',d:'Varies by university'},
  pt:{n:'Portugal',c:'Lisboa, Porto, Coimbra',l:'Português',r:'Candidatura direta à universidade',d:'Varia por universidade'},
  es:{n:'Portugal',c:'Lisboa, Oporto, Coímbra',l:'Portugués',r:'Solicitud directa a la universidad',d:'Varía según la universidad'}},
 {id:'MAD',cc:'ES',reg:'eu',langs:['es'],lon:-3.70,lat:40.42,lab:{a:'l',dx:-8,dy:21},
  en:{n:'Spain',c:'Madrid, Barcelona, Salamanca',l:'Spanish',r:'Direct application to the university',d:'Varies by university'},
  pt:{n:'Espanha',c:'Madrid, Barcelona, Salamanca',l:'Espanhol',r:'Candidatura direta à universidade',d:'Varia por universidade'},
  es:{n:'España',c:'Madrid, Barcelona, Salamanca',l:'Español',r:'Solicitud directa a la universidad',d:'Varía según la universidad'}},
 {id:'LON',cc:'GB',reg:'eu',langs:['en'],lon:-0.13,lat:51.51,lab:{a:'r',dx:-14,dy:-15},
  en:{n:'UK',c:'London, Manchester, Edinburgh',l:'English',r:'UCAS',d:'13 Jan 2027, 6pm (UK time) — UCAS'},
  pt:{n:'Reino Unido',c:'Londres, Manchester, Edimburgo',l:'Inglês',r:'UCAS',d:'13 jan 2027, 18h (hora do Reino Unido) — UCAS'},
  es:{n:'Reino Unido',c:'Londres, Mánchester, Edimburgo',l:'Inglés',r:'UCAS',d:'13 ene 2027, 18:00 (hora del Reino Unido) — UCAS'}},
 {id:'AMS',cc:'NL',reg:'eu',langs:['en'],lon:4.90,lat:52.37,lab:{a:'l',dx:14,dy:-17},
  en:{n:'Netherlands',c:'Amsterdam, Delft, Rotterdam',l:'English (many programmes) and Dutch',r:'Studielink',d:'15 Jan 2027 (numerus fixus) · 1 May 2027 (other courses)'},
  pt:{n:'Países Baixos',c:'Amesterdão, Delft, Roterdão',l:'Inglês (muitos cursos) e neerlandês',r:'Studielink',d:'15 jan 2027 (numerus fixus) · 1 mai 2027 (restantes cursos)'},
  es:{n:'Países Bajos',c:'Ámsterdam, Delft, Róterdam',l:'Inglés (muchos grados) y neerlandés',r:'Studielink',d:'15 ene 2027 (numerus fixus) · 1 may 2027 (resto de grados)'}},
 {id:'NYC',cc:'US',reg:'na',langs:['en'],lon:-74.00,lat:40.71,lab:{a:'l',dx:12,dy:9},
  en:{n:'USA',c:'New York, Boston, Los Angeles',l:'English',r:'Direct application to the university',d:'Varies by university'},
  pt:{n:'EUA',c:'Nova Iorque, Boston, Los Angeles',l:'Inglês',r:'Candidatura direta à universidade',d:'Varia por universidade'},
  es:{n:'EE. UU.',c:'Nueva York, Boston, Los Ángeles',l:'Inglés',r:'Solicitud directa a la universidad',d:'Varía según la universidad'}},
 {id:'YTO',cc:'CA',reg:'na',langs:['en','fr'],lon:-79.38,lat:43.65,lab:{a:'c',dx:0,dy:-16},
  en:{n:'Canada',c:'Toronto, Vancouver, Montreal',l:'English and French',r:'Direct application to the university',d:'Varies by university'},
  pt:{n:'Canadá',c:'Toronto, Vancouver, Montreal',l:'Inglês e francês',r:'Candidatura direta à universidade',d:'Varia por universidade'},
  es:{n:'Canadá',c:'Toronto, Vancouver, Montreal',l:'Inglés y francés',r:'Solicitud directa a la universidad',d:'Varía según la universidad'}},
 {id:'PAR',cc:'FR',reg:'eu',langs:['fr'],lon:2.35,lat:48.86,lab:{a:'l',dx:15,dy:4},
  en:{n:'France',c:'Paris, Lyon, Bordeaux',l:'French',r:'Direct application to the university',d:'Varies by university'},
  pt:{n:'França',c:'Paris, Lyon, Bordéus',l:'Francês',r:'Candidatura direta à universidade',d:'Varia por universidade'},
  es:{n:'Francia',c:'París, Lyon, Burdeos',l:'Francés',r:'Solicitud directa a la universidad',d:'Varía según la universidad'}},
 {id:'ROM',cc:'IT',reg:'eu',langs:['it'],lon:12.50,lat:41.90,lab:{a:'l',dx:14,dy:15},
  en:{n:'Italy',c:'Rome, Milan, Florence',l:'Italian',r:'Direct application to the university',d:'Varies by university'},
  pt:{n:'Itália',c:'Roma, Milão, Florença',l:'Italiano',r:'Candidatura direta à universidade',d:'Varia por universidade'},
  es:{n:'Italia',c:'Roma, Milán, Florencia',l:'Italiano',r:'Solicitud directa a la universidad',d:'Varía según la universidad'}}
];

var excl = (root.getAttribute('data-exclude') || '').trim().toUpperCase();
if(excl && !ALL.some(function(d){return d.cc===excl;})){
  throw new Error('destinations-copilot: data-exclude="' + excl + '" is not a known country code (' + ALL.map(function(d){return d.cc;}).join(', ') + ')');
}
var D = ALL.filter(function(d){return d.cc!==excl;}).map(function(d){
  var t = d[LC];
  return {id:d.id,cc:d.cc,reg:d.reg,langs:d.langs,lon:d.lon,lat:d.lat,lab:d.lab,name:t.n,cities:t.c,idioma:t.l,route:t.r,deadline:t.d};
});
var N = D.length;
var byId = {}; D.forEach(function(d){byId[d.id]=d;});

/* language chips: only languages that at least one remaining destination offers */
var LANGS = [];
['en','pt','es','fr','it'].forEach(function(k){
  if(D.some(function(d){return d.langs.indexOf(k)>=0;})) LANGS.push([k,S.langs[k]]);
});
LANGS.push(['any',S.any]);
var REGS = [['eu',S.regs.eu],['na',S.regs.na],['any',S.any]];
var PROFILES = [['en','eu'],['pt','na'],['fr','any'],['en','na'],['es','any'],['it','eu'],['any','any']].filter(function(p){
  return p[0]==='any' || D.some(function(d){return d.langs.indexOf(p[0])>=0;});
});
function lbl(list,v){for(var i=0;i<list.length;i++)if(list[i][0]===v)return list[i][1];return '';}
function fmt(s,o){return s.replace(/\{(\w+)\}/g,function(m,k){return o[k];});}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

/* ---------- markup ---------- */
root.innerHTML =
 '<div class="dcp-console">'+
  '<div class="dcp-left">'+
   '<div class="dcp-mapbox dcp-scanlines" data-ref="mapbox">'+
    '<canvas data-ref="map" role="img" aria-label="'+esc(fmt(S.map,{N:N,X:D.map(function(d){return d.name;}).join(', ')}))+'"></canvas>'+
    '<div class="dcp-hud tl"><span class="dcp-live"></span>'+S.radar+' · <b>'+N+'</b> '+S.destinations+'</div>'+
    '<div class="dcp-hud tr">'+S.sweep+' <b data-ref="hSw">#0001</b><br><span data-ref="hClk">00:00</span></div>'+
    '<div class="dcp-hud bl">'+S.active+' <b data-ref="hAct">'+N+'</b>/'+N+'</div>'+
    '<div class="dcp-hud br" data-ref="hBr">—</div>'+
   '</div>'+
   '<div class="dcp-strip" data-ref="strip"></div>'+
  '</div>'+
  '<aside class="dcp-panel dcp-scanlines" aria-label="'+esc(S.title)+'">'+
   '<div class="dcp-ph"><div class="dcp-pt"><span class="dcp-live"></span>'+esc(S.title)+'</div><span class="dcp-tag" data-ref="tag" hidden>'+S.example+'</span></div>'+
   '<div><p class="dcp-qt"><i>01</i>'+esc(S.q1)+'</p><div class="dcp-chips" data-ref="chipsLang"></div></div>'+
   '<div><p class="dcp-qt"><i>02</i>'+esc(S.q2)+'</p><div class="dcp-chips" data-ref="chipsReg"></div></div>'+
   '<div class="dcp-term">'+
    '<div class="dcp-inp"><span class="pr">&gt;</span><span data-ref="typed"></span><i class="dcp-caret"></i></div>'+
    '<div class="dcp-scanbox" data-ref="scanBox">'+
     '<div class="dcp-sbh"><span>'+esc(fmt(S.analysing,{N:N}))+'</span><span data-ref="barTxt">0/'+N+'</span></div>'+
     '<div class="dcp-barw"><div class="dcp-bar" data-ref="bar"></div></div>'+
     '<div class="dcp-log" data-ref="log"></div>'+
    '</div>'+
   '</div>'+
   '<div class="dcp-status" data-ref="status" aria-live="polite"></div>'+
   '<div class="dcp-card" data-ref="card"></div>'+
   '<a class="dcp-cta" href="'+S.ctaHref+'">'+esc(S.cta)+' <span aria-hidden="true">→</span></a>'+
   '<p class="dcp-ctan">'+esc(S.ctaNote)+'</p>'+
  '</aside>'+
 '</div>';
function $(r){return root.querySelector('[data-ref="'+r+'"]');}

/* ---------- coarse land mask (lon,lat polygons) ---------- */
var LAND = [
 // North America (mainland, cut at lat 62 and lat 20)
 [[-130,62],[-130,55],[-128,52],[-125,48.5],[-124,44],[-124.5,40],[-122.5,37.5],[-120.5,34.5],[-117,32.5],[-114.5,28.5],[-112,24.8],[-110,23],[-110.5,25],[-108,25.2],[-106,22.5],[-105.5,20],[-97,20],[-97.5,22],[-97.5,26],[-97,27.8],[-94.5,29.5],[-90,29],[-89,30.2],[-86,30.3],[-84,29.8],[-82.8,28],[-82,26],[-80.5,25.2],[-80,26.8],[-81,30],[-81,31.5],[-79,33.5],[-76,35],[-75.5,37],[-76,38.5],[-75,39.5],[-74,40.5],[-72,41],[-70,41.7],[-70,43.5],[-68,44.5],[-66,44.5],[-62,45],[-60,46],[-64,46.5],[-65,48.5],[-62,49.5],[-60,50.5],[-57,51.5],[-56,53],[-58,55],[-61,56],[-62,58],[-65,60],[-69,61],[-70,62]],
 [[-59,47.6],[-53,46.7],[-52.7,48.5],[-55.5,51.5],[-57,50.5],[-59,48.5]],
 [[-84.9,21.9],[-82.5,23.1],[-79.5,22.8],[-75,20.8],[-74.2,20.1],[-78,20.1],[-81,21.5]],
 // Europe mainland
 [[-9.3,43],[-8,43.7],[-1.8,43.4],[-1.2,46],[-2.5,47.3],[-4.7,48.3],[-1.6,48.7],[-1.3,49.7],[1.5,50.2],[3.5,51.2],[4.5,52.5],[5,53.3],[8.5,53.7],[8.7,55.5],[8.2,57],[10.5,57.7],[10.5,56],[10,54.5],[12,54.2],[14,54],[18,54.8],[21,55.3],[21,57],[24,57.3],[24,59.4],[30,59.9],[30,41],[28,41],[26,40.8],[24,40.5],[22.8,40],[23.7,38.3],[23,36.6],[21.7,36.8],[21.3,38.3],[20.2,39.7],[19.4,41.5],[19,42.3],[17.5,43],[15.5,44.2],[14.2,45.2],[13.7,45.7],[8,45],[7.5,43.8],[6.5,43.1],[4,43.4],[3.1,42.5],[3.2,41.9],[0.9,41],[-0.3,39.5],[0,38.7],[-0.7,37.6],[-2,36.8],[-4.4,36.7],[-5.6,36],[-6.3,36.8],[-7.4,37.2],[-8.9,37],[-8.8,38.5],[-9.5,38.7],[-8.9,40.5],[-8.8,42]],
 // Italy
 [[7.5,43.8],[8.8,44.4],[10.2,43.9],[10.8,42.5],[12.3,41.6],[14,40.8],[15.6,40],[15.8,38.2],[16.6,38.4],[17.1,39.3],[16.5,39.8],[16.7,40.5],[18.5,40.2],[17.2,41],[16,41.9],[14.5,42.3],[13.5,43.5],[12.4,44.3],[12.3,45.2],[13.7,45.7],[12,46.2],[7,46.2]],
 // Scandinavia (south of 62)
 [[5.3,58.8],[6.5,58.1],[8.5,58.1],[10,59],[11.2,59.1],[11.8,58],[12.8,56.5],[14.3,55.4],[16,56.2],[16.8,57.5],[18.2,59.3],[17.2,60.5],[17.3,62],[5,62],[5,60]],
 // Finland
 [[21.5,62],[21.3,61],[21.8,60.2],[23,59.9],[25,60.1],[27.5,60.4],[30,60.5],[30,62]],
 // Turkey
 [[26.1,40.3],[26.4,38.7],[27.2,37.2],[28.5,36.7],[30,36.4],[30,41.2],[29,41.2],[28,41.1],[26.6,40.9]],
 // UK, Ireland
 [[-5.7,50],[-3,50.6],[1.4,51.2],[1.7,52.7],[0.3,53.5],[-0.2,54.5],[-1.5,55.5],[-2,56.5],[-1.8,57.5],[-3.5,58.6],[-5,58.6],[-6.2,57.5],[-5.5,56],[-4.8,55],[-3.2,54.8],[-3,53.5],[-4.5,53.3],[-4.2,52.5],[-5.3,51.8],[-3.2,51.5]],
 [[-10,51.7],[-6.2,52.2],[-6,53.5],[-5.8,54.5],[-7.5,55.2],[-9.5,54],[-10,53]],
 // Mediterranean islands
 [[12.5,38],[15.6,38.2],[15.1,36.7],[12.6,37.5]],
 [[8.2,40.8],[9.7,40.8],[9.6,39],[8.5,38.9]],
 [[8.6,42.6],[9.5,42.9],[9.5,41.4],[8.8,41.6]],
 [[23.5,35.5],[26,35.2],[24,35.1]],
 // North Africa
 [[-9.8,31],[-9.5,32.5],[-6.8,34],[-5.9,35.8],[-2,35.1],[1,36.5],[5,36.8],[8,37],[10,37.2],[11,37],[11,35.5],[10.2,34],[11.5,33],[15,32.3],[19,30.3],[20,32],[21,32.9],[23,32.6],[25,31.7],[30,31.2],[30,20],[-17,20],[-17,21],[-16,24],[-13,27.5],[-10,29.5]]
];
var WATER = [
 [[-94,62],[-94,60],[-93,57],[-90,57],[-85,55.5],[-82,52.8],[-79.5,51.5],[-78.5,53],[-77,56],[-78,59],[-77.5,62]],
 [[-92,46.8],[-89,48.2],[-85,47.6],[-84.3,46],[-82,45.8],[-80.5,44.8],[-81.7,43.3],[-83.5,44],[-84.5,45.8],[-87,46.2]],
 [[-87.8,42],[-87.5,45.8],[-85.5,45.8],[-86.5,43]],
 [[-83.5,41.7],[-81,42.5],[-79,42.9],[-76.5,43.3],[-76.5,44],[-79.5,43.5],[-82,41.9]],
 [[28.3,41.8],[27.9,43.3],[28.6,44.5],[29.7,45.3],[30,45.5],[30,41.3],[29,41.3]]
];
function pip(x,y,p){var c=false;for(var i=0,j=p.length-1;i<p.length;j=i++){var a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function inAny(x,y,L){for(var i=0;i<L.length;i++)if(pip(x,y,L[i]))return true;return false;}

/* ---------- map geometry ---------- */
var map=$('map'), ctx=map.getContext('2d'), box=$('mapbox');
var base=document.createElement('canvas'), bctx=base.getContext('2d');
var W=0,H=0,DPR=1,narrow=false,lonK,FS=14,dots=[],pos={},cx=0,cy=0;
var LAT_TOP=62,LAT_SPAN=38;
function lonToX(l){return (l-lonK[0])/(lonK[1]-lonK[0])*W;}
function xToLon(x){return lonK[0]+x/W*(lonK[1]-lonK[0]);}
function latToY(l){return (LAT_TOP-l)/LAT_SPAN*H;}
function yToLat(y){return LAT_TOP-y/H*LAT_SPAN;}

function setup(){
  var w=Math.floor(box.clientWidth); if(!w) return;
  narrow=w<560; W=w; H=Math.round(w*(narrow?0.8:0.44));
  DPR=Math.min(window.devicePixelRatio||1,2);
  lonK = narrow ? [-95,32] : [-128,34];
  FS = narrow?12:14;
  [map,base].forEach(function(c){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);});
  map.style.height=H+'px';
  cx=lonToX(-40); cy=latToY(44);
  D.forEach(function(d){var x=lonToX(d.lon),y=latToY(d.lat);pos[d.id]={x:x,y:y,ang:Math.atan2(y-cy,x-cx)};});
  var s=narrow?5:6; dots=[];
  bctx.setTransform(DPR,0,0,DPR,0,0); bctx.clearRect(0,0,W,H);
  bctx.strokeStyle='rgba(201,168,76,.07)'; bctx.lineWidth=1;
  for(var la=30;la<=60;la+=10){var yy=Math.round(latToY(la))+.5;bctx.beginPath();bctx.moveTo(0,yy);bctx.lineTo(W,yy);bctx.stroke();}
  bctx.save(); bctx.setLineDash([3,7]); bctx.strokeStyle='rgba(111,227,214,.16)';
  for(var r=1;r<=5;r++){bctx.beginPath();bctx.arc(cx,cy,r*W*0.14,0,Math.PI*2);bctx.stroke();}
  bctx.restore();
  bctx.fillStyle='rgba(240,233,214,.34)';
  var row=0;
  for(var y=s/2;y<H;y+=s,row++){
    for(var x=s/2+(row%2?s/2:0);x<W;x+=s){
      var lo=xToLon(x),lt=yToLat(y);
      if(inAny(lo,lt,LAND)&&!inAny(lo,lt,WATER)){
        dots.push({x:x,y:y,a:Math.atan2(y-cy,x-cx)});
        bctx.fillRect(x-1,y-1,2,2);
      }
    }
  }
  requestDraw();
}

/* ---------- state ---------- */
var state={lang:null,region:null,scanned:false,scanning:false,list:D.map(function(d){return d.id;}),sug:[],focus:byId.LON?'LON':D[0].id,auto:false,scanIdx:-1,noMatch:false};
var tgt={},alpha={};
D.forEach(function(d){tgt[d.id]=1;alpha[d.id]=1;});

/* ---------- scheduler (sim time, pauses with the tab) ---------- */
var T=0,gen=0,tasks=[];
function after(ms,fn){tasks.push({at:T+ms,fn:fn,g:gen});}
function runTasks(){
  for(var i=0;i<tasks.length;){
    var k=tasks[i];
    if(k.g!==gen){tasks.splice(i,1);continue;}
    if(T>=k.at){tasks.splice(i,1);k.fn();continue;}
    i++;
  }
}

/* ---------- UI ---------- */
var elTyped=$('typed'),elScan=$('scanBox'),elBar=$('bar'),elBarTxt=$('barTxt'),elLog=$('log'),elStatus=$('status'),elCard=$('card'),elStrip=$('strip'),elTag=$('tag');
var hAct=$('hAct'),hSw=$('hSw'),hClk=$('hClk'),hBr=$('hBr');
var chipEls=[],dstEl={};

function mkChips(el,opts,kind){
  opts.forEach(function(o){
    var b=document.createElement('button');b.type='button';b.className='dcp-chip';b.dataset.v=o[0];b.dataset.k=kind;b.textContent=o[1];
    b.addEventListener('click',function(){pick(kind,o[0]);});
    el.appendChild(b);chipEls.push(b);
  });
}
mkChips($('chipsLang'),LANGS,'lang');
mkChips($('chipsReg'),REGS,'region');
function setChips(){
  for(var i=0;i<chipEls.length;i++){
    var c=chipEls[i],on=state[c.dataset.k]===c.dataset.v;
    c.classList.toggle('sel',on&&!state.auto);
    c.classList.toggle('auto',on&&state.auto);
    c.setAttribute('aria-pressed',on?'true':'false');
  }
  elTag.hidden=!state.auto;
}
D.forEach(function(d){
  var b=document.createElement('button');b.type='button';b.className='dcp-dst';
  b.innerHTML='<span class="c">'+d.id+'</span><span class="n">'+esc(d.name)+'</span>';
  b.addEventListener('click',function(){userAct();setFocus(d.id);if(!RM)after(10000,autoStep);});
  elStrip.appendChild(b);dstEl[d.id]=b;
});
function renderStrip(){
  D.forEach(function(d){
    var b=dstEl[d.id];
    b.classList.toggle('off',state.scanned&&state.list.indexOf(d.id)<0);
    b.classList.toggle('sug',state.sug.indexOf(d.id)>=0);
    b.classList.toggle('act',state.focus===d.id);
  });
}
function syncTyped(){
  var t='';
  if(state.lang)t+=lbl(LANGS,state.lang);
  if(state.region)t+=' · '+lbl(REGS,state.region);
  elTyped.textContent=t;
}

function renderCard(){
  var d=byId[state.focus],inList=state.list.indexOf(d.id)>=0,badge='',note='';
  if(state.scanned){
    if(state.sug.indexOf(d.id)>=0)badge='<span class="dcp-badge">'+S.closestBadge+'</span>';
    else if(inList)badge='<span class="dcp-badge">'+S.matchBadge+'</span>';
    else note='<div class="dcp-note">'+esc(S.offNote)+'</div>';
  }
  elCard.className='dcp-card';
  void elCard.offsetWidth;
  elCard.className='dcp-card in';
  elCard.innerHTML=
    '<div class="dcp-ctop"><span class="code">'+d.id+'</span><span class="reg">'+esc(S.regs[d.reg])+'</span>'+badge+'</div>'+
    '<h3>'+esc(d.name)+'</h3>'+
    '<dl><div><dt>'+S.dCities+'</dt><dd>'+esc(d.cities)+'</dd></div>'+
    '<div><dt>'+S.dLang+'</dt><dd>'+esc(d.idioma)+'</dd></div>'+
    '<div><dt>'+S.dRoute+'</dt><dd>'+esc(d.route)+'</dd></div>'+
    '<div><dt>'+S.dDeadline+'</dt><dd>'+esc(d.deadline)+'</dd></div></dl>'+note;
}
var focusT=0;
function setFocus(id){
  state.focus=id;focusT=T;
  renderCard();renderStrip();hudBr();
}
function fmtCoord(d){return d.id+' · '+Math.abs(d.lat).toFixed(2)+'°'+(d.lat>=0?'N':'S')+' '+Math.abs(d.lon).toFixed(2)+'°'+(d.lon>=0?'E':'W');}
function hudBr(){hBr.innerHTML=S.focus+' <b>'+fmtCoord(byId[state.focus])+'</b>';}

/* tweened numbers */
var tw=[];
function tween(el,to,from){
  if(RM){el.textContent=to;return;}
  el.textContent=from||0;tw.push({el:el,v:from||0,to:to,acc:0});
}
var act={v:N,to:N,acc:0};
function tickNums(dt){
  for(var i=tw.length-1;i>=0;i--){
    var n=tw[i];n.acc+=dt;
    while(n.acc>=110&&n.v!==n.to){n.v+=n.v<n.to?1:-1;n.acc-=110;}
    n.el.textContent=n.v;
    if(n.v===n.to)tw.splice(i,1);
  }
  act.acc+=dt;
  while(act.acc>=120&&act.v!==act.to){act.v+=act.v<act.to?1:-1;act.acc-=120;}
  if(act.v===act.to)act.acc=0;
  hAct.textContent=act.v;
}
function setActive(n){if(RM){act.v=act.to=n;hAct.textContent=n;}else act.to=n;}

function renderStatus(){
  var l=lbl(LANGS,state.lang),r=lbl(REGS,state.region),n=state.list.length;
  if(!state.scanned){elStatus.innerHTML=esc(S.idle);return;}
  if(state.noMatch){
    var names=state.sug.map(function(i){return esc(byId[i].name);}).join(', ');
    elStatus.innerHTML='<span class="warn">'+esc(fmt(S.none,{N:N,L:l,R:r}))+'</span>'+
      '<small>'+fmt(S.closest,{X:names})+'</small>'+
      '<span class="d">'+esc(S.rule)+'</span>';
  }else{
    elStatus.innerHTML='<span class="big" data-ref="bigN">'+n+'</span>'+esc(fmt(S.matchOf,{N:N}))+
      '<small>'+esc(l)+' · '+esc(r)+'</small><span class="d">'+esc(S.rule)+'</span>';
    tween($('bigN'),n,0);
  }
}

/* ---------- scan / match ---------- */
function matchOf(d){
  var l=state.lang,r=state.region;
  return {l:(l==='any'||d.langs.indexOf(l)>=0),r:(r==='any'||d.reg===r)};
}
function applyDim(id,on){tgt[id]=on?1:.2;dstEl[id].classList.toggle('off',!on);}
function finish(auto){
  state.scanning=false;state.scanned=true;state.scanIdx=-1;
  elScan.classList.remove('on');
  var m=D.filter(function(d){var x=matchOf(d);return x.l&&x.r;}).map(function(d){return d.id;});
  state.noMatch=!m.length;
  state.sug=m.length?[]:D.filter(function(d){return d.langs.indexOf(state.lang)>=0;}).map(function(d){return d.id;});
  state.list=m.length?m:state.sug;
  D.forEach(function(d){tgt[d.id]=state.list.indexOf(d.id)>=0?1:.2;});
  setActive(state.list.length);
  renderStatus();
  setFocus(state.list[0]);
  if(RM)return;
  if(auto){
    var steps=Math.min(state.list.length,3);
    for(var k=1;k<steps;k++)(function(k){after(2600*k,function(){setFocus(state.list[k]);});})(k);
    after(2600*steps+1400,autoStep);
  }else{
    after(10000,autoStep);
  }
}
function runScan(lang,region,auto){
  gen++;
  state.lang=lang;state.region=region;state.auto=!!auto;
  setChips();syncTyped();
  if(RM){finish(false);return;}
  state.scanning=true;state.scanned=false;state.sug=[];
  elScan.classList.add('on');elLog.innerHTML='';elBar.style.width='0%';elBarTxt.textContent='0/'+N;
  elStatus.innerHTML='<span class="d" style="margin:0">'+esc(fmt(S.analysing,{N:N}))+'</span>';
  D.forEach(function(d){tgt[d.id]=1;dstEl[d.id].classList.remove('off','sug');});
  setActive(N);
  D.forEach(function(d,i){
    after(260*(i+1),function(){
      var x=matchOf(d),ok=x.l&&x.r;
      state.scanIdx=i;
      var row=document.createElement('div');row.className=ok?'ok':'no';
      row.textContent=d.id+' '+d.name+' · '+S.lang+' '+(x.l?'✓':'✗')+' '+S.region+' '+(x.r?'✓':'✗')+' → '+(ok?'OK':'—');
      elLog.appendChild(row);
      while(elLog.children.length>6)elLog.removeChild(elLog.firstChild);
      elBar.style.width=((i+1)/N*100)+'%';elBarTxt.textContent=(i+1)+'/'+N;
      applyDim(d.id,ok);
      var okN=0;D.forEach(function(q,j){if(j<=i){var y=matchOf(q);if(y.l&&y.r)okN++;}});
      setActive(okN+(N-1-i));
    });
  });
  after(260*(N+1)+120,function(){finish(auto);});
}
function pick(kind,v){
  userAct();
  state[kind]=v;
  if(!state.lang)state.lang='any';
  if(!state.region)state.region='any';
  runScan(state.lang,state.region,false);
}
function userAct(){
  if(state.scanning)finish(false);
  gen++;state.auto=false;setChips();syncTyped();
}

/* ---------- auto mode: the copilot picks an example profile and "types" it ---------- */
var pi=0;
function autoStep(){
  if(RM)return;
  gen++;
  var p=PROFILES[pi++%PROFILES.length];
  var l=lbl(LANGS,p[0]),r=lbl(REGS,p[1]);
  state.lang=null;state.region=null;state.auto=true;setChips();
  elTyped.textContent='';
  var t=0,CH=48;
  for(var i=0;i<l.length;i++)(function(i){after(t+i*CH,function(){elTyped.textContent=l.slice(0,i+1);});})(i);
  t+=l.length*CH;
  after(t+100,function(){state.lang=p[0];setChips();});
  t+=450;
  after(t,function(){elTyped.textContent=l+' · ';});
  for(var j=0;j<r.length;j++)(function(j){after(t+120+j*CH,function(){elTyped.textContent=l+' · '+r.slice(0,j+1);});})(j);
  t+=120+r.length*CH;
  after(t+100,function(){state.region=p[1];setChips();});
  after(t+650,function(){runScan(p[0],p[1],true);});
}

/* ---------- canvas input ---------- */
function hit(ev){
  var rc=map.getBoundingClientRect(),x=(ev.clientX-rc.left)*(W/rc.width),y=(ev.clientY-rc.top)*(H/rc.height),best=null,bd=1e9;
  D.forEach(function(d){var p=pos[d.id],dd=Math.hypot(p.x-x,p.y-y);if(dd<bd){bd=dd;best=d;}});
  return bd<=(narrow?30:26)?best:null;
}
map.addEventListener('click',function(ev){
  var d=hit(ev);if(!d)return;
  userAct();setFocus(d.id);if(!RM)after(10000,autoStep);
});
map.addEventListener('pointermove',function(ev){map.style.cursor=hit(ev)?'pointer':'default';});

/* ---------- drawing ---------- */
var beam=-1.4,pings=[],sweeps=1,PERIOD=7000;
var dotCols=[];for(var q=0;q<8;q++)dotCols.push('rgba(236,212,138,'+(0.15+q*0.1).toFixed(2)+')');
function requestDraw(){if(RM)draw();}
function draw(){
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);
  ctx.drawImage(base,0,0,W,H);
  var i,d,p,a;
  if(!RM){
    var TR=1.15,TWO=Math.PI*2,lastC=-1;
    for(i=0;i<dots.length;i++){
      var dt=dots[i],da=(beam-dt.a)%TWO;if(da<0)da+=TWO;
      if(da<TR){
        var lv=Math.min(7,Math.floor((1-da/TR)*(1-da/TR)*8));
        if(lv!==lastC){ctx.fillStyle=dotCols[lv];lastC=lv;}
        ctx.fillRect(dt.x-1.25,dt.y-1.25,2.5,2.5);
      }
    }
    var R=Math.hypot(W,H),NW=26,st=0.05;
    for(i=0;i<NW;i++){
      ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,R,beam-(i+1)*st,beam-i*st);ctx.closePath();
      ctx.fillStyle='rgba(111,227,214,'+(0.17*Math.pow(1-i/NW,1.7)).toFixed(3)+')';ctx.fill();
    }
    ctx.strokeStyle='rgba(111,227,214,.65)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(beam)*R,cy+Math.sin(beam)*R);ctx.stroke();
    ctx.fillStyle='rgba(111,227,214,.9)';ctx.beginPath();ctx.arc(cx,cy,3,0,TWO);ctx.fill();
  }
  for(i=pings.length-1;i>=0;i--){
    var pg=pings[i],pr=(T-pg.t0)/1200;
    if(pr>=1){pings.splice(i,1);continue;}
    p=pos[pg.id];a=alpha[pg.id];
    ctx.strokeStyle='rgba(111,227,214,'+((1-pr)*0.85*a).toFixed(3)+')';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(p.x,p.y,8+pr*(narrow?26:36),0,Math.PI*2);ctx.stroke();
  }
  for(i=0;i<D.length;i++){
    d=D[i];p=pos[d.id];a=alpha[d.id];
    var foc=state.focus===d.id,scn=state.scanIdx===i,sug=state.sug.indexOf(d.id)>=0;
    var r=foc?7:5.5;
    var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,foc?30:22);
    g.addColorStop(0,'rgba(236,212,138,'+(0.65*a).toFixed(3)+')');g.addColorStop(1,'rgba(201,168,76,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,foc?30:22,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(236,212,138,'+a.toFixed(3)+')';ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(8,16,28,'+a.toFixed(3)+')';ctx.lineWidth=1.5;ctx.stroke();
    if(foc||scn||sug){
      var pu=RM?0:Math.sin((T-focusT)/260)*1.5;
      ctx.save();ctx.strokeStyle='rgba(111,227,214,'+(scn?1:(0.9*Math.max(a,.6))).toFixed(2)+')';ctx.lineWidth=2;
      ctx.setLineDash(foc&&!scn?[5,4]:(sug?[3,4]:[]));ctx.lineDashOffset=RM?0:-T/45;
      ctx.beginPath();ctx.arc(p.x,p.y,(scn?16:13)+pu,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    var la=0.3+0.7*Math.max(0,(a-.2)/.8),fs=FS+(foc?2:0);
    ctx.font=(foc?'700 ':'600 ')+fs+"px 'Space Grotesk','Montserrat',system-ui,-apple-system,'Segoe UI',Arial,sans-serif";
    ctx.textAlign=d.lab.a==='r'?'right':d.lab.a==='l'?'left':'center';ctx.textBaseline='middle';
    var lx=p.x+d.lab.dx,ly=p.y+d.lab.dy;
    /* keep the label inside the canvas (long names near the right edge on phones) */
    var tw=ctx.measureText(d.name).width,x0=ctx.textAlign==='right'?lx-tw:ctx.textAlign==='center'?lx-tw/2:lx;
    if(x0+tw>W-6)lx-=x0+tw-(W-6);else if(x0<6)lx+=6-x0;
    if(Math.hypot(d.lab.dx,d.lab.dy)>18){ctx.strokeStyle='rgba(236,212,138,'+(0.5*la).toFixed(2)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+d.lab.dx*0.75,p.y+d.lab.dy*0.75);ctx.stroke();}
    ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(8,16,28,'+(0.9*la).toFixed(2)+')';ctx.strokeText(d.name,lx,ly);
    ctx.fillStyle=foc?'rgba(236,212,138,'+la.toFixed(2)+')':'rgba(242,236,219,'+la.toFixed(2)+')';ctx.fillText(d.name,lx,ly);
  }
}

/* ---------- loop ---------- */
var last=0,clkAcc=0,secs=0,TWOPI=Math.PI*2;
function frame(ts){
  requestAnimationFrame(frame);
  var dt=Math.min(ts-last,100);last=ts;if(dt<=0)return;
  T+=dt;runTasks();
  if(!W||!pos[D[0].id])return;
  for(var i=0;i<D.length;i++){var id=D[i].id;alpha[id]+=(tgt[id]-alpha[id])*Math.min(1,dt/160);}
  var prev=beam;beam+=TWOPI*dt/PERIOD;
  if(beam>=TWOPI){beam-=TWOPI;prev-=TWOPI;sweeps++;hSw.textContent='#'+String(sweeps).padStart(4,'0');}
  for(var k=0;k<D.length;k++){
    var na=pos[D[k].id].ang;
    var dd=((na-prev)%TWOPI+TWOPI)%TWOPI;
    if(dd>0&&dd<=beam-prev&&alpha[D[k].id]>.5)pings.push({id:D[k].id,t0:T});
  }
  clkAcc+=dt;
  if(clkAcc>=1000){clkAcc-=1000;secs++;hClk.textContent=String(Math.floor(secs/60)%60).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');}
  tickNums(dt);
  draw();
}

/* ---------- init ---------- */
hudBr();renderStrip();renderStatus();renderCard();setChips();
setup();
if('ResizeObserver' in window){new ResizeObserver(function(){setup();}).observe(box);}
else window.addEventListener('resize',setup);
if(!RM){
  last=performance.now();
  requestAnimationFrame(function(ts){last=ts;requestAnimationFrame(frame);});
  after(1200,autoStep);
}
document.addEventListener('visibilitychange',function(){if(!document.hidden)last=performance.now();});
})();
