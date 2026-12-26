(()=>{
const modal=document.querySelector('#requestPro'),body=document.querySelector('#quoteBody'),msg=document.querySelector('#quoteMsg')
let last='',saved=''
document.querySelectorAll('[data-quote]').forEach(b=>b.onclick=()=>{
const details=modal.dataset.fields.split(',').map(f=>{
const [id,key]=f.split(':'),value=document.getElementById(id)?.textContent.trim()
return value?key+': '+value:''
}).filter(Boolean).join('\n')
const next='Hello,\n\nPlease provide an itemized quote for my '+modal.dataset.project.toLowerCase().replace(' cost','')+' project.\n\n'+details+'\n\nPlease include '+modal.dataset.scope+'. List labor, materials, taxes, exclusions, availability and warranty separately. Please verify the measurements before quoting.\n\nProject location and timing: \n\nThank you.'
if(!last||last!==next)body.value=next
last=next;msg.textContent='Add a recipient and send from your email app.'
modal.showModal()
})
document.querySelector('#closePro').onclick=()=>modal.close()
document.querySelector('#copyPro').onclick=async()=>{
if(!body.value.trim()){msg.textContent='Add your project details first.';return}
try{await navigator.clipboard.writeText(body.value);msg.textContent='Copied. Paste the request into a message to your contractor.'}catch{body.focus();body.select();msg.textContent='Text selected. Use your device’s Copy command.'}
}
document.querySelector('#emailPro').onclick=()=>{
if(!body.value.trim()){msg.textContent='Add your project details first.';return}
msg.textContent='If no email app opens, copy the request instead.'
location.href='mailto:?subject='+encodeURIComponent('Quote request — '+modal.dataset.project)+'&body='+encodeURIComponent(body.value)
}
})()
