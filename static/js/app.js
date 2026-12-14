// Mobile menu (toggle, close on outside tap / Escape / when resized to desktop)
(()=>{const b=document.getElementById('burger'),m=document.getElementById('menu');if(!b||!m)return;
  const set=o=>{m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.innerHTML=o?'&times;':'&#9776;'};
  b.addEventListener('click',e=>{e.stopPropagation();set(!m.classList.contains('open'))});
  document.addEventListener('click',e=>{if(!m.contains(e.target)&&!b.contains(e.target))set(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
  m.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  matchMedia('(min-width:981px)').addEventListener('change',e=>{if(e.matches)set(false)});
})();
// Product filter / search / sort
const grid=document.getElementById('pgrid');
if(grid){
  const cards=[...grid.children];let cat='All';
  const q=document.getElementById('q'),s=document.getElementById('sort'),none=document.getElementById('none');
  function run(){
    const t=q.value.toLowerCase().trim();
    let list=cards.filter(c=>(cat==='All'||c.dataset.cat===cat)&&c.dataset.text.includes(t));
    if(s.value==='lo')list.sort((a,b)=>(+a.dataset.price||9e9)-(+b.dataset.price||9e9));
    if(s.value==='hi')list.sort((a,b)=>(+b.dataset.price||0)-(+a.dataset.price||0));
    if(s.value==='az')list.sort((a,b)=>a.dataset.name.localeCompare(b.dataset.name));
    cards.forEach(c=>c.style.display='none');list.forEach(c=>{c.style.display='';grid.appendChild(c)});
    none.style.display=list.length?'none':'block';
  }
  document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));b.classList.add('on');cat=b.dataset.cat;run()});
  q.oninput=run;s.onchange=run;
}
// Contact form -> WhatsApp
document.getElementById('cform')?.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
  const m=`Hello ${window.BRAND},\n\nName: ${f.name.value}\nPhone: ${f.phone.value}\n\n${f.msg.value}`;
  window.open('https://wa.me/'+f.dataset.num+'?text='+encodeURIComponent(m),'_blank')});
// Delivery map (MapTiler if a key is set, otherwise OpenStreetMap)
const mapEl=document.getElementById('map');
if(mapEl){
  const key=mapEl.dataset.key,locs=JSON.parse(mapEl.dataset.locs),info=document.getElementById('info');let map,mk={};
  window.pick=n=>{document.querySelectorAll('.loc .chip').forEach(c=>c.classList.toggle('on',c.dataset.n===n));
    const t=encodeURIComponent(`Hello ${window.BRAND}, I would like to enquire about delivery to ${n}. Please confirm availability, delivery fee and estimated delivery time.`);
    info.innerHTML=`<h3>${n}</h3><p>Choose your products, then confirm delivery to <b>${n}</b> with us on WhatsApp. Selecting a location does not guarantee delivery &mdash; availability, fees and timing are confirmed per order.</p><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${info.dataset.num}?text=${t}">Ask about delivery to ${n}</a>`;
    if(map){Object.entries(mk).forEach(([k,m])=>m.getElement()?.firstChild?.classList.toggle('on',k===n));const l=locs.find(x=>x[0]===n);map.flyTo([l[1],l[2]],10);mk[n].openPopup()}};
  if(typeof L==='undefined'){mapEl.innerHTML='<p style="padding:40px;text-align:center">The interactive map could not load. Please choose a town from the list or message us on WhatsApp to confirm delivery.</p>'}
  else{
    map=L.map('map').setView([0.9,32.2],7);
    L.tileLayer(key?`https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${key}`:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      key?{tileSize:512,zoomOffset:-1,maxZoom:18,attribution:'&copy; MapTiler &copy; OpenStreetMap contributors'}:{maxZoom:18,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
    const icon=L.divIcon({className:'',html:'<div class="pin"></div>',iconSize:[26,26],iconAnchor:[13,13]});
    locs.forEach(l=>{const m=L.marker([l[1],l[2]],{icon,title:l[0]}).addTo(map).bindPopup('<b>'+l[0]+'</b>');m.on('click',()=>pick(l[0]));mk[l[0]]=m});
    const R=document.getElementById('reset');if(R)R.onclick=()=>{map.setView([0.9,32.2],7);map.closePopup()};
    const FS=document.getElementById('full');if(FS)FS.onclick=()=>{(mapEl.requestFullscreen?mapEl.requestFullscreen():Promise.resolve()).then(()=>setTimeout(()=>map.invalidateSize(),300))};
  }
  document.querySelectorAll('.loc .chip').forEach(c=>c.onclick=()=>pick(c.dataset.n));
  document.getElementById('ls')?.addEventListener('input',e=>{const t=e.target.value.toLowerCase();document.querySelectorAll('.loc .chip').forEach(c=>c.style.display=c.dataset.n.toLowerCase().includes(t)?'':'none')});
}
// ---- Shopping cart (saved in the browser) ----
const CK='cathis_cart';let cart=[];try{cart=JSON.parse(localStorage.getItem(CK))||[]}catch(e){}
const $=s=>document.querySelector(s),fmt=n=>'UGX '+n.toLocaleString('en-US'),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function drawer(o){$('#cart').classList.toggle('open',o);$('#ov').classList.toggle('open',o);document.body.classList.toggle('lock',o)}
addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)});
function render(){const box=$('#cartitems');if(!box)return;
  $('#cartcount').textContent=cart.reduce((a,i)=>a+i.qty,0);
  box.innerHTML=cart.length?cart.map((i,k)=>`<div class="ci"><img src="${esc(i.img)}" alt=""><div><b>${esc(i.name)}</b><div class="note">${i.price?fmt(i.price):'Price on request'}</div><div class="qb"><button data-k="${k}" data-d="-1">&minus;</button><span>${i.qty}</span><button data-k="${k}" data-d="1">+</button><button class="rm" data-k="${k}" data-d="x">Remove</button></div></div></div>`).join(''):'<p class="note" style="padding:20px 0">Your cart is empty.</p>';
  $('#carttotal').textContent=fmt(cart.reduce((a,i)=>a+i.price*i.qty,0))+(cart.some(i=>!i.price)?' + unpriced items':'')}
function save(){try{localStorage.setItem(CK,JSON.stringify(cart))}catch(e){}render()}
document.addEventListener('click',e=>{
  const a=e.target.closest('.add');
  if(a){const q=1,id=a.dataset.id,f=cart.find(i=>i.id===id);
    f?f.qty+=q:cart.push({id,name:a.dataset.name,price:+a.dataset.price,img:a.dataset.img,qty:q});save();drawer(true);return}
  const b=e.target.closest('[data-k]');
  if(b){const k=+b.dataset.k,d=b.dataset.d;if(d==='x')cart.splice(k,1);else{cart[k].qty+=+d;if(cart[k].qty<1)cart.splice(k,1)}save();return}
  if(e.target.closest('#opencart'))drawer(true);
  if(e.target.closest('#closecart')||e.target.id==='ov')drawer(false);
  if(e.target.closest('#checkout')){if(!cart.length)return;
    const lines=cart.map((i,n)=>`${n+1}. ${i.name} x${i.qty} - ${i.price?fmt(i.price*i.qty):'price to confirm'}`).join('\n');
    const m=`Hello ${window.BRAND},\n\nI would like to order:\n\n${lines}\n\nTotal: ${$('#carttotal').textContent}\n\nPlease confirm availability and delivery information.`;
    window.open('https://wa.me/'+$('#cart').dataset.num+'?text='+encodeURIComponent(m),'_blank')}});
render();

const top_=document.getElementById('totop');if(top_){addEventListener('scroll',()=>top_.classList.toggle('show',scrollY>500));top_.onclick=()=>scrollTo({top:0,behavior:'smooth'})}
