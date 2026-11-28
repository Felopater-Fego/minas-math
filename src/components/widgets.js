// Small, touch-friendly visual building blocks shared by lesson screens.
export const equalGroups = (groups, each) => `<div class="objects">${Array.from({length:groups},()=>`<span class="object" aria-label="${each} objects">${"●".repeat(each)}</span>`).join("")}</div>`;
export const arrayGrid = (rows, columns) => `<div class="array-grid" role="img" aria-label="Array with ${rows} rows and ${columns} columns">${Array.from({length:rows*columns},()=>"<span>●</span>").join("")}</div>`;
export const placeValueChart = values => `<div class="place-chart">${["Thousands","Hundreds","Tens","Ones"].map((x,i)=>`<div><small>${x}</small><b>${values[3-i]||0}</b></div>`).join("")}</div>`;
export const numberLine = (from,to) => `<div class="number-line"><span>${from}</span><i></i><b>${to-from>=0?"+":"−"}${Math.abs(to-from)}</b><span>${to}</span></div>`;
export const numberKeypad = () => `<div class="keypad">${[1,2,3,4,5,6,7,8,9,"⌫",0,"✓"].map(k=>`<button type="button" data-key="${k}">${k}</button>`).join("")}</div>`;
export const compareTiles = values => `<div class="choices">${["<","=",">"].map(x=>`<button class="task-choice" data-compare="${x}">${x}</button>`).join("")}</div><p>${values[0]} □ ${values[1]}</p>`;
export const sortOrder = values => `<ol class="sort-order">${values.map(x=>`<li>${x}</li>`).join("")}</ol>`;
export const tallyBoard = count => `<div class="tally-board">${Array.from({length:count},(_,i)=>i%5===4?"╱":"│").join(" ")}</div>`;
export const barGraph = values => `<div class="bar-graph">${values.map(([label,n])=>`<div><b style="height:${n*12}px"></b><small>${label}</small></div>`).join("")}</div>`;
export const matchPairs = pairs => `<div class="match-pairs">${pairs.map(([a,b])=>`<button class="task-choice">${a} ↔ ${b}</button>`).join("")}</div>`;
export const mathSentenceBuilder = tiles => `<div class="choices">${tiles.map(x=>`<button class="task-choice">${x}</button>`).join("")}</div>`;
export const timesTableGrid = () => `<div class="times-grid">${Array.from({length:100},(_,i)=>`<span>${(Math.floor(i/10)+1)*(i%10+1)}</span>`).join("")}</div>`;
export const verticalCalc = (a,b) => `<div class="vertical-calc"><div>${a}</div><div>× ${b}</div><hr><div>____</div></div>`;
export const analogClock = () => `<div class="clock-face" aria-label="Interactive clock learning placeholder"><span>12</span><span>3</span><span>6</span><span>9</span><i></i><b></b></div>`;
export const stopwatch = seconds => `<div class="stopwatch">⏱ ${seconds} s</div>`;
export const ruler = length => `<div class="ruler">${Array.from({length:length+1},(_,i)=>`<span>${i}</span>`).join("")}</div>`;
