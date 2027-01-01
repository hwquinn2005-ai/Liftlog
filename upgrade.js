const paths={Schedule:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',Workout:'<path d="M6 8v8m-3-6v4m15-6v8m3-6v4M6 12h12"/>',Progress:'<path d="M3 3v18h18M7 15l4-4 4 2 5-7"/>',History:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',Settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>'};
paths.Settings='<path d="M9 3l.5-1h5l.5 2 2 1 2-.4 2.4 4-1.5 1.7v3.4l1.5 1.7-2.4 4-2-.4-2 1-.5 2h-5L9 20l-2-1-2 .4-2.4-4 1.5-1.7v-3.4L2.6 8.6 5 4.6 7 5 9 4Z"/><circle cx="12" cy="12" r="3.4"/>';
render=function(){ document.body.dataset.screen=tab;$('#nav').hidden=tab==='Workout';$('#nav').innerHTML=['Dashboard','Schedule','Progress','History','Settings'].map(t=>`<button aria-current="${(tab==='Workout'?'Schedule':tab)===t?'page':'false'}" class="${(tab==='Workout'?'Schedule':tab)===t?'active':''}" onclick="nav('${t}')"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[t]}</svg>${t==='Schedule'?'Today':t}</button>`).join('');({Dashboard:dashboard,Schedule:schedule,Workout:workout,Progress:progress,History:historyView,Settings:settings}[tab])()};
function selectDay(d){selected=d;render();window.scrollTo(0,0)}
const icons={
 walk:'M14 5a1.6 1.6 0 1 1 0-3.2A1.6 1.6 0 0 1 14 5 M5 12l2-4 5-1 3 4 4 1 M12 7l-2 7 4 3 1 5 M9 17l-4 5',
 run:'M16 5a1.6 1.6 0 1 1 0-3.2A1.6 1.6 0 0 1 16 5 M5 10l4-3 5 1 2 4 5-2 M14 8l-4 6 5 2-1 6 M9 16l-2 2H2',
 lift:'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12M1 12h2m18 0h2',
 hill:'M2 19h20L16 7l-4 7-3-4z',
 check:'M4 12l5 5L20 6',next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',plus:'M12 4v16M4 12h16',
 more:'M5 12h.01M12 12h.01M19 12h.01',
 down:'M6 9l6 6 6-6',person:'M4 21a8 7 0 0 1 16 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 backup:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',theme:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18',
 controls:'M3 7h7m4 0h7M3 17h11m4 0h3M10 4v6m8 4v6'
}
function glyph(name){return `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${name==='more'?3.6:1.9}" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`}
function sport(p,gym){return gym?'lift':p.interval?'run':cardioGroup(p)==='incline'?'hill':'walk'}
const formatDay=(d,options={day:'numeric',month:'short'})=>date(d).toLocaleDateString('en-NZ',options);
function dayItems(d){return [...occurrences(d).map(({key,t})=>({key,p:t,gym:true})),...cardioFor(d).map(({key,p})=>({key,p,gym:false}))]}
function landscape(type){
 if(type==='lift')return `<svg aria-hidden="true" class="terrain" viewBox="0 0 180 140"><g transform="rotate(-32 94 69)" fill="#276353" stroke="#93e7bc" stroke-width="1.6"><path d="M16 61h154v13H16z"/><path d="M60 65h67m-67 4h67"/><rect x="28" y="43" width="14" height="49" rx="5"/><rect x="43" y="29" width="21" height="77" rx="6"/><rect x="121" y="29" width="21" height="77" rx="6"/><rect x="143" y="43" width="14" height="49" rx="5"/><path d="M49 31v73m78-73v73" stroke-width="4"/></g></svg>`;
 return `<svg class="terrain" viewBox="0 0 180 140" aria-hidden="true"><circle cx="125" cy="39" r="22" fill="#ede6a4"/><path fill="#458975" d="M0 84L64 48l21 9 18-12 20 10 31-22 32 14v99H0Z"/><path fill="#2e6857" d="M0 96l56-23 21 4 41-16 24 1 44-18v100H0Z"/><path fill="#194c41" d="M0 116Q80 68 185 76v68H0Z"/><path d="M106 66q-42 10 3 16c53 7 9 20-18 27q-43 12-51 38h36q0-16 36-31c38-16 57-30 2-37q-42-4-8-13" fill="#92d3ad"/><g fill="#133c34">${[151,162,175,144,54,45,36,29].map((x,i)=>`<path transform="translate(${x} ${i<4?84:100}) scale(${[.8,1.1,1.5,.55,.68,1,.8,1.4][i]})" d="M0-29l-6 15h3l-6 14H9L3-14h3Z"/>`).join('')}</g></svg>`
}
schedule=function(){
 const d=selected,mon=shift(d,-((date(d).getDay()+6)%7)),items=dayItems(d);
 const logs=new Set([...db.sessions,...db.cardioLogs].map(l=>l.key));
 const weekDays=Array.from({length:7},(_,i)=>shift(mon,i));
 $('#main').innerHTML=`<div class="mast"><label class="jump">${formatDay(d,{month:'long',year:'numeric'})}${glyph('down')}<input aria-label="Jump to date" type="date" value="${d}" onchange="if(this.value)selectDay(this.value)"></label>
 <button class="resetday" onclick="selectDay(today())" ${d===today()?'hidden':''}>Today</button>
 <button aria-label="Previous week" onclick="selectDay(shift(selected,-7))">${glyph('prev')}</button><button aria-label="Next week" onclick="selectDay(shift(selected,7))">${glyph('next')}</button></div>
 <div class="strip">${weekDays.map(x=>{
 const list=dayItems(x),n=list.filter(o=>logs.has(o.key)).length;
 return `<button aria-pressed="${x===d}" class="${x===d?'chosen':x===today()?'current':''}" onclick="selectDay('${x}')"><small>${formatDay(x,{weekday:'short'})}</small>${date(x).getDate()}<span class="marks">${n&&n===list.length?glyph('check'):list.slice(0,4).map(o=>`<i class="${logs.has(o.key)?'done':''}"></i>`).join('')}</span></button>`}).join('')}</div>
 <div class="daytitle"><h2>${d===today()?'Today':formatDay(d,{weekday:'long'})}</h2><button class="add" aria-label="Add to plan" onclick="addMenu()">${glyph('plus')}Add</button></div>
 ${items.map(o=>sessionRow(o.key,o.p,o.gym)).join('')||`<section class="session rest">${landscape('walk')}<h3>Rest day</h3><small>Nothing scheduled</small></section>`}
 <div class="upcoming"><h3>Coming up</h3>${Array.from({length:14},(_,i)=>shift(d,i+1)).map(x=>[x,dayItems(x)]).filter(([x,l])=>l.length).slice(0,3).map(([x,l])=>`<button onclick="selectDay('${x}')"><span class="dateleaf"><small>${formatDay(x,{weekday:'short'})}</small>${date(x).getDate()}</span><span class="events">${l.map(o=>`<span>${glyph(sport(o.p,o.gym))}<span>${esc(o.p.name)}</span><small>${o.gym?o.p.exercises.length+' ex.':durationText(o.p.minutes)}</small></span>`).join('')}</span>${glyph('next')}</button>`).join('')||'<small>No sessions in the next two weeks.</small>'}</div>`
}

let reportWeek=null,range=30, metric='weight';
function chart(rows,unit){if(!rows.length)return '<div class="empty">No sessions recorded for these dates.</div>';if(rows.length===1){const r=rows[0];return `<p class="single"><strong>${Number(r.v.toFixed(2))} ${esc(unit)}</strong> <small>${date(r.d).toLocaleDateString('en-NZ',{day:'numeric',month:'short'})}</small></p>`};let v=rows.map(r=>r.v),lo=Math.min(...v),hi=Math.max(...v),pad=(hi-lo)*.15||Math.max(1,hi*.05);lo=Math.max(0,lo-pad);hi+=pad;let x=i=>36+(rows.length===1?140:i*278/(rows.length-1)),y=n=>130-(n-lo)/(hi-lo)*110;return `<div class="chart"><svg viewBox="0 0 330 160" role="img" aria-label="Trend: ${esc(rows[0].v)} to ${esc(rows.at(-1).v)} ${unit}">${[0,.5,1].map(t=>{let n=lo+(hi-lo)*t;return `<path d="M36 ${y(n)}H318" stroke="#e4e7ef"/><text x="0" y="${y(n)+3}">${Number(n.toFixed(hi-lo<.3?2:1))}</text>`}).join('')}<polyline points="${rows.map((r,i)=>`${x(i)},${y(r.v)}`).join(' ')}" fill="none" stroke="#5146d8" stroke-width="3" stroke-linejoin="round"/>${rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r.v)}" r="3.5" fill="#5146d8"><title>${formatDay(r.d)} · ${Number(r.v.toFixed(2))} ${unit}</title></circle>`).join('')}<text x="36" y="151">${formatDay(rows[0].d)}</text><text x="318" y="151" text-anchor="end">${formatDay(rows.at(-1).d)}</text></svg><details><summary>View data (${unit})</summary><table>${rows.slice().reverse().map(r=>`<tr><td>${esc(r.d)}</td><td>${Number(r.v.toFixed(2))}</td></tr>`).join('')}</table></details></div>`}
progress=function(){let cutoff=reportWeek||shift(today(),-range+1),within=d=>d>=cutoff&&d<=today()&&(!reportWeek||d<=shift(reportWeek,6)),ss=db.sessions.filter(s=>within(s.date)),cc=db.cardioLogs.filter(s=>within(s.date)),all=[...new Map([...db.templates.flatMap(t=>t.exercises),...db.sessions.flatMap(s=>s.exercises)].map(e=>[e.id,e])).values()];if(!all.some(e=>e.id===progressId))progressId=all[0]?.id||'';let h=hist(progressId).filter(e=>within(e.date)&&work(e).length).sort((a,b)=>a.date.localeCompare(b.date)||a.ended-b.ended),strength=h.map(e=>({d:e.date,v:metric==='volume'?work(e).reduce((n,l)=>n+l.w*l.r,0):metric==='reps'?work(e).reduce((n,l)=>n+l.r,0):Math.max(...work(e).map(l=>l.w))})),daily=(a,fn)=>Object.entries(a.reduce((o,r)=>(o[r.date]=(o[r.date]||0)+fn(r),o),{})).sort().map(([d,v])=>({d,v})),bw=db.body.filter(b=>within(b.date)).sort((a,b)=>a.date.localeCompare(b.date)).map(b=>({d:b.date,v:b.w}));$('#main').innerHTML=`<h2>Progress</h2>${reportWeek?`<button class="period" onclick="reportWeek=null;render()">${formatDay(reportWeek)} – ${formatDay(shift(reportWeek,6))} · Clear ×</button>`:''}<div class="seg">${[7,30,90,365].map(n=>`<button class="${!reportWeek&&range===n?'chosen':''}" onclick="reportWeek=null;range=${n};render()">${n===365?'1Y':n+'D'}</button>`).join('')}</div><div class="metricgrid"><section><small>Workouts</small><div class="metric">${ss.length}</div></section><section><small>Sets</small><div class="metric">${ss.reduce((n,s)=>n+s.exercises.reduce((m,e)=>m+work(e).length,0),0)}</div></section><section><small>Cardio</small><div class="metric timeMetric">${durationText(cc.reduce((n,c)=>n+Number(c.minutes),0))}</div></section><section><small>Distance (km)</small><div class="metric">${Number(cc.reduce((n,c)=>n+Number(c.km||0),0).toFixed(2))}</div></section></div><section data-panel="0"><h3>Strength</h3><label>Exercise</label><select onchange="progressId=this.value;render()">${all.map(e=>`<option value="${esc(e.id)}" ${e.id===progressId?'selected':''}>${esc(e.name)}</option>`).join('')}</select><div class="seg">${['weight','reps','volume'].map(m=>`<button class="${metric===m?'chosen':''}" onclick="metric='${m}';render()">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div><small>${metric==='weight'?'Heaviest completed working set (assistance for assisted exercises)':metric==='volume'?'Recorded load × reps; dumbbell load per hand':'Total working repetitions'}</small>${chart(strength,metric==='weight'?'kg':metric==='volume'?'kg × reps':'reps')}</section><section data-panel="1"><h3>Time by day</h3>${cardioBars(daily(cc.filter(c=>c.minutes>0),c=>Number(c.minutes)),'min')}</section><section data-panel="1"><h3>Distance by day</h3>${cardioBars(daily(cc.filter(c=>c.km>0),c=>Number(c.km)),'km')}</section><section data-panel="2"><h3>Body weight</h3>${db.goalWeight?`<p class="muted">Goal · ${esc(db.goalWeight)} kg</p>`:''}<div class="row"><input id="bw" aria-label="Body weight in kg" type="number" step="0.1" inputmode="decimal" placeholder="kg"><button onclick="let w=+$('#bw').value;if(w>0){db.body=db.body.filter(b=>b.date!==today());db.body.push({date:today(),w});save();render()}else{alert('Enter a weight above zero.')}">Log today</button></div>${chart(bw,'kg')}</section>`};


const baseSettings=settings;settings=function(){baseSettings();$('#main').insertAdjacentHTML('afterbegin',`<section><h3>Appearance</h3><div class="seg">${['system','light','dark'].map(t=>`<button class="${(localStorage.getItem('lift-theme')||'system')===t?'chosen':''}" onclick="setTheme('${t}')">${t}</button>`).join('')}</div></section>`)};function setTheme(t){localStorage.setItem('lift-theme',t);document.documentElement.dataset.theme=t;updateBar();render()}document.documentElement.dataset.theme=localStorage.getItem('lift-theme')||'system';
const baseWorkout=workout;workout=function(){baseWorkout();let s=db.drafts[active];if(!s)return;$('#main h2')?.insertAdjacentHTML('afterend',`<details class="gymTime"><summary>Workout duration · ${s.manualMinutes?durationText(s.manualMinutes,true):'Automatic'}</summary><small>Leave blank to use elapsed time.</small>${durationFields(s.manualMinutes,true)}</details>`);let all=s.exercises.flatMap(e=>e.logs.filter(l=>!l.warm)),n=all.filter(l=>l.done).length;$('#main').insertAdjacentHTML('afterbegin',`<section class="work-summary"><button onclick="nav('Schedule')">Minimise</button><h3>${n} / ${all.length} sets</h3><button class="primary" onclick="finish()">Finish</button><progress max="${all.length||1}" value="${n}"></progress></section>`)};
const baseLog=log;log=function(i,j,k,v){baseLog(i,j,k,v);let s=db.drafts[active],el=$('.work-summary');if(s&&el){let a=s.exercises.flatMap(e=>e.logs.filter(l=>!l.warm)),n=a.filter(l=>l.done).length;el.querySelector('h3').textContent=`${n} / ${a.length} sets`;el.querySelector('progress').value=n}};


function updateBar(){
 const bar=document.querySelector('meta[name=theme-color]');
 if(bar&&typeof getComputedStyle==='function')bar.content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()
}
updateBar();
if(typeof matchMedia==='function')matchMedia('(prefers-color-scheme: dark)').addEventListener('change',updateBar);

function addMenu(){
 modal(`<h2>Add to ${date(selected).toLocaleDateString('en-NZ',{day:'numeric',month:'short'})}</h2>
 <button class="option" onclick="closeModal();newWorkout(selected)">New strength workout</button>
 <button class="option" onclick="closeModal();cardioEdit(selected+'|'+uid())">Cardio activity</button>
 <p class="muted">Use a saved workout</p>${db.templates.map((t,i)=>`<button class="option" onclick="copyTemplate(${i})">${esc(t.name)}</button>`).join('')}`)
}
function copyTemplate(i){
 const t=structuredClone(db.templates[i]);t.id=uid();t.repeat=false;t.anchor=selected;
 editing={key:selected+'|'+t.id,t};closeModal();editForm()
}
function sessionRow(key,p,gym){
 const entry=(gym?db.sessions:db.cardioLogs).find(x=>x.key===key);
 const draft=(gym?db.drafts:db.cardioDrafts)[key];
 const record=draft||entry||p;
 const status=draft?(gym?'In progress':'Draft'):entry?'Completed':gym?'Strength':p.interval?'Intervals':cardioGroup(p)==='incline'?'Treadmill':/walk/i.test(p.name)?'Walking':'Cardio';
 const detail=gym?record.exercises.length+' exercises · '+record.exercises.reduce((n,e)=>n+e.sets,0)+' sets':
 durationText(draft?.minutes??entry?.minutes??p.minutes,true)+(entry?.km?' · '+entry.km+' km':'');
 const [j,w,r]=Training.levels[record.level??0]||Training.levels[0];
 const more=gym?record.exercises.map(e=>`<li>${esc(e.name)} <small>${e.sets} × ${e.min}–${e.max}</small></li>`).join(''):'';
 const type=sport(record,gym);
 const extra=entry&&!gym&&entry.rpe?' · '+entry.rpe+'/10 effort':'';
 const mainAction=`${gym?'start':'cardioOpen'}('${key}')`;
 return `<section class="session ${entry?'logged':''}">
 <div class="cover">${landscape(type)}<div class="kind">${glyph(entry&&!draft?'check':type)}${status}</div><h3>${esc(record.name)}</h3>
 <div class="detail">${esc(detail)}${extra}</div></div>
 ${draft&&!gym?`<button class="plain" onclick="clearActivityDraft('${key}')">Discard draft</button>`:''}
 ${gym?`<details><summary>Exercise list</summary><ul>${more}</ul></details>`:p.interval?`<p class="muted">${r} × ${j}s run${w?' / '+w+'s walk':''}<br>5 min warm-up and 5 min cool-down</p>`:''}
 <div class="actions"><button class="primary" onclick="${mainAction}">${draft?(gym?'Resume workout':'Resume activity'):entry?'Edit log':gym?'Start workout':'Log activity'}</button>
 ${!entry&&!draft?`<button aria-label="Plan options for ${esc(p.name)}" onclick="planOptions('${key}',${gym})">${glyph('more')}</button>`:''}</div></section>`
}
function planOptions(key,gym){
 modal(`<h2>Plan options</h2><button class="option" onclick="closeModal();${gym?'editOccurrence':'cardioEdit'}('${key}')">Edit ${gym?'workout':'activity'}</button>${gym?`<button class="option" onclick="closeModal();move('${key}')">Move to another day</button>`:''}`)
}

function clearActivityDraft(key){
 if(!confirm('Discard these unsaved changes? Saved logs will stay in History.'))return;
 delete db.cardioDrafts[key];save();render()
}

paths.Dashboard='<rect x="3" y="3" width="7" height="8" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="3" y="15" width="7" height="6" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/>';
let weekOffset=0;
const widgets={plan:'Next session',movement:'Cardio',strength:'Strength',weight:'Body weight',recent:'Latest activity'};
function getWidgets(){
 try{return JSON.parse(localStorage.getItem('lift-widgets'))||{}}catch{return {}}
}
function weeklyData(start){
 const days=Array.from({length:7},(_,i)=>shift(start,i)),until=days[6];
 const inWeek=e=>e.date>=start&&e.date<=until&&e.date<=today();
 const gym=db.sessions.filter(inWeek),cardio=db.cardioLogs.filter(inWeek);
 const all=[...gym,...cardio].sort((a,b)=>b.date.localeCompare(a.date)||b.ended-a.ended);
 const keys=new Set(all.map(e=>e.key)),plans=days.flatMap(dayItems);
 const done=plans.filter(e=>keys.has(e.key)).length;
 const sets=gym.reduce((n,s)=>n+s.exercises.reduce((a,e)=>a+work(e).length,0),0);
 const minutes=cardio.reduce((n,c)=>n+Number(c.minutes),0);
 const km=cardio.reduce((n,c)=>n+Number(c.km||0),0);
 return {days,all,cardio,gym,sets,minutes,km,done,scheduled:plans.length,active:new Set(all.map(e=>e.date)).size}
}
function upcomingWidget(){
 const keys=new Set([...db.sessions,...db.cardioLogs].map(r=>r.key));
 for(let i=0;i<15;i++){
 const d=shift(today(),i),next=dayItems(d).find(o=>!keys.has(o.key)||db.drafts[o.key]||db.cardioDrafts[o.key]);
 if(!next)continue;
 const {p,key,gym}=next, draft=gym?db.drafts[key]:db.cardioDrafts[key];
 return `<button class="wide nextup" onclick="openDay('${d}')"><span class="badge">${glyph(sport(p,gym))}</span><span><small>${draft?'Resume':i===0?'Today':i===1?'Tomorrow':formatDay(d,{weekday:'short',day:'numeric',month:'short'})}</small>${esc(p.name)}<small>${gym?p.exercises.length+' exercises':durationText(p.minutes)}</small></span>${glyph('next')}</button>`
 }
 return '<button class="option" onclick="nav(&quot;Schedule&quot;)">View your plan</button>'
}
function openDay(d){tab='Schedule';selectDay(d)}
function viewMetric(i){setTrend(i,true);reportWeek=i===2?null:shift(today(),-((date(today()).getDay()+6)%7)+weekOffset*7);range=30;nav('Progress');if(i!==1)requestAnimationFrame(()=>document.getElementById('trend-'+i)?.scrollIntoView({block:'start'}))}
function dashboard(){

 const start=shift(today(),-((date(today()).getDay()+6)%7)+weekOffset*7);
 const w=weeklyData(start),prior=weeklyData(shift(start,-7)),prefs=getWidgets();
 const delta=(n,old,unit)=>old?`${n>old?'+':''}${Number((n-old).toFixed(2))} ${unit} vs prior week`:'';
 const weights=db.body.filter(b=>b.date<=w.days[6]&&b.date<=today()).sort((a,b)=>a.date.localeCompare(b.date));
 const last=weights.at(-1);
 const ratio=w.scheduled?w.done/w.scheduled:0;
 const end=w.days[6];
 const rangeLabel=formatDay(start)+' – '+formatDay(end)+(date(start).getFullYear()!==date(today()).getFullYear()?' '+date(start).getFullYear():'');
 const dayMarks=w.days.map((d,i)=>{
 const plans=dayItems(d),logs=w.all.filter(r=>r.date===d);
 const complete=logs.length&&plans.every(o=>logs.some(r=>r.key===o.key));
 return `<button onclick="openDay('${d}')" class="${d===today()?'now':''} ${complete?'full':logs.length?'partial':''}" aria-label="${formatDay(d,{weekday:'long',day:'numeric',month:'short'})}, ${logs.length} logged, ${plans.length} planned"><small>${['M','T','W','T','F','S','S'][i]}</small><span>${complete?glyph('check'):date(d).getDate()}</span></button>`
 }).join('');
 const tile=(label,val,unit,hint,id,kind)=>`<button class="tile" onclick="viewMetric(${id})"><span>${glyph(kind)}${label}</span><strong>${val} <small>${unit}</small></strong><small>${hint}</small></button>`;
 const first=w.all[0];

 $('#main').innerHTML=`<div class="dashhead"><h2>Dashboard</h2><button aria-label="Customise dashboard" onclick="widgetMenu()">${glyph('controls')}</button></div>
 <div class="weeknav"><button aria-label="Previous week" onclick="weekOffset--;render()">${glyph('prev')}</button><button onclick="weekOffset=0;render()" aria-label="Return to this week">${rangeLabel}</button><button aria-label="Next week" ${!weekOffset?'disabled':''} onclick="weekOffset++;render()">${glyph('next')}</button></div>
 `;
 const summary=` <div class="weekpanel"><div class="weekintro"><div><small>${weekOffset?'Week in review':'This week'}</small><strong>${w.all.length} ${w.all.length===1?'session':'sessions'}</strong><span>${w.active} active ${w.active===1?'day':'days'}</span></div>
 <div class="ring" aria-label="${w.done} of ${w.scheduled} planned sessions complete"><svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="41"/><circle cx="48" cy="48" r="41" stroke-dasharray="${ratio*257.61} 258" opacity="${ratio?1:0}"/></svg><strong>${w.done}/${w.scheduled}</strong><small>planned</small></div></div>
 <div class="weekmarks">${dayMarks}</div></div>
`;

 function content(a,i,j){
 const k=a.kind;
 if(k==='graph')return graphCard(a,start,i,j);
 if(k==='summary')return a.size==='f'?summary:tile('This week',w.done+'/'+w.scheduled,'','Planned sessions',1,'check').replace('This week',weekOffset?'Week in review':'This week');
 if(k==='plan')return upcomingWidget();
 if(k==='recent')return first?`<button class="wide" onclick="historyFilter='All';nav('History')"><span>${esc(first.name)}<small>${formatDay(first.date)} · ${recordStats({...first,gym:!!first.exercises})}</small></span>${glyph('next')}</button>`:tile('Latest activity','None','','This week',1,'check');
 if(k==='weighIn'){
 const value=db.body.find(b=>b.date===today());
 return `<button class="tile weighIn" onclick="quickWeight()"><span>${glyph('plus')}Log weight</span><strong>${value?esc(value.w)+' kg':'Add'}</strong><small>${value?'Edit today’s entry':'Today'}</small></button>`
 }
 if(k==='weight')return tile('Body weight',last?esc(last.w):'Log',last?'kg':'',last?formatDay(last.date):'No entries yet',2,'controls');
 const stats={
 minutes:[w.minutes,'min',w.cardio.length===1?'1 activity':w.cardio.length+' activities',1,'run'],km:[w.km,'km','Logged distance',1,'walk'],gym:[w.gym.length,'','Workouts',0,'lift'],sets:[w.sets,'','Excludes warm-ups',0,'check'],active:[w.active,'days','Active this week',1,'check'],sessions:[w.all.length,'','All activities',1,'run']};
 const [n,u,h,id,g]=stats[k];
 if(k==='minutes')return tile('Cardio',durationText(n),'',prior.minutes&&Math.abs(n-prior.minutes)>=1?(n>prior.minutes?'+':'−')+durationText(Math.abs(n-prior.minutes))+' vs prior week':h,id,g);
 return tile(boardKinds[k],Number(n.toFixed(2)),u,delta(n,k==='gym'?prior.gym.length:k==='sessions'?prior.all.length:prior[k],u)||h,id,g);
 }
 if(boardDraft)return layoutEditor(content);
 const sections=readBoard();
 $('#main').insertAdjacentHTML('beforeend',sections.map((s,i)=>{
 const cards=s.items.map((a,j)=>weekOffset&&a.kind==='plan'?'':`<div class="slot sz-${a.size}" data-section="${i}" data-item="${j}">${content(a,i,j)}</div>`).join('');
 return cards?`${s.title?`<h3 class="boardtitle">${esc(s.title)}</h3>`:''}<div class="boardgrid">${cards}</div>`:''
 }).join('')||'<button class="option" onclick="widgetMenu()">Customise dashboard</button>');
}
const boardKinds={graph:'Custom graph',weighIn:'Log weight',summary:'Weekly summary',plan:'Next session',minutes:'Cardio',km:'Distance',gym:'Strength',sets:'Working sets',weight:'Body weight',active:'Active days',sessions:'Sessions',recent:'Latest activity'};
const dims={q:'¼ · Quarter',h:'½ · Horizontal',v:'½ · Vertical',f:'Full size'};
const boardKey='lift-dashboard-13';
let boardDraft=null;
function readBoard(){
 try{const b=JSON.parse(localStorage.getItem(boardKey));if(Array.isArray(b))return b}catch{}
 const p=getWidgets(),item=(kind,size='q')=>({kind,size});
 return [{title:'',items:[item('summary','f')]},{title:'Up next',items:p.plan===false?[]:[item('plan','h')]},{title:'Weekly totals',items:[...(p.movement===false?[]:[item('minutes'),item('km')]),...(p.strength===false?[]:[item('gym'),item('sets')]),...(p.weight===false?[]:[item('weight','h')])]},{title:'Latest this week',items:p.recent===false?[]:[item('recent','h')]}].filter(s=>s.items.length)
}
function widgetMenu(){weekOffset=0;boardDraft=readBoard();editBoard();window.scrollTo(0,0)}
function finishBoard(commit){
 if(commit)try{localStorage.setItem(boardKey,JSON.stringify(boardDraft))}catch{return alert('Cannot save layout. Check device storage.')}
 boardDraft=null;render();window.scrollTo(0,0)
}
function nudge(i,j,d){
 const list=j<0?boardDraft:boardDraft[i].items,n=j<0?i:j;
 list.splice(n+d,0,list.splice(n,1)[0]);editBoard()
}
function editBoard(){dashboard()}
function sectionForm(i){
 modal(`<h2>${i<0?'New section':'Edit section'}</h2><label for="sectTitle">Section name</label><input id="sectTitle" placeholder="Leave blank to hide heading" value="${esc(boardDraft[i]?.title)}">
 <button class="primary" onclick="writeSection(${i})">${i<0?'Add section':'Done'}</button>${i<0?'':`<button class="boardadd" onclick="removeSection(${i})">Remove section</button>`}`)
}
function removeSection(i){if(boardDraft[i].items.length&&!confirm('Remove this section and its widgets? Your training logs will stay.'))return;boardDraft.splice(i,1);closeModal();editBoard()}
function writeSection(i){
 if(i<0)i=boardDraft.push({items:[]})-1;
 boardDraft[i].title=$('#sectTitle').value.trim();closeModal();editBoard();document.getElementById('part'+i).scrollIntoView({block:'nearest'})
}

const periods={selected:'Dashboard week',last:'Last week',month:'Last month',current:'This month',7:'Last 7 days',30:'Last 30 days',90:'Last 90 days',365:'Last 365 days',all:'All time'};
const measures={minutes:'Cardio (min)',km:'Distance (km)',pace:'Pace (min/km)',effort:'Effort (1–10)',sets:'Working sets',load:'Top load (kg)',reps:'Reps',volume:'Volume (kg × reps)',weight:'Body weight (kg)',sessions:'Sessions'};
const horizontal={date:'Date',index:'Entry number',...measures};
function cardName(a){return a.kind==='graph'?a.title||(a.x==='date'?measures[a.y].split(' (')[0]:measures[a.y]+' by '+horizontal[a.x]):boardKinds[a.kind]}
function boardSelect(id,label,values,value,change=''){
 return `<label for="${id}">${label}</label><select id="${id}" onchange="${change}">${Object.entries(values).map(([k,v])=>`<option value="${esc(k)}" ${String(value)===k?'selected':''}>${esc(v)}</option>`).join('')}</select>`
}
function widgetForm(i,j){
 const a=boardDraft[i].items[j]||{kind:'graph',size:'h',period:'30',x:'date',y:'km'};
 const exercises=Object.fromEntries([...db.templates,...db.sessions].flatMap(s=>s.exercises.map(e=>[e.id,e.name])));
 modal(`<h2>${j<0?'Add widget':'Edit widget'}</h2><div class="boardform">
 ${boardSelect('bk','Widget',boardKinds,a.kind,'previewBoard()')}
 <div id="graphOptions"><label for="bTitle">Graph title</label><input id="bTitle" value="${esc(a.title)}" placeholder="Automatic">
 <div class="boardpair">${boardSelect('bx','X axis',horizontal,a.x||'date','previewBoard()')}${boardSelect('by','Y axis',measures,a.y||'km','previewBoard()')}</div>
 ${boardSelect('bp','Date range',periods,a.period||30,'previewBoard()')}
 <div id="exercisePick">${boardSelect('bex','Strength exercise',{'':'All exercises',...exercises},a.exercise||'','previewBoard()')}</div>
 <div id="boardSample"></div></div>
 ${boardSelect('bs','Size',dims,a.size)}
 ${boardSelect('bd','Section',boardDraft.map((s,k)=>s.title||'Section '+(k+1)),i)}
 <button class="primary" id="boardOK" onclick="writeWidget(${i},${j})">${j<0?'Add widget':'Done'}</button>
 ${j<0?'':`<button class="boardadd" onclick="writeWidget(${i},${j},true)">Duplicate widget</button><button class="boardadd" onclick="boardDraft[${i}].items.splice(${j},1);closeModal();editBoard()">Remove widget</button>`}</div>`);
 previewBoard()
}
function widgetValues(){
 const a={kind:$('#bk').value,size:$('#bs').value};
 if(a.kind==='graph')Object.assign(a,{title:$('#bTitle').value.trim(),x:$('#bx').value,y:$('#by').value,period:$('#bp').value,exercise:$('#bex').value});
 return a
}
function boardMonday(){return shift(today(),-((date(today()).getDay()+6)%7)+weekOffset*7)}
function previewBoard(){
 const a=widgetValues(),g=a.kind==='graph';
 $('#graphOptions').hidden=!g;
 $('#boardOK').disabled=g&&a.x===a.y;
 if(!g)return;
 $('#exercisePick').hidden=![a.x,a.y].some(k=>['sets','volume','reps','load'].includes(k));
 const data=plotData(a,boardMonday());
 $('#boardSample').innerHTML=a.x===a.y?'Choose two different axes.':axisPlot(a,data.points,290,85,data.scatter)+`<small>${data.points.length} matching days · ${data.label}</small>`;
}
function writeWidget(i,j,copy=false){
 if($('#boardOK').disabled)return;
 const a=widgetValues(),dest=+$('#bd').value;
 if(a.kind==='graph'&&$('#exercisePick').hidden)a.exercise='';
 if(j>=0&&!copy)boardDraft[i].items.splice(j,1);
 const list=boardDraft[dest].items;
 list.splice(i===dest&&j>=0?j+Number(copy):list.length,0,a);closeModal();editBoard();
 document.getElementById('part'+dest).scrollIntoView({block:'nearest'})
}
function plotBounds(p,start){
 const t=today(),mon=shift(t,-((date(t).getDay()+6)%7)),first=t.slice(0,8)+'01',last=shift(first,-1);
 if(p==='selected')return [start,shift(start,6)];
 if(p==='last')return [shift(mon,-7),shift(mon,-1)];
 if(p==='month')return [last.slice(0,8)+'01',last];
 if(p==='current')return [first,t];
 return [p==='all'?'':shift(t,1-Number(p)),t]
}
function plotData(a,start){
 const [from,to]=plotBounds(a.period,start),rows=new Map();
 function row(d){
 if(!d||d<from||d>to||d>today())return null;
 if(!rows.has(d))rows.set(d,{d,date:+date(d)});
 return rows.get(d)
 }
 for(const c of db.cardioLogs){
 const r=row(c.date);if(!r)continue;
 r.sessions=(r.sessions||0)+1;if(c.minutes>0)r.minutes=(r.minutes||0)+Number(c.minutes);
 if(c.km>0){r.km=(r.km||0)+Number(c.km);r.timed=(r.timed||0)+Number(c.minutes);r.pace=r.timed/r.km}
 if(c.rpe>0){r.total=(r.total||0)+Number(c.rpe);r.count=(r.count||0)+1;r.effort=r.total/r.count}
 }
 for(const s of db.sessions){
 const r=row(s.date);if(!r)continue;r.sessions=(r.sessions||0)+1;
 for(const e of s.exercises)if(!a.exercise||a.exercise===e.id)for(const l of work(e)){
 r.sets=(r.sets||0)+1;r.reps=(r.reps||0)+Number(l.r||0);
 if(l.w!=null&&l.w!==''){r.load=Math.max(r.load||0,+l.w);r.volume=(r.volume||0)+l.w*(l.r||0)}
 }}
 for(const b of db.body){const r=row(b.date);if(r)r.weight=Number(b.w)}
 const points=[];
 for(const r of [...rows.values()].sort((a,b)=>a.date-b.date)){
 const x=a.x==='index'?points.length+1:r[a.x],y=r[a.y];
 if(Number.isFinite(x)&&Number.isFinite(y))points.push({x,y,d:r.d})
 }
 const label=(from?formatDay(from):'First log')+' – '+formatDay(to);
 return {points,label,scatter:!!measures[a.x]}
}
function numPlot(n){return Number(n.toFixed(2))}
function plotSVG(points,width,height,scatter=false){
 if(!points.length)return '<small class="noPlot">No matching logs for these axes and dates.</small>';
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),lo=Math.min(...ys),hi=Math.max(...ys),left=Math.min(...xs),right=Math.max(...xs);
 const coords=points.map(p=>[left===right?width/2:5+(width-10)*(p.x-left)/(right-left),lo===hi?height/2:height-5-(height-10)*(p.y-lo)/(hi-lo)]);
 return `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" class="boardplot">${[5,height/2,height-5].map(y=>`<path d="M0 ${y}H${width}" stroke="currentColor" opacity=".16"/>`).join('')}${scatter?'':`<polyline points="${coords.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`}${coords.map(([x,y])=>`<path d="M${x} ${y}h.01" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke="currentColor" stroke-width="${scatter||points.length<15?5.5:2.5}"/>`).join('')}</svg>`
}
function graphCard(a,start,i,j){
 const {points,scatter}=plotData(a,start),last=points.at(-1),wide=['h','f'].includes(a.size);
 return `<button class="graphcard" onclick="showPlot(${i},${j})"><b>${esc(cardName(a))}</b><small>${periods[a.period]}${last?' · '+(a.y==='minutes'?durationText(last.y):numPlot(last.y)+unitLabel(a.y)):''}</small>${axisPlot(a,points,wide?300:120,['f','v'].includes(a.size)?160:48,scatter)}</button>`
}
function showPlot(i,j){
 const a=readBoard()[i].items[j],{points,scatter,label}=plotData(a,boardMonday());
 const x=p=>a.x==='date'?p.d:numPlot(p.x);
 const exName=[...db.templates,...db.sessions].flatMap(s=>s.exercises).find(e=>e.id===a.exercise)?.name;
 modal(`<h2>${esc(cardName(a))}</h2><p>${periods[a.period]} · ${label}</p>${exName?'<p>'+esc(exName)+'</p>':''}
 <p class="muted">X · ${horizontal[a.x]}<br>Y · ${measures[a.y]}</p>
 ${axisPlot(a,points,300,150,scatter)}
 <p class="muted">One point per day with both values logged.</p>
 <table class="plotTable"><thead><tr><th>Date</th>${a.x==='date'?'':'<th>'+horizontal[a.x]+'</th>'}<th>${measures[a.y]}</th></tr></thead><tbody>${points.slice().reverse().map(p=>`<tr><td>${p.d}</td>${a.x==='date'?'':'<td>'+x(p)+'</td>'}<td>${numPlot(p.y)}</td></tr>`).join('')}</tbody></table>`)
}

function layoutEditor(content){
 const controls=(i)=>[-1,1].map(d=>`<button aria-label="Move section ${d<0?'up':'down'}" ${i+d<0||i+d>=boardDraft.length?'disabled':''} onclick="nudge(${i},-1,${d})">${glyph(d<0?'prev':'next')}</button>`).join('');
 $('#main').innerHTML=`<div class="boardbar"><button onclick="finishBoard(false)">Cancel</button><b>Edit dashboard</b><button class="primary" onclick="finishBoard(true)">Save</button></div>
 <p class="muted boardhint">Drag to move. Pull a corner to resize. Tap to edit.</p>
 ${boardDraft.map((s,i)=>`<div class="boardedit" data-part="${i}" id="part${i}"><div class="boardrow"><button onclick="sectionForm(${i})">${esc(s.title)||'Untitled section'} · Edit</button>${controls(i)}</div>
 <div class="boardgrid">${s.items.map((a,j)=>`<div class="slot sz-${a.size}" data-section="${i}" data-item="${j}"><div class="sample" inert>${content(a,i,j)}</div><button class="grab" aria-label="Edit ${esc(cardName(a))}" onclick="widgetForm(${i},${j})"></button><span class="sizer" aria-hidden="true"></span></div>`).join('')}</div>
 <button class="boardadd" onclick="widgetForm(${i},-1)">+ Add widget</button></div>`).join('')}
 <button class="boardadd" onclick="sectionForm(-1)">+ Add section</button>`
}


function unitLabel(k){
 return ({weight:' kg',load:' kg',km:' km',minutes:' min',pace:' min/km'})[k]||''
}
function axisPlot(a,points,width,height,scatter){
 if(!points.length)return plotSVG(points,width,height,scatter);
 if(a.x==='date'&&['km','minutes'].includes(a.y))return widgetBars(a,points,width,height);
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const low=Math.min(...ys),high=Math.max(...ys),first=Math.min(...xs),last=Math.max(...xs);
 const tall=height>=140,compact=width<150;
 const label=n=>Math.abs(n)>=10000?new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n):String(numPlot(n));
 const flat=low===high,single=first===last;
 const mid=numPlot((high+low)/2);
 const ticks=a.x==='date'&&!single?`<date-ticks class="xLabels" data-first="${first}" data-last="${last}" data-width="${width}"></date-ticks>`:`<span class="xLabels ${single?'centred':''}"><span>${a.x==='date'?formatDay(day(new Date(first))):label(first)}</span>${single?'':'<span>'+label(last)+'</span>'}</span>`
 return `<span class="axisFrame"><span class="yLabels ${flat?'centred':''}">${flat?`<span>${label(low)}</span>`:`<span>${label(high)}</span>${tall&&mid>low&&mid<high?`<span>${label(mid)}</span>`:''}<span>${label(low)}</span>`}</span>${plotSVG(points,width,height,scatter)}${ticks}`
}
function calendarTicks(first,last){
 const days=Math.round((last-first)/86400000),start=new Date(first),end=new Date(last);
 const step=days<=6?1:days<=31?7:days<=92?14:0;
 const years=days>730;
 const dates=[first];
 const cursor=new Date(first);
 if(step)cursor.setDate(cursor.getDate()+step);
 else {
 cursor.setDate(1);
 if(years){cursor.setMonth(0);cursor.setFullYear(start.getFullYear()+1)}
 else cursor.setMonth(cursor.getMonth()+1)
 }
 while(+cursor<last){
 dates.push(+cursor);
 if(step)cursor.setDate(cursor.getDate()+step);
 else if(years)cursor.setFullYear(cursor.getFullYear()+1);
 else cursor.setMonth(cursor.getMonth()+1);
 }
 dates.push(last);
 const fmt=new Intl.DateTimeFormat('en-NZ',years?{year:'numeric'}:step?{day:'numeric',month:'short'}:{month:'short'});
 return dates.map((time,i)=>{
 const d=new Date(time),edge=i===0||i===dates.length-1;
 let text=fmt.format(d);
 if(!years&&!step&&(edge||!d.getMonth())&&start.getFullYear()!==end.getFullYear())text+=' ’'+String(d.getFullYear()).slice(-2);
 if(step===1&&i!==dates.length-1&&(d.getMonth()===end.getMonth()||!edge)&&d.getDate()!==1)text=String(d.getDate());
 return {time,text}
 }).filter((t,i,a)=>!i||i===a.length-1||t.text!==a.at(-1).text)
}
if(typeof customElements!=='undefined'&&!customElements.get('date-ticks')){
 customElements.define('date-ticks',class extends HTMLElement{
 connectedCallback(){
 this.observer=new ResizeObserver(()=>this.draw());
 this.observer.observe(this)
 }
 disconnectedCallback(){this.observer.disconnect()}
 draw(){
 const width=this.clientWidth;if(!width)return;
 const first=+this.dataset.first,last=+this.dataset.last,pad=5*width/Number(this.dataset.width);
 const ticks=calendarTicks(first,last);
 const nodes=ticks.map(t=>{const el=document.createElement('span');el.textContent=t.text;return el});
 this.replaceChildren(...nodes);
 const positions=nodes.map((el,i)=>{
 const w=el.offsetWidth,centre=pad+(width-2*pad)*(ticks[i].time-first)/(last-first);
 const x=Math.max(0,Math.min(width-w,centre-w/2));
 return {x,end:x+w}
 });
 const end=positions.at(-1).x;
 const gap=width<155?5:8;
 let occupied=-gap;
 nodes.forEach((el,i)=>{
 const r=positions[i];
 if(i===nodes.length-1||(r.end+gap<=end&&r.x>=occupied+gap)){
 el.style.left=r.x+'px';occupied=r.end
 }else el.remove()
 })
 }
 })
}

function quickWeight(){
 const old=db.body.find(b=>b.date===today());
 modal(`<h2>Log weight</h2><p class="muted">Today · ${formatDay(today())}</p><label>Body weight (kg)<input id="quickKg" type="number" min="0" step="any" inputmode="decimal" value="${esc(old?.w??'')}" placeholder="kg"></label><div class="row savebar"><button class="primary" onclick="saveQuickWeight()">${old?'Update today’s weight':'Save weight'}</button><button onclick="closeModal()">Cancel</button></div>`);
 const input=$('#quickKg');input.focus();input.select();
 input.onkeydown=e=>{if(e.key==='Enter')saveQuickWeight()}
}
function saveQuickWeight(){
 const w=Number($('#quickKg').value);
 if(!Number.isFinite(w)||w<=0)return alert('Enter a weight above zero.');
 db.body=db.body.filter(b=>b.date!==today());db.body.push({date:today(),w});
 save();closeModal();render()
}
function cardioBars(rows,unit){
 rows=rows.filter(r=>r.v>0);
 if(!rows.length)return '<div class="empty">No activity logged.</div>';
 const peak=Math.max(...rows.map(r=>r.v)),pitch=274/rows.length,bw=Math.min(36,pitch*.71);
 const value=v=>unit==='min'?durationText(v,true):numPlot(v)+' km';
 const label=v=>unit==='min'?durationText(v):numPlot(v);
 return `<div class="chart cardioBars"><svg viewBox="0 0 330 160" role="img" aria-label="Daily totals for ${rows.length} logged days">
 ${[0,.5,1].map(t=>`<path d="M46 ${130-t*110}H320"/><text x="0" y="${133-t*110}">${label(peak*t)}</text>`).join('')}
 ${rows.map((r,i)=>{const x=46+(i+.5)*pitch,h=110*r.v/peak;return `<rect data-bar cx="${x}" x="${x-bw/2}" y="${130-h}" width="${bw}" height="${h}" rx="${Math.min(4,bw/5,h/5)}"><title>${formatDay(r.d)} · ${value(r.v)}</title></rect>`}).join('')}
 ${rows.map((r,i)=>i===0||i===rows.length-1||rows.length<=5||i%Math.ceil(rows.length/5)===0&&rows.length-1-i>=Math.ceil(rows.length/6)?`<text x="${46+(i+.5)*pitch}" y="151" text-anchor="${rows.length>5&&!i?'start':rows.length>5&&i===rows.length-1?'end':'middle'}">${formatDay(r.d)}</text>`:'').join('')}
 </svg><details><summary>View data (${unit})</summary><table>${rows.slice().reverse().map(r=>`<tr><td>${esc(r.d)}</td><td>${value(r.v)}</td></tr>`).join('')}</table></details></div>`
}
function widgetBars(a,points,width,height){
 const peak=Math.max(...points.map(p=>p.y)),pitch=width/points.length,bw=Math.min(30,pitch*.72);
 const label=v=>a.y==='minutes'?durationText(v):numPlot(v);
 const dateLabel=p=>formatDay(p.d,{day:'numeric',month:'short',...(points[0].d.slice(0,4)!==points.at(-1).d.slice(0,4)?{year:'2-digit'}:{})});
 const ticks=points.length===1?[0]:width<150?[0,points.length-1]:Array.from({length:Math.min(points.length,4)},(_,i)=>Math.round(i*(points.length-1)/(Math.min(points.length,4)-1)));
 return `<span class="axisFrame"><span class="yLabels"><span>${label(peak)}</span><span>0</span></span><svg class="boardplot" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${points.map((p,i)=>{const h=(height-5)*p.y/peak;return `<rect x="${(i+.5)*pitch-bw/2}" y="${height-h}" width="${bw}" height="${h}" rx="${Math.min(bw*.18,h*.2,3)}" fill="currentColor"/>`}).join('')}</svg><span class="xLabels barDates ${points.length===1?'centred':''}">${ticks.map(i=>'<span>'+dateLabel(points[i])+'</span>').join('')}</span></span>`
}
