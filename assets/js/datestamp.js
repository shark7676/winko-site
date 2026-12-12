/* 날짜 찍힘 하나로 (묶음 3-5, 사장 결정 2026-12-11)
   필름 카메라식 주황 7개 막대 숫자 '26 12 9. 한 자리 달·날은 한 칸만 쓴다.
   사용: <div class="ds" data-date="2026-12-09" data-name="콩이"></div>  (data-always: 설정과 상관없이 늘 보임 — 첫 화면 견본)
   설정 "사진에 날짜"(localStorage lkDate, 기본 켜짐)를 끄면 이름까지 함께 빠진다. 다른 시안에도 바로 반영(storage 이벤트). */
(()=>{
const SEG={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"};
const P={a:"M4 2h12l-2 3H6z",b:"M17 3l2 2v10l-2 2-2-2V6z",c:"M17 18l2 2v10l-2 2-2-2V19z",d:"M4 32h12l-2-3H6z",e:"M3 18l2 1v11l-2 2-1-2V20z",f:"M3 3l2 3v9l-2 2-1-2V5z",g:"M5 15.5h10l1.5 1.5-1.5 1.5H5L3.5 17z"}; /* 촬영 카운터와 같은 막대 */
const W=23,GAP=12;
function digit(ch,x){if(ch==" ")return"";return`<g transform="translate(${x} 0)">`+[...SEG[ch]].map(k=>`<path d="${P[k]}"/>`).join("")+"</g>"}
function svg(iso){const[y,m,d]=iso.split("-").map(Number);const yy=String(y%100).padStart(2,"0"),mm=String(m),dd=String(d); /* 한 자리 달·날은 그대로 한 칸 (빈 칸을 두면 12와 9 사이가 벌어져 보임) */
 let x=9,out=`<path d="M4 2h3.5l-3 7H2z"/>`; /* 연도 앞 ' */
 for(const g of[yy,mm,dd]){for(const ch of g){out+=digit(ch,x);x+=W}x+=GAP}
 const w=x-GAP-3;return`<svg class="dsd" viewBox="0 0 ${w} 34" aria-hidden="true"><g transform="skewX(-8)">${out}</g></svg>`}
const css=`.ds{position:absolute;display:flex;align-items:center;gap:.32em;pointer-events:none;color:#FF6A13;line-height:1;white-space:nowrap}
.ds .dsd{height:1em;width:auto;overflow:visible;fill:#FF6A13;filter:drop-shadow(0 0 .09em rgba(255,106,19,.9)) drop-shadow(0 0 .22em rgba(255,106,19,.45))}
.ds .dsn{font-family:"Jua","Nanum Gothic","Malgun Gothic",sans-serif;font-weight:400;font-size:1.05em;text-shadow:0 0 .12em rgba(255,106,19,.8),0 0 .3em rgba(255,106,19,.35)}
.ds.dsoff{display:none}`;
const on=()=>localStorage.getItem("lkDate")!=="0";
function paint(el){if(!el.dataset.date)return;const[,m,d]=el.dataset.date.split("-").map(Number);el.setAttribute("role","img");el.setAttribute("aria-label",(el.dataset.name?el.dataset.name+" ":"")+m+"월 "+d+"일"); /* 화면 읽기는 "콩이 12월 9일"로 한 번에 */
 if(!el.dataset.done){el.innerHTML=(el.dataset.name?`<span class="dsn">${el.dataset.name}</span>`:"")+svg(el.dataset.date);el.dataset.done=1}
 el.classList.toggle("dsoff",!on()&&!("always" in el.dataset))}
function mount(root){(root||document).querySelectorAll(".ds").forEach(paint)}
function name(el,n){el.dataset.name=n;delete el.dataset.done;paint(el)} /* 그린 뒤에 이름을 바꿀 때는 이 함수를 쓴다(data-name만 바꾸면 다시 그리지 않음). 앱에서는 이름을 이스케이프해 넣는다 */
function set(v){localStorage.setItem("lkDate",v?"1":"0");mount()}
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
addEventListener("storage",e=>{if(e.key==="lkDate")mount()});
document.readyState==="loading"?addEventListener("DOMContentLoaded",()=>mount()):mount();
window.DS={mount,name,set,on,svg};
})();
