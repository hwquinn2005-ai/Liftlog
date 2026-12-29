/* v6: durable storage, activity tools and training library */
let database, storageReady=false, storageQueue=Promise.resolve();
const legacySave=save;
save=function(){if(!storageReady){legacySave();return}const snapshot=structuredClone(db);storageQueue=storageQueue.catch(()=>{}).then(()=>new Promise((resolve,reject)=>{const tx=database.transaction('state','readwrite');tx.objectStore('state').put(snapshot,'current');tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error)})).catch(()=>{legacySave();document.body.dataset.storage='error';alert('Database write failed. Export a backup.');});};
try{const req=indexedDB.open('lift-log-v6',1);req.onupgradeneeded=()=>req.result.createObjectStore('state');req.onsuccess=()=>{database=req.result;const read=database.transaction('state').objectStore('state').get('current');read.onsuccess=()=>{if(read.result){db=read.result;initCardio()}storageReady=true;normalize();render()}}}catch(e){console.warn(e)}
const libraryNames={Chest:['Flat dumbbell bench press','Incline dumbbell bench press','Cable chest fly','Machine chest press','Push-up'],Back:['Lat pulldown','Barbell row','Seated cable row','Assisted pull-ups','Pull-up','Chest supported row'],Shoulders:['Seated dumbbell lateral raise','Standing dumbbell lateral raise','Rear delt fly','Dumbbell shoulder press','Face pull'],Biceps:['Cable bicep curl','Dumbbell curl','Hammer curl'],Triceps:['Cable tricep pushdown','Overhead cable extension'],Quads:['Leg press','Leg extension','Hack squat'],Hamstrings:['Seated hamstring curl','Lying hamstring curl'],Glutes:['Hip thrust machine','Hip abduction machine'],Calves:['Standing calf raise','Seated calf raise'],Core:['Cable crunch','Plank']};
function library(){return [...new Map([...Object.entries(libraryNames).flatMap(([g,n])=>n.map(x=>ex(x,3,6,10,2.5,g))),...db.templates.flatMap(t=>t.exercises),...(db.library||[])].map(e=>[e.id,e])).values()]}
let pickerAction;function pickExercise(action){pickerAction=action; if($('#modal').open)closeModal();modal('<h2>Exercise library</h2><input id="searchExercise" placeholder="Search exercises or muscle groups" oninput="filterLibrary(this.value)"><div id="libraryResults"></div><button onclick="customExercise()">Create custom exercise</button>');filterLibrary('')}
function filterLibrary(q){$('#libraryResults').innerHTML=library().filter(e=>(e.name+' '+e.group).toLowerCase().includes(q.toLowerCase())).map(e=>`<button class="library-item" onclick="chooseExercise('${e.id}')">${esc(e.name)}<small>${esc(e.group)}</small></button>`).join('')||'<p>No matching exercises.</p>'}
function chooseExercise(id){const e=library().find(e=>e.id===id);if(!e)return;closeModal();pickerAction(structuredClone(e))}
function customExercise(){let n=prompt('Exercise name');if(!n?.trim())return;let e=ex(n.trim());(db.library??=[]).push(e);save();chooseExercise(e.id)}
const previousEditForm=editForm;editForm=function(){if($('#modal').open)closeModal();previousEditForm();if(editing.template)$('#modal').querySelector('[onclick="saveEdit(false)"]')?.remove();let b=[...$('#modal').querySelectorAll('button')].find(b=>b.textContent==='+ Exercise');if(b){b.removeAttribute('onclick');b.onclick=()=>pickExercise(e=>{editing.t.exercises.push(e);editForm()})}};
addExerciseToday=function(){pickExercise(e=>{db.drafts[active].exercises.push({...e,quality:false,logs:Array.from({length:e.sets},()=>({w:advice(e).w,r:e.min,done:false,warm:false}))});save();render()})};
substitute=function(i){let old=db.drafts[active].exercises[i];if(old.logs.some(l=>l.done)&&!confirm('Replace logged exercise?'))return;pickExercise(e=>{db.drafts[active].exercises[i]={...e,quality:false,logs:Array.from({length:e.sets},()=>({w:advice(e).w,r:e.min,done:false,warm:false}))};save();render()})};
const prevModal=modal;modal=function(html){if($('#modal').open)closeModal();prevModal(html)};
let historyFilter='All',historyRows=[];
historyView=function(){
 historyRows=[...db.sessions.map(s=>({...s,gym:true})),...db.cardioLogs.map(s=>({...s,gym:false}))].sort((a,b)=>b.date.localeCompare(a.date)||b.ended-a.ended)
 let previous='';
 const list=historyRows.map((r,i)=>{
 if(historyFilter!=='All'&&(historyFilter==='Strength')!==r.gym)return '';
 const label=r.date===previous?'':`<h3>${formatDay(r.date,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</h3>`;
 previous=r.date;
 return label+`<button class="record" onclick="openRecord(${i})"><span class="badge">${glyph(sport(r,r.gym))}</span><span>${esc(r.name)}<small>${recordStats(r)}</small></span>${glyph('next')}</button>`
 }).join('');
 $('#main').innerHTML=`<h2>History</h2><div class="seg panels">${['All','Strength','Cardio'].map(f=>`<button class="${historyFilter===f?'chosen':''}" onclick="historyFilter='${f}';render()">${f}</button>`).join('')}</div><div class="timeline">${list||`<p class="empty">${historyFilter==='All'?'Completed sessions will appear here.':'No '+historyFilter.toLowerCase()+' sessions logged yet.'}</p>`}</div>`
};
function recordStats(r){
 return r.gym?r.exercises.reduce((n,e)=>n+work(e).length,0)+' sets · '+Math.round((r.ended-r.started)/60000)+' min':
 [r.minutes+' min',r.km?r.km+' km':'',r.rpe?'Effort '+r.rpe+'/10':''].filter(Boolean).map(esc).join(' · ')
}
function openRecord(i){
 const r=historyRows[i];
 const body=r.gym?r.exercises.map(e=>`<p><b>${esc(e.name)}</b><br>${work(e).map(l=>l.w+' kg × '+l.r).join(', ')||'No sets logged'}<br><small>${esc(e.notes)}</small></p>`).join(''):
 [r.grade!=null?'Incline '+r.grade+'%':'',r.speed!=null?r.speed+' km/h':'',r.interval?'Level '+(1+(r.level||0)):'',r.complete?'Completed as planned':'',r.pain?'Pain or unusual symptoms':'',r.recovery==='poor'?'Poor recovery':'',r.notes].filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
 modal(`<small>${formatDay(r.date,{day:'numeric',month:'long',year:'numeric'})}</small><h2>${esc(r.name)}</h2><p>${recordStats(r)}</p>${body}<div class="row savebar"><button class="primary" onclick="editRecord(${i})">Edit log</button><button class="danger" onclick="removeRecord(${i})">Delete</button></div>`)
}
function editRecord(i){
 const r=historyRows[i];closeModal();
 if(!r.gym)return cardioOpen(r.key);
 active=r.key;db.drafts[r.key]??=structuredClone(r);save();nav('Workout')
}
function removeRecord(i){
 const r=historyRows[i];if(!confirm('Delete this entry from History?'))return;
 const k=r.gym?'sessions':'cardioLogs';db[k]=db[k].filter(x=>x.key!==r.key);save();closeModal();render()
}

let progressPanel=null;const prevProgress6=progress;progress=function(){
 if(progressPanel===null)progressPanel=db.sessions.length?0:db.cardioLogs.length?1:db.body.length?2:0;
 prevProgress6();let records=new Map();for(let s of db.sessions.filter(s=>s.date<=today()))for(let e of s.exercises){if(e.name.toLowerCase().includes('assisted'))continue;for(let l of work(e)){if(!records.has(e.id)||l.w>records.get(e.id).w)records.set(e.id,{name:e.name,w:l.w,date:s.date})}}let bw=db.body.filter(b=>b.date<=today()).sort((a,b)=>a.date.localeCompare(b.date));$('#main').insertAdjacentHTML('beforeend',`<section data-panel="0"><h3>All-time records</h3>${[...records.values()].map(r=>`<p>${esc(r.name)} <strong>${r.w} kg</strong><small> · ${r.date}</small></p>`).join('')||'<p>No records yet.</p>'}</section><section data-panel="2"><h3>Seven-day weight average</h3>${chart(bw.map(b=>{let a=bw.filter(x=>x.date>=shift(b.date,-6)&&x.date<=b.date);return {d:b.date,v:a.reduce((n,x)=>n+x.w,0)/a.length}}).filter(b=>b.d>=shift(today(),-range+1)),'kg')}</section>`);let groups=[...$('#main').querySelectorAll(':scope > section')];
 const controls=document.createElement('div');controls.className='seg panels';
 controls.innerHTML=['Strength','Cardio','Body weight'].map((n,i)=>`<button class="${i===progressPanel?'chosen':''}" onclick="progressPanel=${i};render()">${n}</button>`).join('');
 groups[0]?.before(controls);groups.forEach(el=>{el.hidden=+el.dataset.panel!==progressPanel;
 if(el.dataset.panel==='1'&&el.querySelector('.empty')&&groups.some(g=>g.dataset.panel==='1'&&!g.querySelector('.empty')))el.hidden=true
 });
 const blank=groups.filter(g=>!g.hidden&&g.querySelector('.empty'));
 if(progressPanel===1&&blank.length){blank.slice(1).forEach(g=>g.hidden=true);blank[0].innerHTML='<h3>Cardio</h3><p class="muted">Log a walk or run to see your time and distance here.</p>'}
 if(progressPanel===2){blank.slice(1).forEach(g=>g.hidden=true);if(blank.length)blank[0].querySelector('.empty').textContent='Log your weight to see your trend here.'}
 document.querySelectorAll('.chart').forEach(c=>{let svg=c.querySelector('svg');if(!svg)return;let output=document.createElement('p');output.className='chart-readout';output.textContent=svg.querySelector('circle:last-of-type title')?.textContent||'';c.prepend(output);svg.querySelectorAll('circle').forEach(dot=>{dot.setAttribute('tabindex','0');dot.setAttribute('r','4');let show=()=>output.textContent=dot.querySelector('title')?.textContent||'';dot.addEventListener('click',show);dot.addEventListener('focus',show)})})};
const openedPrefs=new Set();const settings6=settings;settings=function(){settings6();$('#main h2')?.remove();$('#main').insertAdjacentHTML('afterbegin',`<section class="plan"><h3>Strength plan</h3>${db.templates.map(t=>`<p>${esc(t.name)} <button onclick="editTemplate('${t.id}')">Edit</button></p>`).join('')}<button onclick="newWorkout(today())">Create workout</button> <button onclick="onboarding()">Training setup</button></section>`);$("#main").insertAdjacentHTML("afterbegin","<h2>Settings</h2>");
 const map={'Strength plan':['lift',1],'Cardio schedule':['run',2],'Cardio progression':['controls',3],'Appearance':['theme',4],'Backup':['backup',5]};
 const blocks=[...$('#main').querySelectorAll('section')];
 for(const block of blocks){
 const title=block.querySelector('h3'),[icon,order]=map[title.textContent]||['controls',6];
 const group=document.createElement('details');group.className='pref';group.style.order=order;
 group.open=openedPrefs.has(order);group.ontoggle=()=>{if(!group.isConnected)return;group.open?openedPrefs.add(order):openedPrefs.delete(order)};
 group.innerHTML=`<summary>${glyph(icon)}<span>${title.textContent}</span>${glyph('down')}</summary>`;
 title.remove();block.before(group);group.append(block)
 }};function editTemplate(id){let t=db.templates.find(t=>t.id===id);editing={key:t.anchor+'|'+id,t:structuredClone(t),template:true};editForm()}
function onboarding(){modal('<h2>Training setup</h2><p>Your goal appears under Body weight in Progress.</p><label>Goal weight (kg)</label><input id="goalWeight" type="number" min="1" value="'+esc(db.goalWeight||75)+'"><label>Training focus</label><select id="focus"><option>Strength and fitness</option><option>Strength</option><option>Running</option></select><button class="primary" onclick="db.goalWeight=+$(\'#goalWeight\').value;db.focus=$(\'#focus\').value;db.onboarded=true;save();closeModal();render()">Save preferences</button>');if(db.focus)$('#focus').value=db.focus}
render();
