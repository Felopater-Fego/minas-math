export function rngFor(seed) {
  let value = 2166136261;
  for (const c of String(seed)) value = Math.imul(value ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { value += 0x6D2B79F5; let t = value; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const int = (r, min, max) => min + Math.floor(r() * (max - min + 1));
const names = ["Mina", "Nour", "Salma", "Omar", "Laila", "Adam", "Youssef", "Farah"];
const clockText = minutes => { const t=((minutes%1440)+1440)%1440,h=Math.floor(t/60),m=t%60;return `${h%12||12}:${String(m).padStart(2,"0")}${t>=720?" PM":" AM"}`; };
const clockPlain = minutes => {const t=((minutes%720)+720)%720,h=Math.floor(t/60),m=t%60;return `${h%12||12}:${String(m).padStart(2,"0")}`};
function makeTimeQuestion(lesson,tier,r,index){
  const id=lesson.id;let prompt,answer,skillTag,explain,validation,options;
  if(id==="c2l1"){
    let h=int(r,1,12),minute=tier===1?pick(r,[0,30]):pick(r,[0,5,10,15,20,25,30,35,40,45,50,55]);
    const start=(h%12)*60+minute+(tier===5&&r()<.5?720:0);
    if(tier<=2){answer=clockPlain(start);const forms=[`The clock shows ${answer}. What time is it?`,`Read the clock: ${answer}. What time is shown?`,`What time does the clock show? It shows ${answer}.`,`A clock reads ${answer}. Say the time.`];prompt=pick(r,forms);skillTag=tier===1?"read-hour-and-half-hour":"read-five-minute-time";validation={kind:"clock-read",minutes:start};explain=`The hour hand points to ${h}. The minute hand shows ${minute} minutes.`}
    else {const delta=tier===3?pick(r,[60,120,180]):tier===4?pick(r,[15,20,25,30,35,40,45,50,55]):pick(r,[20,25,30,35,40,45]);const dir=tier===5&&r()<.5?-1:1;const result=start+delta*dir;answer=tier===5?clockText(result):clockPlain(result);prompt=`It is ${tier===5?clockText(start):clockPlain(start)}. What time is ${delta} minutes ${dir===1?"after":"before"}?`;skillTag=tier===3?"whole-hour-shifts":tier===4?"time-shifts-with-minutes":"crossing-hour-and-ampm";validation={kind:"clock-shift",start,delta,direction:dir,withMeridian:tier===5};explain=`Move ${delta} minutes ${dir===1?"forward":"back"} from ${clockPlain(start)}.`}
    const base=validation.kind==="clock-read"?start:start+validation.delta*validation.direction;
    options=[base,base+5,base-5,base+60].map(v=>tier===5?clockText(v):clockPlain(v));
  }else if(id==="c2l2"){
    const startHour=int(r,1,8),startMinute=tier===1?0:pick(r,[0,5,10,15,20,25,30,35,40,45,50,55]);
    const start=(startHour%12)*60+startMinute;
    if(tier<=3){const duration=tier===1?pick(r,[60,120,180,240]):tier===2?pick(r,[5,10,15,20,25,30,35,40,45,50]):pick(r,[65,70,75,80,85]);answer=duration;prompt=`A trip starts at ${clockPlain(start)} and ends at ${clockPlain(start+duration)}. How many minutes did it take?`;skillTag=tier===1?"elapsed-whole-hours":tier===2?"elapsed-within-hour":"elapsed-crossing-hour";validation={kind:"elapsed",start,end:start+duration};explain=`Count forward from ${clockPlain(start)} to ${clockPlain(start+duration)}.`}
    else{const duration=tier===4?pick(r,[15,20,25,30,35,40,45,50,55]):pick(r,[35,45,55,65,75,85,95]);const end=start+duration;answer=clockPlain(end);prompt=tier===4?`A game starts at ${clockPlain(start)} and lasts ${duration} minutes. When does it end?`:`The club opens at ${clockPlain(start)}. It closes ${duration} minutes later. What time is that?`;skillTag=tier===4?"find-end-time":"multi-step-duration";validation={kind:"clock-end",start,duration};explain=`Add ${duration} minutes to ${clockPlain(start)}.`;options=[end,end+5,end-5,end+60].map(clockPlain)}
    if(!options)options=[answer,answer+5,Math.max(0,answer-5),answer+10];
  }else{
    const style=tier===1?pick(r,["seconds","minutes"]):tier===2?"hours-minutes":tier===3?"seconds-minutes":tier===4?"compare":"story";
    if(style==="seconds"){const value=pick(r,[60,120,180,240,300]),forms=[`${value} seconds = __ minute${value===60?"":"s"}. Choose the number.`,`A timer runs for ${value} seconds. How many minutes is that?`,`How many minutes equal ${value} seconds?`];answer=value/60;prompt=pick(r,forms);skillTag="seconds-to-minutes";validation={kind:"divide",value,by:60};explain=`Divide ${value} seconds into groups of 60.`;options=[answer,answer+1,Math.max(1,answer-1),answer+2]}
    else if(style==="minutes"){const value=pick(r,[60,120,180,240,300]),forms=[`${value} minutes = __ hour${value===60?"":"s"}. Choose the number.`,`A trip lasts ${value} minutes. How many hours is that?`,`How many hours equal ${value} minutes?`];answer=value/60;prompt=pick(r,forms);skillTag="minutes-to-hours";validation={kind:"divide",value,by:60};explain=`Divide ${value} minutes into groups of 60.`;options=[answer,answer+1,Math.max(1,answer-1),answer+2]}
    else if(style==="hours-minutes"){const total=pick(r,[65,70,75,80,85,90,95,105,115,125]),forms=[`Change ${total} minutes into hours and minutes.`,`How many hours and minutes are in ${total} minutes?`,`Convert ${total} minutes to hours and minutes.`];answer=`${Math.floor(total/60)} h ${total%60} min`;prompt=pick(r,forms);skillTag="minutes-to-hours-and-minutes";validation={kind:"hours-minutes",value:total};explain=`${total} minutes make ${answer}.`;options=[answer,`${Math.floor((total+5)/60)} h ${(total+5)%60} min`,`${Math.floor(total/60)} h ${Math.max(0,total%60-5)} min`,`${Math.floor(total/60)+1} h ${total%60} min`]}
    else if(style==="seconds-minutes"){const seconds=pick(r,[60,120,180,240,300,360,420,480,540,600]),forms=[`${seconds} seconds = __ minutes.`,`Change ${seconds} seconds into minutes.`,`How many minutes are equal to ${seconds} seconds?`];answer=seconds/60;prompt=pick(r,forms);skillTag="convert-seconds";validation={kind:"divide",value:seconds,by:60};explain=`Divide ${seconds} seconds into groups of 60.`;options=[answer,answer+1,Math.max(1,answer-1),answer+2]}
    else if(style==="compare"){const mins=pick(r,[65,70,75,80,85,90]);const other=pick(r,[60,70,75,80,90]);const a=`${mins} min`,b=`${Math.floor(other/60)} h ${other%60} min`;answer=mins>other?a:mins<other?b:"Both are equal";prompt=`Which is longer: ${a} or ${b}?`;skillTag="compare-durations";validation={kind:"compare",first:mins,second:other,result:answer};explain=`${mins} minutes compared with ${other} minutes.`;options=[a,b,"Both are equal",`${mins+10} min`].slice(0,3)}
    else{const hours=int(r,1,3),extra=pick(r,[5,10,15,20,25,30,35,40,45,50,55]);const total=hours*60+extra;answer=total;prompt=`A football match lasts ${hours} hour${hours>1?"s":""} and ${extra} minutes. How many minutes is that?`;skillTag="mixed-unit-word-problem";validation={kind:"hours-to-minutes",hours,minutes:extra};explain=`${hours} hours are ${hours*60} minutes. Add ${extra} more.`;options=[total,total+5,total-5,total+10]}
  }
  const unique=new Set([answer]);for(const value of options)unique.add(value);let k=1;while(unique.size<4){unique.add(typeof answer==="number"?answer+k:`${answer} ${k}`);k++}options=[...unique].slice(0,4).sort(()=>r()-.5);
  return {id:`${id}-${index}`,lessonId:id,tier,type:"multiple-choice",prompt:{en:prompt,ar:id==="c2l3"?"استخدم الوحدات وخطوات التحويل.":"اقرأ الوقت، ثم فكّر في الحركة على الساعة."},data:{index,validation},correctAnswer:answer,options,hints:[{en:"Use the clock or count in small jumps.",ar:"استخدم الساعة أو عد بخطوات صغيرة."}],explanation:{en:explain,ar:"ارسم خطواتك أو حرّك عقارب الساعة."},skillTag};
}
const numberOptions=(answer,r)=>{const s=new Set([answer]);for(const n of [answer+1,answer-1,answer+2,answer-2,answer+5,answer+10])if(n>=0)s.add(n);let k=1;while(s.size<4)s.add(answer+k++);return [...s].slice(0,4).sort(()=>r()-.5)};
const remainderOptions=(q,rem,divisor,r)=>{const s=new Set([`${q} R ${rem}`,`${q+1} R ${rem}`,`${Math.max(0,q-1)} R ${rem}`,`${q} R ${Math.min(divisor-1,rem+1)}`,`${q} R ${Math.max(0,rem-1)}`,`${Math.max(0,q-1)} R ${rem+1}`]);while(s.size<4)s.add(`${q+2} R ${rem+2}`);return [...s].slice(0,4).sort(()=>r()-.5)};
function makeDivisionQuestion(lesson,tier,r,index){
  const id=lesson.id;let prompt,answer,skillTag,explain,validation,options;
  if(id==="c3l1"){
    const divisors=tier===1?[2,5,10]:tier===2?[3,4]:tier===3?[6,9]:tier===4?[7,8]:[2,3,4,5,6,7,8,9,10],divisor=pick(r,divisors),quotient=int(r,2,12),dividend=divisor*quotient;answer=quotient;
    prompt=pick(r,[`Share ${dividend} counters equally among ${divisor} plates. How many go on each plate?`,`What is ${dividend} ÷ ${divisor}?`,`Which number times ${divisor} makes ${dividend}?`]);skillTag="equal-sharing";validation={kind:"division-exact",dividend,divisor};explain=`${divisor} groups of ${quotient} make ${dividend}. Check with multiplication.`;options=numberOptions(answer,r);
  }else if(id==="c3l23"){
    const n=int(r,2,tier===5?99:60),kind=pick(r,["divide-one","same-number","zero"]);let dividend,divisor;
    if(kind==="divide-one"){dividend=n;divisor=1;answer=n;skillTag="divide-by-one";explain=`One group keeps all ${n} objects together.`}
    else if(kind==="same-number"){dividend=n;divisor=n;answer=1;skillTag="divide-number-by-itself";explain=`${n} shared into ${n} equal groups gives 1 in each group.`}
    else{dividend=0;divisor=int(r,2,12);answer=0;skillTag="zero-divided-by-number";explain=`Zero objects shared among ${divisor} groups leaves 0 in each.`}
    prompt=`What is ${dividend} ÷ ${divisor}?`;validation={kind:"division-exact",dividend,divisor};options=numberOptions(answer,r);
  }else if(id==="c3l4"){
    const ratio=tier===1?pick(r,[2,3,4]):tier===2?pick(r,[3,4,5]):tier===3?pick(r,[4,5,6]):tier===4?pick(r,[5,6,7,8]):pick(r,[2,3,4,5,6,7,8,9,10]),small=int(r,2,15),large=small*ratio;
    const item=pick(r,["marbles","cards","stickers","toy cars","books"]);answer=ratio;prompt=pick(r,[`Mina has ${large} ${item}. Omar has ${small}. How many times as many does Mina have?`,`There are ${large} blue beads and ${small} green beads. How many times as many blue beads?`,`A box holds ${large} cards. A pack holds ${small}. How many times as many cards are in the box?`]);skillTag="division-to-compare";validation={kind:"compare-division",larger:large,smaller:small};explain=`${large} ÷ ${small} = ${ratio}. Divide to compare the amounts.`;options=numberOptions(answer,r);
  }else if(id==="c8l12"){
    const divisor=pick(r,tier===1?[2,5,10]:tier===2?[2,3,4,5]:tier===3?[6,7,8,9]:[2,3,4,5,6,7,8,9]),quotient=int(r,2,12),rem=int(r,0,divisor-1),dividend=quotient*divisor+rem;
    if(tier<=3){answer=`${quotient} R ${rem}`;prompt=`Complete the division: ${dividend} ÷ ${divisor} = __ R __.`;skillTag=tier===1?"division-picture-remainder":tier===2?"basic-division-remainder":"division-facts-remainder";validation={kind:"division-remainder",dividend,divisor};explain=`${divisor} × ${quotient} + ${rem} = ${dividend}. The remainder is smaller than ${divisor}.`;options=remainderOptions(quotient,rem,divisor,r)}
    else if(tier===4){const wrong=r()<.5,shownQ=wrong?quotient+1:quotient,shownR=wrong?(rem===divisor-1?rem-1:rem+1):rem;answer=wrong?"No":"Yes";prompt=`Check ${dividend} ÷ ${divisor} = ${shownQ} R ${shownR}. Is it correct?`;skillTag="check-division-answer";validation={kind:"division-check",dividend,divisor,quotient:shownQ,remainder:shownR};explain=`Check: quotient × divisor + remainder must equal the dividend. The remainder must stay below ${divisor}.`;options=["Yes","No","The remainder can be bigger","The quotient is the remainder"]}
    else{const item=pick(r,["cookies","oranges","blocks","buttons","pencils"]);answer=quotient;prompt=`${dividend} ${item} are shared into groups of ${divisor}. How many full groups?`;skillTag="division-remainder-word-problem";validation={kind:"division-quotient",dividend,divisor};explain=`${dividend} ÷ ${divisor} gives ${quotient} full groups and ${rem} left.`;options=numberOptions(answer,r)}
  }else if(id==="c8l34"){
    if(tier===5){const divisor=pick(r,[5,6,7,8,9,10]),teams=int(r,2,4),perTeam=divisor*int(r,2,4)+1,items=teams*perTeam,quotient=Math.floor(items/divisor),rem=items%divisor,ask="needed";answer=ask==="needed"?quotient+(rem?1:0):rem;const item=pick(r,["shells","cards","toy cars","biscuits"]);prompt=`${teams} teams each pack ${perTeam} ${item}. Put them in bags of ${divisor}. How many bags are needed?`;skillTag="multi-step-bags-needed";validation={kind:"groups-product",teams,perTeam,capacity:divisor,ask};explain=`First find ${teams} × ${perTeam} total ${item}. Then share them into groups of ${divisor}.`;options=numberOptions(answer,r)}
    else{const divisor=tier===1?pick(r,[2,3,4,5]):tier===2?pick(r,[2,3,4,5,6]):tier===3?pick(r,[4,5,6,7,8]):pick(r,[3,4,5,6,7,8,9]),quotient=int(r,3,12),rem=int(r,1,divisor-1),items=quotient*divisor+rem,ask=tier===1?"full":tier===2?"left":tier===3?"needed":pick(r,["full","left","needed"]),bag=pick(r,["marbles","toy cars","biscuits","cards","shells"]);answer=ask==="full"?quotient:ask==="left"?rem:quotient+1;const question=ask==="full"?`How many full bags can you fill?`:ask==="left"?`How many ${bag} are left over?`:`How many bags are needed for all the ${bag}?`;prompt=`Put ${items} ${bag} into bags of ${divisor}. ${question}`;skillTag=ask==="full"?"full-groups":ask==="left"?"leftovers":"bags-needed";validation={kind:"groups",items,capacity:divisor,ask};explain=`${items} ÷ ${divisor} gives ${quotient} full bags and ${rem} left. ${ask==="needed"?`Those leftovers need one more bag.`:""}`;options=numberOptions(answer,r)}
  }
  return {id:`${id}-${index}`,lessonId:id,tier,type:"multiple-choice",prompt:{en:prompt,ar:"ارسم المجموعات، ثم فكّر في جملة القسمة."},data:{index,validation},correctAnswer:answer,options,hints:[{en:"Draw equal groups. Count leftovers carefully.",ar:"ارسم مجموعات متساوية وعد الباقي بهدوء."}],explanation:{en:explain,ar:"تحقق من الإجابة بالضرب أو برسم المجموعات."},skillTag};
}

const comma=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");
function carryCount(a,b){let c=0,k=0;for(let p=1;p<=10000;p*=10){c=Math.floor(a/p)%10+Math.floor(b/p)%10+c>=10?1:0;if(c)k++}return k}
function borrowCount(a,b){let borrow=0,k=0;for(let p=1;p<=10000;p*=10){if(Math.floor(a/p)%10-borrow<Math.floor(b/p)%10){borrow=1;k++}else borrow=0}return k}
function expanded(n){const out=[];for(let p=10000;p>=1;p/=10){const d=Math.floor(n/p)%10;if(d)out.push(comma(d*p))}return out.join(" + ")}
function makeLengthQuestion(lesson,tier,r,index){
 const id=lesson.id;let prompt,answer,skillTag,explain,validation,options;
 if(id==="c5l1"){
  if(tier===1){const meters=int(r,100,999);answer=meters;prompt=`A path sign shows ${meters} m. How many meters is that?`;validation={kind:"length-read",meters};skillTag="read-meters";options=numberOptions(answer,r)}
  else if(tier===2){if(r()<.5){const km=int(r,2,9);answer=km*1000;prompt=pick(r,[`Change ${km} km into meters.`,`How many meters equal ${km} kilometers?`]);validation={kind:"km-to-m",km};skillTag="convert-km-to-m"}else{const meters=int(r,2,9)*1000;answer=meters/1000;prompt=pick(r,[`Change ${meters} m into kilometers.`,`How many kilometers equal ${meters} meters?`]);validation={kind:"m-to-km",meters};skillTag="convert-m-to-km"}options=numberOptions(answer,r)}
  else if(tier===3){const km=int(r,1,8),meters=int(r,1,9)*100;answer=km*1000+meters;prompt=`A trail is ${km} km and ${meters} m. How many meters altogether?`;validation={kind:"mixed-length",km,meters};skillTag="mixed-km-m-to-meters";options=numberOptions(answer,r)}
  else if(tier===4){const a=int(r,1200,7000),sub=r()<.5,b=int(r,200,Math.min(2500,sub?a:9000-a));answer=sub?a-b:a+b;prompt=`Find the length: ${a} m ${sub?"−":"+"} ${b} m.`;validation={kind:sub?"length-subtract":"length-add",a,b};skillTag=sub?"subtract-lengths":"add-lengths";options=numberOptions(answer,r)}
  else{const km=int(r,1,7),meters=int(r,100,900),extra=int(r,100,900);answer=km*1000+meters+extra;prompt=`Mina walks ${km} km and ${meters} m, then ${extra} m more. How far does he walk in meters?`;validation={kind:"length-word-add",km,meters,extra};skillTag="length-word-problem";options=numberOptions(answer,r)}
  explain="Convert all lengths to the same unit before calculating.";
 }else{
  const names=["Blue","Green","Red","Gold"],routes=[];const count=tier<=2?2:3;
  for(let i=0;i<count;i++){const legs=tier>=3?3:2,parts=[];for(let j=0;j<legs;j++){const km=tier>=3&&r()<.45?int(r,1,3):0,meters=km?int(r,100,900):int(r,300,1900);parts.push({km,meters})}routes.push({name:names[i],parts,total:parts.reduce((s,p)=>s+p.km*1000+p.meters,0)})}
  for(let i=0;i<count;i++)for(let j=i+1;j<count;j++)if(routes[i].total===routes[j].total){routes[j].parts.at(-1).meters+=100;routes[j].total+=100}
  const shortest=[...routes].sort((a,b)=>a.total-b.total)[0],showChoice=tier>=3||r()<.5;
  if(showChoice){answer=shortest.name;prompt=`Route distances are ${routes.map(x=>`${x.name}: ${x.parts.map(p=>p.km?`${p.km} km ${p.meters} m`:`${p.meters} m`).join(" + ")}`).join("; ")}. Which route is shortest?`;validation={kind:"shortest-route",routes:routes.map(x=>({name:x.name,total:x.total}))};skillTag="shortest-route";options=names.slice(0,4)}
  else{const route=routes[0];answer=route.total;prompt=`Find the distance of the ${route.name} route: ${route.parts.map(p=>p.km?`${p.km} km ${p.meters} m`:`${p.meters} m`).join(" + ")}. Give meters.`;validation={kind:"route-distance",parts:route.parts};skillTag="add-route-distances";options=numberOptions(answer,r)}
  explain="Change each part to meters. Add the route, then compare totals.";
 }
 return {id:`${id}-${index}`,lessonId:id,tier,type:"multiple-choice",prompt:{en:prompt,ar:"حوّل الأطوال إلى نفس الوحدة ثم احسب."},data:{index,validation},correctAnswer:answer,options,hints:[{en:"Use 1 kilometer = 1,000 meters.",ar:"استخدم 1 كم = 1,000 م."}],explanation:{en:explain,ar:"حوّل إلى نفس الوحدة ثم اجمع أو قارن."},skillTag};
}
function makeDataQuestion(lesson,tier,r,index){
 const id=lesson.id,cats=["Apples","Books","Cars","Dolls","Fish","Games"];let prompt,answer,skillTag,explain,validation,options,table=null,chart=null;
 const n=()=>int(r,tier===1?1:2,tier<=2?9:tier<=4?18:25);
 if(id==="c6l1"){
  const values=Array.from({length:4},n),labels=cats.slice(0,4);if(tier>=3)table={caption:"Tally totals",rows:labels.map((label,i)=>[label,values[i]])};
  if(tier===1){const count=int(r,1,5),label=pick(r,labels);answer=count;prompt=`The ${label.toLowerCase()} tally row shows ${"|||||".slice(0,count)}. How many marks are there?`;validation={kind:"tally-count",groups:0,extra:count};skillTag="count-tally-marks"}
  else if(tier===2){const val=5*int(r,2,5)+int(r,0,4),label=pick(r,labels);answer=val;prompt=`The ${label.toLowerCase()} tally has ${Math.floor(val/5)} groups of five and ${val%5} extra marks. How many?`;validation={kind:"tally-count",groups:Math.floor(val/5),extra:val%5};skillTag="count-tally-groups"}
  else if(tier===3){const at=int(r,0,3),label=labels[at];answer=values[at];prompt=pick(r,[`Read the tally table. How many chose ${label}?`,`Find the count for ${label} in the tally table.`,`How many ${label} votes are recorded?`,`Look at the ${label} row. What is its total?`,`What number belongs to ${label} in the tally table?`,`Use the tally table to count votes for ${label}.`]);validation={kind:"table-value",values,at};skillTag="read-tally-table"}
  else if(tier===4){let a=int(r,0,3),b=(a+int(r,1,3))%4;if(values[a]===values[b])values[b]++;table.rows=labels.map((label,i)=>[label,values[i]]);answer=Math.abs(values[a]-values[b]);prompt=pick(r,[`In the tally table, what is the difference between ${labels[a]} and ${labels[b]}?`,`How many votes apart are ${labels[a]} and ${labels[b]}?`,`Compare ${labels[a]} and ${labels[b]} in the tally table. What is the difference?`]);validation={kind:"data-difference",values:[values[a],values[b]]};skillTag="compare-tally-totals"}
  else{const at=int(r,0,3),other=(at+int(r,1,3))%4;answer=values[at]+values[other];prompt=pick(r,[`The tally table shows four categories. How many chose ${labels[at]} or ${labels[other]} altogether?`,`Use the tally table. What is the combined count for ${labels[at]} and ${labels[other]}?`]);validation={kind:"table-sum-two",values,indices:[at,other]};skillTag="multi-step-tally-table"}
  explain="Each complete tally bundle stands for five. Count extra marks too.";options=numberOptions(answer,r);
 }else if(id==="c6l23"){
  const scale=tier<=1?1:tier===2?pick(r,[2,5]):pick(r,[1,2,5]),values=Array.from({length:4},()=>int(r,1,8)*scale),labels=cats.slice(0,4);chart={caption:"Class choices",labels,values,scale};
  if(tier<=2){const at=int(r,0,3),label=labels[at];answer=values[at];prompt=pick(r,[`A bar graph uses a scale of ${scale}. What value does the ${label} bar show?`,`Read the ${label} bar on the graph. What is its value?`,`How many does the ${label} bar represent?`,`Use the graph scale. What count is shown for ${label}?`,`Find the value of the ${label} bar. Each step is ${scale}.`,`What number matches the ${label} bar on this graph?`]);validation={kind:"bar-value",values,at,scale};skillTag="read-bar-graph"}
  else if(tier===3){let a=int(r,0,3),b=(a+int(r,1,3))%4;answer=Math.abs(values[a]-values[b]);prompt=pick(r,[`On the bar graph, what is the difference between ${labels[a]} and ${labels[b]}?`,`How many apart are the ${labels[a]} and ${labels[b]} bars?`,`Compare the ${labels[a]} and ${labels[b]} bars. What is the gap?`]);validation={kind:"bar-difference",values,indices:[a,b]};skillTag="compare-bars"}
  else if(tier===4){const at=int(r,0,3),scaleDraw=scale;answer=values[at]/scaleDraw;prompt=`The ${labels[at]} bar shows ${values[at]}. If each step is ${scaleDraw}, how many steps tall is the bar?`;validation={kind:"bar-height",value:values[at],scale:scaleDraw};skillTag="read-bar-steps"}
  else{const a=int(r,0,3),b=(a+int(r,1,3))%4,c=(b+int(r,1,3))%4;answer=Math.abs(values[a]+values[b]-values[c]);prompt=`Find the difference between ${labels[a]} and ${labels[b]} together and ${labels[c]} on the bar graph.`;validation={kind:"bar-multi",values,indices:[a,b,c]};skillTag="multi-step-bar-graph"}
  explain="Read the category and scale, then compare the bar values.";options=numberOptions(answer,r);
 }else{
  const values=Array.from({length:4},n),labels=cats.slice(0,4);table={caption:"Survey results",rows:labels.map((label,i)=>[label,values[i]])};
  if(tier===1||tier===2){const at=int(r,0,3),label=labels[at];answer=values[at];prompt=pick(r,[`Read the table. What is the count for ${label}?`,`Find the number recorded for ${label}.`,`How many ${label} are listed in the table?`,`Look at the ${label} row. What is its count?`,`Use the table to find ${label}'s total.`,`Which count belongs to ${label}?`]);validation={kind:"table-value",values,at};skillTag="read-data-table"}
  else if(tier<=4){let a=int(r,0,3),b=(a+int(r,1,3))%4;answer=Math.abs(values[a]-values[b]);prompt=pick(r,[`Use the table. What is the difference between ${labels[a]} and ${labels[b]}?`,`How many apart are ${labels[a]} and ${labels[b]}?`,`Compare ${labels[a]} with ${labels[b]}. Find the difference.`]);validation={kind:"data-difference",values:[values[a],values[b]]};skillTag="compare-table-values"}
  else{const a=int(r,0,3),b=(a+int(r,1,3))%4,c=(b+int(r,1,3))%4;answer=Math.abs(values[a]+values[b]-values[c]);prompt=pick(r,[`Use the table to find the difference between ${labels[a]} and ${labels[b]} together and ${labels[c]}.`,`Compare the combined ${labels[a]} and ${labels[b]} count with ${labels[c]}. What is the difference?`]);validation={kind:"table-multi",values,indices:[a,b,c]};skillTag="multi-step-table"}
  explain="Read the headings first. Match each number to its row.";options=numberOptions(answer,r);
 }
 return {id:`${id}-${index}`,lessonId:id,tier,type:"multiple-choice",prompt:{en:prompt,ar:"اقرأ العنوان والقيمة ثم احسب."},data:{index,validation,...(table?{table}:{}),...(chart?{chart}:{})},correctAnswer:answer,options,hints:[{en:"Check the labels before counting.",ar:"راجع العناوين قبل العد."}],explanation:{en:explain,ar:"اربط كل قيمة بالفئة الصحيحة."},skillTag};
}
function makeNumberQuestion(lesson,tier,r,index){
 const id=lesson.id;let prompt,answer,skillTag,explain,validation,options;
 if(id==="c4l1"){
  let a,b,k;for(let i=0;i<5000;i++){const digits=tier>=4?4:3;a=int(r,10**(digits-1),10**digits-1);b=int(r,10**(digits-1),10**digits-1);k=carryCount(a,b);if(tier===1?k===0:tier===2?k===1:tier===3?k>=2:tier===4?k>=2:k>=1)break}answer=a+b;prompt=tier===5?`A library has ${comma(a)} storybooks. It gets ${comma(b)} more. How many now?`:`Find the sum: ${comma(a)} + ${comma(b)}.`;skillTag=k===0?"addition-no-carry":k===1?"addition-one-carry":"addition-multiple-carries";validation={kind:"add",a,b};explain="Add ones, tens, then hundreds. Regroup when needed.";options=numberOptions(answer,r);
 }else if(id==="c4l23"){
  let a,b,k;for(let i=0;i<5000;i++){if(tier===5){a=pick(r,[4000,5000,6000,7000,8000]);b=int(r,1000,a-1)}else{const digits=tier===4?4:3;a=int(r,10**(digits-1),10**digits-1);b=int(r,10**(digits-1),a-1)}k=borrowCount(a,b);const across=tier===5&&String(a).slice(1).includes("0")&&k>0;if(tier===1?k===0:tier===2?k===1:tier===3?k>=2:tier===4?k>0:across)break}answer=a-b;prompt=tier===5?`Subtract ${comma(b)} from ${comma(a)}. Regroup across zero when needed.`:`Find the difference: ${comma(a)} − ${comma(b)}.`;skillTag=k===0?"subtraction-no-borrow":k===1?"subtraction-one-borrow":"subtraction-multiple-borrows";validation={kind:"subtract",a,b};explain="Subtract by place value. Trade one ten for ten ones when needed.";options=numberOptions(answer,r);
 }else if(id==="c4l4"){
  const a=int(r,tier<3?100:300,tier<3?999:5000),b=int(r,20,Math.min(a,999)),sub=pick(r,[true,false]),extra=tier===5?int(r,10,80):0;answer=tier===5?a+b-extra:sub?a-b:a+b;prompt=tier===5?`${a} books are ready. ${b} more arrive. Then ${extra} are borrowed. How many stay?`:sub?`There are ${a} books. ${b} are borrowed. How many remain?`:`A team scores ${a} points, then ${b} more. How many points?`;skillTag=tier===5?"two-step-word-problem":"addition-subtraction-word-problem";validation=tier===5?{kind:"two-step",a,b,extra}:{kind:sub?"subtract":"add",a,b};explain=tier===5?`Add ${a} and ${b}, then subtract ${extra}.`:"Write a math sentence, then calculate.";options=numberOptions(answer,r);
 }else if(id==="c7l1"||id==="c7l2"){
  const sub=id==="c7l2";let a,b;if(tier===1){a=(sub?2+Math.floor(r()*8):1+Math.floor(r()*8))*10;b=(sub?1+Math.floor(r()*8):1+Math.floor(r()*8))*10;if(sub&&b>=a)b=a-10}else{a=sub?int(r,50,999):int(r,20,tier===2?99:999);b=sub?int(r,10,a):int(r,10,Math.min(a,tier===2?90:500))}answer=sub?a-b:a+b;prompt=`What is ${a} ${sub?"−":"+"} ${b}? Try a quick mental strategy.`;skillTag=sub?"mental-subtraction":"mental-addition";validation={kind:sub?"subtract":"add",a,b};explain=sub?"Count back or break the number apart.":"Break hundreds, tens, and ones into easy parts.";options=numberOptions(answer,r);
 }else if(id==="c10l1"){
  const templates=[(a,b)=>`What is ${a} × ${b}?`,(a,b)=>`Find the product of ${a} and ${b}.`,(a,b)=>`${a} groups of ${b}: how many altogether?`,(a,b)=>`Complete: ${a} × ${b} = __.`,(a,b)=>`Calculate ${a} times ${b}.`];let a,b,kind;
  if(tier===1){a=int(r,1,9);b=10;kind="multiply-tens"}
  else if(tier===2){a=int(r,2,9);b=pick(r,[20,30]);kind="multiply-tens"}
  else if(tier===3){a=int(r,2,9);b=int(r,4,9)*10;kind="multiply-tens"}
  else if(tier===4){a=int(r,2,9);b=int(r,1,9)*100;kind="multiply-tens"}
  else if(r()<.5){a=int(r,2,9);b=pick(r,[20,30,40,50,60,70,80,90,200,300,400,500]);kind="multiply-tens"}
  else{a=int(r,2,9);b=pick(r,[20,30,40,50,60,70,80,90,200,300,400,500]);kind="missing-multiply-tens"}
  if(kind==="multiply-tens"&&tier===5&&r()<.35){answer=a*b;prompt=pick(r,[`${a} boxes hold ${b} pencils each. How many pencils?`,`A player scores ${a} times ${b} points. What is the total?`,`There are ${a} teams with ${b} seats each. How many seats?`]);validation={kind:"multiply-tens",a,b};skillTag="multiply-tens-word-problem"}
  else if(kind==="missing-multiply-tens"){answer=a;prompt=`__ × ${b} = ${a*b}. Find the missing number.`;validation={kind:"missing-multiply-tens",product:a*b,factor:b};skillTag="missing-factor-tens-hundreds"}
  else{answer=a*b;prompt=pick(r,templates)(a,b);validation={kind:"multiply-tens",a,b};skillTag=b%100===0?"multiply-by-hundreds":"multiply-by-tens"}
  explain=`Use ${a} × ${b%100===0?b/100:b/10} as a basic fact, then place the zeros.`;options=numberOptions(answer,r);
 }else if(id==="c10l23"){
  let a,b,carryTotal=0;for(let tries=0;tries<5000;tries++){
   if(tier<=3){const tens=int(r,1,8),ones=int(r,0,9);a=tens*10+ones;b=int(r,2,9)}
   else{const hundreds=int(r,1,9),tens=int(r,0,9),ones=int(r,0,9);a=hundreds*100+tens*10+ones;b=int(r,2,9)}
   let c=0,count=0;for(const digit of (tier<=3?[a%10,Math.floor(a/10)%10]:[a%10,Math.floor(a/10)%10,Math.floor(a/100)%10])){const raw=digit*b+c;c=Math.floor(raw/10);if(c)count++}carryTotal=count;
   const ok=tier===1?count===0:tier===2?count===1:tier===3?count>=2:tier===4?count===1:count>=2;
   if(ok&&(tier!==5||Math.floor(a/10)%10===0))break;
  }
  answer=a*b;const word=tier===5&&r()<.35;prompt=word?`${a} packs have ${b} cards each. How many cards altogether?`:`Use vertical multiplication to find ${comma(a)} × ${b}.`;validation={kind:"vertical-multiply",value:a,factor:b,carries:carryTotal};skillTag=tier<=3?`two-digit-multiplication-${carryTotal}-carries`:`three-digit-multiplication-${carryTotal}-carries`;explain="Multiply from right to left. Write each ones digit and carry tens to the next place.";options=numberOptions(answer,r);
 }else if(id==="c10l45"){
  let a,b,c;const order=pick(r,[0,1,2]);
  if(tier===1){a=int(r,2,5);b=int(r,2,5);c=int(r,2,5);answer=a*b*c;prompt=`Multiply ${a} × ${b} × ${c}.`;validation={kind:"triple-product",factors:[a,b,c]};skillTag="multiply-three-small-factors"}
  else if(tier===2){a=int(r,2,9);b=10;c=int(r,2,5);answer=a*b*c;prompt=`Find ${a} × ${b} × ${c}.`;validation={kind:"triple-product",factors:[a,b,c]};skillTag="multiply-three-with-ten"}
  else if(tier===3){a=int(r,2,9);b=int(r,2,9);c=pick(r,[2,5,10]);answer=a*b*c;prompt=`Find the product of ${a} × ${b} × ${c}. Try multiplying an easy pair first.`;validation={kind:"triple-product",factors:[a,b,c],order};skillTag="choose-easy-multiplication-order"}
  else if(tier===4){a=int(r,2,9);b=int(r,3,8);c=int(r,4,12);answer=a*b*c;prompt=pick(r,[`${a} boxes have ${b} bags each. Each bag has ${c} beads. How many beads?`,`There are ${a} rows with ${b} chairs each. Each chair has ${c} stickers. How many stickers?`]);validation={kind:"word-product",factors:[a,b,c]};skillTag="multiplication-word-problem"}
  else{a=int(r,2,8);b=int(r,3,9);c=int(r,2,5);const d=int(r,5,20);answer=a*b*c+d;prompt=`${a} teams each have ${b} packs of ${c} cards. Then they get ${d} extra cards. How many cards altogether?`;validation={kind:"two-step-product",factors:[a,b,c],extra:d};skillTag="two-step-multiplication-word-problem"}
  explain=tier===3?"Try multiplying the pair that makes a friendly fact first.":tier===5?"Multiply the three factors, then add the extra amount.":"Multiply two factors, then multiply by the third.";options=numberOptions(answer,r);
 }else if(id==="c9l1"){
  const n=int(r,tier===1?1000:tier===2?10000:10000,tier===1?9999:tier===2?90000:99999);answer=n;prompt=`Read this number and choose its value: ${comma(n)}.`;skillTag=tier<3?"read-and-write-big-numbers":"five-digit-place-value";validation={kind:"identity",value:n};explain="Read each digit by its place, from left to right.";options=numberOptions(answer,r);
 }else if(id==="c9l2"){
  const n=int(r,tier<3?1000:10000,tier===1?9999:99999);answer=expanded(n);prompt=`Choose the expanded form of ${comma(n)}.`;skillTag="expanded-form";validation={kind:"expanded",value:n};explain=`Split ${comma(n)} into its place-value parts.`;options=[...new Set([answer,expanded(n+10),expanded(Math.max(1000,n-100)),expanded(n+1000),expanded(Math.max(1000,n-1))])].slice(0,4).sort(()=>r()-.5);
 }else if(id==="c9l3"){
  let a,b;if(tier===1){a=int(r,1000,9999);b=int(r,10000,99999)}else if(tier===2){a=int(r,10000,49999);b=int(r,50000,99999)}else{a=int(r,10000,99999);do{b=int(r,10000,99999)}while(a===b)}const smaller=tier>=4&&r()<.35;answer=smaller?Math.min(a,b):Math.max(a,b);prompt=`Which number is ${smaller?"smaller":"larger"}: ${comma(a)} or ${comma(b)}?`;skillTag="compare-big-numbers";validation={kind:smaller?"min":"max",values:[a,b]};explain="Compare digits from the left. The first different place decides.";options=numberOptions(answer,r);
 }else{
  const op=tier===1?"×10":tier===2?"×100":tier===3?"÷10":pick(r,["×10","×100","÷10","÷100"]);let n;if(op==="×10")n=int(r,1,tier===1?9:9999);else if(op==="×100")n=int(r,1,999);else if(op==="÷10")n=int(r,1,9999)*10;else n=int(r,1,999)*100;
  if(tier===5&&r()<.4){const factor=Number(op.slice(1));answer=n/factor;prompt=`__ × ${factor} = ${n}. Find the missing number.`;validation={kind:"missing-multiply",product:n,factor};skillTag="missing-factor-ten"}else{answer=op.includes("×")?n*Number(op.slice(1)):n/Number(op.slice(1));const factor=Number(op.slice(1));prompt=tier===1?pick(r,[`What is ${n} ${op}?`,`Complete: ${n} × 10 = __.`,`Ten times ${n} equals __. What is the product?`,`Write the product of ${n} and 10.`,`How many are in ${n} groups of 10?`]):`What is ${comma(n)} ${op}?`;validation={kind:op.includes("×")?"multiply-place":"divide-place",value:n,factor};skillTag="place-value-shift"}explain="Use place value. Moving one place changes the value by 10.";options=numberOptions(answer,r);
 }
 return {id:`${id}-${index}`,lessonId:id,tier,type:"multiple-choice",prompt:{en:prompt,ar:"استخدم القيمة المكانية أو خطوات الجمع والطرح."},data:{index,validation},correctAnswer:answer,options,hints:[{en:"Work one place-value column at a time.",ar:"اعمل خانة واحدة في كل مرة."}],explanation:{en:explain,ar:"ارسم الخانات ثم احسب بهدوء."},skillTag};
}
export function makeQuestion(lesson, tier, r, index) {
  const id = lesson.id;
  if(id.startsWith("c2"))return makeTimeQuestion(lesson,tier,r,index);
  if(id.startsWith("c3")||id.startsWith("c8"))return makeDivisionQuestion(lesson,tier,r,index);
  if(id.startsWith("c5"))return makeLengthQuestion(lesson,tier,r,index);
  if(id.startsWith("c6"))return makeDataQuestion(lesson,tier,r,index);
  if(id.startsWith("c4")||id.startsWith("c7")||id.startsWith("c9")||id.startsWith("c10"))return makeNumberQuestion(lesson,tier,r,index);
  let a, b, c, answer, prompt, skillTag, explain, variant;
  if (id === "u00") {
    const factors = tier === 1 ? [2,5,10] : tier === 2 ? [3,4] : tier === 3 ? [6,9] : [2,3,4,5,6,7,8,9,10];
    a = pick(r, factors); b = int(r, 2, 10);
    if (tier >= 4 && r() < .38) { answer = a; prompt = `__ × ${b} = ${a*b}. What is missing?`; skillTag = "missing-factor"; }
    else { answer = a*b; variant = Math.floor(r()*3); prompt = variant === 0 ? `${a} groups have ${b} toys each. How many toys?` : variant === 1 ? `What is ${a} × ${b}?` : `Which total matches ${a} groups of ${b}?`; skillTag = "multiplication-facts"; }
    explain = `${a} groups of ${b} make ${a*b}.`;
  } else if (id === "c1l1") {
    a = int(r, 2, 9); b = int(r, 2, 9); const op = pick(r, ["swap", "plus", "minus"]);
    if (op === "swap") { answer = a*b; prompt = `${a} × ${b} = __ × ${a}. What number completes it?`; skillTag = "commutative-property"; explain = `Swapping factors keeps the product the same: ${a} × ${b} = ${b} × ${a}.`; }
    else { const known = a*b; answer = op === "plus" ? known+a : known-a; prompt = `${a} × ${b} = ${known}. What is ${a} × ${op === "plus" ? b+1 : b-1}?`; skillTag = "near-facts"; explain = `Changing one factor by 1 changes the product by ${a}.`; }
  } else if (id === "c1l2") {
    a = int(r, 2, 9); b = int(r, 2, 9); const type = pick(r, ["double", "zero", "one", "distribute"]);
    if (type === "zero") { answer = 0; prompt = `${a} × 0 = __. Choose the product.`; skillTag = "zero-property"; explain = `Zero groups contain zero objects.`; }
    else if (type === "one") { answer = a; prompt = `${a} × 1 = __. Choose the product.`; skillTag = "one-property"; explain = `One group of ${a} has ${a} objects.`; }
    else if (type === "double") { answer = a*b*2; prompt = `${a} × ${b} = ${a*b}. What is ${a} × ${b*2}?`; skillTag = "double-facts"; explain = `Twice as many equal groups means twice the product.`; }
    else { const x = Math.max(2, b-1); answer = a*x+a; prompt = `${a} × (${x} + 1) = __. Use a known fact.`; skillTag = "distributive-thinking"; explain = `${a} × ${x} plus one more group of ${a} makes ${answer}.`; }
  } else if (id === "c1l34") {
    a = tier < 3 ? int(r, 1, 9) : int(r, 10, 99); const m = pick(r, tier < 4 ? [0,1,10] : [0,1,10]);
    if (m === 10) { answer = a*10; prompt = `What is ${a} × 10?`; skillTag = "multiply-by-ten"; explain = `Multiplying by 10 moves each digit one place left. ${a} becomes ${answer}.`; }
    else { answer = a*m; prompt = `What is ${a} × ${m}?`; skillTag = m===0 ? "zero-property" : "one-property"; explain = `Any number times ${m} is ${answer}.`; }
  } else {
    const f = tier===1 ? pick(r,[2,5,10]) : tier===2 ? pick(r,[3,4]) : tier===3 ? pick(r,[6,9]) : int(r,2,9);
    const other = int(r,2,10); const leftMissing = r() < .5; answer = leftMissing ? f : other;
    prompt = leftMissing ? `__ × ${other} = ${f*other}. What is missing?` : `${f} × __ = ${f*other}. What is missing?`;
    skillTag = "missing-factor"; explain = `${f*other} split into groups of ${other} gives ${f}.`;
  }
  const choices = new Set([answer]);
  const deltas = [-10,-8,-5,-3,-2,-1,1,2,3,5,8,10];
  while (choices.size < 4) { const d = pick(r, deltas); const n = answer + d; if (n >= 0) choices.add(n); }
  const options = [...choices].sort(() => r()-.5);
  return {
    id: `${id}-${index}`, lessonId: id, tier, type: index%5===4 ? "complete" : "multiple-choice",
    prompt: { en: prompt, ar: "فكّر في الخطوات، ثم اختر الإجابة." }, data: { index }, correctAnswer: answer,
    options, hints: [{ en: "Try a fact you already know.", ar: "استخدم حقيقة تعرفها." }],
    explanation: { en: explain, ar: "ارسم المجموعات أو فكّر في جدول الضرب." }, skillTag
  };
}

export function buildSet(lesson, kind, attempt = 0) {
  const count = kind === "quiz" ? 20 : 100;
  const seed = `${lesson.id}:${kind}:${attempt}`;
  const used = new Set(); let index = 0; const out = [];
  while (out.length < count) {
    const tier = kind === "quiz" ? (out.length < 6 ? 3 : out.length < 13 ? 4 : 5) : lesson.id.startsWith("c2")?(out.length<30?1:out.length<60?2:out.length<80?3:out.length<90?4:5):Math.floor(out.length / 20)+1;
    const r = rngFor(`${seed}:${index++}`); const q = makeQuestion(lesson,tier,r,out.length);
    const stem = `${q.tier}|${q.prompt.en}`;
    if (used.has(stem)) continue;
    used.add(stem); out.push(q);
    if (index > count*100) throw new Error(`Could not create unique questions for ${lesson.id}`);
  }
  return out;
}




