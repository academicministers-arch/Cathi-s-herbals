// Herbal Guardian: company emblem in a glowing ring with drifting leaves
(()=>{const chat=document.getElementById('chat'),stage=document.getElementById('gstage'),walk=document.getElementById('gwalk');if(!chat||!walk)return;
const $=s=>walk.querySelector(s),body=$('.gbody'),say=$('.gsay'),text=say.querySelector('span'),fab=document.getElementById('chatfab');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,store=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):sessionStorage.setItem(k,v)}catch(e){}};
let thinking=false,cheer=0,side=+store('gside')||0,timer,views=[];
function speak(t,ms=6000){if(walk.hidden)return;text.textContent=t;say.hidden=false;clearTimeout(timer);timer=setTimeout(()=>say.hidden=true,ms)}
const P=location.pathname,hello=P==='/'?"Hello! I'm your Herbal Guardian. Welcome to Cathi's Herbals!":P==='/products'?"Let's explore our herbal collection. I can help you understand our products.":P.startsWith('/product/')?"Would you like to learn about the ingredients in this product?":P==='/about'?"Let me tell you more about Cathi's Herbals.":P==='/contact'?"Need assistance? I can help you find the right contact information.":P==='/faq'?"Have a question? Tap me and ask.":P==='/delivery'?"I can help you check delivery information.":"Tap me if you need help.";
if(store('ghide'))walk.hidden=true;setTimeout(()=>{speak(hello);if(P.startsWith('/product/'))cheer=1},900);
say.querySelector('button').onclick=()=>{walk.hidden=true;store('ghide','1')};
body.onclick=()=>fab.click();fab.addEventListener('click',()=>{walk.hidden=false;store('ghide','')});
// stand where the fewest buttons, links, text and pictures are covered
function cost(left){const w=body.offsetWidth,h=body.offsetHeight,x0=left?8:innerWidth-w-8,y0=innerHeight-h-86;let n=0;
 for(let i=1;i<4;i++)for(let j=1;j<4;j++){const el=document.elementsFromPoint(x0+w*i/4,y0+h*j/4).find(e=>!walk.contains(e));if(el&&el.closest('a,button,input,textarea,img,p,h1,h2,h3,li,.card'))n++}return n}
function place(){if(walk.hidden)return;const a=cost(false),b=cost(true),next=b+1<a?1:a+1<b?0:side;
 if(next!==side){side=next;store('gside',side)}
 walk.classList.toggle('left',!!side);walk.classList.toggle('tuck',Math.min(a,b)>3)}
let st;addEventListener('scroll',()=>{say.classList.add('fade');clearTimeout(st);st=setTimeout(()=>{say.classList.remove('fade');place()},250)},{passive:true});
addEventListener('resize',place);setTimeout(place,300);
const seen=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>{const t=e.target.textContent.trim();if(e.isIntersecting&&scrollY>200&&!seen.has(t)){seen.add(t);speak('Here is “'+t+'”. Tap me if you have a question.',4500)}}),{threshold:1,rootMargin:'0px 0px -25% 0px'});
document.querySelectorAll('section h2').forEach(h=>io.observe(h));
addEventListener('guardian',e=>{thinking=e.detail==='think';if(!thinking)cheer=1});
function loop(ms){walk.classList.toggle('away',chat.classList.contains('open')||document.body.classList.contains('lock'));
 walk.classList.toggle('cheer',cheer>.1);walk.classList.toggle('think',thinking);chat.classList.toggle('think',thinking);cheer*=.97;requestAnimationFrame(loop)}
requestAnimationFrame(loop);
})();
