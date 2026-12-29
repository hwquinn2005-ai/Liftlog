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

const prevProgress6=progress;progress=function(){
 prevProgress6();let records=new Map();for(let s of db.sessions.filter(s=>s.date<=today()))for(let e of s.exercises){if(e.name.toLowerCase().includes('assisted'))continue;for(let l of work(e)){if(!records.has(e.id)||l.w>records.get(e.id).w)records.set(e.id,{name:e.name,w:l.w,date:s.date})}}let bw=db.body.filter(b=>b.date<=today()).sort((a,b)=>a.date.localeCompare(b.date));$('#main').insertAdjacentHTML('beforeend',`<section data-panel="0"><h3>All-time records</h3>${[...records.values()].map(r=>`<p>${esc(r.name)} <strong>${r.w} kg</strong><small> · ${r.date}</small></p>`).join('')||'<p>No records yet.</p>'}</section><section data-panel="2"><h3>Seven-day weight average</h3>${chart(bw.map(b=>{let a=bw.filter(x=>x.date>=shift(b.date,-6)&&x.date<=b.date);return {d:b.date,v:a.reduce((n,x)=>n+x.w,0)/a.length}}).filter(b=>b.d>=(reportWeek||shift(today(),-range+1))&&(!reportWeek||b.d<=shift(reportWeek,6))),'kg')}</section>`);let groups=[...$('#main').querySelectorAll(':scope > section')];
 if(!groups.length)return;
 const main=$('#main');
 const panels=i=>groups.filter(g=>+g.dataset.panel===i);
 const cardio=panels(1), strength=panels(0), weight=panels(2);
 const charts=cardio.filter(g=>!g.querySelector('.empty'));
 if(charts.length)cardio[0].querySelector('h3').textContent='Cardio time by day';
 else cardio[0].innerHTML='<h3>Cardio</h3><p class="muted">No walks or runs in this period.</p>';
 if(!db.sessions.length)strength[0].innerHTML='<h3>Strength</h3><p class="muted">Log a workout to track your lifts here.</p>';
 if(!records.size)strength[1].remove();
 if(weight[1].querySelector('.empty')||weight[0].querySelector('.single'))weight[1].remove();
 weight[0].querySelector('.empty')?.remove();
 cardio.filter(g=>g!==cardio[0]&&!charts.includes(g)).forEach(g=>g.remove());
 for(const i of [1,0,2]){
   const list=panels(i).filter(g=>g.parentNode===main);
   list[0].id='trend-'+i;
   main.append(...list);
 }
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

;(()=>{
 if(!document.addEventListener)return;
 const main=$('#main'),bar=$('#nav'),sheet=$('#modal'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 const spring=(el,frames,ms=290)=>{
 if(!reduce.matches&&el?.animate)return el.animate(frames,{duration:ms,easing:'cubic-bezier(.18,.82,.26,1.06)'})
 };
 const page=(dx=0)=>{main.getAnimations().forEach(a=>a.cancel());spring(main,[{opacity:.64,transform:`translateX(${dx}px)`},{opacity:1,transform:'none'}],230)};
 const baseNav=nav,baseSelect=selectDay,open=modal;
 nav=function(t){
 const prev=tab,old=bar.querySelector('.active')?.getBoundingClientRect();
 baseNav(t);
 if(prev===t)return;
 const active=bar.querySelector('.active'),move=old&&active?old.left-active.getBoundingClientRect().left:0;
 page(-Math.sign(move)*12);
 if(active&&move)spring(active.querySelector('svg'),[{transform:`translateX(${move*.25}px) scale(.91)`},{transform:'none'}],260)
 };
 selectDay=function(d){
 const prev=selected;baseSelect(d);if(d!==prev)page(d>prev?38:-38);
 const chip=main.querySelector('.strip .chosen');
 if(chip)spring(chip,[{transform:'scale(.9)'},{transform:'scale(1.025)'},{transform:'none'}],275)
 };
 modal=function(html){
 const replacing=sheet.open;open(html);sheet.style.transform='';
 sheet.getAnimations().forEach(a=>a.cancel());
 spring(sheet,[{transform:replacing?'translateY(12px)':'translateY(80%)',opacity:replacing ? .7 : .92},{transform:'none',opacity:1}],replacing?180:340)
 };
 const at=(el)=>el.getBoundingClientRect();
 let p=null,blocked=0,raf=0;
 const halt=()=>{blocked=performance.now()+360};
 document.addEventListener('click',e=>{if(e.isTrusted&&e.detail&&performance.now()<blocked){e.preventDefault();e.stopImmediatePropagation()}},true);
 const selectTab=()=>{
 const rect=at(bar),buttons=[...bar.querySelectorAll('button')],width=rect.width/buttons.length;
 const index=clamp(Math.floor((p.x-rect.left)/width),0,buttons.length-1);
 p.chosen=buttons[index];
 buttons.forEach(b=>b.classList.toggle('hovered',b===p.chosen));
 const left=clamp(p.x-rect.left-width/2,0,rect.width-width);
 p.lens.style.cssText=`width:${width-6}px;transform:translateX(${left+3}px)`
 };
 function clearTarget(){
 document.querySelectorAll('.target,.beforeDrop,.afterDrop').forEach(el=>el.classList.remove('target','beforeDrop','afterDrop'))
 }
 function dragFrame(release=false){
 if(!p||p.mode!=='move')return;
 const y=p.y,x=p.x;
 const speed=y<105?-Math.min(14,(105-y)/4):y>innerHeight-72?Math.min(14,(y-innerHeight+72)/4):0;
 if(release!==true&&speed)window.scrollBy(0,speed);
 p.ghost.style.transform=`translate3d(${x-p.x0}px,${y-p.y0}px,0) scale(1.025)`;
 const el=document.elementFromPoint(x,y),part=el?.closest('.boardedit'),slot=el?.closest('.slot');
 clearTarget();p.dest=null;
 if(part&&slot!==p.slot){
 p.dest=+part.dataset.part;p.index=boardDraft[p.dest].items.length;
 if(slot){
 const r=at(slot),after=r.width>at(part).width*.7?y>r.top+r.height/2:x>r.left+r.width/2;
 p.index=+slot.dataset.item+Number(after);
 slot.classList.add(after?'afterDrop':'beforeDrop')
 }else part.classList.add('target')
 }
 if(release!==true)raf=requestAnimationFrame(dragFrame)
 }
 function startMove(){
 const r=at(p.slot);p.mode='move';p.ghost=p.slot.cloneNode(true);
 p.ghost.classList.add('floating');p.ghost.inert=true;
 p.ghost.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
 document.body.append(p.ghost);p.slot.classList.add('vacant');dragFrame()
 }
 function longPress(){
 if(!p||p.mode!=='hold'||boardDraft)return;
 const old=at(p.slot);boardDraft=readBoard();editBoard();
 p.slot=main.querySelector(`[data-section="${p.i}"][data-item="${p.j}"]`);
 window.scrollBy(0,at(p.slot).top-old.top);
 p.mode='ready';halt();spring(p.slot,[{transform:'scale(.94)'},{transform:'none'}])
 }
 document.addEventListener('contextmenu',e=>{if(e.target.closest('.slot,nav'))e.preventDefault()});
 document.addEventListener('pointerdown',e=>{
 if(p||!e.isPrimary||e.button!==0)return;
 blocked=0;
 const t=e.target,slot=t.closest('.slot');
 if(t.closest('input,textarea,select,[contenteditable],.jump'))return;
 let mode;
 if(sheet.open){if(!t.closest('dialog h2')||sheet.scrollTop>1)return;mode='sheet'}
 else if(t.closest('nav'))mode='tabs';
 else if(slot)mode=boardDraft?t.closest('.sizer')?'resize':'ready':'hold';
 else if(t.closest('main')&&!boardDraft&&(tab==='Schedule'||t.closest('.weekpanel,.weeknav')))mode='swipe';
 else if(e.pointerType==='mouse'&&t.closest('main')&&!boardDraft)mode='edge';
 else return;
 p={mode,mouse:e.pointerType==='mouse',summary:!!t.closest('.weekpanel'),id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,time:e.timeStamp,v:0,slot};
 if(slot){
 p.i=+slot.dataset.section;p.j=+slot.dataset.item;
 if(mode==='hold')p.timer=setTimeout(longPress,470);
 if(mode==='resize'){p.r=at(slot);p.original=boardDraft[p.i].items[p.j].size}
 }
 if(mode==='tabs'){
 p.lens=document.createElement('span');p.lens.className='tabLens';bar.prepend(p.lens);bar.classList.add('tracking');selectTab()
 }
 },true);
 function track(e){
 if(!p||p.id!==e.pointerId)return;
 const dt=e.timeStamp-p.time;
 if(dt>0)p.v=.35*p.v+.65*(e.clientX-p.x)/dt;
 p.time=e.timeStamp;p.x=e.clientX;p.y=e.clientY;
 const dx=p.x-p.x0,dy=p.y-p.y0;
 if(!p.moved&&Math.hypot(dx,dy)<6)return;
 p.moved=true;clearTimeout(p.timer);
 if(p.mode==='hold')p.mode=p.summary?'swipe':'edge';
 if((p.mode==='edge'||p.mode==='swipe')&&Math.abs(dy)>Math.abs(dx)){
 const boundary=dy>0?scrollY<=0:innerHeight+scrollY>=document.documentElement.scrollHeight-2;
 if(!boundary||!p.mouse||reduce.matches){p=null;return}
 p.mode='pull'
 }
 if(p.mode==='edge'){p=null;return}
 if(p.mode==='pull'){
 const distance=innerHeight*.28;
 const offset=distance*.55*Math.abs(dy)/(distance+.55*Math.abs(dy));
 main.style.transform='translateY('+Math.sign(dy)*offset+'px)';return
 }
 if(p.mode==='tabs'){selectTab();return}
 if(p.mode==='ready')startMove();
 if(p.mode==='resize'){
 const w=at(p.slot.parentElement).width,h=parseFloat(getComputedStyle(p.slot.parentElement).gridAutoRows);
 const wide=p.r.width+dx>w*.74,tall=p.r.height+dy>h*1.53;
 const size=wide?(tall?'f':'h'):(tall?'v':'q');
 const a=boardDraft[p.i].items[p.j];
 if(a.size!==size){
 const r=at(p.slot);p.slot.classList.replace('sz-'+a.size,'sz-'+size);a.size=size;
 const now=at(p.slot);spring(p.slot,[{transformOrigin:'top left',transform:`scale(${r.width/now.width},${r.height/now.height})`},{transformOrigin:'top left',transform:'none'}],190)
 }
 }
 if(p.mode==='swipe'){
 if(Math.abs(dx)<Math.abs(dy)*1.25){p=null;return}
 p.mode='day';main.getAnimations().forEach(a=>a.cancel())
 }
 if(p.mode==='day'&&!reduce.matches){
 const limit=tab==='Dashboard'&&!weekOffset&&dx<0?36:150;
 main.style.transform=`translateX(${Math.sign(dx)*limit*(1-Math.exp(-Math.abs(dx)/limit))}px)`
 }
 if(p.mode==='sheet'&&!reduce.matches)sheet.style.transform=`translateY(${dy<0?-30*(1-Math.exp(dy/65)):dy*.87}px)`
 }
 document.addEventListener('pointermove',track,true);
 function end(e,cancel=false){
 if(!p||p.id!==e.pointerId)return;
 if(!cancel&&p.moved){
 if(e.clientX!==p.x||e.clientY!==p.y)track(e);
 if(!p)return;
 if(p.mode==='move')dragFrame(true)
 }
 const s=p;p=null;clearTimeout(s.timer);cancelAnimationFrame(raf);
 const dx=s.x-s.x0,dy=s.y-s.y0;
 if(s.moved||s.mode==='resize')halt();
 if(s.mode==='tabs'){
 s.lens.remove();bar.classList.remove('tracking');s.chosen.classList.remove('hovered');
 if(s.moved&&!cancel&&Math.abs(dy)<110)s.chosen.click()
 }
 if(s.mode==='pull'){
 const transform=main.style.transform;main.style.transform='';
 spring(main,[{transform},{transform:'none'}],420);return
 }
 if(s.mode==='day'||s.mode==='sheet'){
 const el=s.mode==='day'?main:sheet,from=el.style.transform;el.style.transform='';
 const fast=Math.abs(s.v)>.36&&s.v*dx>0&&e.timeStamp-s.time<100;
 if(!cancel&&s.mode==='day'&&Math.abs(dx)>(fast?26:Math.min(82,innerWidth*.18))){
 const step=dx<0?1:-1;
 if(tab==='Schedule')return selectDay(shift(selected,step));
 if(weekOffset+step<=0){weekOffset+=step;render();page(step*32);return}
 }
 if(!cancel&&s.mode==='sheet'&&dy>85){
 const anim=spring(sheet,[{transform:from},{transform:'translateY(105%)'}],180);
 if(anim)anim.onfinish=()=>closeModal();else closeModal();return
 }
 if(from)spring(el,[{transform:from},{transform:'none'}],330)
 }
 if(s.mode==='move'||s.mode==='resize'){
 clearTarget();s.ghost?.remove();
 const item=boardDraft[s.i].items[s.j];
 if(cancel&&s.mode==='resize')item.size=s.original;
 if(!cancel&&s.mode==='move'&&s.dest!=null){
 boardDraft[s.i].items.splice(s.j,1);
 boardDraft[s.dest].items.splice(s.index-Number(s.dest===s.i&&s.j<s.index),0,item)
 }
 editBoard();
 const i=boardDraft.findIndex(b=>b.items.includes(item)),j=boardDraft[i].items.indexOf(item);
 spring(main.querySelector(`[data-section="${i}"][data-item="${j}"]`),[{transform:'scale(1.035)'},{transform:'none'}])
 }
 }
 document.addEventListener('pointerup',e=>end(e),true);
 document.addEventListener('pointercancel',e=>end(e,true),true);
 window.addEventListener('blur',()=>{if(p)end({pointerId:p.id},true)});
})();

