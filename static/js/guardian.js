// Herbal Guardian: company emblem in a glowing ring with drifting leaves
(()=>{const chat=document.getElementById('chat'),stage=document.getElementById('gstage'),walk=document.getElementById('gwalk');if(!chat||!walk)return;
const $=s=>walk.querySelector(s),body=$('.gbody'),say=$('.gsay'),text=say.querySelector('span'),fab=document.getElementById('chatfab');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,store=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):sessionStorage.setItem(k,v)}catch(e){}};
let thinking=false,cheer=0,timer,views=[];
function speak(t,ms=12000){if(walk.hidden)return;text.textContent=t;say.hidden=false;clearTimeout(timer);timer=setTimeout(()=>say.hidden=true,ms)}
const P=location.pathname,hello=P==='/'?"Hello! I'm your Herbal Guardian. Welcome to Cathi's Herbals!":P==='/products'?"Let's explore our herbal collection. I can help you understand our products.":P.startsWith('/product/')?"Would you like to learn about the ingredients in this product?":P==='/about'?"Let me tell you more about Cathi's Herbals.":P==='/contact'?"Need assistance? I can help you find the right contact information.":P==='/faq'?"Have a question? Tap me and ask.":P==='/delivery'?"I can help you check delivery information.":"Tap me if you need help.";
// Voice: on by default. Browsers only allow sound after the visitor's first tap or key press.
const tts=window.speechSynthesis;let muted=false,pending=hello;try{muted=localStorage.getItem('gmute2')==='1'}catch(e){}
function voice(t){if(!tts||muted)return;if(tts.speaking||tts.pending)tts.cancel();tts.resume();const u=new SpeechSynthesisUtterance(t.replace(/https?:\/\/\S+/g,'').replace(/\/product\/\S+|\/(products|about|delivery|faq|contact)\b/g,'').replace(/UGX/g,'Uganda shillings').replace(/\p{Extended_Pictographic}/gu,''));
 const v=tts.getVoices().filter(x=>x.lang.startsWith('en'));u.voice=v.find(x=>/female|zira|samantha|susan|hazel|libby|sonia/i.test(x.name))||null;u.lang=u.voice?u.voice.lang.replace('_','-'):'en-GB';
 u.onstart=()=>{unhook()};u.onerror=e=>{if(!['canceled','interrupted','not-allowed'].includes(e.error))speak("I couldn't play my voice on this browser. Try Chrome or Safari, and check your media volume.")};tts.speak(u)}
const icon=off=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="#000" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" d="'+(off?'M16 9l6 6M22 9l-6 6':'M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11')+'"/></svg>';
const mutes=document.querySelectorAll('.gmute'),paint=()=>mutes.forEach(b=>{b.innerHTML=icon(muted);b.setAttribute('aria-label',muted?'Turn voice on':'Turn voice off');b.hidden=!tts});
mutes.forEach(b=>b.onclick=()=>{muted=!muted;pending='';try{localStorage.setItem('gmute2',muted?'1':'0')}catch(e){}if(muted&&tts)tts.cancel();paint()});paint();
const gestures=['click','touchend','keydown'],unhook=()=>gestures.forEach(n=>removeEventListener(n,first));
let tx=0,ty=0;addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
function first(e){const c=e.type==='touchend'&&e.changedTouches[0];if(c&&Math.hypot(c.clientX-tx,c.clientY-ty)>10)return;if(!pending||walk.hidden||e.target.closest('a,.gmute,.gsay button'))return;
 voice(e.target.closest('#chatfab,.gbody')?"Hello! I'm your Herbal Guardian. How can I help you explore nature today?":pending)}
gestures.forEach(n=>addEventListener(n,first));
addEventListener('guardiansay',e=>voice(e.detail));
document.getElementById('cclose').addEventListener('click',()=>tts&&tts.cancel());
if(store('ghide'))walk.hidden=true;setTimeout(()=>{speak(hello);if(!walk.hidden)voice(hello);if(P.startsWith('/product/'))cheer=1},900);
say.querySelector('button:not(.gmute)').onclick=()=>{walk.hidden=true;store('ghide','1');if(tts)tts.cancel()};
body.onclick=()=>fab.click();fab.addEventListener('click',()=>{walk.hidden=false;store('ghide','')});
// stand where the fewest buttons, links, text and pictures are covered
function cost(left){const w=body.offsetWidth,h=body.offsetHeight,x0=left?8:innerWidth-w-8,y0=innerHeight-h-86;let n=0;
 for(let i=1;i<4;i++)for(let j=1;j<4;j++){const el=document.elementsFromPoint(x0+w*i/4,y0+h*j/4).find(e=>!walk.contains(e));if(el&&el.closest('a,button,input,textarea,img,p,h1,h2,h3,li,.card'))n++}return n}
function place(){if(!walk.hidden)walk.classList.toggle('tuck',cost(true)>3)}
let st;addEventListener('scroll',()=>{say.classList.add('fade');clearTimeout(st);st=setTimeout(()=>{say.classList.remove('fade');place()},250)},{passive:true});
addEventListener('resize',place);setTimeout(place,300);
const seen=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>{const t=e.target.textContent.trim();if(e.isIntersecting&&scrollY>200&&!seen.has(t)){seen.add(t);speak('Here is “'+t+'”. Tap me if you have a question.',4500)}}),{threshold:1,rootMargin:'0px 0px -25% 0px'});
document.querySelectorAll('section h2').forEach(h=>io.observe(h));
addEventListener('guardian',e=>{thinking=e.detail==='think';if(!thinking)cheer=1});
function loop(ms){walk.classList.toggle('away',chat.classList.contains('open')||document.body.classList.contains('lock'));
 walk.classList.toggle('cheer',cheer>.1);walk.classList.toggle('think',thinking);chat.classList.toggle('think',thinking);cheer*=.97;requestAnimationFrame(loop)}
requestAnimationFrame(loop);
})();
