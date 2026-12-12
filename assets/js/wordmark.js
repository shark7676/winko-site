// Winko 펠트 글자 로고 (2026-12-12 사장 승인 1안, 시안).
// 글자는 그림이 아니라 코드(Fredoka 글꼴 + SVG 필터)로 그린다 — AI 그림은 글자를 틀리게 그려서.
// i의 점 = 까만 펠트 코, 마지막 o = 윙크하는 눈(감으면 갈색 실 한 땀 ⌒). 이름 뜻 "윙크 + 코"를 글자 안에.
// 쓰는 법: const m = await winkoMark(상자, {h: 높이px, tone: "cream"|"caramel"}); m.wink(); m.boop();
// tone: 크라프트·어두운 바탕은 크림색(아이콘 강아지의 흰 털), 밝은 종이 바탕은 캐러멜색(강아지의 갈색 털). 크림색은 밝은 종이 위에서 잘 안 보여서
(function(){
let uid=0;
const INK={wool:"#F6EEDF",caramel:"#B97A42",nose:"#18120F",stitch:"#5B3A24"};
// 깜빡임 시간은 촬영 화면과 같다(design.md "찍히는 순간": 감기 95ms, 감은 채 380ms, 뜨기 320ms)
const BL={close:95,hold:380,open:320};
function felt(id,fine){ // 털실 뭉친 느낌: 가장자리 보풀 + 삐져나온 잔털 + 양모 결 + 도톰한 입체 + 종이 위 그림자
 const s=fine?.6:1;
 return `<filter id="${id}" x="-20%" y="-30%" width="140%" height="160%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency="${1.2/s}" numOctaves="2" seed="3" result="fz"/>
 <feDisplacementMap in="SourceGraphic" in2="fz" scale="${3.2*s}" xChannelSelector="R" yChannelSelector="G" result="shape"/>
 <feTurbulence type="fractalNoise" baseFrequency="${1.7/s}" numOctaves="2" seed="8" result="fz2"/>
 <feDisplacementMap in="SourceGraphic" in2="fz2" scale="${9*s}" xChannelSelector="R" yChannelSelector="G" result="halo"/>
 <feGaussianBlur in="halo" stdDeviation="${.5*s}" result="halo2"/>
 <feComponentTransfer in="halo2" result="haloA"><feFuncA type="linear" slope=".5"/></feComponentTransfer>
 <feTurbulence type="fractalNoise" baseFrequency="${1.4/s} ${.9/s}" numOctaves="3" seed="5" result="tx"/>
 <feDiffuseLighting in="tx" surfaceScale=".8" lighting-color="#fff" result="lit"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting>
 <feGaussianBlur in="shape" stdDeviation="${3.2*s}" result="b"/>
 <feDiffuseLighting in="b" surfaceScale="${5*s}" lighting-color="#fff" result="puff"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting>
 <feComposite in="lit" in2="puff" operator="arithmetic" k1="1.25" k2="0" k3="0" k4="0" result="shade"/>
 <feComposite in="shape" in2="shade" operator="arithmetic" k1=".62" k2=".44" k3="0" k4="0" result="col"/>
 <feComposite in="col" in2="shape" operator="in" result="tex"/>
 <feGaussianBlur in="SourceAlpha" stdDeviation="${2.6*s}"/><feOffset dx="${1.4*s}" dy="${3*s}"/>
 <feComponentTransfer result="sh"><feFuncA type="linear" slope=".38"/></feComponentTransfer>
 <feMerge><feMergeNode in="sh"/><feMergeNode in="haloA"/><feMergeNode in="tex"/></feMerge></filter>`}
async function winkoMark(host,opt={}){
 const h=opt.h||120,id="wk"+(++uid),F=100; // 글자 크기 100 기준으로 그리고 viewBox로 줄인다
 try{await document.fonts.load(`600 ${F}px Fredoka`,"Wınko")}catch(e){}
 const NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");
 svg.setAttribute("role","img");svg.setAttribute("aria-label","Winko");svg.style.overflow="visible";svg.style.display="block";
 // 1) 글자 자리를 재려고 숨은 글자 한 줄을 먼저 놓는다. i는 점 없는 ı(U+0131)를 써서 점 자리에 코를 둔다
 svg.innerHTML=`<text id="${id}m" x="0" y="${F}" font-family="Fredoka" font-weight="600" font-size="${F}" letter-spacing="-1" fill="none">Wınko</text>`;
 host.appendChild(svg);
 const m=svg.querySelector("text"),ext=i=>m.getExtentOfChar(i),W=m.getComputedTextLength();
 const ii=ext(1),oo=ext(4),xo=m.getStartPositionOfChar(4).x;
 const noseCx=ii.x+ii.width/2,noseW=F*.31,noseCy=F-F*.715; // 점 자리(Fredoka 600의 i 점 높이)
 const oCx=oo.x+oo.width/2,oCy=F-F*.255; // o의 가운데(x높이의 절반쯤)
 const top=F-F*.92,bot=F+F*.06,vb=[-8,top-8,W+16,bot-top+16];
 svg.setAttribute("viewBox",vb.join(" "));svg.style.height=h+"px";svg.style.width=(h*vb[2]/vb[3])+"px";
 const q=noseW/2,nose=`M${-q} ${-q*.25} C${-q} ${-q*.78} ${q} ${-q*.78} ${q} ${-q*.25} C${q} ${q*.2} ${q*.42} ${q*.52} 0 ${q*.6} C${-q*.42} ${q*.52} ${-q} ${q*.2} ${-q} ${-q*.25}Z`;
 svg.innerHTML=`<defs>${felt(id+"f")}${felt(id+"g",true)}
  <radialGradient id="${id}n" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <g filter="url(#${id}f)" fill="${opt.tone==="caramel"?INK.caramel:INK.wool}"><text x="0" y="${F}" font-family="Fredoka" font-weight="600" font-size="${F}" letter-spacing="-1">Wınk</text>
  <g class="wk-o" style="transform-origin:center;transform-box:fill-box"><text x="${xo}" y="${F}" font-family="Fredoka" font-weight="600" font-size="${F}">o</text></g></g>
 <path class="wk-lid" d="M${oCx-F*.23} ${oCy+F*.06} Q${oCx} ${oCy-F*.2} ${oCx+F*.23} ${oCy+F*.06}" fill="none" stroke="${INK.stitch}" stroke-width="${F*.11}" stroke-linecap="round" filter="url(#${id}g)" opacity="0"/>
 <g class="wk-nose" transform="translate(${noseCx} ${noseCy})">
  <path d="${nose}" fill="${INK.nose}" filter="url(#${id}g)"/><path d="${nose}" fill="url(#${id}n)"/>
  <ellipse cx="${-noseW*.16}" cy="${-noseW*.3}" rx="${noseW*.13}" ry="${noseW*.07}" fill="#fff" opacity=".35" transform="rotate(-18)"/></g>`;
 const o=svg.querySelector(".wk-o"),lid=svg.querySelector(".wk-lid"),ns=svg.querySelector(".wk-nose");
 const ease=x=>x*x*(3-2*x);let busy=false;
 // 윙크: o가 납작해지며 감기고(감기 95ms) 실 한 땀으로 바뀐 채 머물다(380ms) 천천히 뜬다(320ms). onClosed는 다 감긴 순간
 function wink(onClosed){if(busy)return;busy=true;const t0=performance.now(),T=BL.close+BL.hold+BL.open;let fired=false;
  const f=now=>{const ms=now-t0;let c;
   if(ms<BL.close)c=ease(ms/BL.close);else if(ms<BL.close+BL.hold)c=1;else if(ms<T)c=1-Math.pow((ms-BL.close-BL.hold)/BL.open,.7);else c=0;
   o.style.transform=`scaleY(${1-c*.92})`;o.style.opacity=String(1-Math.max(0,(c-.55)/.45));lid.setAttribute("opacity",String(Math.max(0,(c-.5)/.5)));
   if(!fired&&ms>=BL.close){fired=true;onClosed&&onClosed()}
   if(ms<T)requestAnimationFrame(f);else{o.style.transform="";o.style.opacity="";lid.setAttribute("opacity","0");busy=false}};
  requestAnimationFrame(f)}
 // 코 톡: 촬영 화면에서 코를 누를 때처럼 살짝 눌렸다 돌아온다
 function boop(){const t0=performance.now(),K=[[0,1,1],[.35,.82,.76],[.7,1.06,1.06],[1,1,1]];
  const f=now=>{const x=Math.min(1,(now-t0)/260);let i=0;while(i<K.length-2&&x>K[i+1][0])i++;const a=K[i],b=K[i+1],u=ease((x-a[0])/(b[0]-a[0]));
   ns.setAttribute("transform",`translate(${noseCx} ${noseCy}) scale(${a[1]+(b[1]-a[1])*u} ${a[2]+(b[2]-a[2])*u})`);if(x<1)requestAnimationFrame(f)};
  requestAnimationFrame(f)}
 // 코 자리(화면 좌표) — 대기화면에서 손가락 고리를 코에 맞출 때 쓴다
 function noseAt(){const r=svg.getBoundingClientRect(),k=r.height/vb[3];return{x:r.left+(noseCx-vb[0])*k,y:r.top+(noseCy-vb[1])*k}}
 return{svg,wink,boop,noseAt,parts:{o,lid,nose:ns}}}
window.winkoMark=winkoMark;
})();
