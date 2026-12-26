(function(){
"use strict";
const round=x=>Math.ceil(x-1e-9), f=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}), money=x=>'$'+f(x);
function rows(k,x){
 switch(k){
 case 'concrete': return [4,5,6].map(d=>[d+' in',f(x*d/324),f(x*d*1.1/324)]);
 case 'concrete-bag':return [4,5,6].map(d=>[d+' in',round(x*d*1.1/12/.45),round(x*d*1.1/12/.60)]);
 case 'concrete-slab':return [10,12,20].map(s=>[s+' × '+s+' ft',f(s*s/81),money(x/(s*s))]);
 case 'deck-cost':return [[10,12],[12,16],[16,20]].map(([a,b])=>[a+' × '+b+' ft',a*b+' sq ft',money(a*b*x)]);
 case 'deck-material':return [[3.5,.125],[5.5,.125],[5.5,.25]].map(([w,g])=>[w+' in',g===.25?'¼ in':'⅛ in',round((12*x+g)/(w+g))]);
 case 'fence':return [6,8,10].map(w=>[w+' ft',round(x/w),round(x/w)+1]);
 case 'roofing':return [0,10,15].map(p=>[p+'%',f(x*(100+p)/10000),round(x*(100+p)*3/10000)]);
 case 'metal-roof-cost':return [[18000,2700],[20500,0],[21500,0]].map(([a,b])=>[money(a),b?money(b):'Included',money((a+b)/x)]);
 case 'roof-area':return [3,6,9].map(p=>[p+'/12',f(x*Math.hypot(1,p/12)),f(x*Math.hypot(1,p/12)/100)]);
 case 'roof-pitch':return [4,6,9].map(p=>[p+'/12',f(x*p/12),f(x*Math.hypot(1,p/12))]);
 case 'flooring':return [20,22,24].map(c=>[c+' sq ft',round(x*1.1/c),f(Math.max(0,round(x*1.1/c)*c-1.1*x))]);
 case 'tile':return [[12,12],[12,24],[24,24]].map(([a,b])=>[a+' × '+b,round(x*144/a/b),round(x*1.1*144/a/b)]);
 case 'paint':return [300,350,400].map(c=>[c,round(x/c),round(2*x/c)]);
 case 'insulation':return [24,30,40].map(c=>[c,round(x/c),round(x/c)*c]);
 case 'kitchen-remodel-cost':return [16,20,24].map(l=>[l+' ft',money(l*x),money((l-16)*x)]);
 case 'bathroom-remodel-cost':return [['Dry floor',25],['Shower floor',15],['Shower walls',77]].map(([s,a])=>[s,a,money(a*x)]);
 case 'contractor-bid':return [10,20,25,30].map(m=>[m+'%',money(x*(100+m)/100),f(m*100/(100+m))+'%']);
 default:throw Error(k)
 }
}
if(typeof document==='undefined'){module.exports=rows;return}
const box=document.querySelector('#quick-comparison');
if(!box)return;
const field=box.querySelector('input'),body=box.querySelector('tbody'),err=box.querySelector('[role=status]');
function update(){
 const valid=field.validity.valid;
 field.setAttribute('aria-invalid',String(!valid));
 err.textContent=valid?'':'Enter a number from 0.01 to 1,000,000.';
 const result=valid?rows(box.dataset.case,field.valueAsNumber):null;
 Array.from(body.rows).forEach((r,i)=>Array.from(r.cells).forEach((cell,j)=>{if(j)cell.textContent=valid?result[i][j]:'—'}))
}
field.addEventListener('input',update);
box.querySelector('button').addEventListener('click',()=>{field.value=field.defaultValue;update();field.focus()});
update()
})();
