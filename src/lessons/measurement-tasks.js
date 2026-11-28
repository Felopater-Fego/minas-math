import { renderDataTable } from "../components/data-table.js";
const choices=a=>{const s=new Set([a]);for(let n=1;s.size<4;n++)s.add(a+n);return [...s]};
export function makeLengthLearnTask(lesson,index){
 let answer,prompt,arPrompt,visual;
 if(lesson.id==="c5l1"){
  const km=index%5+1,m=index%4*100+200;
  if(index<2){answer=km*1000;prompt=`How many meters are in ${km} km?`;arPrompt="اضرب الكيلومترات في 1,000.";visual=`<div class="measure-card">${km} km × 1,000 = ? m</div>`}
  else if(index<4){answer=km;prompt=`${km*1000} meters equals how many kilometers?`;arPrompt="اقسم الأمتار على 1,000.";visual=`<div class="measure-card">${km*1000} m ÷ 1,000 = ? km</div>`}
  else{answer=km*1000+m;prompt=`A trail is ${km} km and ${m} m. How many meters?`;arPrompt="حوّل الكيلومترات ثم اجمع الأمتار.";visual=`<div class="measure-card">${km},000 m + ${m} m</div>`}
 }else{
  const a=900+index*100,b=1300+index*80,c=1700+index*60;answer=Math.min(a,b,c);prompt=`Three paths are ${a} m, ${b} m, and ${c} m. Which distance is shortest?`;arPrompt="قارن المسافات واختر الأقل.";visual=`<div class="route-map"><span>🟦 ${a} m</span><span>🟩 ${b} m</span><span>🟥 ${c} m</span></div>`
 }
 return {answer,options:choices(answer),prompt,arPrompt,visual};
}
export function makeDataLearnTask(lesson,index){
 const labels=["Apples","Books","Cars","Dolls"],base=[4+index%3,7+index%4,3+index%5,8+index%2];let answer,prompt,arPrompt,visual;
 if(lesson.id==="c6l1"){
  const at=index%4;answer=base[at];prompt=`Read the tally table. How many chose ${labels[at]}?`;arPrompt="اقرأ العدد في صف الفئة.";visual=renderDataTable({caption:"Tally totals",rows:labels.map((x,i)=>[x,base[i]])})
 }else if(lesson.id==="c6l23"){
  const at=index%4,scale=index%2?2:1;answer=base[at]*scale;prompt=`A bar graph has scale ${scale}. The ${labels[at]} bar reaches ${base[at]} steps. What is its value?`;arPrompt="اضرب عدد الخطوات في قيمة التدريج.";visual=`<div class="bar-chart">${labels.map((x,i)=>`<div><i style="height:${base[i]*12}px"></i><small>${x}</small></div>`).join("")}</div><div class="place-hint">Each step = ${scale}</div>`
 }else{
  const a=index%4,b=(a+1)%4;answer=Math.abs(base[a]-base[b]);prompt=`Use the table. What is the difference between ${labels[a]} and ${labels[b]}?`;arPrompt="اطرح العدد الأصغر من الأكبر.";visual=renderDataTable({caption:"Survey results",rows:labels.map((x,i)=>[x,base[i]])})
 }
 return {answer,options:choices(answer),prompt,arPrompt,visual};
}
