/* Phone country codes for every form on the site.
   Fills each <select name="phone_code"> with every country (names in the page language),
   keeps the country that was selected in the HTML as the default, and checks the
   number typed in the matching <input name="phone"> (digits only, E.164 length). */
(function(){
  var DIAL = 'AF93 AX358 AL355 DZ213 AS1 AD376 AO244 AI1 AG1 AR54 AM374 AW297 AU61 AT43 AZ994 BS1 BH973 BD880 BB1 BY375 BE32 BZ501 BJ229 BM1 BT975 BO591 BQ599 BA387 BW267 BR55 IO246 VG1 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 KY1 CF236 TD235 CL56 CN86 CX61 CC61 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FI358 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1 GP590 GU1 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IM44 IL972 IT39 JM1 JP81 JE44 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 NF672 KP850 MK389 MP1 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 RE262 RO40 RU7 RW250 BL590 SH290 KN1 LC1 MF590 PM508 VC1 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SJ47 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1 TN216 TR90 TM993 TC1 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 VI1 WF681 EH212 YE967 ZM260 ZW263'
    .split(' ').map(function(x){ return { cc: x.slice(0,2), code: '+' + x.slice(2) }; });
  var PINNED = ['BR','PT','ES','US','GB'];
  var ERR = {
    en: 'Enter a valid phone number: digits only, without the country code (choose it from the list).',
    pt: 'Digite um telefone válido: só números, sem o código do país (escolha-o na lista).',
    es: 'Introduzca un teléfono válido: solo números, sin el prefijo del país (elíjalo en la lista).'
  };
  function pageLang(){ var l = (document.documentElement.lang || 'en').slice(0,2); return ERR[l] ? l : 'en'; }

  /* country for a dial code: a pinned country first (+1 → US, +44 → GB), else the first in the list */
  function ccFor(code){
    for (var i = 0; i < PINNED.length; i++) {
      if (DIAL.some(function(d){ return d.cc === PINNED[i] && d.code === code; })) return PINNED[i];
    }
    var d = DIAL.filter(function(d){ return d.code === code; })[0];
    if (!d) throw new Error('phone-codes.js: unknown default dial code ' + code);
    return d.cc;
  }

  function fill(sel, keep){
    var L = pageLang(), names = new Intl.DisplayNames([L], { type: 'region' });
    var rows = DIAL.map(function(d){ return { cc: d.cc, code: d.code, name: names.of(d.cc) }; });
    rows.sort(function(a,b){ return a.name.localeCompare(b.name, L); });
    var byCc = {}; rows.forEach(function(r){ byCc[r.cc] = r; });
    var opt = function(r){ var o = document.createElement('option'); o.value = r.code; o.dataset.cc = r.cc; o.textContent = r.name + ' ' + r.code; return o; };
    sel.innerHTML = '';
    PINNED.forEach(function(cc){ sel.appendChild(opt(byCc[cc])); });
    var sep = document.createElement('option'); sep.disabled = true; sep.textContent = '──────────'; sel.appendChild(sep);
    rows.forEach(function(r){ sel.appendChild(opt(r)); });
    sel.querySelector('option[data-cc="' + keep + '"]').selected = true;
  }

  function check(sel, input){
    var num = input.value.replace(/[\s().\-]/g, '');
    var ok = num === '' || (/^\d+$/.test(num) && num.length >= 4 && (sel.value.length - 1) + num.length <= 15);
    input.setCustomValidity(ok ? '' : ERR[pageLang()]);
  }

  function init(){
    var pairs = [].slice.call(document.querySelectorAll('select[name="phone_code"]')).map(function(sel){
      var input = sel.parentElement.querySelector('input[name="phone"]');
      if (!input) throw new Error('phone-codes.js: no input[name="phone"] next to a phone_code select');
      fill(sel, ccFor(sel.value));
      input.addEventListener('input', function(){ check(sel, input); });
      sel.addEventListener('change', function(){ check(sel, input); });
      return [sel, input];
    });
    new MutationObserver(function(){
      pairs.forEach(function(p){ fill(p[0], p[0].selectedOptions[0].dataset.cc); check(p[0], p[1]); });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
