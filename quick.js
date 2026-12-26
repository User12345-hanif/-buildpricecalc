(()=>{
const q=document.querySelector('#quickB'),sel=q.querySelector('select'),[l,w]=q.querySelectorAll('input'),o=q.querySelector('output')
const context=document.createElement('p'),note=document.createElement('p')
o.before(context);o.after(note)
function update(reset){
const [a,b,x,y,url]=[[37.2448,49.9427,16,12,'deck-cost'],[6.11,8.1931,50,32,'roofing'],[297.425,381.475,12,10,'kitchen-remodel-cost']][sel.selectedIndex]
if(reset){l.value=x;w.value=y}
const area=l.value*w.value,fmt=r=>'$'+Math.round(r*area).toLocaleString('en-US')
o.textContent=area&&l.validity.valid&&w.validity.valid?fmt(a)+' – '+fmt(b):'Enter 1–500 ft per side'
context.textContent=['Deck · pressure-treated, pro-built','Roof replacement · architectural shingles, 8/12 pitch','Kitchen remodel · midrange finish'][sel.selectedIndex]
note.textContent=l.validity.valid&&w.validity.valid&&area?area.toLocaleString('en-US')+' sq ft · '+['materials, labour and permits included','per sq ft of home footprint, tear-off included','line-by-line budget: cabinets, counters, labour'][sel.selectedIndex]:''
q.querySelector('a').firstChild.textContent=['Open the full Deck Cost Calculator','Open the full Roofing Calculator','Open the full Kitchen Remodel Calculator'][sel.selectedIndex]
q.querySelector('a').href='/'+url+'-calculator'
}
sel.onchange=()=>update(true)
l.oninput=w.oninput=()=>update(false)
update(true)
})()
