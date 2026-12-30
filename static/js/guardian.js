// Herbal Guardian: an original birch-sapling companion (Three.js, with SVG fallback)
(()=>{const chat=document.getElementById('chat'),stage=document.getElementById('gstage'),walk=document.getElementById('gwalk');if(!chat||!walk)return;
const $=s=>walk.querySelector(s),body=$('.gbody'),say=$('.gsay'),text=say.querySelector('span'),fab=document.getElementById('chatfab');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,store=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):sessionStorage.setItem(k,v)}catch(e){}};
let thinking=false,cheer=0,wave=3,walking=0,side=+store('gside')||0,mx=0,my=0,timer,views=[];
function speak(t,ms=6000){if(walk.hidden)return;text.textContent=t;say.hidden=false;clearTimeout(timer);timer=setTimeout(()=>say.hidden=true,ms)}
const P=location.pathname,hello=P==='/'?"Welcome to Cathi's Herbals! Let me show you around.":P==='/products'?"Let's explore our herbal collection. I can help you understand our products.":P.startsWith('/product/')?"Would you like to learn about the ingredients in this product?":P==='/about'?"Let me tell you more about Cathi's Herbals.":P==='/contact'?"Need assistance? I can help you find the right contact information.":P==='/faq'?"Have a question? Tap me and ask.":P==='/delivery'?"I can help you check delivery information.":"Tap me if you need help.";
if(store('ghide'))walk.hidden=true;setTimeout(()=>{speak(hello);if(P.startsWith('/product/'))cheer=1},900);
say.querySelector('button').onclick=()=>{walk.hidden=true;store('ghide','1')};
body.onclick=()=>fab.click();fab.addEventListener('click',()=>{walk.hidden=false;store('ghide','')});
// stand where the fewest buttons, links, text and pictures are covered
function cost(left){const w=body.offsetWidth,h=body.offsetHeight,x0=left?8:innerWidth-w-8,y0=innerHeight-h-86;let n=0;
 for(let i=1;i<4;i++)for(let j=1;j<4;j++){const el=document.elementsFromPoint(x0+w*i/4,y0+h*j/4).find(e=>!walk.contains(e));if(el&&el.closest('a,button,input,textarea,img,p,h1,h2,h3,li,.card'))n++}return n}
function place(){if(walk.hidden)return;const a=cost(false),b=cost(true),next=b+1<a?1:a+1<b?0:side;
 if(next!==side){side=next;store('gside',side);walking=performance.now()+1400}
 walk.classList.toggle('left',!!side);walk.classList.toggle('tuck',Math.min(a,b)>3)}
let st,sc;addEventListener('scroll',()=>{if(!sc)walking=Math.max(walking,performance.now()+450);say.classList.add('fade');clearTimeout(st);st=setTimeout(()=>{say.classList.remove('fade');place()},250)},{passive:true});
addEventListener('resize',place);setTimeout(place,300);
const seen=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>{const t=e.target.textContent.trim();if(e.isIntersecting&&scrollY>200&&!seen.has(t)){seen.add(t);speak('Here is “'+t+'”. Tap me if you have a question.',4500);wave=1.5}}),{threshold:1,rootMargin:'0px 0px -25% 0px'});
document.querySelectorAll('section h2').forEach(h=>io.observe(h));
addEventListener('pointermove',e=>{const r=body.getBoundingClientRect();mx=Math.max(-1,Math.min(1,(e.clientX-r.x-r.width/2)/500));my=Math.max(-1,Math.min(1,(e.clientY-r.y-r.height/3)/500))},{passive:true});
addEventListener('guardian',e=>{thinking=e.detail==='think';if(!thinking)cheer=1});
function make(el,w,h){const T=window.THREE,r=new T.WebGLRenderer({alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(w,h,false);
 const s=new T.Scene(),cam=new T.PerspectiveCamera(30,w/h,.1,50);cam.position.set(0,.3,9);
 s.add(new T.HemisphereLight(0xfff3d6,0x1a4a1c,.9));const sun=new T.DirectionalLight(0xfff0c8,.75);sun.position.set(3,4,5);s.add(sun);
 const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle='#e4cfa6';c.fillRect(0,0,256,256);
 for(let i=0;i<150;i++){c.fillStyle=i%4?'#b9966555':'#6b4a2baa';c.fillRect(Math.random()*256,Math.random()*256,6+Math.random()*30,2+Math.random()*2)}
 const M=(o)=>new T.MeshStandardMaterial({roughness:.8,...o}),bark=M({map:new T.CanvasTexture(cv)}),dark=M({color:0x5a3b22}),leafM=[0x2f8f4e,0x57b85a,0x8fce5a].map(color=>M({color})),
  cloth=M({color:0x0f6b45,side:T.DoubleSide}),gold=M({color:0xf0c24b,emissive:0x8a6210});
 const add=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o},S=r=>new T.SphereGeometry(r,24,18),grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 const root=grp(s,0,0,0),head=grp(root,0,.45,0);
 add(new T.CylinderGeometry(.52,.62,1,28),bark,root,0,-.45,0);
 add(new T.CylinderGeometry(.78,.72,.95,32),bark,head,0,.2,0);add(S(.72),bark,head,0,-.27,0).scale.y=.45;
 const canopy=grp(head,0,.75,0);for(let i=0;i<46;i++){const a=i*2.4,q=Math.sqrt(i/46),l=add(S(.3),leafM[i%3],canopy,Math.cos(a)*q*1.02,.48*(1-q*q)+.02,Math.sin(a)*q*.8);l.scale.set(1,.45,.7);l.rotation.set(Math.sin(a)*.5,a,Math.cos(a)*.5)}
 const eyes=[-.3,.3].map(x=>{const g=grp(head,x,.25,.73);add(S(.2),M({color:0xfffaf0}),g).scale.z=.45;add(S(.13),M({color:0x1f8a55,roughness:.2}),g,0,0,.07).scale.z=.5;add(S(.07),M({color:0x08170d}),g,0,0,.12);add(S(.033),M({color:0xffffff,emissive:0xffffff}),g,.05,.055,.19);return g});
 [-.3,.3].forEach(x=>add(new T.TorusGeometry(.16,.025,8,20,2),dark,head,x,.4,.74).rotation.z=.57);
 add(new T.TorusGeometry(.17,.03,8,24,Math.PI),dark,head,0,-.04,.76).rotation.z=Math.PI;
 [-.52,.52].forEach(x=>add(S(.1),M({color:0xd98a6a}),head,x,.02,.6).scale.set(1,.6,.35));
 add(new T.CylinderGeometry(.6,1.05,1.3,32,1,true,Math.PI*.42,Math.PI*1.16),cloth,root,0,-.6,-.03);
 add(new T.TorusGeometry(.6,.09,10,36),cloth,root,0,-.02,0).rotation.x=Math.PI/2;
 const badge=grp(root,0,-.12,.67);add(new T.TorusGeometry(.14,.025,8,30),gold,badge);const bl=add(S(.09),gold,badge);bl.scale.set(.55,1.15,.35);bl.rotation.z=-.6;
 const limb=(x,y,len,rad)=>{const g=grp(root,x,y,0);add(new T.CylinderGeometry(rad,rad*.8,len,14),bark,g,0,-len/2,0);add(S(rad*1.25),dark,g,0,-len,0);return g};
 const legs=[-.28,.28].map(x=>limb(x,-.85,.62,.17)),arms=[-.64,.64].map(x=>limb(x,-.12,.75,.11));
 arms.forEach((a,i)=>{const l=add(S(.17),leafM[1],a,0,-.05,0);l.scale.set(1.3,.5,1);l.rotation.z=i?-.5:.5});
 el.innerHTML='';el.appendChild(r.domElement);
 return(t,go)=>{const k=still?0:1,step=go?Math.sin(t*10)*k:0;
  root.position.y=(Math.abs(Math.sin(t*10))*(go?.09:0)+Math.abs(Math.sin(t*12))*cheer*.3)*k;root.scale.y=1+Math.sin(t*2)*.012*k;
  root.rotation.y=go?(side?.7:-.7):Math.sin(t*.5)*.12*k;
  head.rotation.y=(mx*.45+Math.sin(t*.8)*.1)*k;head.rotation.x=my*.2*k;head.rotation.z=thinking?.16:0;
  eyes.forEach(e=>e.scale.y=k&&t%3.7<.13?.1:1);canopy.rotation.z=Math.sin(t*(thinking?6:1.5))*.04*k;
  legs.forEach((l,i)=>l.rotation.x=(i?-step:step)*.6);
  arms[0].rotation.set(-step*.5,0,-.3-cheer*1.8);
  arms[1].rotation.set(step*.5,0,wave>0?2.3+Math.sin(t*10)*.35*k:.3+cheer*1.8);
  r.render(s,cam)}}
let last=0;function loop(ms){const dt=Math.min(.1,(ms-last)/1000);last=ms;cheer*=Math.pow(.1,dt);wave-=dt;
 const go=ms<walking,open=chat.classList.contains('open')&&!chat.classList.contains('min');walk.classList.toggle('away',chat.classList.contains('open')||document.body.classList.contains('lock'));
 const v=open?views[1]:!walk.hidden&&views[0];if(v)v(ms/1000,go);requestAnimationFrame(loop)}
function start(){try{views=[make(body,180,220),make(stage,150,130)];if(still)walk.classList.add('still')}catch(e){console.warn('3D unavailable',e)}}
const js=document.createElement('script');js.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';js.onload=start;document.head.appendChild(js);
requestAnimationFrame(loop);
})();
