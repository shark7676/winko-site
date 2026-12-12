/* 빨간 색연필 선 하나로 (묶음 3-9, design.md "빨간 색연필 = 사람이 손으로 표시한 것")
   등록 1(_regeye.html pencil())과 같은 방식: 한 번에 돌린 듯 시작점을 살짝 지나치는 타원 + 색연필 결.
   CSS에서 쓰는 법: .x::after{background:var(--pen-ring1) center/100% 100% no-repeat}  (ring1~3은 모양이 조금씩 다름)
   밑줄: background:var(--pen-line) left 100%/100% 6px no-repeat
   선 굵기는 화면 px로 고정(vector-effect)이라 늘려도 두꺼워지지 않는다. */
(()=>{
const RED="#C8281E";
const grain=`<filter id="g" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.9" numOctaves="1" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 1.75" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`;
function ringPath(seed){const a0=-2.3+seed*.7,n=72,over=.42;let d="";
 for(let i=0;i<=n;i++){const a=a0+(Math.PI*2+over)*i/n,w=1+.045*Math.sin(a*3+seed*5)+.03*Math.sin(a*5+seed),k=i/n>.9?1+.07*(i/n-.9)/.1:1;
  const x=50+Math.cos(a)*45*w*k,y=50+Math.sin(a)*44*w*k;d+=(i?"L":"M")+x.toFixed(2)+" "+y.toFixed(2)}return d}
function svg(vb,paths,g=grain){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="none">${g}<g filter="url(#g)" fill="none" stroke="${RED}" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`}
/* 색연필은 한 번 긋고 같은 자리를 살짝 비껴 한 번 더 지난 듯 — 진한 선 + 옅고 가는 선 */
function ring(seed){const d=ringPath(seed),d2=ringPath(seed+.9);
 return svg("0 0 100 100",`<path d="${d}" stroke-width="2.5" opacity=".9" vector-effect="non-scaling-stroke"/><path d="${d2}" stroke-width="1.1" opacity=".45" vector-effect="non-scaling-stroke" transform="translate(.6 .5)"/>`)}
/* 밑줄은 가로로 길게 늘어나 결이 뭉개지므로 가로 단위를 넓히고 결을 옅게 */
const lgrain=grain.replace("1.9","1.1").replace("-2.2 1.75","-1.4 1.45");
function line(){const d="M3 4.6 C 44 3.4, 96 5.4, 144 4.2 S 188 4.4, 197 3.2";
 return svg("0 0 200 7",`<path d="${d}" stroke-width="2.2" opacity=".9" vector-effect="non-scaling-stroke"/><path d="M16 5.3 C 70 4.6, 124 5.6, 180 4.6" stroke-width="1" opacity=".45" vector-effect="non-scaling-stroke"/>`,lgrain)}
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const r=document.documentElement.style;
r.setProperty("--pen-ring1",url(ring(.2)));r.setProperty("--pen-ring2",url(ring(1.9)));r.setProperty("--pen-ring3",url(ring(3.4)));r.setProperty("--pen-line",url(line()));
})();
