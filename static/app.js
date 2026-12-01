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
const enquiryForm=$('[data-whatsapp-enquiry]');
if(enquiryForm){
 const status=$('#enquiry-status'),fallback=$('#whatsapp-fallback'),phoneField=enquiryForm.elements.phone;
 phoneField?.addEventListener('input',()=>phoneField.setCustomValidity(''));
 enquiryForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!enquiryForm.reportValidity())return;
  const digits=(phoneField.value||'').replace(/\D/g,'');
  if(digits.length<10||digits.length>13){phoneField.setCustomValidity('Enter a valid mobile number.');phoneField.reportValidity();return;}
  const data=new FormData(enquiryForm);
  const lines=[
   'Hi Tailvic, I would like help choosing a grooming service.',
   'Name: '+String(data.get('name')||'').trim(),
   'Mobile: '+String(data.get('phone')||'').trim(),
   'Pet type: '+String(data.get('pet')||'').trim()
  ];
  const message=String(data.get('message')||'').trim();
  if(message)lines.push('Enquiry: '+message);
  const url='https://wa.me/917485784578?'+new URLSearchParams({text:lines.join('\n')}).toString();
  fallback.href=url;fallback.hidden=false;
  status.hidden=false;
  status.textContent='Your draft is ready. Review it and tap Send in WhatsApp; if WhatsApp does not open, use the link below.';
  window.open(url,'_blank','noopener,noreferrer');
  enquiryForm.querySelector('[type=submit]').disabled=false;
 });
}

})();

