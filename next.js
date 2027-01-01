/* v5 additions; preserve existing records and identifiers. */
function cardioGroup(p){return p.interval?'running':p.name.toLowerCase().includes('incline')?'incline':'walking'}
function cardioHistory(p,d){return db.cardioLogs.filter(l=>l.date<d&&cardioGroup(l)===cardioGroup(p)).sort((a,b)=>b.date.localeCompare(a.date)||(+b.ended||0)-(+a.ended||0))}
function adaptive(p,d){if(cardioGroup(p)==='incline')return p;let h=cardioHistory(p,d),mode=db.cardioMode?.[cardioGroup(p)]||'auto';if(p.interval){let level=h[0]?.level??0;let result=Training.running(h,level);let next=mode==='auto'?result.next:level;return {...p,level:next,minutes:Training.duration(next),suggested:result.next,streak:result.count}}let target=h[0]?.target??p.minutes;return {...p,minutes:mode==='auto'&&cardioGroup(p)==='walking'?Training.walking(h,target,60):p.minutes};}
const originalCardioFor=cardioFor;cardioFor=function(d){return originalCardioFor(d).map(x=>({...x,p:db.cardioOverrides[x.key]?x.p:adaptive(x.p,d)}))};

function activityNumber(label,key,value,step='0.1'){
 return `<label>${label}<input id="${key==='minutes'?'cmin':key}" inputmode="decimal" type="number" min="0" step="${step}" value="${esc(value)}" oninput="cardioField('${key}',this.value)"></label>`
}
cardioOpen=function(key){
 cardioKey=key;
 let p=cardioFor(key.split('|')[0]).find(x=>x.key===key)?.p||db.cardioLogs.find(x=>x.key===key);
 if(!p)return;
 const old=db.cardioLogs.find(x=>x.key===key);
 const c=sessionForm=structuredClone(db.cardioDrafts[key]||old||{name:p.name,minutes:p.minutes,target:p.minutes,km:'',notes:'',interval:!!p.interval,level:p.level??0,rpe:0,complete:false,pain:false,recovery:'normal'});
 if(!old&&!db.cardioDrafts[key])c.minutes=0;
 delete c.started;delete c.elapsed;
 const incline=cardioGroup(c)==='incline';
 if(incline){const last=cardioHistory(c,key.split('|')[0])[0];c.grade??=last?.grade??3;c.speed??=last?.speed??4.5}
 modal(`<h2>${esc(c.name)}</h2>
 ${c.interval?`<label>Interval level<select onchange="cardioField('level',+this.value);cardioField('minutes',Training.duration(+this.value));cardioField('target',sessionForm.minutes);cardioOpen(cardioKey)">
 ${Training.levels.map(([j,w,r],i)=>`<option value="${i}" ${i===c.level?'selected':''}>${i+1} · ${r} × ${j}s run${w?' / '+w+'s walk':''}</option>`).join('')}</select></label><small>Includes 5 minutes each for warm-up and cool-down.</small>`:''}
 <div class="durationHead"><strong>Duration</strong>${c.target?`<button onclick="usePlannedDuration()">Use planned ${durationText(c.target,true)}</button>`:''}</div>
 ${durationFields(c.minutes)}${activityNumber('Distance (km)','km',c.km,'0.01')}
 ${incline?`<div class="pair">${activityNumber('Incline (%)','grade',c.grade,'0.5')}${activityNumber('Speed (km/h)','speed',c.speed)}</div>`:''}
 <div class="effort">Effort <small>1 easy · 10 maximum</small></div>
 <div class="rating">${Array.from({length:10},(_,i)=>`<button aria-pressed="${c.rpe===i+1}" onclick="rateEffort(this,${i+1})">${i+1}</button>`).join('')}</div>
 <label><input type="checkbox" ${c.complete?'checked':''} onchange="cardioField('complete',this.checked)">Completed as planned</label>
 <label><input type="checkbox" ${c.pain?'checked':''} onchange="cardioField('pain',this.checked)">Pain or unusual symptoms</label>
 <label><input type="checkbox" ${c.recovery==='poor'?'checked':''} onchange="cardioField('recovery',this.checked?'poor':'normal')">Poor recovery</label>
 <details ${c.notes?'open':''}><summary>Notes</summary><textarea aria-label="Notes" oninput="cardioField('notes',this.value)">${esc(c.notes)}</textarea></details>
 <div class="row savebar"><button class="primary" onclick="cardioFinish()">${old?'Update log':'Save activity'}</button><button onclick="closeModal()">Close</button></div>`)
};
function rateEffort(button,n){
 cardioField('rpe',sessionForm.rpe===n?0:n);
 for(const b of button.parentElement.children)b.setAttribute('aria-pressed',+b.textContent===sessionForm.rpe)
}
const oldCF=cardioFinish;
cardioFinish=function(){
 const c=sessionForm;if(!c)return;
 const duration=readDuration();if(duration!==undefined){
 if(!Number.isFinite(duration)||duration<=0)return alert('Enter a duration using whole hours, minutes or seconds.');
 c.minutes=duration
 }
 if(!(Number.isFinite(+c.minutes)&&+c.minutes>0&&Number.isFinite(+c.km)&&+c.km>=0)){alert('Enter a positive duration and a valid distance.');return}
 if(cardioGroup(c)==='incline')for(const k of ['speed','grade']){
 if(!Number.isFinite(+c[k])||+c[k]<0||+c[k]>20){alert('Incline and speed must be between 0 and 20.');return}c[k]=+c[k]}
 c.ended??=Date.now();db.cardioDrafts[cardioKey]=c;oldCF();sessionForm=null
};
const oldSettings=settings;settings=function(){oldSettings();$('#main').insertAdjacentHTML('afterbegin',`<section><h3>Cardio progression</h3>${['running','walking'].map(k=>`<label>${k==='running'?'Running':'Outdoor walking'}</label><select onchange="(db.cardioMode??={})['${k}']=this.value;save()"><option value="auto" ${(db.cardioMode?.[k]||'auto')==='auto'?'selected':''}>Automatic</option><option value="manual" ${db.cardioMode?.[k]==='manual'?'selected':''}>Manual / recovery</option></select>`).join('')}<small>To progress, complete two sessions as planned with effort 1–5, normal recovery and no pain. Set treadmill speed and incline manually.</small></section>`)};
const oldProgress=progress;progress=function(){oldProgress();let logs=db.cardioLogs.filter(c=>c.date>=(reportWeek||shift(today(),-range+1))&&c.date<=today()&&(!reportWeek||c.date<=shift(reportWeek,6))).sort((a,b)=>a.date.localeCompare(b.date));let runs=logs.filter(c=>c.interval&&Number.isInteger(c.level));let pace=logs.filter(c=>c.km>0).map(c=>({d:c.date,v:c.minutes/c.km}));$('#main').insertAdjacentHTML('beforeend',`<section data-panel="1"><h3>Running interval progression</h3>${chart(runs.map(c=>({d:c.date,v:Training.levels[c.level]?.[0]||0})),'sec jog')}</section><section data-panel="1"><h3>Cardio pace</h3>${chart(pace,'min/km')}</section>`)};
const oldRender5=render;
render=function(){
 oldRender5();
 if(tab!=='Schedule')return;
 const planned=new Set(occurrences(selected).map(item=>item.key));
 for(const draft of Object.values(db.drafts)){
  if(planned.has(draft.key))continue;
  const card=document.createElement('section');
  card.className='resume-card row';
  card.innerHTML=`<div><small>In progress · ${date(draft.date).toLocaleDateString('en-NZ',{weekday:'short',day:'numeric',month:'short'})}</small><h3>${esc(draft.name)}</h3></div><button class="primary">Resume</button>`;
  card.querySelector('button').onclick=()=>{active=draft.key;nav('Workout')};
  $('#main .upcoming').before(card)
 }
};

function durationText(minutes,exact=false){
 const total=Math.max(0,Math.round(Number(minutes||0)*60)),h=Math.floor(total/3600),m=Math.floor(total/60)%60,s=total%60;
 return [h?h+'h':'',m?m+'m':'',exact&&s?s+'s':''].filter(Boolean).join(' ')||(total?'<1m':'0m')
}
function durationFields(minutes,gym=false){
 const n=Math.round(Number(minutes||0)*60);
 return '<div class="durationFields">'+['Hours','Minutes','Seconds'].map((label,i)=>{
 const id=(gym?'gym':'c')+['hour','min','sec'][i],value=[Math.floor(n/3600),Math.floor(n/60)%60,n%60][i];
 return `<label>${label}<input id="${id}" inputmode="numeric" type="text" pattern="[0-9]*" placeholder="0" maxlength="5" value="${value||''}" oninput="updateDuration(${gym})"></label>`
 }).join('')+'</div>'
}
function readDuration(gym=false){
 const fields=['hour','min','sec'].map(k=>$('#'+(gym?'gym':'c')+k));
 if(!fields.every(f=>f&&typeof f.value==='string'))return;
 if(fields.some(f=>!/^\d*$/.test(f.value)))return NaN;
 const [h,m,s]=fields.map(f=>Number(f.value));
 return (h*3600+m*60+s)/60
}
function updateDuration(gym){
 const n=readDuration(gym);
 if(!Number.isFinite(n))return;
 if(gym){db.drafts[active].manualMinutes=n||null;save()}
 else cardioField('minutes',n)
}
function usePlannedDuration(){
 const n=Math.round(sessionForm.target*60);
 [Math.floor(n/3600),Math.floor(n/60)%60,n%60].forEach((v,i)=>$('#c'+['hour','min','sec'][i]).value=v||'');
 updateDuration(false)
}
const finishDuration=finish;
finish=function(){
 const n=readDuration(true);
 if(Number.isNaN(n))return alert('Use whole numbers for hours, minutes and seconds.');
 finishDuration()
}
