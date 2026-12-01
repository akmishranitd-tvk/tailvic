(()=>{'use strict';
const $=(s)=>document.querySelector(s),$$=(s)=>[...document.querySelectorAll(s)];
const token=$('meta[name="csrf-token"]')?.content;
const preview=Boolean($('meta[name="tailvic-preview"]'));
const cookie=()=>document.cookie.split('; ').find(v=>v.startsWith('tailvic_analytics='))?.split('=')[1];
function track(event){if(preview||cookie()!=='yes')return;const path=location.pathname.startsWith('/booking/')?'/':location.pathname;fetch('/api/events/',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':token},body:JSON.stringify({event,path}),keepalive:true}).catch(()=>{});}
const menu=$('.menu-toggle');menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');$('#main-nav')?.classList.toggle('open',open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.click();menu.focus();}});
$$('[data-track]').forEach(a=>a.addEventListener('click',()=>track(a.dataset.track)));
const banner=$('#cookie-banner');if(!preview&&!cookie()&&banner)banner.hidden=false;
$$('[data-cookie]').forEach(b=>b.addEventListener('click',()=>{document.cookie='tailvic_analytics='+b.dataset.cookie+'; Path=/; Max-Age=15552000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');banner.hidden=true;if(b.dataset.cookie==='yes')track('page_view');}));
$$('[data-cookie-open]').forEach(b=>b.addEventListener('click',()=>{banner.hidden=false;banner.querySelector('button')?.focus();}));
track('page_view');
const storyToggle=$('[data-story-toggle]'),storyMarquee=$('#story-marquee');
if(storyToggle&&storyMarquee){
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const updateMotion=()=>{storyToggle.hidden=motion.matches;};
 updateMotion();motion.addEventListener('change',updateMotion);
 storyToggle.addEventListener('click',()=>{const paused=storyMarquee.dataset.paused!=='true';storyMarquee.dataset.paused=String(paused);storyToggle.setAttribute('aria-pressed',String(paused));storyToggle.textContent=paused?'Resume stories':'Pause stories';});
}
function filterPet(pet){$$('[data-pet-filter]').forEach(b=>{const on=b.dataset.petFilter===pet;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});$$('#service-grid [data-species]').forEach(card=>{card.hidden=card.dataset.species!==pet&&card.dataset.species!=='both';});}
$$('[data-pet-filter]').forEach(b=>b.addEventListener('click',()=>filterPet(b.dataset.petFilter)));if($('#service-grid'))filterPet('dog');
const service=$('#service-select'),species=$('#species'),size=$('#size-select'),coat=$('#coat-select');
const catalog=$('#service-catalog')?[...$('#service-catalog').content.querySelectorAll('option')]:[];
const sizeGuides=$('#booking-form')?JSON.parse($('#booking-form').dataset.sizeGuides):{};
const savedServices={},savedSizes={};let previousSpecies=species?.value;
function estimate(){if(!service)return;const o=service.selectedOptions[0];let prices={};try{prices=JSON.parse(o?.dataset.prices||'{}');}catch{}const key=species?.value==='cat'?coat?.value:size?.value;const p=prices[key];$('#service-estimate').textContent=Number.isFinite(p)?new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(p/100):'Quote on request';$('#service-duration').textContent=o?.dataset.duration||'';}
function syncSpecies(){
 if(!service||!species||!size)return;
 savedServices[previousSpecies]=service.value;savedSizes[previousSpecies]=size.value;
 const pet=species.value;
 if(coat){const cat=pet==='cat';[...coat.options].forEach(o=>{o.hidden=cat&&!['short','long'].includes(o.value);});if(cat&&!['short','long'].includes(coat.value))coat.value='short';$('#coat-help').textContent=cat?'Cat package pricing is based on short or long coat.':'Dog package pricing is based on size.';coat.closest('label').querySelector('span').textContent=cat?'Coat length *':'Coat type *';}
 const options=catalog.filter(o=>o.dataset.species===pet||o.dataset.species==='both').map(o=>o.cloneNode(true));
 const preferred=savedServices[pet];
 service.replaceChildren(...options);
 service.value=options.some(o=>o.value===preferred)?preferred:options[0]?.value||'';
 const choices=sizeGuides[pet]||[];
 size.replaceChildren(...choices.map(item=>new Option(item.label,item.value)));
 const preferredSize=savedSizes[pet]||savedSizes[previousSpecies];
 size.value=choices.some(item=>item.value===preferredSize)?preferredSize:choices[choices.length-1]?.value||'';
 size.title=size.selectedOptions[0]?.textContent||'';
 previousSpecies=pet;estimate();
}
size?.addEventListener('change',()=>{size.title=size.selectedOptions[0]?.textContent||'';estimate();});
coat?.addEventListener('change',estimate);species?.addEventListener('change',syncSpecies);service?.addEventListener('change',estimate);syncSpecies();
$$('input[name="mode"]').forEach(r=>r.addEventListener('change',()=>{const slots=r.value==='slot';$('[data-slot-panel]').hidden=!slots;$('[data-request-panel]').hidden=slots;$('input[name="preferred"]').required=!slots;$$('input[name="slot_id"]').forEach(x=>x.required=slots);}));
if($('#booking-form')){track('booking_start');const p=$('input[name="preferred"]');if(p){const local=new Date(Date.now()+330*60000).toISOString().slice(0,16);p.min=local;}}
$$('[data-confirm]').forEach(b=>b.addEventListener('click',e=>{if(!confirm(b.dataset.confirm))e.preventDefault();}));
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);const t=$('#toast');t.textContent='UPI ID copied';t.classList.add('visible');setTimeout(()=>t.classList.remove('visible'),2500);}catch{$('#toast').textContent='Please copy the UPI ID shown above.';$('#toast').classList.add('visible');}}));

const requestForm=$('[data-whatsapp-request]');
if(requestForm){
 const catalog=JSON.parse($('#booking-catalog')?.textContent||'{}');
 const pet=$('#request-species'),pkg=$('#request-package'),size=$('#request-size'),sector=$('#request-sector'),timing=$('#request-time');
 const sizeLabel=$('#size-label'),priceLabel=$('#request-price'),status=$('#request-status'),fallback=$('#request-fallback');
 const params=new URLSearchParams(location.search);
 const requestedPet=params.get('pet'),requestedPackage=params.get('package');
 if(['dog','cat'].includes(requestedPet))pet.value=requestedPet;
 function fillPackages(preferred){
  if(!['dog','cat'].includes(pet.value)){pkg.replaceChildren(new Option('Choose a pet type first',''));return;}
  const isCat=pet.value==='cat',list=isCat?catalog.cat_packages:catalog.dog_packages;
  const entries=[...(list||[]),['express-care','Express Care']];
  pkg.replaceChildren(new Option('Choose a package',''),...entries.map(([value,label])=>new Option(label,value)));
  if(entries.some(([value])=>value===preferred))pkg.value=preferred;
 }
 function fillSizes(preferred){
  if(!['dog','cat'].includes(pet.value)){sizeLabel.textContent='Dog size or cat coat length';size.replaceChildren(new Option('Choose a pet type first',''));return;}
  const isCat=pet.value==='cat',items=isCat?catalog.cat_coats:catalog.dog_sizes;
  sizeLabel.textContent=isCat?'Cat coat length':'Dog size';
  const options=[new Option('Not sure — please advise',''),...Object.entries(items||{}).map(([value,label])=>new Option(label,value))];
  size.replaceChildren(...options);
  if([...size.options].some(option=>option.value===preferred))size.value=preferred;
 }
 function currentPrice(){
  const packageId=pkg.value,key=size.value;
  if(packageId==='express-care')return null;
  if(pet.value==='cat')return catalog.cat_prices?.[packageId]?.[key]??null;
  return catalog.dog_prices?.[packageId]?.[key]??null;
 }
 function updatePrice(){
  const amount=currentPrice();
  if(!['dog','cat'].includes(pet.value))priceLabel.textContent='Choose a pet type first';
  else if(!pkg.value)priceLabel.textContent='Choose a package first';
  else if(pkg.value==='express-care')priceLabel.textContent='Quote on request';
  else if(amount!=null)priceLabel.textContent=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(amount/100);
  else priceLabel.textContent='Choose a size or coat to see the listed price';
 }
 fillPackages(requestedPackage);fillSizes(params.get(pet.value==='cat'?'coat':'size')||'');updatePrice();
 pet.addEventListener('change',()=>{fillPackages('');fillSizes('');updatePrice();});
 pkg.addEventListener('change',updatePrice);size.addEventListener('change',updatePrice);
 requestForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!requestForm.reportValidity())return;
  const animal=pet.options[pet.selectedIndex]?.textContent||'Pet';
  const packageName=pkg.options[pkg.selectedIndex]?.textContent||'Grooming';
  const sizeName=size.value?size.options[size.selectedIndex].textContent:'Not sure — please advise';
  const amount=currentPrice();
  const sectorText=sector.value==='other'?'Outside the listed sectors / not sure (please confirm coverage)':sector.options[sector.selectedIndex].textContent;
  const lines=[
   'Hi Tailvic, I would like to request a grooming visit.',
   'Pet type: '+animal,
   'Package: '+packageName,
   (pet.value==='cat'?'Coat length: ':'Dog size: ')+sizeName,
   amount!=null?'Published package price: '+new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(amount/100)+' (travel and applicable taxes excluded; please confirm the complete quote).':pkg.value==='express-care'?'Price: Quote on request; please confirm the scope and complete quote.':'Published package price: To be confirmed after size/coat is confirmed.',
   'Sector: '+sectorText
  ];
  const preferred=timing.value.trim();if(preferred)lines.push('Preferred day/time: '+preferred);
  lines.push('This is a request only, not a confirmed appointment. Please confirm suitability, availability and the complete quote.');
  const url='https://wa.me/917485784578?'+new URLSearchParams({text:lines.join('\n')}).toString();
  fallback.href=url;fallback.hidden=false;status.hidden=false;
  status.textContent='Your draft is ready. Review it and tap Send in WhatsApp.';
  window.open(url,'_blank','noopener,noreferrer');
 });
}

})();

