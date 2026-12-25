/* winkocam.com 첫 쪽 움직임. 첫 장면(눈 속으로 들어가기)은 앱의 깜빡임·눈동자 계산을 웹으로 옮긴 것이다
   (app/shaders/blink.frag, eye_scene.frag, 시안 docs/proposal-2.0/proto/src.html).
   움직임 줄이기 설정이거나 WebGL2가 없으면 html에 flat을 붙이고, 멈춘 그림으로 같은 이야기를 보여 준다. 바깥으로 보내는 것은 없다. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const FS=`#version 300 es
precision highp float;out vec4 o;
uniform sampler2D pet,own,lawn;
uniform vec2 res,cam,ownS,lawnS,face,lens,gz;uniform vec4 e1,e2;uniform vec2 ang;uniform vec3 lidCol;
uniform vec2 lawnC;uniform float width,blink,refl,iris,faceR,thru,kA,kB,kT,side,lensR,shade,zoom;
const vec2 petS=vec2(1024.,1536.);
const mat3 D=mat3(.367322,.280085,-.011820,.860646,.672501,.042940,-.227968,.047413,.968881);
float s2(float a,float b,float x){return smoothstep(a,b,x);}
float sq(float x){return x*x;} // pow(음수,2.)는 기기마다 값이 다르다
vec3 one(vec3 c,float k){
  if(k>1.5){float g=dot(c,vec3(.3,.59,.11));vec3 q=mix(vec3(g),c,1.22);return clamp(mix(q,vec3(g*1.12+.05,g*.62,g*1.18+.07),.30),0.,1.);}
  vec3 l=pow(clamp(D*pow(c,vec3(2.2)),0.,1.),vec3(1./2.2));float g=dot(l,vec3(.3,.59,.11));return mix(vec3(g),l,k>.5?.8:1.);}
vec3 see(vec3 c){vec3 a=one(c,kA);return kT>0.?mix(a,one(c,kB),kT):a;}
vec4 petAt(vec2 p){vec2 u=p/petS;vec2 b=step(vec2(0.),u)*step(u,vec2(1.));return texture(pet,u)*b.x*b.y;}
vec4 blur(vec2 p,float r){vec4 a=vec4(0.);float w=0.,lod=max(0.,log2(r*.55+1e-4));
  for(int i=0;i<13;i++){float f=float(i),q=sqrt(f/12.),h=f*2.39996,k=exp(-q*q*1.6);vec2 u=(p+vec2(cos(h),sin(h))*q*r)/petS;
    vec2 b=step(vec2(0.),u)*step(u,vec2(1.));a+=textureLod(pet,u,lod).rgba*k*b.x*b.y;w+=k;}return a/w;}
vec3 soft(sampler2D t,vec2 uv,vec2 s,float r){vec3 a=vec3(0.);float w=0.,lod=max(0.,log2(r*.55+1e-4));
  for(int i=0;i<9;i++){float f=float(i),q=sqrt(f/8.),h=f*2.39996,k=exp(-q*q*1.6);a+=textureLod(t,uv+vec2(cos(h),sin(h))*q*r/s,lod).rgb*k;w+=k;}return a/w;}
vec2 lawnUv(vec2 sc){float a=lawnS.x/lawnS.y,b=res.x/res.y;vec2 u=(sc/res-.5)*(a>b?vec2(b/a,1.):vec2(1.,a/b));return u*zoom+lawnC;}
vec3 world(vec2 sc){
  vec3 c=see(soft(lawn,lawnUv(sc),lawnS,lawnS.x*.0026));
  if(lensR>0.){vec2 d=sc-lens;float r=length(d)/lensR;
    if(r<1.03){vec3 n=texture(lawn,lawnUv(lens+d*(.80+.10*r*r))).rgb;n*=1.-.22*s2(.80,1.,r);c=mix(n,c,s2(.985,1.015,r));}}
  return c;}
vec2 gaze(vec2 q,vec4 e){if(e.z<=0.)return q;vec2 d=(q-e.xy)/e.zw;float r=dot(d,d);if(r>=1.)return q;float k=(1.-r)*(1.-r);return q-gz*e.zw*k;}
vec4 eye(vec2 p,vec4 e,float an,vec3 base,out float r){
  vec2 d=p-e.xy;float c=cos(an),s=sin(an);vec2 q=vec2(d.x*c+d.y*s,-d.x*s+d.y*c)/e.zw;r=length(q);
  if(r>1.)return vec4(base,0.);
  float inside=1.-s2(.86,.99,r);vec2 u=d/sqrt(e.z*e.w);float rr=min(length(u),1.15);
  vec2 at=(face+u*(.62+.5*pow(rr,2.2))*faceR)/ownS;
  vec3 f=see(mix(texture(own,at).rgb,textureLod(own,at,2.).rgb,.35));f=pow(clamp((f-.08)*1.2,0.,1.),vec3(1.1));
  float bl=exp(-pow(sq((u.x+.5)/.15)+sq((u.y+.52)/.1),1.3))*.42;
  float pr=length(q/vec2(.76,.80)),pm=iris>.5?1.-s2(.90,1.06,pr):inside;
  vec3 tint=iris>.5?vec3(1.,.97,.90):vec3(1.,.97,.92);float rim=1.-s2(.5,1.02,iris>.5?pr*.94:r)*.78;
  vec3 dark=iris>.5?vec3(.03,.028,.026):min(base,vec3(.16))*.6;
  vec3 inP=1.-(1.-dark)*(1.-f*tint*rim*.96),ir=base*.82+f*.07,col=iris>.5?mix(ir,inP,pm):inP;
  col=1.-(1.-col)*(1.-vec3(.95,.98,1.)*bl*inside);return vec4(col,inside);}
vec2 warp(vec2 p,vec4 e,float a,float t,inout float sh){
  const float kc=.6,hu=3.6,hl=2.2,mx=1.6,sp=1.25;if(t<=0.||e.z<=0.)return p;e.z*=1.08;e.w*=1.18;
  vec2 d=p-e.xy;float c=cos(a),s=sin(a);vec2 q=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);
  float u=q.x/(e.z*mx),v=q.y/e.w,b0=max(0.,1.-u*u),sw=pow(b0,sp),wu=u/1.5,wide=max(0.,1.-wu*wu);wide*=wide;
  if(sw<=0.&&wide<=0.)return p;
  float vu0=-sw,vl0=sw,vc=kc*sw,vu=mix(vu0,vc,t),vl=mix(vl0,vc,t),vs=v;
  if(v<vu&&v>-hu){float sU=(vu-v)/(vu+hu),Lc=vu-vu0,Lw=t*(1.+kc)*wide*.85;vs=v-(1.-sU)*mix(Lc,max(Lc,Lw),s2(0.,.6,sU));}
  else if(v>vl&&v<hl){float sL=(v-vl)/(hl-vl),Lc=vl0-vl,Lw=t*(1.-kc)*wide*.85;vs=v+(1.-sL)*mix(Lc,max(Lc,Lw),s2(0.,.6,sL));}
  if(v>=vu&&v<=vl){float k=clamp((v-vu)/.4,0.,1.);sh*=1.-.38*s2(.03,.45,t)*(1.-k)*(1.-k)*sw;}
  if(v<vu&&v>vu-.14){float k=1.-(vu-v)/.14;sh*=1.-.32*s2(.05,.35,t)*k*sw;}
  if(t>.75&&abs(v-vc)<.09)sh*=1.-.5*s2(.75,1.,t)*(1.-abs(v-vc)/.09)*sw;
  return e.xy+vec2(c*q.x-s*vs*e.w,s*q.x+c*vs*e.w);}
float hs(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 a){vec2 i=floor(a),f=a-i;f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec3 birdLid(vec2 p,vec3 c,float t,float mag){
  if(t<=0.)return c;vec2 k=(p-e1.xy)/e1.zw;float u=k.x,v=k.y,r=length(k);const float R=1.2,kc=.5;if(r>R+.1)return c;
  float h=sqrt(max(0.,R*R-u*u)),up=mix(-h,kc*h,t),lo=mix(h,kc*h,t),aa=max(.02,1.2/(e1.w*mag));
  float m=min(1.,t*1.35),x=side*u,xe=mix(1.57,-1.22,m)-.35*(1.-v*v);
  c=mix(c,vec3(.86,.88,.91)*(.75+.35*c),s2(xe-.22,xe+.22,x)*(1.-s2(.8,1.,r*r))*(.7+.3*clamp(x,0.,1.))*.38);
  float s=clamp((v-up)/.36,0.,1.);if(v>up&&r<1.17)c*=1.-.5*s2(.02,.3,t)*(1.-s)*(1.-s);
  for(int i=0;i<2;i++){float sg=i==0?1.:-1.,ed=i==0?lo:up,d=(ed-v)*-sg;vec2 q=vec2(u,abs(v)*sg)/max(r,.01)*1.2;
    vec3 a=textureLod(pet,(e1.xy+q*e1.zw)/petS,log2(max(1.,e1.w*.12))).rgb,z=(a-lidCol)*255.;
    vec3 k2=mix(lidCol,a,exp(-dot(z,z)/5625.)*s2(.35,1.02,r));
    float l=1.07-.13*(u*u*.8+(v+.45)*(v+.45)*.55);
    l*=1.+(.10*(noise(vec2(u*13.+7.,d*30.+u*u*4.))-.5)+.07*(noise(vec2(u*26.,d*24.+9.))-.5))*s2(.03,.2,d);
    l*=1.-.48*exp(-sq(d/.038))*(1.-s2(.75,1.08,abs(u)));
    c=mix(c,k2*l,s2(-aa,aa,d)*(1.-s2(.86,R,r))*s2(0.,.05,t));}
  return c;}
void main(){
  vec2 sc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  float w3=s2(.55,1.,thru);
  if(w3>=1.){o=vec4(world(sc),1.);return;}
  vec2 p=cam+(sc-res*.5)*width/res.x,p0=p;float sh=1.;bool bird=iris<-.5;
  if(bird){vec2 k=(p-e1.xy)/e1.zw;p.y-=e1.w*.10*blink*exp(-sq((k.y+1.15)/.45))*exp(-sq(k.x/1.1));}
  else{p=warp(p,e1,ang.x,blink,sh);p=warp(p,e2,ang.y,blink,sh);}
  p=gaze(gaze(p,e1),e2);
  vec4 b4=petAt(p);float r1=9.,r2=9.,mag=res.x/width;
  if(mag>3.)b4=mix(b4,blur(p,1.5),s2(3.,7.,mag));
  vec4 c=b4;
  if(refl>0.){vec4 a=eye(p,e1,ang.x,b4.rgb,r1);
    float close=1.-s2(e1.z*4.,e1.z*8.,width*min(1.,res.y/res.x*1.4));
    if(close>0.)c=mix(c,blur(p,e1.z*.22*s2(1.05,3.4,r1)+.6),s2(1.05,1.6,r1)*close);
    c.rgb=mix(c.rgb,a.rgb,a.a*refl);
    if(e2.z>0.){vec4 b=eye(p,e2,ang.y,b4.rgb,r2);c.rgb=mix(c.rgb,b.rgb,b.a*refl);}}
  c.rgb*=sh;if(bird)c.rgb=birdLid(p,c.rgb,blink,mag);
  if(shade>0.&&c.a<1.){float k=blur(p0-vec2(46.,30.),70.).a;c+=vec4(vec3(.16,.09,.05),1.)*(k*.34*shade)*(1.-c.a);}
  c.rgb+=(fract(sin(dot(sc,vec2(12.9898,78.233)))*43758.5)-.5)*.016*c.a;
  if(w3>0.)c=mix(c,vec4(world(sc),1.),w3);
  o=c;}`;
// 눈·코 자리(사진 1024×1536의 화소). app/lib/eye/ref_eyes.dart 와 시안에서 잰 값. 앵무새는 좌우를 뒤집어 왼쪽을 본다
const PET={dog:{e1:[373,414,40,31],e2:[686,391,35,29],a:[0,0],nose:[562,690],iris:0,kind:0},
 cat:{e1:[402,603,58,53],e2:[697,601,57,54],a:[.105,-.105],nose:[565,770],iris:1,kind:1},
 bird:{e1:[365,569.6,52.3,51.8],e2:[0,0,0,0],a:[0,0],nose:[190,880],iris:-1,kind:2}};
const KEY=["dog","cat","bird"];

const scene=$("#scene"),stage=$(".stage",scene),cv=$("canvas",stage),star=$(".star",stage),nose=$(".nose",stage),loupe=$(".loupe",stage),flash=$(".flash",stage);
const heroCopy=$(".hero-copy",stage),hint=$(".nosehint",stage),capEye=$(".cap-eye",stage),capWorld=$(".cap-world",stage),kinds=$(".kinds",stage);
const [fx,fy,fr]=scene.dataset.face.split(",").map(Number),own=scene.dataset.own,A=scene.dataset.assets;
let gl=null,dead=false;
// 그림 엔진을 못 쓰거나 도중에 멈추면(다른 앱에 다녀온 아이폰 등) 언제든 멈춘 그림으로 바꾼다
const goFlat=()=>{if(dead)return;dead=true;stage.classList.remove("on");for(const x of[heroCopy,nose,hint,capEye,capWorld,loupe,flash,cv])x.removeAttribute("style");root.style.scrollBehavior="";root.classList.add("flat");star.src=`${A}hero-${scene.dataset.kind}.webp`};
if(!still)try{gl=cv.getContext("webgl2",{alpha:true,antialias:false,powerPreference:"high-performance"})}catch{}
root.classList.remove("flat");if(!gl)goFlat();

const img=u=>new Promise((ok,no)=>{const i=new Image;i.decoding="async";i.onload=()=>ok(i);i.onerror=no;i.src=u});
const pick=k=>{scene.dataset.kind=k;for(const b of $$("[data-k]",kinds))b.setAttribute("aria-pressed",b.dataset.k===k)};

function engine(){
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,"#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));
 gl.bindAttribLocation(pr,0,"p");gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const U={},u=n=>U[n]??=gl.getUniformLocation(pr,n),f1=(n,v)=>gl.uniform1f(u(n),v),f2=(n,a)=>gl.uniform2f(u(n),a[0],a[1]),f4=(n,a)=>gl.uniform4f(u(n),...a);
 const T={};
 const tex=(n,im,pm)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pm);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=pm?gl.CLAMP_TO_EDGE:gl.MIRRORED_REPEAT;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,e);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,e);T[n]={t,w:im.naturalWidth||im.width,h:im.naturalHeight||im.height};need=1};
 // 앵무새 눈꺼풀 색: 눈 둘레에서 가장 흔한 색
 const tone=(im,e)=>{const c=document.createElement("canvas");c.width=c.height=64;const k=c.getContext("2d"),w=e[2]*3.2;k.drawImage(im,e[0]-w/2,e[1]-w/2,w,w,0,0,64,64);const d=k.getImageData(0,0,64,64).data,q=[];
  for(const r of[1.16,1.24,1.33])for(let i=0;i<48;i++){const a=i*Math.PI/24,o=(Math.round(32+Math.sin(a)*r*20)*64+Math.round(32+Math.cos(a)*r*20))*4;q.push([d[o],d[o+1],d[o+2]])}
  const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);let b,m=-1;for(const a of q){const s=q.reduce((t,z)=>t+Math.exp(-((D(a,z)/30)**2)),0);if(s>m){m=s;b=a}}
  const n=q.filter(a=>D(a,b)<38);return[0,1,2].map(i=>n.reduce((t,a)=>t+a[i],0)/n.length/255)};
 let kind="dog",kB=0,kT=0,need=1,blink=0,press=0,W=1,H=1,dpr=1,cap=Math.min(innerWidth,innerHeight)<600?2:1.6,ready=false,snapped=false,busy=false,P=0;
 let gx=0,gy=0,tx=0,ty=0,lx=0,ly=0,lT=null,touched=false,visible=true,lensOn=0,t0=performance.now(),slow=0,frames=0;
 const loadPet=async k=>{if(T[k])return;const im=await img(`${A}hero-${k}.webp`);if(T[k])return;tex(k,im,true);if(k==="bird")PET.bird.lid=tone(im,PET.bird.e1)};
 const size=()=>{const r=stage.getBoundingClientRect();W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,cap);const w=Math.round(W*dpr),h=Math.round(H*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}need=1};
 const mq=matchMedia("(min-width:820px),(min-width:560px) and (max-height:500px)"),wide=()=>mq.matches;
 const base=()=>{const s=stage.getBoundingClientRect(),r=star.getBoundingClientRect(),k=r.width/1024;return{w:W/k,x:(W/2-(r.left-s.left))/k,y:(H/2-(r.top-s.top))/k}};
 const camera=(d,th)=>{const c=base(),q=PET[kind],e=q.e1;let end=Math.max(2*e[2]/.84,2*e[2]*W/(wide()?.74*H:roomH()*.84));end*=q.iris>0?.86:1;
  const w=Math.exp(Math.log(c.w)*(1-d)+Math.log(end)*d),f=d>=1?0:(w-end)/(c.w-end);
  // 넓은 화면에서는 눈을 오른쪽에, 폰에서는 조금 위에 두어 글 자리를 비운다. 지나갈 때는 눈동자 한가운데로
  const ox=(wide()?.17:0)*(1-th),oy=(wide()?.02:roomH()*.5/H-.5)*(1-th),z=w*Math.pow(.10,th);
  return{w:z,x:e[0]-ox*z*(1-f)+(c.x-e[0])*f,y:e[1]-oy*z*H/W*(1-f)+(c.y-e[1])*f}};
 const paint=now=>{
  const q=PET[kind],pet=T[kind];if(!pet)return;
  const d=ease(cl((P-.08)/.36)),th=cl((P-.60)/.15),c=camera(d,th);
  const live=1-d,br=1+(.006+.005*Math.sin((now-t0)/3400*Math.PI*2))*live+press*.016;
  const cx=q.nose[0]+(c.x-q.nose[0])/br,cy=q.nose[1]+(c.y-q.nose[1])/br;
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,pet.t);gl.uniform1i(u("pet"),0);
  const O=T.own||pet,L=T.lawn||pet;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,O.t);gl.uniform1i(u("own"),1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,L.t);gl.uniform1i(u("lawn"),2);
  f2("res",[cv.width,cv.height]);f2("cam",[cx-gx*7*live,cy-gy*5*live]);f1("width",c.w/br);f2("ownS",[O.w,O.h]);f2("lawnS",[L.w,L.h]);
  const s=O.w/1024;f2("face",[fx*s,fy*s]);f1("faceR",fr*s);f4("e1",q.e1);f4("e2",q.e2);f2("ang",q.a);f1("iris",q.iris);f1("side",-1);gl.uniform3f(u("lidCol"),...(q.lid||[.6,.6,.55]));
  f1("blink",blink);f1("refl",T.own?ss(.16,.40,P):0);f1("thru",T.lawn?th:0);f1("shade",1-ss(.0,.5,d));f2("gz",[gx*.13*live,gy*.10*live]);
  f1("kA",q.kind);f1("kB",kB);f1("kT",kT);const zm=.80+.16*(1-ss(.70,.92,P)),la=L.w/L.h,lb=W/H,at=ballAt();f1("zoom",zm);f2("lawnC",[(wide()?.512:.524)-(at[0]-.5)*Math.min(1,lb/la)*zm,.52-(at[1]-.5)*Math.min(1,la/lb)*zm]);
  f2("lens",[lx*dpr,ly*dpr]);f1("lensR",lensOn*lensPx()*dpr);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(!ready){ready=true;stage.classList.add("on")}
  // 코 자리
  const k=W/(c.w/br);nose.style.transform=`translate(${W/2+(q.nose[0]-cx+gx*7*live)*k}px,${H/2+(q.nose[1]-cy+gy*5*live)*k}px)`;
  hint.style.transform=nose.style.transform};
 const lensPx=()=>wide()?Math.min(W*.27,H*.2,190):Math.min(W*.3,roomW()*.37);
 const roomH=()=>Math.max(200,capEye.offsetTop),roomW=()=>Math.max(200,capWorld.offsetTop); // 폰에서 쪽지 위에 남는 높이
 const ballAt=()=>wide()?[.66,.48]:[.5,Math.min(.36,roomW()*.5/H)];
 const ease=t=>t*t*t*(t*(6*t-15)+10);
 const vis=(el,a)=>{el.style.opacity=a;el.style.visibility=a>.01?"visible":"hidden"};
 const layout=()=>{if(dead)return;const r=scene.getBoundingClientRect();P=cl(-r.top/(r.height-H));
  const h=1-ss(.045,.13,P);vis(heroCopy,h);heroCopy.style.transform=`translateY(${-60*(1-h)}px)`;vis(nose,P<.05?1:0);vis(hint,1-ss(.01,.05,P));
  const e=ss(.42,.48,P)*(1-ss(.58,.63,P));capEye.style.opacity=e;capEye.style.transform=`translateY(${(1-ss(.42,.48,P))*36-ss(.58,.63,P)*36}px)`;
  const w=ss(.74,.80,P);capWorld.style.opacity=w;capWorld.style.transform=`translateY(${(1-w)*30}px)`;lensOn=ss(.76,.84,P);
  loupe.style.opacity=lensOn;loupe.style.visibility=lensOn>.01?"visible":"hidden";
  stage.dataset.at=P<.13?"hero":P<.62?"eye":"world";
  if(P>.055&&!snapped&&!busy)shoot(.6);if(P<.02&&!busy)snapped=false;need=1};
 const run=(ms,f)=>new Promise(ok=>{const s=performance.now(),g=n=>{if(dead)return ok();const t=cl((n-s)/ms);f(t);need=1;t<1?requestAnimationFrame(g):ok()};requestAnimationFrame(g)});
 // 앱과 같은 시간표: 감기 95 → 감은 채 80(이때 찰칵) → 뜨기 190. 번쩍임은 260 동안 걷힌다
 async function shoot(glow=.9){if(busy||dead)return;busy=true;snapped=true;const v=kind==="bird"?[70,60,130]:[95,80,190];
  await run(v[0],t=>blink=t*t*(3-2*t)*.15+t*t*.85);flash.style.opacity=glow;navigator.vibrate?.(18);await run(v[1],()=>{});
  run(320,t=>flash.style.opacity=glow*(1-t));await run(v[2],t=>blink=(1-t)**3);blink=0;busy=false}
 // 코를 누르면: 눌렸다가 → 깜빡 찰칵 → 눈동자 속으로 걸어 들어간다(손으로 스크롤하면 바로 멈춘다)
 let ride=0,riding=false;const stop=()=>{ride++};addEventListener("wheel",stop,{passive:true});addEventListener("touchstart",stop,{passive:true});addEventListener("keydown",stop);
 nose.addEventListener("click",async()=>{if(riding||dead)return;riding=true;await run(90,t=>press=t);run(220,t=>press=1-t);await shoot(.95);const id=++ride,r=scene.getBoundingClientRect(),a=scrollY,b=scrollY+r.top+(r.height-H)*.53;
  root.style.scrollBehavior="auto";await new Promise(ok=>{const s=performance.now(),g=n=>{if(id!==ride||dead)return ok();const t=cl((n-s)/3000);scrollTo(0,a+(b-a)*ease(t));t<1?requestAnimationFrame(g):ok()};requestAnimationFrame(g)});root.style.scrollBehavior="";riding=false});
 // 종류 바꾸기: 한 번에 하나씩, 끝날 때마다 마지막으로 고른 것과 맞는지 다시 본다. 그림을 못 받으면 지금 보이는 종류로 되돌린다
 let changing=false;const change=async()=>{if(changing)return;changing=true;
  while(!dead&&scene.dataset.kind!==kind){const k=scene.dataset.kind;
   try{await loadPet(k)}catch{if(scene.dataset.kind===k)pick(kind);continue}
   if(dead||scene.dataset.kind!==k)continue;
   if(P>.62){kB=PET[k].kind;await run(420,t=>kT=t);kind=k;kT=0}
   else{await run(130,()=>{cv.style.opacity=0});kind=k;cv.style.opacity=dead?"":1;need=1;if(P<.05)setTimeout(()=>shoot(.0),420)}need=1}
  changing=false};
 kinds.addEventListener("click",ev=>{const b=ev.target.closest("[data-k]");if(!b||dead||b.dataset.k===scene.dataset.kind)return;pick(b.dataset.k);change()});
 stage.addEventListener("pointermove",e=>{const r=stage.getBoundingClientRect();tx=cl(((e.clientX-r.left)/W-.5)*2,-1,1);ty=cl(((e.clientY-r.top)/H-.5)*2,-1,1);
  if(P>.7&&(e.pointerType==="mouse"||e.buttons)){lT=[e.clientX-r.left,e.clientY-r.top];if(!touched){touched=true;stage.classList.add("touched")}}},{passive:true});
 stage.addEventListener("pointerdown",e=>{if(P>.7&&!e.target.closest("button,a")){const r=stage.getBoundingClientRect();lT=[e.clientX-r.left,e.clientY-r.top];touched=true;stage.classList.add("touched")}});
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)need=1},{rootMargin:"80px"}).observe(scene);
 addEventListener("scroll",layout,{passive:true});new ResizeObserver(()=>{size();layout()}).observe(stage);
 let last=0;const loop=now=>{if(dead)return;requestAnimationFrame(loop);if(!visible||document.hidden)return;const dt=now-last;last=now;
  gx+=(tx-gx)*.07;gy+=(ty-gy)*.07;if(Math.abs(tx-gx)+Math.abs(ty-gy)>.004)need=1;if(P<.45)need=1;
  if(lensOn>0){const a=now/1000,t=lT||[W*ballAt()[0]+Math.cos(a*.55)*lensPx()*.62,H*ballAt()[1]+Math.sin(a*.8)*lensPx()*.42];if(!lx){lx=t[0];ly=t[1]}lx+=(t[0]-lx)*.12;ly+=(t[1]-ly)*.12;
   const R=lensPx();loupe.style.transform=`translate(${lx}px,${ly}px) rotate(-24deg)`;loupe.style.setProperty("--r",R+"px");need=1}
  if(!need)return;need=0;paint(now);
  // 느린 기기에서는 화소 수를 줄인다
  if(dt<200&&dt>26)slow++;if(++frames===50){if(slow>24&&cap>1){cap=Math.max(1,cap-.4);size()}frames=slow=0}};
 (async()=>{await loadPet("dog");size();layout();requestAnimationFrame(loop);
  const m=!wide();const [o]=await Promise.all([img(`${A}${own}-eye.webp`)]);tex("own",o);tex("lawn",await img(`${A}lawn${m?"-s":""}.webp`))})().catch(goFlat);
 cv.addEventListener("webglcontextlost",e=>{e.preventDefault();goFlat()});
}
if(gl)try{engine()}catch(e){console.warn(e);goFlat()}
kinds.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(!b||!dead)return;pick(b.dataset.k);star.src=`${A}hero-${b.dataset.k}.webp`});

// ── 보일 때 한 번: 인화지가 떠오르고, 발도장이 찍히고, 물건이 놓인다
if("IntersectionObserver" in window){root.classList.add("anim");const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.3});$$("[data-in]").forEach(x=>io.observe(x))}

// ── 추억 한 장: 물건을 끌어 옮긴다(화살표 키도 된다)
const page=$(".page");if(page){let z=20;const at=(el,x,y)=>{el.style.left=cl(x,-6,106)+"%";el.style.top=cl(y,-6,106)+"%"};
 $$(".it",page).forEach(el=>{let g=null;
  el.addEventListener("pointerdown",e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.focus({preventScroll:true});const r={width:page.offsetWidth,height:page.offsetHeight};g={x:e.clientX,y:e.clientY,l:parseFloat(getComputedStyle(el).left)/r.width*100,t:parseFloat(getComputedStyle(el).top)/r.height*100,r};el.style.zIndex=++z;el.classList.add("up");page.classList.add("played")});
  el.addEventListener("pointermove",e=>{if(g)at(el,g.l+(e.clientX-g.x)/g.r.width*100,g.t+(e.clientY-g.y)/g.r.height*100)});
  const end=()=>{g=null;el.classList.remove("up")};el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);
  el.addEventListener("keydown",e=>{const d={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];if(!d)return;e.preventDefault();const r={width:page.offsetWidth,height:page.offsetHeight},c=getComputedStyle(el);at(el,parseFloat(c.left)/r.width*100+d[0],parseFloat(c.top)/r.height*100+d[1])})})}

// ── 필름: 좌우 단추와 마우스로 끌기
const film=$(".reel");if(film){const step=d=>film.scrollBy({left:d*film.firstElementChild.firstElementChild.getBoundingClientRect().width*1.15,behavior:still?"auto":"smooth"});
 const [pv,nx]=$$(".reel-nav button");pv.onclick=()=>step(-1);nx.onclick=()=>step(1);const upd=()=>{pv.disabled=film.scrollLeft<4;nx.disabled=film.scrollLeft>film.scrollWidth-film.clientWidth-4};film.addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd();
 let g=null;film.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"){g={x:e.clientX,s:film.scrollLeft};film.classList.add("drag")}});addEventListener("pointermove",e=>{if(g)film.scrollLeft=g.s-(e.clientX-g.x)});addEventListener("pointerup",()=>{g=null;film.classList.remove("drag")})}

// ── 첫 장면을 지나면 설치 꼬리표가 따라온다(마지막 장면에서는 숨긴다)
// 아이폰·아이패드에서는 앱스토어 주소가 있을 때만 그 주소로 보여 준다
const bar=$(".getbar"),end=$(".end"),ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
if(ios&&bar.dataset.apple){$("a",bar).href=bar.dataset.apple;$("small",bar).textContent="App Store"}
if(!ios||bar.dataset.apple){const f=()=>{const a=scene.getBoundingClientRect().bottom<innerHeight*.6,b=end.getBoundingClientRect().top<innerHeight*.75,on=a&&!b;bar.classList.toggle("on",on);bar.inert=!on};addEventListener("scroll",f,{passive:true});f()}
})();
