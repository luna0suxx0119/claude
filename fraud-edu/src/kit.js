/* 파트 공통 도우미: 배치 함수 + 원고 글자 수 기반 타이밍 */
(function(){
const {icon,tile,person,phoneSVG,darkPhone,shieldSVG}=FX;
const K={};
const C=(x,y,html,attr='')=>`<div class="ctr" style="left:${x}px;top:${y}px" ${attr}>${html}</div>`;
const B=(x,y,html,attr='',st='')=>`<div class="B" style="left:${x}px;top:${y}px;${st}" ${attr}>${html}</div>`;
const CD=(x,y,w,h,inner,attr='',st='')=>`<div class="cd" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}" ${attr}>${inner}</div>`;
const XB=(x,y,t)=>`<div class="xb" style="left:${x}px;top:${y}px" data-in="${t}" data-a="pop">${icon('x',24,'#fff',3.2)}</div>`;
const BAN=(sz,t)=>`<svg class="B" style="left:50%;top:50%;margin:${-sz/2}px 0 0 ${-sz/2}px" width="${sz}" height="${sz}" viewBox="0 0 100 100" data-in="${t}" data-a="pop"><circle cx="50" cy="50" r="44" fill="rgba(224,72,78,.10)" stroke="#E0484E" stroke-width="8"/><path d="M19 19 81 81" stroke="#E0484E" stroke-width="8" stroke-linecap="round"/></svg>`;
const ARW=(x,y,col,t,w=130)=>B(x,y,`<svg width="${w}" height="40" viewBox="0 0 ${w} 40"><path d="M4 20H${w-18}" stroke="${col}" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/><path d="M${w-24} 8 ${w-8} 20 ${w-24} 32" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,`data-in="${t}" data-a="wipe" data-d="0.5"`);
const CK=(t,sz=64)=>`<div class="cbx" style="width:${sz}px;height:${sz}px"><svg width="${sz*0.62}" height="${sz*0.62}" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" stroke="#1268B0" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1" data-in="${t}" data-a="draw" data-d="0.5"/></svg></div>`;
const NODE=(ic,bg,sz,label,fs=28)=>`<div style="display:flex;flex-direction:column;align-items:center;gap:18px">${tile(ic,bg,sz)}<div class="lab" style="font-size:${fs}px">${label}</div></div>`;
const PER=(opts,label,extra='')=>`<div style="display:flex;flex-direction:column;align-items:center;gap:14px">${person(opts)}<span class="wp" style="height:50px;font-size:26px;padding:0 20px">${label}</span>${extra}</div>`;
/* 타이밍: 원고 글자 수(음절) ÷ 초당 6.2음절 (v2 실측 보정) */
const RATE=6.2;
function syl(s){s=s.replace(/<[^>]+>/g,'');let n=0;for(const ch of s){if(/[가-힣]/.test(ch))n+=1;else if(/[0-9]/.test(ch))n+=0.9;else if(/[A-Za-z]/.test(ch))n+=0.45;else if(ch===',')n+=0.9;else if(/[.?!]/.test(ch))n+=1.2;}return n}
function build(raw,start,{cellGap=0.9,sceneGap=1.4}={}){
  const subs=[];let t=start,prev=null;
  for(const [key,cell,text,brk,fixed] of raw){
    if(prev!==null)t+=brk?sceneGap:(cell!==prev?cellGap:0);
    const d=fixed||Math.max(1.7,syl(text)/RATE);K[key]={s:+t.toFixed(2),e:+(t+d).toFixed(2),text};subs.push([K[key].s,K[key].e,text]);t+=d;prev=cell;}
  return {subs,end:+t.toFixed(2)};
}
/* 단어가 들리는 순간 */
function W(key,word,off=0){const k=K[key];const p=k.text.replace(/<[^>]+>/g,'');const i=p.indexOf(word);if(i<0)throw new Error('단어 없음: '+key+' '+word);return +(k.s+syl(p.slice(0,i))/RATE+off).toFixed(2)}
const S=k=>K[k].s, Ee=k=>K[k].e;
/* 장면 구간: 첫 자막 0.6초 전 ~ 다음 장면 첫 자막 0.2초 전 (0.4초 겹쳐 교차) */
const SPAN=(a,b)=>`data-s="${(S(a)-0.6).toFixed(2)}" data-e="${(b?S(b)-0.2:window.DURATION-0.2).toFixed(2)}"`;
/* 카드 둘레를 따라 그려지는 테두리(1초, 부드럽게) + 다 그린 뒤 은은한 빛 */
const RING=(w,h,r,t,col='#1268B0',d=1.0)=>`<svg class="B ring" style="left:0;top:0;pointer-events:none;overflow:visible" width="${w}" height="${h}"><rect x="3" y="3" width="${w-6}" height="${h-6}" rx="${r}" fill="none" stroke="${col}" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" data-in="${t}" data-a="draw" data-d="${d}"/></svg><div class="B ring" style="left:0;top:0;width:${w}px;height:${h}px;border-radius:${r+3}px;box-shadow:0 0 0 12px rgba(18,104,176,.12),0 16px 40px rgba(18,104,176,.22);pointer-events:none" data-in="${(t+d*0.8).toFixed(2)}" data-a="fade" data-d="0.6"></div>`;
window.KIT={C,B,CD,XB,BAN,ARW,CK,NODE,PER,build,W,S,Ee,SPAN,K,syl,RING};
})();
