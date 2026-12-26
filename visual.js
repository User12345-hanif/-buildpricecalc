(()=>{
const modal=document.getElementById('measureModal')
document.getElementById('measureHelp').onclick=()=>modal.showModal()
const sources=[...document.querySelectorAll('[data-result]')]
function update(){
 for(const output of sources){
 const source=document.getElementById(output.dataset.result)
 output.textContent=source.innerText.trim().replace(/\s+/g,' ')||'—'
 }
}
const observer=new MutationObserver(update)
for(const output of sources)observer.observe(document.getElementById(output.dataset.result),{subtree:true,characterData:true,childList:true})
update()
const widget=document.querySelector('main.wrap>div:first-child')
const result=widget.lastElementChild
const jump=document.querySelector('.vSummary a')
jump.addEventListener('click',e=>{e.preventDefault();result.scrollIntoView({block:'start',behavior:'smooth'});result.classList.remove('vPulse');requestAnimationFrame(()=>result.classList.add('vPulse'))})
})()
