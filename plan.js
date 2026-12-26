(()=>{
'use strict';
const config=window.BPC_PARTNERS||{}, get=id=>document.getElementById(id), box=get('project-plan');
const key=box?.dataset.key||'contractor-bid';
function record(action,placement,merchant=''){
 const data={event:'bpc_'+action,project:key,placement,merchant};
 (window.dataLayer=window.dataLayer||[]).push(data);
 window.dispatchEvent(new CustomEvent('bpc-event',{detail:data}));
}
function valid(raw){
 if(typeof raw!=='string'||!raw.trim())return false;
 try{const u=new URL(raw);return u.protocol==='https:'&&!!u.hostname&&!u.username&&!u.password}catch{return false}
}
document.querySelectorAll('[data-offer]').forEach(link=>{
 const kind=link.dataset.offer,raw=kind==='software'?config.software:config[kind]?.[key]??config[kind]?.default;
 if(valid(raw)){
  link.href=raw;link.rel='sponsored noopener noreferrer';link.hidden=false;
  link.parentElement.querySelector('[data-disclose]').hidden=false;
 }
 if(!link.hidden)link.addEventListener('click',()=>record('outbound',kind,link.dataset.partner));
});
if(box){
 const sponsor=config.sponsors?.[key],ad=box.querySelector('.bpPaid');
 if(ad&&valid(sponsor?.url)&&typeof sponsor.label==='string'&&sponsor.label.trim()){
  const a=ad.querySelector('a');a.href=sponsor.url;a.textContent=sponsor.label;ad.hidden=false;
  a.onclick=()=>record('outbound','sponsor','direct');
 }
 box.querySelector('a[href*="contactForm"]').onclick=()=>record('sponsor_inquiry','project_list');

 const checks=[...box.querySelectorAll('input[type=checkbox]')],count=get('kit-count');
 function sync(){const n=checks.filter(c=>c.checked).length;count.textContent=n===checks.length?'Checklist complete':n+' of '+checks.length+' checked';get('kit-bar').value=n}
 checks.forEach(c=>c.addEventListener('change',()=>{sync();record('check_item','project_list')}));sync();
 const fields=[...box.querySelectorAll('[data-ref]')];
 function refresh(){for(const v of fields){const t=get(v.dataset.ref).innerText.trim().replace(/\s+/g,' ');v.textContent=t||'—'}}
 const obs=new MutationObserver(refresh);fields.forEach(v=>obs.observe(get(v.dataset.ref),{childList:true,characterData:true,subtree:true}));refresh();
 get('kit-save').onclick=()=>{
  refresh();const lines=['BuildPriceCalc • '+box.dataset.name,'',...fields.map(v=>v.previousElementSibling.textContent+' — '+v.textContent),'',...checks.map(c=>(c.checked?'[x] ':'[ ] ')+c.parentElement.innerText.trim()),'','Before ordering, confirm measurements, product coverage and local prices.','https://buildpricecalc.us/'+key+'-calculator'];
  save(lines.join('\n'),key+'-shopping-list.txt');record('download','project_list');
 };
 document.querySelectorAll('[data-quote]').forEach(el=>el.addEventListener('click',()=>record('quote_draft',el.closest('.vSummary')?'summary':'project_list')));
 for(const id of ['emailPro','copyPro'])get(id)?.addEventListener('click',()=>record('quote_action',id));
 document.querySelectorAll('a[href="#project-plan"]').forEach(a=>a.addEventListener('click',()=>record('plan_open','header')));
 if('IntersectionObserver' in window){
  let v=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){record('plan_view','project_list');v.disconnect()}});v.observe(box);
 }
}
function save(str,name){
 const a=document.createElement('a');const url=URL.createObjectURL(new Blob([str],{type:'text/plain;charset=utf-8'}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)
}
const bid=get('bidForm');
if(bid){
 const usd=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD'});
 const fields=[...bid.querySelectorAll('input')];let lines=[];
 function update(){
  let ok=fields.every(f=>f.validity.valid&&Number.isFinite(f.valueAsNumber));
  const [mat,hour,rate,misc,oh,pct]=fields.map(f=>f.valueAsNumber);
  const labor=hour*rate,cost=mat+labor+misc+oh,price=cost/(1-pct/100),profit=price-cost;
  ok=ok&&cost>0&&Number.isFinite(price);get('bid-error').hidden=ok;get('save-bid').disabled=!ok;
  const results=[usd(price),usd(cost),usd(labor),usd(profit),(profit/cost*100).toFixed(2)+'%'];
  document.querySelectorAll('[data-bid]').forEach((s,i)=>s.textContent=ok?results[i]:'—');
  get('bid-bar').value=ok?100-pct:0;
  lines=ok?['BuildPriceCalc • Contractor bid worksheet','',...fields.map(f=>f.parentElement.firstChild.textContent.trim()+' — '+f.value),'','Labor — '+usd(labor),'Total cost — '+usd(cost),'Target profit — '+usd(profit),'Markup — '+results[4],'Bid before tax — '+usd(price),'','Planning estimate only. Check scope, taxes and exclusions before sending a quote.']:[];
 }
 bid.addEventListener('input',update);bid.addEventListener('reset',()=>setTimeout(update));bid.onsubmit=e=>e.preventDefault();update();
 get('save-bid').onclick=()=>{update();if(lines.length){save(lines.join('\n'),'contractor-bid.txt');record('download','bid_worksheet')}};
}
})();
