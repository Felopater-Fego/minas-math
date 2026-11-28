const pick=(list,i)=>list[i%list.length];
const clockText=total=>{const t=((total%720)+720)%720,h=Math.floor(t/60),m=t%60;return `${h||12}:${String(m).padStart(2,"0")}`};
const clockFace=(time)=>{const [h,m]=time.split(":").map(Number),hour=((h%12)*30+m*.5),minute=m*6;return `<div class="clock-face lesson-clock" aria-label="Clock showing ${time}"><span>12</span><span>3</span><span>6</span><span>9</span><i style="transform:rotate(${hour}deg)"></i><b style="transform:rotate(${minute}deg)"></b></div><div class="clock-labels">5 · 10 · 15 · 20 · 25 · 30 · 35 · 40 · 45 · 50 · 55 · 60</div>`};
export function makeTimeLearnTask(lesson,index){
  let prompt,arPrompt,answer,options,visual;
  if(lesson.id==="c2l1"){
    const start=pick([120,150,195,225,330,465,705,675,55,690,710,660],index),move=pick([0,30,15,45,60,30,25,-25,20,35,-20,45],index);
    answer=clockText(start+move);prompt=move===0?`Read the clock. What time is it?`:`It is ${clockText(start)}. What time is ${Math.abs(move)} minutes ${move>0?"after":"before"}?`;arPrompt=move===0?"اقرأ الساعة. كام الوقت؟":"الوقت كام بعد أو قبل هذه الدقائق؟";visual=clockFace(clockText(start))+`<div class="day-strip"><span class="${start<720?"active":""}">Morning · صباحًا</span><span class="${start>=720?"active":""}">Afternoon / Evening · مساءً</span></div>`;options=[answer,clockText(start+move+5),clockText(start+move-5),clockText(start+move+60)];
  }else if(lesson.id==="c2l2"){
    const start=pick([145,185,220,355,415,490,520,635,680,245,570,700],index),duration=pick([30,45,65,70,55,85,35,50,75,40,95,60],index);answer=duration;prompt=`A timer starts at ${clockText(start)} and ends at ${clockText(start+duration)}. How many minutes passed?`;arPrompt="عدّ القفزات من البداية للنهاية.";visual=`<div class="number-line"><span>${clockText(start)}</span><i></i><b>+ ?</b><span>${clockText(start+duration)}</span></div>`;options=[answer,answer+5,Math.max(5,answer-5),answer+10];
  }else{
    const conversions=[[60,60],[120,60],[180,60],[240,60],[300,60],[360,60],[2,1],[3,1],[4,1],[75,1],[135,1],[90,1]],pair=conversions[index];
    if(index<6){answer=pair[0]/pair[1];prompt=`${pair[0]} seconds equal how many minutes?`;arPrompt="كل 60 ثانية تساوي دقيقة واحدة.";visual=`<div class="stopwatch">⏱ ${pair[0]} seconds</div>`;options=[answer,answer+1,Math.max(0,answer-1),answer+2]}
    else{answer=`${Math.floor(pair[0]/60)} h ${pair[0]%60} min`;prompt=`Change ${pair[0]} minutes into hours and minutes.`;arPrompt="قسم الدقائق إلى ساعات ودقائق.";visual=`<div class="duration-block"><b>${pair[0]} min</b><span>60 min = 1 h</span></div>`;options=[answer,`${Math.floor((pair[0]+5)/60)} h ${(pair[0]+5)%60} min`,`${Math.floor(pair[0]/60)} h ${Math.max(0,pair[0]%60-5)} min`,`${Math.floor(pair[0]/60)+1} h ${pair[0]%60} min`]}
  }
  return {prompt,arPrompt,answer,options:[...new Set(options)],visual};
}
