import { buildSet, rngFor } from "../src/engine/generator.js";
import { lessons } from "../src/lessons/index.js";
import { makeTimeLearnTask } from "../src/lessons/time-tasks.js";
import { makeDivisionLearnTask } from "../src/lessons/division-tasks.js";
import { makeNumberLearnTask } from "../src/lessons/number-tasks.js";
import { makeLengthLearnTask, makeDataLearnTask } from "../src/lessons/measurement-tasks.js";

function assert(ok, message) { if (!ok) throw new Error(message); }
function assertPromptAnswerType(lessonId,prompt,answer,options,where){
  const p=prompt.toLowerCase(),numeric=typeof answer==="number"&&Number.isFinite(answer);
  const pairChoice=/\bwhich (?:easy )?pair\b/.test(p)&&!/then find (?:the )?product|calculate (?:the )?product|find (?:the )?product/.test(p);
  if(pairChoice)assert(!numeric&&options.some(option=>typeof option!=="number"),`${lessonId} ${where}: asks for a factor pair but offers a numeric answer: ${prompt}`);
  if(/\bwhich column\b/.test(p))assert(!numeric&&options.some(option=>typeof option!=="number"),`${lessonId} ${where}: asks for a column but offers a numeric answer: ${prompt}`);
  if(/\b(?:find|what is) the product\b/.test(p))assert(numeric,`${lessonId} ${where}: asks for a product but answer is not numeric: ${prompt}`);
  if(/\bwhich route is shortest\b/.test(p))assert(typeof answer==="string",`${lessonId} ${where}: asks for a route but answer is not a route label: ${prompt}`);
  if(/\bwhich number is (?:larger|smaller)\b/.test(p))assert(numeric,`${lessonId} ${where}: asks for a number but answer is not numeric: ${prompt}`);
}
function independentlyCheck(q) {
  const v=q.data?.validation;
  if(v){
    if(v.kind==="clock-read")return fmtTime(v.minutes,false);
    if(v.kind==="clock-shift")return fmtTime(v.start+v.delta*v.direction,v.withMeridian);
    if(v.kind==="elapsed")return v.end-v.start;
    if(v.kind==="clock-end")return fmtTime(v.start+v.duration,false);
    if(v.kind==="divide")return v.value/v.by;
    if(v.kind==="hours-minutes")return `${Math.floor(v.value/60)} h ${v.value%60} min`;
    if(v.kind==="compare")return v.first>v.second?`${v.first} min`:v.first<v.second?`${Math.floor(v.second/60)} h ${v.second%60} min`:"Both are equal";
    if(v.kind==="hours-to-minutes")return v.hours*60+v.minutes;
    if(v.kind==="division-exact")return v.dividend/v.divisor;
    if(v.kind==="compare-division")return v.larger/v.smaller;
    if(v.kind==="division-remainder")return `${Math.floor(v.dividend/v.divisor)} R ${v.dividend%v.divisor}`;
    if(v.kind==="division-check")return v.quotient*v.divisor+v.remainder===v.dividend&&v.remainder<v.divisor?"Yes":"No";
    if(v.kind==="division-quotient")return Math.floor(v.dividend/v.divisor);
    if(v.kind==="groups"){const q=Math.floor(v.items/v.capacity),r=v.items%v.capacity;return v.ask==="full"?q:v.ask==="left"?r:q+(r?1:0)}
    if(v.kind==="groups-product"){const total=v.teams*v.perTeam,q=Math.floor(total/v.capacity),r=total%v.capacity;return v.ask==="left"?r:q+(r?1:0)}
    if(v.kind==="add")return v.a+v.b;
    if(v.kind==="subtract")return v.a-v.b;
    if(v.kind==="two-step")return v.a+v.b-v.extra;
    if(v.kind==="identity")return v.value;
    if(v.kind==="expanded")return expanded(v.value);
    if(v.kind==="min")return Math.min(...v.values);
    if(v.kind==="max")return Math.max(...v.values);
    if(v.kind==="multiply")return v.value*v.factor;
    if(v.kind==="multiply-place")return v.value*v.factor;
    if(v.kind==="divide-place")return v.value/v.factor;
    if(v.kind==="divide")return v.value/v.factor;
    if(v.kind==="missing-multiply")return v.product/v.factor;
    if(v.kind==="multiply-tens")return v.a*v.b;
    if(v.kind==="missing-multiply-tens")return v.product/v.factor;
    if(v.kind==="vertical-multiply")return v.value*v.factor;
    if(v.kind==="triple-product"||v.kind==="word-product")return v.factors.reduce((a,b)=>a*b,1);
    if(v.kind==="two-step-product")return v.factors.reduce((a,b)=>a*b,1)+v.extra;
    if(v.kind==="length-read")return v.meters;
    if(v.kind==="km-to-m")return v.km*1000;
    if(v.kind==="m-to-km")return v.meters/1000;
    if(v.kind==="mixed-length")return v.km*1000+v.meters;
    if(v.kind==="length-add")return v.a+v.b;
    if(v.kind==="length-subtract")return v.a-v.b;
    if(v.kind==="length-word-add")return v.km*1000+v.meters+v.extra;
    if(v.kind==="shortest-route")return [...v.routes].sort((a,b)=>a.total-b.total)[0].name;
    if(v.kind==="route-distance")return v.parts.reduce((s,p)=>s+p.km*1000+p.meters,0);
    if(v.kind==="tally-count")return v.groups*5+v.extra;
    if(v.kind==="table-value"||v.kind==="bar-value")return v.values[v.at];
    if(v.kind==="data-difference")return Math.abs(v.values[0]-v.values[1]);
    if(v.kind==="table-sum-two")return v.values[v.indices[0]]+v.values[v.indices[1]];
    if(v.kind==="bar-difference")return Math.abs(v.values[v.indices[0]]-v.values[v.indices[1]]);
    if(v.kind==="bar-height")return v.value/v.scale;
    if(v.kind==="bar-multi"||v.kind==="table-multi")return Math.abs(v.values[v.indices[0]]+v.values[v.indices[1]]-v.values[v.indices[2]]);
  }
  const prompt = q.prompt.en;
  let m = prompt.match(/(\d+) groups have (\d+) toys/);
  if (m) return Number(m[1])*Number(m[2]);
  m = prompt.match(/(\d+) groups of (\d+)/);
  if (m) return Number(m[1])*Number(m[2]);
  m = prompt.match(/(\d+) × \((\d+) \+ 1\)/);
  if (m) return Number(m[1])*(Number(m[2])+1);
  m = prompt.match(/__ × (\d+) = (\d+)/);
  if (m) return Number(m[2]) / Number(m[1]);
  m = prompt.match(/(\d+) × __ = (\d+)/);
  if (m) return Number(m[2]) / Number(m[1]);
  m = prompt.match(/(\d+) × (\d+) = __ × (\d+)/);
  if (m) return Number(m[1]) * Number(m[2]);
  m = [...prompt.matchAll(/(\d+) × (\d+)/g)].at(-1);
  if (m) {
    if (q.lessonId === "c1l1" && prompt.includes("What is")) {
      const given = prompt.match(/(\d+) × (\d+) = (\d+)\. What is/);
      if (given) { const changed=Number(m[2]); return Number(given[3])+(changed-Number(given[2]))*Number(given[1]); }
    }
    return Number(m[1]) * Number(m[2]);
  }
  const z = prompt.match(/(\d+) × 0/); if (z) return 0;
  const o = prompt.match(/(\d+) × 1/); if (o) return Number(o[1]);
  const t = prompt.match(/(\d+) × 10/); if (t) return Number(t[1])*10;
  const n = prompt.match(/(\d+) × (\d+)/); if (n) return Number(n[1])*Number(n[2]);
  throw new Error(`No independent answer rule for ${prompt}`);
}
function fmtTime(minutes,meridian){const t=((minutes%(meridian?1440:720))+(meridian?1440:720))%(meridian?1440:720),h=Math.floor(t/60),m=t%60;return `${h%12||12}:${String(m).padStart(2,"0")}${meridian?(t>=720?" PM":" AM"):""}`}
function expanded(n){const parts=[];for(let p=10000;p>=1;p/=10){const d=Math.floor(n/p)%10;if(d)parts.push(String(d*p).replace(/\B(?=(\d{3})+(?!\d))/g,","))}return parts.join(" + ")}
function carries(a,b){let carry=0,count=0;for(let p=1;p<=10000;p*=10){carry=Math.floor(a/p)%10+Math.floor(b/p)%10+carry>=10?1:0;if(carry)count++}return count}
function borrows(a,b){let borrow=0,count=0;for(let p=1;p<=10000;p*=10){if(Math.floor(a/p)%10-borrow<Math.floor(b/p)%10){borrow=1;count++}else borrow=0}return count}
const rows=[];
for (const lesson of lessons) {
  for(let step=0;step<(lesson.learnSteps||lesson.topics.length);step++){
    const task=lesson.category==="time"?makeTimeLearnTask(lesson,step):lesson.category==="division"?makeDivisionLearnTask(lesson,step):lesson.category==="number"?makeNumberLearnTask(lesson,step):lesson.category==="length"?makeLengthLearnTask(lesson,step):lesson.category==="data"?makeDataLearnTask(lesson,step):null;
    const fallbackN=step+2,fallbackM=step%3+2,prompt=task?.prompt||`Try it: ${fallbackN} groups of ${fallbackM} make…`,answer=task?.answer??fallbackN*fallbackM,options=task?.options??[answer,answer+1,Math.max(0,answer-1),answer+fallbackM];
    assert(options.includes(answer),`${lesson.id}: learn task answer missing`);assert(new Set(options).size===options.length,`${lesson.id}: duplicate learn options`);assertPromptAnswerType(lesson.id,prompt,answer,options,`learn step ${step+1}`);
    if(lesson.id==="c6l4")assert(task.visual.includes('<table class="data-table" dir="ltr">')&&task.visual.includes("<th scope=\"col\">Category</th><th scope=\"col\">Count</th>"),`${lesson.id}: Learn data table is missing its accessible Category/Count columns`);
  }
  for (let seed=0; seed<50; seed++) {
    for (const kind of ["practice","quiz"]) {
      const set = buildSet(lesson,kind,seed);
      assert(set.length===(kind==="practice"?100:20),`${lesson.id} ${kind}: wrong size`);
      const stems = new Set(set.map(q=>`${q.tier}|${q.prompt.en}`));
      assert(stems.size===set.length,`${lesson.id} ${kind}: duplicate stems`);
      set.forEach((q,i)=>{
      const expectedTier = kind==="quiz"?(i<6?3:i<13?4:5):lesson.id.startsWith("c2")?(i<30?1:i<60?2:i<80?3:i<90?4:5):Math.floor(i/20)+1;
        assert(q.tier===expectedTier,`${lesson.id}: tier order`);
        assert(q.skillTag && q.prompt.en && q.prompt.ar && q.explanation.en && q.explanation.ar,`${lesson.id}: missing metadata`);
        assert(independentlyCheck(q)===q.correctAnswer,`${lesson.id}: answer mismatch: ${q.prompt.en} => ${q.correctAnswer} expected ${independentlyCheck(q)}`);
        assertPromptAnswerType(lesson.id,q.prompt.en,q.correctAnswer,q.options,`${kind} seed ${seed}`);
        assert(new Set(q.options).size===4 && q.options.includes(q.correctAnswer),`${lesson.id}: bad MCQ options`);
        if(q.data?.validation?.start!==undefined)assert(q.data.validation.start>=0&&q.data.validation.start<1440,`${lesson.id}: clock value outside one day`);
        if(q.data?.validation?.divisor!==undefined)assert(q.data.validation.divisor>0,`${lesson.id}: division by zero generated`);
        if(q.data?.validation?.kind==="division-remainder")assert(q.data.validation.dividend%q.data.validation.divisor<q.data.validation.divisor,`${lesson.id}: remainder is not smaller than divisor`);
        if(["subtract","two-step"].includes(q.data?.validation?.kind))assert(q.correctAnswer>=0,`${lesson.id}: negative subtraction result`);
        if(lesson.id==="c4l1"){const {a,b}=q.data.validation,n=carries(a,b);assert(q.tier===1?n===0:q.tier===2?n===1:q.tier===3?n>=2:q.tier===4?a>=1000&&n>=2:a>=1000&&n>=1,`${lesson.id}: carry tier/range mismatch`)}
        if(lesson.id==="c4l23"){const {a,b}=q.data.validation,n=borrows(a,b);assert(q.tier===1?n===0:q.tier===2?n===1:q.tier===3?n>=2:q.tier===4?a>=1000&&n>0:a>=4000&&String(a).slice(1).includes("0")&&n>0,`${lesson.id}: borrow tier/range mismatch`)}
        if(lesson.id==="c9l1"){const n=q.data.validation.value;assert(q.tier===1?n>=1000&&n<=9999:q.tier===2?n>=10000&&n<=90000:n>=10000&&n<=99999,`${lesson.id}: number range mismatch`)}
        if((lesson.id==="c7l1"||lesson.id==="c7l2")&&q.tier===1)assert(q.data.validation.a%10===0&&q.data.validation.b%10===0,`${lesson.id}: easy tier should use tens`);
        if(lesson.id==="c9l4"&&q.data.validation.kind==="divide-place")assert(q.data.validation.value%q.data.validation.factor===0,`${lesson.id}: division produced a fractional result`);
        if(lesson.id==="c10l1"){
          const v=q.data.validation;
          if(v.kind==="multiply-tens")assert(v.b%10===0&&[10,20,30,40,50,60,70,80,90,100,200,300,400,500,600,700,800,900].includes(v.b),`${lesson.id}: multiplier is outside the tens/hundreds range`);
          if(q.tier===1)assert(v.kind==="multiply-tens"&&v.b===10,`${lesson.id}: tier 1 should multiply by 10`);
          if(q.tier===2&&v.kind==="multiply-tens")assert([20,30].includes(v.b),`${lesson.id}: tier 2 should use 20 or 30`);
        }
        if(lesson.id==="c10l23"){
          const {value,factor,carries:n}=q.data.validation;
          assert(value>=(q.tier<=3?10:100)&&value<=(q.tier<=3?99:999),`${lesson.id}: digit range mismatch`);
          assert(q.tier===1?n===0:q.tier===2?n===1:q.tier===3?n>=2:q.tier===4?n===1:n>=2,`${lesson.id}: carrying tier mismatch`);
          if(q.tier===5&&!q.prompt.en.includes("packs"))assert(Math.floor(value/10)%10===0,`${lesson.id}: hard written multiplication should include a middle zero`);
          assert(factor>=2&&factor<=9,`${lesson.id}: multiplier out of range`);
        }
        if(lesson.id==="c5l1"&&q.data.validation.kind==="mixed-length")assert(q.data.validation.meters<1000,`${lesson.id}: mixed meters part must be below 1,000`);
        if(lesson.id==="c5l2"&&q.data.validation.kind==="shortest-route")assert(new Set(q.data.validation.routes.map(x=>x.total)).size===q.data.validation.routes.length,`${lesson.id}: routes have tied distances`);
        if(lesson.id.startsWith("c6")&&q.data.validation.kind==="bar-height")assert(Number.isInteger(q.correctAnswer),`${lesson.id}: bar height must be a whole number of steps`);
        if(lesson.id==="c6l4")assert(q.data.table?.rows?.length===4&&q.data.table.rows.every(row=>row.length===2),`${lesson.id}: generated table data is not two columns`);
      });
    }
  }
  rows.push(`${lesson.id}\t50 seeds × 120 questions\tPASS`);
}
console.log(`Self-test passed for ${lessons.length} lessons across 50 seeded attempts.`);
console.log(rows.join("\n"));

