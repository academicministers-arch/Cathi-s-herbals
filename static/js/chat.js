(()=>{const w=document.getElementById('chat');if(!w)return;
const log=w.querySelector('.clog'),form=w.querySelector('form'),inp=form.querySelector('input'),fab=document.getElementById('chatfab');
let hist=[];try{hist=JSON.parse(sessionStorage.getItem('chat'))||[]}catch(e){}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=t=>esc(t).replace(/(https?:\/\/[^\s<]+|\/product\/[a-z0-9-]+|\/(?:products|about|delivery|faq|contact)\b)/g,u=>u[0]==='/'?`<a href="${u}">${u.startsWith('/product/')?'View product':'Open '+u.slice(1)+' page'}</a>`:`<a href="${u}" target="_blank" rel="noopener">${u.includes('wa.me')?'Chat on WhatsApp':u}</a>`).replace(/\n/g,'<br>');
function add(role,t){const d=document.createElement('div');d.className='m '+(role==='user'?'user':'bot');d.innerHTML=role==='user'?esc(t):fmt(t);log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
const save=()=>{try{sessionStorage.setItem('chat',JSON.stringify(hist.slice(-20)))}catch(e){}};
const greet=()=>add('assistant',"Hello! I'm your Herbal Guardian. How can I help you explore nature today?");
hist.length?hist.forEach(m=>add(m.role,m.content)):greet();
// keep the full-screen chat above the on-screen keyboard on phones
function fit(){const vv=window.visualViewport,full=matchMedia('(max-width:600px),(max-height:500px) and (orientation:landscape)').matches;
  if(!vv||!full||!w.classList.contains('open')||w.classList.contains('min')){w.style.height='';w.style.top='';w.style.bottom='';return}
  w.style.height=vv.height+'px';w.style.top=vv.offsetTop+'px';w.style.bottom='auto';log.scrollTop=log.scrollHeight}
if(window.visualViewport){visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit)}
const open=o=>{w.classList.remove('min');w.classList.toggle('open',o);document.body.classList.toggle('chatopen',o);
  document.body.classList.toggle('lock',o&&matchMedia('(max-width:600px),(max-height:500px) and (orientation:landscape)').matches);fit();if(o)setTimeout(()=>inp.focus({preventScroll:true}),100)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&w.classList.contains('open'))open(false)});
fab.onclick=()=>open(w.classList.contains('min')||!w.classList.contains('open'));
document.getElementById('cmin').onclick=()=>{const m=w.classList.toggle('min');document.body.classList.toggle('lock',!m&&matchMedia('(max-width:600px)').matches);document.body.classList.toggle('chatopen',!m);fit()};document.getElementById('cclose').onclick=()=>open(false);
document.getElementById('cclear').onclick=()=>{hist=[];save();log.innerHTML='';greet()};
async function send(t){add('user',t);hist.push({role:'user',content:t});save();inp.disabled=true;dispatchEvent(new CustomEvent('guardian',{detail:'think'}));
  const ty=document.createElement('div');ty.className='m bot typing';ty.innerHTML='<span></span><span></span><span></span>';log.appendChild(ty);log.scrollTop=log.scrollHeight;
  let reply;try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist})});const j=await r.json();reply=j.reply||'Sorry, something went wrong. Please try again.'}
  catch(e){reply='Sorry, I could not connect. Please try again, or message us on WhatsApp: https://wa.me/256751657887'}
  ty.remove();dispatchEvent(new CustomEvent('guardian',{detail:'reply'}));add('assistant',reply);hist.push({role:'assistant',content:reply});dispatchEvent(new CustomEvent('guardiansay',{detail:reply}));save();inp.disabled=false;inp.focus()}
form.onsubmit=e=>{e.preventDefault();const t=inp.value.trim();if(!t)return;inp.value='';send(t)};
w.querySelectorAll('.cchips button').forEach(b=>b.onclick=()=>send(b.textContent));
})();
