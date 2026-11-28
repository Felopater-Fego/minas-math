const choose=(items,i)=>items[i%items.length];
const options=(answer,extras=[])=>[...new Set([answer,...extras])].slice(0,4);
function dotGroups(groups,each){return `<div class="division-groups">${Array.from({length:groups},()=>`<div class="division-plate">${Array.from({length:each},()=>"●").join(" ")}</div>`).join("")}</div>`}
export function makeDivisionLearnTask(lesson,index){
  const divisors=[2,3,4,5,6,8,9,10],d=choose(divisors,index);let prompt,arPrompt,answer,choices,visual;
  if(lesson.id==="c3l1"){
    const each=2+(index%5),total=d*each;answer=each;prompt=`Share ${total} counters equally among ${d} plates. How many per plate?`;arPrompt=`وزع ${total} قطعة بالتساوي على ${d} أطباق.`;visual=dotGroups(d,each);choices=options(answer,[answer+1,answer-1,answer+2]);
  }else if(lesson.id==="c3l23"){
    const n=8+index;let divisor;if(index%3===0){divisor=1;answer=n;prompt=`What is ${n} ÷ 1?`;arPrompt=`ما ناتج ${n} ÷ 1؟`}else if(index%3===1){divisor=n;answer=1;prompt=`What is ${n} ÷ ${n}?`;arPrompt=`ما ناتج ${n} ÷ ${n}؟`}else{divisor=d;answer=0;prompt=`What is 0 ÷ ${d}?`;arPrompt=`ما ناتج 0 ÷ ${d}؟`}visual=`<div class="division-equation">${index%3===2?"0":n} ÷ ${divisor} = ?</div>`;choices=options(answer,[answer+1,answer+2,answer+3]);
  }else if(lesson.id==="c3l4"){
    const small=2+(index%6),ratio=2+(index%5),large=small*ratio;answer=ratio;prompt=`There are ${large} red counters and ${small} blue counters. How many times as many red?`;arPrompt=`كم مرة عدد القطع الحمراء أكبر؟`;visual=`<div class="compare-counters"><span>🔴 × ${large}</span><b>÷ ${small}</b><span>🔵 × ${small}</span></div>`;choices=options(answer,[answer+1,Math.max(1,answer-1),answer+2]);
  }else if(lesson.id==="c8l12"){
    const divisor=d,quotient=3+(index%4),remainder=(index%(divisor-1))+1,total=divisor*quotient+remainder;answer=`${quotient} R ${remainder}`;prompt=`Divide ${total} counters into groups of ${divisor}. Give the quotient and remainder.`;arPrompt=`كون مجموعات من ${divisor}، ثم اكتب الناتج والباقي.`;visual=dotGroups(quotient,divisor)+`<div class="leftovers">Left over · الباقي: ${remainder}</div>`;choices=options(answer,[`${quotient+1} R ${remainder}`,`${quotient} R ${remainder-1}`,`${quotient-1} R ${remainder+1}`]);
  }else{
    const divisor=d,quotient=3+(index%4),remainder=1+(index%(divisor-1)),items=divisor*quotient+remainder,ask=choose(["full","left","needed"],index);answer=ask==="full"?quotient:ask==="left"?remainder:quotient+1;prompt=ask==="full"?`Pack ${items} shells into bags of ${divisor}. How many full bags?`:ask==="left"?`Pack ${items} shells into bags of ${divisor}. How many shells remain?`:`Pack ${items} shells into bags of ${divisor}. How many bags are needed?`;arPrompt="اقرأ المطلوب: أكياس ممتلئة أم أكياس نحتاجها؟";visual=dotGroups(quotient,divisor)+`<div class="leftovers">+ ${remainder} shells</div>`;choices=options(answer,[answer+1,Math.max(0,answer-1),answer+2]);
  }
  return {prompt,arPrompt,answer,options:choices,visual};
}
