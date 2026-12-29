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
 <div class="upcoming"><h3>Coming up</h3>${Array.from({length:14},(_,i)=>shift(d,i+1)).map(x=>[x,dayItems(x)]).filter(([x,l])=>l.length).slice(0,3).map(([x,l])=>`<button onclick="selectDay('${x}')"><span class="dateleaf"><small>${formatDay(x,{weekday:'short'})}</small>${date(x).getDate()}</span><span class="events">${l.map(o=>`<span>${glyph(sport(o.p,o.gym))}<span>${esc(o.p.name)}</span><small>${o.gym?o.p.exercises.length+' ex.':o.p.minutes+' min'}</small></span>`).join('')}</span>${glyph('next')}</button>`).join('')||'<small>No sessions in the next two weeks.</small>'}</div>`
}

let reportWeek=null,range=30, metric='weight';
function chart(rows,unit){if(!rows.length)return '<div class="empty">No sessions recorded for these dates.</div>';if(rows.length===1){const r=rows[0];return `<p class="single"><strong>${Number(r.v.toFixed(2))} ${esc(unit)}</strong> <small>${date(r.d).toLocaleDateString('en-NZ',{day:'numeric',month:'short'})}</small></p>`};let v=rows.map(r=>r.v),lo=Math.min(...v),hi=Math.max(...v),pad=(hi-lo)*.15||Math.max(1,hi*.05);lo=Math.max(0,lo-pad);hi+=pad;let x=i=>36+(rows.length===1?140:i*278/(rows.length-1)),y=n=>130-(n-lo)/(hi-lo)*110;return `<div class="chart"><svg viewBox="0 0 330 160" role="img" aria-label="Trend: ${esc(rows[0].v)} to ${esc(rows.at(-1).v)} ${unit}">${[0,.5,1].map(t=>{let n=lo+(hi-lo)*t;return `<path d="M36 ${y(n)}H318" stroke="#e4e7ef"/><text x="0" y="${y(n)+3}">${Number(n.toFixed(hi-lo<.3?2:1))}</text>`}).join('')}<polyline points="${rows.map((r,i)=>`${x(i)},${y(r.v)}`).join(' ')}" fill="none" stroke="#5146d8" stroke-width="3" stroke-linejoin="round"/>${rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r.v)}" r="3.5" fill="#5146d8"><title>${formatDay(r.d)} · ${Number(r.v.toFixed(2))} ${unit}</title></circle>`).join('')}<text x="36" y="151">${formatDay(rows[0].d)}</text><text x="318" y="151" text-anchor="end">${formatDay(rows.at(-1).d)}</text></svg><details><summary>View data (${unit})</summary><table>${rows.slice().reverse().map(r=>`<tr><td>${esc(r.d)}</td><td>${Number(r.v.toFixed(2))}</td></tr>`).join('')}</table></details></div>`}
progress=function(){let cutoff=reportWeek||shift(today(),-range+1),within=d=>d>=cutoff&&d<=today()&&(!reportWeek||d<=shift(reportWeek,6)),ss=db.sessions.filter(s=>within(s.date)),cc=db.cardioLogs.filter(s=>within(s.date)),all=[...new Map([...db.templates.flatMap(t=>t.exercises),...db.sessions.flatMap(s=>s.exercises)].map(e=>[e.id,e])).values()];if(!all.some(e=>e.id===progressId))progressId=all[0]?.id||'';let h=hist(progressId).filter(e=>within(e.date)&&work(e).length).sort((a,b)=>a.date.localeCompare(b.date)||a.ended-b.ended),strength=h.map(e=>({d:e.date,v:metric==='volume'?work(e).reduce((n,l)=>n+l.w*l.r,0):metric==='reps'?work(e).reduce((n,l)=>n+l.r,0):Math.max(...work(e).map(l=>l.w))})),daily=(a,fn)=>Object.entries(a.reduce((o,r)=>(o[r.date]=(o[r.date]||0)+fn(r),o),{})).sort().map(([d,v])=>({d,v})),bw=db.body.filter(b=>within(b.date)).sort((a,b)=>a.date.localeCompare(b.date)).map(b=>({d:b.date,v:b.w}));$('#main').innerHTML=`<h2>Progress</h2>${reportWeek?`<button class="period" onclick="reportWeek=null;render()">${formatDay(reportWeek)} – ${formatDay(shift(reportWeek,6))} · Clear ×</button>`:''}<div class="seg">${[7,30,90,365].map(n=>`<button class="${!reportWeek&&range===n?'chosen':''}" onclick="reportWeek=null;range=${n};render()">${n===365?'1Y':n+'D'}</button>`).join('')}</div><div class="metricgrid"><section><small>Workouts</small><div class="metric">${ss.length}</div></section><section><small>Sets</small><div class="metric">${ss.reduce((n,s)=>n+s.exercises.reduce((m,e)=>m+work(e).length,0),0)}</div></section><section><small>Cardio min</small><div class="metric">${Math.round(cc.reduce((n,c)=>n+c.minutes,0))}</div></section><section><small>Distance (km)</small><div class="metric">${Number(cc.reduce((n,c)=>n+Number(c.km||0),0).toFixed(2))}</div></section></div><section data-panel="0"><h3>Strength</h3><label>Exercise</label><select onchange="progressId=this.value;render()">${all.map(e=>`<option value="${esc(e.id)}" ${e.id===progressId?'selected':''}>${esc(e.name)}</option>`).join('')}</select><div class="seg">${['weight','reps','volume'].map(m=>`<button class="${metric===m?'chosen':''}" onclick="metric='${m}';render()">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div><small>${metric==='weight'?'Heaviest completed working set (assistance for assisted exercises)':metric==='volume'?'Recorded load × reps; dumbbell load per hand':'Total working repetitions'}</small>${chart(strength,metric==='weight'?'kg':metric==='volume'?'kg × reps':'reps')}</section><section data-panel="1"><h3>Time by day</h3>${chart(daily(cc,c=>c.minutes),'min')}</section><section data-panel="1"><h3>Distance by day</h3>${chart(daily(cc.filter(c=>c.km>0),c=>c.km),'km')}</section><section data-panel="2"><h3>Body weight</h3>${db.goalWeight?`<p class="muted">Goal · ${esc(db.goalWeight)} kg</p>`:''}<div class="row"><input id="bw" aria-label="Body weight in kg" type="number" step="0.1" inputmode="decimal" placeholder="kg"><button onclick="let w=+$('#bw').value;if(w>0){db.body=db.body.filter(b=>b.date!==today());db.body.push({date:today(),w});save();render()}else{alert('Enter a weight above zero.')}">Log today</button></div>${chart(bw,'kg')}</section>`};


const baseSettings=settings;settings=function(){baseSettings();$('#main').insertAdjacentHTML('afterbegin',`<section><h3>Appearance</h3><div class="seg">${['system','light','dark'].map(t=>`<button class="${(localStorage.getItem('lift-theme')||'system')===t?'chosen':''}" onclick="setTheme('${t}')">${t}</button>`).join('')}</div></section>`)};function setTheme(t){localStorage.setItem('lift-theme',t);document.documentElement.dataset.theme=t;updateBar();render()}document.documentElement.dataset.theme=localStorage.getItem('lift-theme')||'system';
const baseWorkout=workout;workout=function(){baseWorkout();let s=db.drafts[active];if(!s)return;let all=s.exercises.flatMap(e=>e.logs.filter(l=>!l.warm)),n=all.filter(l=>l.done).length;$('#main').insertAdjacentHTML('afterbegin',`<section class="work-summary"><button onclick="nav('Schedule')">Minimise</button><h3>${n} / ${all.length} sets</h3><button class="primary" onclick="finish()">Finish</button><progress max="${all.length||1}" value="${n}"></progress></section>`)};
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
 (draft?.minutes||entry?.minutes||p.minutes)+' min'+(entry?.km?' · '+entry.km+' km':'');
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
function widgetMenu(){
 const prefs=getWidgets();
 modal(`<h2>Dashboard widgets</h2><p class="muted">Choose what appears below your weekly summary.</p>${Object.entries(widgets).map(([id,label])=>`<label><input type="checkbox" value="${id}" ${prefs[id]!==false?'checked':''}>${label}</label>`).join('')}<button class="primary" onclick="saveWidgets()">Done</button>`)
}
function saveWidgets(){
 const prefs={};for(const el of document.querySelectorAll('#modal input[type=checkbox]'))prefs[el.value]=el.checked;
 localStorage.setItem('lift-widgets',JSON.stringify(prefs));closeModal();render()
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
 return `<button class="wide nextup" onclick="openDay('${d}')"><span class="badge">${glyph(sport(p,gym))}</span><span><small>${draft?'Resume':i===0?'Today':i===1?'Tomorrow':formatDay(d,{weekday:'short',day:'numeric',month:'short'})}</small>${esc(p.name)}<small>${gym?p.exercises.length+' exercises':p.minutes+' min'}</small></span>${glyph('next')}</button>`
 }
 return '<button class="option" onclick="nav(&quot;Schedule&quot;)">View your plan</button>'
}
function openDay(d){tab='Schedule';selectDay(d)}
function viewMetric(i){reportWeek=i===2?null:shift(today(),-((date(today()).getDay()+6)%7)+weekOffset*7);range=30;nav('Progress');if(i!==1)requestAnimationFrame(()=>document.getElementById('trend-'+i)?.scrollIntoView({block:'start'}))}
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
 const visible=id=>prefs[id]!==false;
 $('#main').innerHTML=`<div class="dashhead"><h2>Dashboard</h2><button aria-label="Customise dashboard" onclick="widgetMenu()">${glyph('controls')}</button></div>
 <div class="weeknav"><button aria-label="Previous week" onclick="weekOffset--;render()">${glyph('prev')}</button><button onclick="weekOffset=0;render()" aria-label="Return to this week">${rangeLabel}</button><button aria-label="Next week" ${!weekOffset?'disabled':''} onclick="weekOffset++;render()">${glyph('next')}</button></div>
 <div class="weekpanel"><div class="weekintro"><div><small>${weekOffset?'Week in review':'This week'}</small><strong>${w.all.length} ${w.all.length===1?'session':'sessions'}</strong><span>${w.active} active ${w.active===1?'day':'days'}</span></div>
 <div class="ring" aria-label="${w.done} of ${w.scheduled} planned sessions complete"><svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="41"/><circle cx="48" cy="48" r="41" stroke-dasharray="${ratio*257.61} 258" opacity="${ratio?1:0}"/></svg><strong>${w.done}/${w.scheduled}</strong><small>planned</small></div></div>
 <div class="weekmarks">${dayMarks}</div></div>
 ${visible('plan')&&!weekOffset?`<h3>Up next</h3>${upcomingWidget()}`:''}
 ${visible('movement')||visible('strength')?`<h3>Weekly totals</h3><div class="tiles">${visible('movement')?tile('Cardio',Number(w.minutes.toFixed(1)),'min',delta(w.minutes,prior.minutes,'min')||w.cardio.length===1?'1 activity':w.cardio.length+' activities',1,'run')+tile('Distance',Number(w.km.toFixed(2)),'km',delta(w.km,prior.km,'km')||'Logged distance',1,'walk'):''}${visible('strength')?tile('Strength',w.gym.length,'',w.gym.length===1?'Workout':'Workouts',0,'lift')+tile('Working sets',w.sets,'',delta(w.sets,prior.sets,'sets')||'Excludes warm-ups',0,'check'):''}</div>`:''}
 ${visible('weight')?`<button class="wide weightline" onclick="viewMetric(2)"><span>Body weight<small>${last?'Last logged '+formatDay(last.date):'No entries yet'}</small></span><b>${last?esc(last.w)+' kg':'Log weight'}</b>${glyph('next')}</button>`:''}
 ${visible('recent')&&first?`<h3>Latest this week</h3><button class="wide recent" onclick="historyFilter='All';nav('History')"><span class="badge">${glyph(sport(first,!!first.exercises))}</span><span>${esc(first.name)}<small>${formatDay(first.date)} · ${recordStats({...first,gym:!!first.exercises})}</small></span>${glyph('next')}</button>`:''}`
}

