(()=>{
const form=document.querySelector('#finder'),input=form.querySelector('input'),box=document.querySelector('#matches'),grid=document.querySelector('#tools'),all=[...document.querySelector('#catalog').content.children],buttons=[...document.querySelectorAll('#filters button')]
function render(){
let term=input.value.trim().toLowerCase()
let list=all.filter(a=>term.split(/\s+/).every(t=>(a.textContent+' '+a.dataset.group).toLowerCase().includes(t)))
box.replaceChildren(...list.map(a=>a.cloneNode(true)))
if(!list.length)box.textContent='No matching tools. Try “deck” or “roof”.'
box.hidden=!term
return list
}
input.oninput=input.onfocus=render
form.onsubmit=e=>{e.preventDefault();if(!input.value.trim())location.href='/building-calculators';else{let list=render();if(list.length)location.href=list[0].href}}
document.addEventListener('click',e=>{if(!form.contains(e.target))box.hidden=true})
document.addEventListener('keydown',e=>{if(e.key==='Escape')box.hidden=true})
function filter(){
let pos=Math.max(0,['','concrete','roofing','decks-outdoor','floors-walls','remodels'].indexOf(location.hash.slice(1)))
buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',i===pos);b.onclick=()=>{input.value='';location.hash=['all','concrete','roofing','decks-outdoor','floors-walls','remodels'][i]}})
for(let a of grid.children)a.hidden=!!pos&&a.dataset.group!==buttons[pos].textContent
}
if(buttons.length){filter();window.onhashchange=filter}
})()
