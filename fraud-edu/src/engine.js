/* seek(t) 타임라인 엔진 — 같은 t면 언제나 같은 화면(프레임 단위 렌더용)
 * 요소 속성
 *  data-in="초"  등장 시작   data-a="up|down|left|right|pop|fade|draw|grow|growx|wipe|stamp"  data-d="길이(초)"
 *  data-out="초" 퇴장(0.35초 페이드)
 *  data-pulse="t1,t2"  강조 맥박(1→1.08→1, 0.7초)
 *  data-path="t,x,y;t,x,y"  위치 이동(easeInOut)
 *  data-count="t0,t1,from,to" 숫자 카운트
 * 장면: <section class="scene" data-s data-e [data-fin=0]>
 */
(function(){
const FADE=0.4;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const E={
  out:t=>1-Math.pow(1-t,3),
  inOut:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  back:t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)},
};

/* ---------- 아이콘 (24×24 선 아이콘) ---------- */
const P={
 alarm:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.2 2"/><path d="M5 3 2.5 5.5"/><path d="m21.5 5.5-2.5-2.5"/>',
 bag:'<path d="M4.5 8h15l-1.3 11.3a2 2 0 0 1-2 1.7H7.8a2 2 0 0 1-2-1.7z"/><path d="M8.8 8V6.6a3.2 3.2 0 0 1 6.4 0V8"/>',
 bus:'<rect x="4.5" y="3" width="15" height="16" rx="3.4"/><path d="M4.5 11h15"/><path d="M8.4 15h.01"/><path d="M15.6 15h.01"/><path d="M8 19v2"/><path d="M16 19v2"/>',
 soup:'<path d="M3 11.5h18a9 9 0 0 1-18 0z"/><path d="M10.6 3.6 9.6 7.2"/><path d="M14.6 3.6 13.6 7.2"/>',
 chat:'<path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-4 3.5V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M8.5 10.5h.01"/><path d="M12 10.5h.01"/><path d="M15.5 10.5h.01"/>',
 bank:'<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M12 2 20 7H4z"/>',
 lock:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 doc:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
 scale:'<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
 store:'<path d="M3 9.5 5 4h14l2 5.5z"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
 trend:'<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 phone:'<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
 idcard:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6.2 15a3 3 0 0 1 5.6 0"/><path d="M15 10h3"/><path d="M15 14h3"/>',
 shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
 alert:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
 ban:'<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
 user:'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 call:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
 mic:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
 face:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>',
 scan:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
 keypad:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h.01"/><path d="M12 8h.01"/><path d="M16 8h.01"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M8 16h.01"/><path d="M12 16h.01"/><path d="M16 16h.01"/>',
 sim:'<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><rect x="8" y="11" width="8" height="7" rx="1"/><path d="M12 11v7"/><path d="M8 14.5h8"/>',
 pen:'<path d="M12 20h9"/><path d="M16.38 3.62a1 1 0 0 1 3 3L7.37 18.64a2 2 0 0 1-.85.5l-2.87.84a.5.5 0 0 1-.62-.62l.84-2.87a2 2 0 0 1 .5-.85z"/>',
 pause:'<circle cx="12" cy="12" r="10"/><path d="M10 15V9"/><path d="M14 15V9"/>',
 stop:'<path d="M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86z"/><path d="M8 12h8"/>',
 home:'<path d="M3 10 12 3l9 7"/><path d="M5 9v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M10 21v-6h4v6"/>',
 swap:'<path d="M16 3l4 4-4 4"/><path d="M20 7H4"/><path d="M8 21l-4-4 4-4"/><path d="M4 17h16"/>',
 camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
 video:'<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 building:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
 gavel:'<path d="m14.5 12.5-8 8a2.12 2.12 0 1 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>',
 coins:'<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>',
 headset:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
 monitor:'<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
 tablet:'<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M12 18h.01"/>',
 checkcircle:'<circle cx="12" cy="12" r="9.5"/><path d="m8 12.2 2.8 2.8L16.2 9.5"/>',
 scanner:'<rect x="3" y="11" width="18" height="9" rx="2"/><path d="M6.5 11 8 4.5h8l1.5 6.5"/><path d="M7 15.5h10"/>',
 phonelock:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><rect x="9.3" y="11" width="5.4" height="4.6" rx="1"/><path d="M10.4 11V9.7a1.6 1.6 0 0 1 3.2 0V11"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="m21 16-5-5-9 9"/>',
 files:'<rect x="8" y="3" width="12" height="15" rx="2"/><path d="M16 21H6a2 2 0 0 1-2-2V7"/><path d="M11.5 8h5"/><path d="M11.5 12h5"/>',
 monitorcheck:'<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 16.5V21"/><path d="m9 10 2 2 4-4"/>',
 usercheck:'<circle cx="9" cy="8" r="4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="m16 11 2 2 4-4"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9"/><path d="m17 6 3 3"/><path d="m15 8 2 2"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 hammer:'<path d="m13 3.5 7 7-3 3-7-7z"/><path d="m11.5 10.5-7.3 7.3a1.6 1.6 0 0 0 2.3 2.3l7.3-7.3"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
 x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 arrowR:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
 clipcheck:'<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
 ticket:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
 heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
 sparkle:'<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
};
function icon(n,size=48,color='#fff',sw=2){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[n]||''}</svg>`}
function tile(n,bg,size=148,isz){isz=isz||Math.round(size*.45);return `<div class="tile" style="width:${size}px;height:${size}px;background:${bg};border-radius:${Math.round(size*.23)}px">${icon(n,isz,'#fff',2.3)}</div>`}

/* ---------- 인물·사물 일러스트 ---------- */
function person({w=116,skin='#F6CDB0',hair='#2A2D34',body='#1E78BF',kind='normal'}={}){
  if(kind==='elder')hair='#C5CBD2';
  // v2 인물: 큰 머리 + 둥근 몸통 (가로:세로 = 120:168)
  const h=w*168/120;
  if(kind==='hood'){
    return `<svg width="${w}" height="${h}" viewBox="0 0 120 168"><path d="M2 168C2 126 28 100 60 100s58 26 58 68z" fill="#2E3440"/>
    <path d="M18 62C18 30 36 12 60 12s42 18 42 50c0 16-6 30-16 38H34C24 92 18 78 18 62z" fill="#2E3440"/>
    <circle cx="60" cy="60" r="30" fill="${skin}"/><path d="M30 58c0-20 13-32 30-32s30 12 30 32c-8-9-18-13-30-13s-22 4-30 13z" fill="#2E3440"/>
    <rect x="34" y="54" width="52" height="14" rx="7" fill="#14181E"/></svg>`;
  }
  return `<svg width="${w}" height="${h}" viewBox="0 0 120 168"><path d="M2 168C2 126 28 100 60 100s58 26 58 68z" fill="${body}"/>
  <circle cx="60" cy="56" r="37" fill="${skin}"/><path d="M23 52C23 31 40 19 60 19s37 12 37 33c-9-8-21-12-37-12s-28 4-37 12z" fill="${hair}"/></svg>`;
}
function phoneSVG({w=250,mode='apps',stroke='#0B2D4B',danger=false}={}){
  const h=w*2.05, sw=w*0.048, r=w*0.17;
  let inner='';
  if(mode==='apps'){
    const cols=['#A3C8EA','#BCD6EE','#86B6E1'];let g='';
    for(let r_=0;r_<4;r_++)for(let c=0;c<3;c++){const x=w*0.135+c*w*0.265,y=h*0.16+r_*w*0.265;g+=`<rect x="${x}" y="${y}" width="${w*0.2}" height="${w*0.2}" rx="${w*0.05}" fill="${cols[c]}"/>`}
    inner=g;
  } else if(mode==='check'){
    inner=`<circle cx="${w/2}" cy="${h*0.42}" r="${w*0.2}" fill="${danger?'#E0484E':'#106FB1'}"/>`+
      (danger?`<path d="M${w/2} ${h*0.36}v${h*0.07}M${w/2} ${h*0.475}v0.1" stroke="#fff" stroke-width="${w*0.05}" stroke-linecap="round"/>`
             :`<path d="M${w*0.41} ${h*0.42}l${w*0.07} ${w*0.07} ${w*0.13}-${w*0.13}" stroke="#fff" stroke-width="${w*0.05}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)+
      `<rect x="${w*0.3}" y="${h*0.58}" width="${w*0.4}" height="${w*0.04}" rx="${w*0.02}" fill="#B9D3EA"/>`;
  }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="pg${w}${mode}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F8FD"/><stop offset="1" stop-color="#CFE2F4"/></linearGradient></defs>
  <rect x="${sw/2}" y="${sw/2}" width="${w-sw}" height="${h-sw}" rx="${r}" fill="url(#pg${w}${mode})" stroke="${stroke}" stroke-width="${sw}"/>
  <rect x="${w*0.36}" y="${h*0.045}" width="${w*0.28}" height="${w*0.07}" rx="${w*0.035}" fill="${stroke}"/>${inner}</svg>`;
}
function darkPhone(w=90){const h=w*1.9;return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="${w*0.16}" fill="#232A33"/><path d="M${w/2} ${h*0.4} l${w*0.17} ${w*0.3} h-${w*0.34}z" fill="#E0484E"/><rect x="${w/2-2}" y="${h*0.44}" width="4" height="${w*0.12}" rx="2" fill="#fff"/><circle cx="${w/2}" cy="${h*0.53}" r="2.4" fill="#fff"/></svg>`}
function shieldSVG(w=230){const h=w*1.12;return `<svg width="${w}" height="${h}" viewBox="0 0 200 224"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2C8AD0"/><stop offset="1" stop-color="#0B3E6B"/></linearGradient></defs>
  <path d="M100 6 186 38v62c0 58-38 100-86 118C52 200 14 158 14 100V38z" fill="url(#sg)"/><path d="M100 22 172 49v51c0 49-31 85-72 101-41-16-72-52-72-101V49z" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4"/>
  <path d="M62 112l26 26 52-56" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></svg>`}

/* ---------- 타임라인 ---------- */
let scenes=[],anims=[],SUBS=[],BADGE=[],subEl,badgeEl,lastSub=-2,lastBadge=-2;
function init(){
  scenes=[...document.querySelectorAll('.scene')];
  anims=[...document.querySelectorAll('[data-in],[data-pulse],[data-path],[data-count],[data-out],[data-kf],[data-dim]')].map(el=>{
    const d=el.dataset;
    return {el,tin:d.in!==undefined?+d.in:null,a:d.a||'up',d:+(d.d||(d.a==='draw'?0.8:d.a==='pop'?0.55:0.5)),
      out:d.out!==undefined?+d.out:null,
      pulse:d.pulse?d.pulse.split(',').map(Number):[],
      path:d.path?d.path.split(';').map(s=>s.split(',').map(Number)):null,
      kf:d.kf?d.kf.split(';').map(s=>s.split(',').map(Number)):null,
      dim:d.dim!==undefined?+d.dim:null,
      count:d.count?d.count.split(',').map(Number):null};
  });
  subEl=document.getElementById('sub'); badgeEl=document.getElementById('badge');
  SUBS=window.SUBS||[]; BADGE=window.BADGE||[];
}
function seek(t){
  for(const s of scenes){
    const a=+s.dataset.s,b=+s.dataset.e,fin=s.dataset.fin!=='0';
    let o=0; if(t>=a&&t<=b){o=fin?clamp((t-a)/FADE):1; o=Math.min(o,clamp((b-t)/FADE));}
    s.style.opacity=o; s.style.visibility=o>0.001?'visible':'hidden';
  }
  for(const A of anims){
    const el=A.el; let op=1,tx=0,ty=0,sx=1,sy=1;
    if(A.tin!==null){
      const p=clamp((t-A.tin)/A.d),q=E.out(p);
      switch(A.a){
        case 'up':op=q;ty=(1-q)*26;break;
        case 'down':op=q;ty=-(1-q)*26;break;
        case 'left':op=q;tx=-(1-q)*44;break;
        case 'right':op=q;tx=(1-q)*44;break;
        case 'pop':op=clamp(p*2.5);sx=sy=0.55+0.45*E.back(p);break;
        case 'fade':op=q;break;
        case 'draw':op=p>0?1:0;el.style.strokeDashoffset=String(1-E.inOut(p));break;
        case 'grow':op=p>0?1:0;sy=E.out(p);break;
        case 'growx':op=p>0?1:0;sx=E.inOut(p);break;
        case 'wipe':op=p>0?1:0;el.style.clipPath=`inset(0 ${(1-E.inOut(p))*100}% 0 0)`;break;
        case 'stamp':op=clamp(p*3);sx=sy=1.7-0.7*E.out(p);break;
      }
    }
    if(A.out!==null){op*=1-clamp((t-A.out)/0.35)}
    if(A.dim!==null){op*=1-0.55*clamp((t-A.dim)/0.35)}
    for(const pt of A.pulse){const p=(t-pt)/0.7;if(p>0&&p<1){const k=1+0.08*Math.sin(Math.PI*p);sx*=k;sy*=k}}
    if(A.path){const K=A.path;let x=K[0][1],y=K[0][2];
      for(let i=0;i<K.length-1;i++){if(t>=K[i][0]&&t<=K[i+1][0]){const q=E.inOut((t-K[i][0])/(K[i+1][0]-K[i][0]));x=K[i][1]+(K[i+1][1]-K[i][1])*q;y=K[i][2]+(K[i+1][2]-K[i][2])*q}else if(t>K[i+1][0]){x=K[i+1][1];y=K[i+1][2]}}
      tx+=x;ty+=y;}
    if(A.kf){const K=A.kf;let x=K[0][1],y=K[0][2],k=K[0][3];
      for(let i=0;i<K.length-1;i++){if(t>=K[i][0]&&t<=K[i+1][0]){const q=E.inOut((t-K[i][0])/(K[i+1][0]-K[i][0]));x=K[i][1]+(K[i+1][1]-K[i][1])*q;y=K[i][2]+(K[i+1][2]-K[i][2])*q;k=K[i][3]+(K[i+1][3]-K[i][3])*q}else if(t>K[i+1][0]){x=K[i+1][1];y=K[i+1][2];k=K[i+1][3]}}
      tx+=x;ty+=y;sx*=k;sy*=k;}
    if(A.count){const [t0,t1,f,to]=A.count;el.textContent=Math.round(f+(to-f)*E.out(clamp((t-t0)/(t1-t0)))).toLocaleString('ko-KR')}
    el.style.opacity=op;
    el.style.translate=(tx||ty)?`${tx}px ${ty}px`:'';
    el.style.scale=(sx!==1||sy!==1)?`${sx} ${sy}`:'';
  }
  // 자막
  let si=-1; for(let i=0;i<SUBS.length;i++){if(t>=SUBS[i][0]&&t<SUBS[i][1]){si=i;break}}
  if(si!==lastSub){subEl.innerHTML=si>=0?SUBS[si][2]:'';lastSub=si}
  if(si>=0){const [a,b]=SUBS[si];subEl.style.opacity=Math.min(clamp((t-a)/0.12),clamp((b-t)/0.12))}else subEl.style.opacity=0;
  subEl.style.visibility=si>=0?'visible':'hidden';
  // 파트 배지
  let bi=-1; for(let i=0;i<BADGE.length;i++){if(t>=BADGE[i][0]&&t<BADGE[i][1]){bi=i;break}}
  if(bi!==lastBadge){badgeEl.innerHTML=bi>=0?`<span class="pill">${BADGE[bi][2]}</span><span class="sec">${BADGE[bi][3]}</span>`:'';lastBadge=bi}
  if(bi>=0){const [a,b]=BADGE[bi];badgeEl.style.opacity=Math.min(BADGE[bi][4]===0?1:clamp((t-a)/0.4),clamp((b-t)/0.4))}else badgeEl.style.opacity=0;
  const lg=document.getElementById('logo'); if(lg&&window.LOGO){lg.style.opacity=window.LOGO.some(([a,b])=>t>=a&&t<b)?Math.min(...window.LOGO.filter(([a,b])=>t>=a&&t<b).map(([a,b])=>Math.min(clamp((t-a)/0.4),clamp((b-t)/0.4)))):0}
}
/* 검사: 자막 폭, 화면 밖·자막 겹침 */
function checkSubs(){const out=[];const keep=subEl.innerHTML;for(const [a,b,h] of SUBS){subEl.innerHTML=h;subEl.style.visibility='visible';const w=subEl.getBoundingClientRect().width;if(w>1680)out.push({a,w:Math.round(w),h})}subEl.innerHTML=keep;lastSub=-2;return out}
function checkFrame(t){
  seek(t);const issues=[];const sr=subEl.style.visibility==='visible'?subEl.getBoundingClientRect():null;
  document.querySelectorAll('.scene [data-in], .scene .card, .scene .lbl, .scene .chip, .scene .tag').forEach(el=>{
    let n=el,vis=true;while(n&&n!==document.body){const cs=getComputedStyle(n);if(+cs.opacity<0.05||cs.visibility==='hidden'){vis=false;break}n=n.parentElement}
    if(!vis)return;const r=el.getBoundingClientRect();if(r.width<2)return;
    if(r.left<-1||r.top<-1||r.right>1921||r.bottom>1081)issues.push({t,type:'밖',el:(el.className||el.tagName)+':'+(el.textContent||'').trim().slice(0,20),r:[r.left,r.top,r.right,r.bottom].map(Math.round)});
    if(sr&&r.bottom>sr.top+2&&r.top<sr.bottom&&r.right>sr.left&&r.left<sr.right&&!el.closest('.allow-under'))issues.push({t,type:'자막겹침',el:(el.className||el.tagName)+':'+(el.textContent||'').trim().slice(0,20)});
  });return issues;
}
window.__texts=function(){const out=[];const w=document.createTreeWalker(document.getElementById('scenes'),NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.textContent.replace(/\s+/g,' ').trim();if(t)out.push(t)}
  const labs=[];document.querySelectorAll('#scenes *').forEach(el=>{const own=[...el.childNodes].filter(c=>c.nodeType===3).map(c=>c.textContent).join(' ').replace(/\s+/g,' ').trim();if(own)labs.push((el.closest('.bub')?'[말풍선] ':'')+own)});
  return {subs:[...(window.SUBS||[]),...(window.SUBS_HIDDEN||[])].sort((a,b)=>a[0]-b[0]).map(s=>s[2].replace(/<[^>]+>/g,'')),labels:[...new Set(labs)],badges:(window.BADGE||[]).map(b=>b[2]+' '+b[3])}};
/* 빈 화면·빈 박스 검사: 자막이 보이는데 내용이 없거나, 보이는 카드 안에 보이는 내용이 없으면 보고 */
function effOp(el){let op=1,n=el;while(n&&n.id!=='stage'){const cs=getComputedStyle(n);if(cs.visibility==='hidden')return 0;op*=parseFloat(cs.opacity);n=n.parentElement}return op}
function isLeaf(el){return el.tagName==='svg'||el.tagName==='IMG'||[...el.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())}
window.__checkEmpty=function(t){seek(t);const out=[];const subOn=subEl.style.visibility==='visible'&&+subEl.style.opacity>0.5;
  const root=document.getElementById('scenes');let leaves=0;
  root.querySelectorAll('*').forEach(el=>{if(isLeaf(el)&&!el.closest('svg *')){const r=el.getBoundingClientRect();if(r.width>4&&effOp(el)>0.3)leaves++}});
  if(subOn&&leaves===0)out.push('빈 화면');
  root.querySelectorAll('.card,.cd').forEach(c=>{if(effOp(c)<0.3)return;let has=false;
    c.querySelectorAll('*').forEach(el=>{if(!has&&isLeaf(el)&&effOp(el)>0.3)has=true});if(!has)out.push('빈 박스:'+(c.textContent||'').trim().slice(0,16))});
  return out};
/* 카드 안 정렬 검사: 보이는 카드마다 안쪽 내용의 좌우 여백 차이(가로)와 위아래 여백 차이(세로) */
window.__checkInner=function(t){seek(t);const out=[];
  document.querySelectorAll('#scenes .card,#scenes .cd,#scenes .imp').forEach(c=>{if(effOp(c)<0.5)return;if(c.classList.contains('readcard'))return;
    if(c.parentElement&&c.parentElement.closest('.card,.cd,.imp'))return;
    const cr=c.getBoundingClientRect();if(cr.width<120)return;
    const hd=c.querySelector('.imp-hd');const top0=hd?hd.getBoundingClientRect().bottom:cr.top;
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    const add=r=>{if(r.width<2||r.height<2)return;x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);x1=Math.max(x1,r.right);y1=Math.max(y1,r.bottom)};
    [c,...c.querySelectorAll('*')].forEach(el=>{if(el.closest('.imp-hd')||el.closest('.ring'))return;if(effOp(el)<0.5)return;
      if(el===c){for(const n of el.childNodes){if(n.nodeType===3&&n.textContent.trim()){const rg=document.createRange();rg.selectNodeContents(n);add(rg.getBoundingClientRect())}}return}
      if(el.tagName==='svg'||el.tagName==='IMG'||el.classList.contains('tile')||el.classList.contains('stp')||el.classList.contains('cond')||el.classList.contains('wp')||el.classList.contains('fp')||el.classList.contains('cbx')||el.classList.contains('mini')||el.classList.contains('tag')||el.classList.contains('num')||el.classList.contains('ttag')||el.classList.contains('wtag')||el.classList.contains('stamp')||el.classList.contains('cell')){add(el.getBoundingClientRect());return}
      for(const n of el.childNodes){if(n.nodeType===3&&n.textContent.trim()){const rg=document.createRange();rg.selectNodeContents(n);add(rg.getBoundingClientRect())}}});
    if(x1<x0)return;const L=x0-cr.left,R=cr.right-x1,T=y0-top0,Bm=cr.bottom-y1;
    const name=(c.textContent||'').replace(/\s+/g,' ').trim().slice(0,14);
    if(Math.abs(L-R)>14)out.push(`가로 ${Math.round(L)}/${Math.round(R)} :${name}`);
    if(Math.abs(T-Bm)>40)out.push(`세로 ${Math.round(T)}/${Math.round(Bm)} :${name}`);});
  return out};
/* 등장 순서 검사: 화면 글자의 단어가, 같은 장면에서 자막으로 나오기 전에 먼저 보이면 보고 */
window.__checkOrder=function(){const out=[];const subs=(window.SUBS||[]).map(x=>[x[0],x[1],x[2].replace(/<[^>]+>/g,'')]);
  const STOP=new Set(['개통','회원','회원님','확인','앤텔레콤','명의자','고객','통화']);
  document.querySelectorAll('#scenes .scene').forEach(sc=>{if(sc.querySelector('.title-bg'))return;const a=+sc.dataset.s,e=+sc.dataset.e;
    sc.querySelectorAll('*').forEach(el=>{if(el.closest('.bub')||el.closest('.imp-hd')||el.closest('.tg')||el.closest('.tgsub'))return;
      const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim();if(!own)return;
      let t=a+0.4,n=el;while(n&&n!==sc){if(n.dataset&&n.dataset.in!==undefined)t=Math.max(t,+n.dataset.in);n=n.parentElement}
      const toks=own.split(/[\s·,()'"‘’“”「」\-~/:!?.]+/).filter(w=>w.length>=2&&/[가-힣]/.test(w)&&!STOP.has(w));
      for(const w of toks){const before=subs.some(x=>x[0]>=a-8&&x[0]<=t+0.3&&x[2].includes(w));
        const later=subs.find(x=>x[0]>t+0.3&&x[0]<e&&x[2].includes(w));
        if(!before&&later)out.push({t:+t.toFixed(2),label:own.slice(0,24),word:w,spoken:+later[0].toFixed(2)})}});});
  return out};
window.FX={icon,tile,person,phoneSVG,darkPhone,shieldSVG,E,clamp};
/* 자동 맞춤 v3: 장면 끝 무렵의 최종 위치로, 장면에 한 번이라도 나오는 모든 요소를 재서
   화면 가운데(960,505)에 놓는다. 폭 1560(좌우 여백 180 이상), 높이 690(위 160~아래 850), 최대 1.08배 */
function autofit(){
  for(const sc of document.querySelectorAll('.scene')){
    const z=sc.querySelector('.zoom'); if(!z||z.dataset.fit==='0')continue;
    z.style.transform='none'; seek(+sc.dataset.e-0.5);
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    z.querySelectorAll('*').forEach(el=>{
      const r=el.getBoundingClientRect(); if(r.width<1||r.height<1||r.width>=1800||r.height>=1000)return;
      x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);x1=Math.max(x1,r.right);y1=Math.max(y1,r.bottom)});
    if(x1<x0)continue;
    const w=x1-x0,h=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2;
    const k=Math.min(+(z.dataset.zmax||1.08),1560/w,690/h);
    z.style.transformOrigin=`${cx}px ${cy}px`;
    z.style.transform=`translate(${960-cx}px,${505-cy}px) scale(${k})`;
    z.dataset.fitInfo=[Math.round(x0),Math.round(y0),Math.round(w),Math.round(h),k.toFixed(3)].join(',');
  }
}
window.__setup=function(){init();return document.fonts.ready.then(()=>{if(window.__afterFonts)window.__afterFonts();autofit();seek(0);return {duration:window.DURATION}})};
window.seek=seek;window.__checkSubs=checkSubs;window.__checkFrame=checkFrame;
})();
