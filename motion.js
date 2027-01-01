(()=>{
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const toast=document.createElement('div');toast.className='lift-toast';toast.hidden=true;toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);let timeout;
function notify(message){clearTimeout(timeout);toast.hidden=true;toast.replaceChildren();const mark=document.createElement('span');mark.textContent='✓';mark.setAttribute('aria-hidden','true');toast.append(mark,document.createTextNode(message));requestAnimationFrame(()=>{toast.hidden=false;timeout=setTimeout(()=>{toast.hidden=true},2200)})}
const oldFinish=finish;finish=function(){const key=active;oldFinish();if(key&&!db.drafts[key]&&db.sessions.some(s=>s.key===key))notify('Workout saved')};
const oldCardio=cardioFinish;cardioFinish=function(){const key=cardioKey;oldCardio();if(key&&!db.cardioDrafts[key]&&db.cardioLogs.some(s=>s.key===key))notify('Activity saved')};
})();

// Exact critically damped response, with velocity in CSS pixels/second.
function springStep(x,v,target,rate,dt){
 const offset=x-target,k=v+rate*offset,decay=Math.exp(-rate*dt);
 return [target+(offset+k*dt)*decay,(v-rate*k*dt)*decay]
}
function installLiftMotion(){
 const root=$('#main'),bar=$('#nav'),sheet=$('#modal'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const rates={control:39,sheet:25,layout:29,indicator:32};
 const jobs=new Map(),timed=new Set();
 let frame=0;
 function advance(now){
 frame=0;
 for(const [key,s] of jobs){
 if(!s.el.isConnected){jobs.delete(key);continue}
 const dt=Math.max(0,(now-s.time)/1000);s.time=now;
 [s.x,s.v]=springStep(s.x,s.v,s.to,s.rate,dt);
 if(reduce.matches||Math.abs(s.x-s.to)<.08&&Math.abs(s.v)<2){
 jobs.delete(key);s.draw(s.to);s.done?.()
 }else s.draw(s.x)
 }
 if(jobs.size&&!frame)frame=requestAnimationFrame(advance)
 }
 function settle(el,key,from,to,draw,mode='layout',velocity,done){
 const old=jobs.get(key);jobs.delete(key);
 if(reduce.matches){draw(to);done?.();return}
 const s={x:old?.x??from,v:velocity??old?.v??0,el,to,draw,rate:rates[mode],done,time:performance.now()};
 if(s.x===to&&!s.v){draw(to);done?.();return}
 draw(s.x);jobs.set(key,s);if(!frame)frame=requestAnimationFrame(advance)
 }
 function fade(el,ms=130){
 if(!el?.animate||reduce.matches)return;
 const a=el.animate([{opacity:.32},{opacity:1}],{duration:ms,easing:'ease-out'});
 timed.add(a);a.onfinish=a.oncancel=()=>timed.delete(a)
 }
 reduce.addEventListener('change',()=>{if(reduce.matches){for(const a of timed)a.cancel();if(frame)cancelAnimationFrame(frame);advance(performance.now())}});
 const rect=e=>e.getBoundingClientRect();
 const nodes=(s,base=root)=>Array.from(base.querySelectorAll(s));
 const visible=r=>r.bottom>=0&&r.top<=innerHeight;
 function move(el,before,scale=false){
 if(reduce.matches||!el||!before)return;
 jobs.delete(el);el.style.transform='';
 const after=rect(el);
 if((!visible(after)&&!el.closest('dialog'))||!after.width||!before.width||!after.height)return;
 const x=before.left-after.left,y=before.top-after.top;
 const w=scale?before.width/after.width:1,h=scale?before.height/after.height:1;
 if(Math.abs(x)+Math.abs(y)+Math.abs(w-1)+Math.abs(h-1)<.01)return;
 el.style.transformOrigin='0 0';
 settle(el,el,100,0,n=>{
 const t=n/100;
 el.style.transform=t?`translate3d(${x*t}px,${y*t}px,0) scale(${1+(w-1)*t},${1+(h-1)*t})`:'';
 if(!t)el.style.transformOrigin=''
 })
 }
 let indicator=null;
 function place(x){indicator=x;bar.style.setProperty('--indicator',x+'px')}
 function syncBar(instant=false){
 const b=bar.querySelector('.active');if(!b||bar.hidden||!bar.offsetWidth)return;
 const x=b.offsetLeft+b.offsetWidth/2;
 if(instant||indicator===null){jobs.delete(bar);place(x)}
 else if(jobs.get(bar)?.to!==x)settle(bar,bar,indicator,x,place,'indicator')
 }
 bar.classList.add('motionNav');syncBar(true);
 window.addEventListener('resize',()=>syncBar(true));
 let offset=0,source=null,originBox=null;
 function shiftSheet(y){
 offset=y;
 if(originBox&&y){
 const {dx,dy,w,h}=originBox;
 const fraction=y/100;
 sheet.style.transformOrigin='0 0';
 sheet.style.transform=`translate3d(${dx*fraction}px,${dy*fraction}px,0) scale(${1+(w-1)*fraction},${1+(h-1)*fraction})`;
 sheet.style.opacity=String(1-.45*fraction)
 }else{
 sheet.style.opacity='';sheet.style.transformOrigin='';
 sheet.style.transform=y?`translate3d(0,${y}px,0)`:''
 }
 sheet.style.setProperty('--shade',Math.max(0,1-Math.max(y,0)/(originBox?100:Math.max(1,sheet.offsetHeight))))
 }
 function detachOrigin(){
 if(!originBox)return;
 const y=offset*originBox.dy/100;
 originBox=null;shiftSheet(y)
 }
 function dragSheet(y){jobs.delete(sheet);shiftSheet(y)}
 function releaseSheet(close,v=0){
 if(!sheet.open)return;
 if(originBox&&close){
 settle(sheet,sheet,offset,100,shiftSheet,'sheet',undefined,()=>closeModal());return
 }
 settle(sheet,sheet,offset,close?sheet.offsetHeight+10:0,shiftSheet,'sheet',v,close?()=>closeModal():null)
 }
 const oldModal=modal,oldClose=closeModal;
 closeModal=function(){jobs.delete(sheet);originBox=null;shiftSheet(0);oldClose()};
 modal=function(html){
 const swap=sheet.open,anchor=source;
 oldModal(html);
 const heading=sheet.querySelector('h2');
 if(!swap&&!reduce.matches){
 const dest=rect(sheet),box=anchor?.card;
 if(box&&visible(box)&&box.width>0&&dest.height>0){
 originBox={dx:box.left-dest.left,dy:box.top-dest.top,w:box.width/dest.width,h:Math.max(.35,Math.min(1,box.height/dest.height))};
 settle(sheet,sheet,100,0,shiftSheet,'sheet')
 }else{
 originBox=null;settle(sheet,sheet,dest.height+8,0,shiftSheet,'sheet')
 }
 }else fade(heading);
 };
 sheet.addEventListener('cancel',e=>{e.preventDefault();releaseSheet(true)});
 sheet.addEventListener('click',e=>{if(e.target.closest('.xclose,button[onclick="closeModal()"]')){e.stopPropagation();e.preventDefault();releaseSheet(true)}},true);
 function snapshot(selector,key){
 const map=new Map();
 if(!reduce.matches)for(const [i,n] of nodes(selector).entries()){
 const r=rect(n);if(visible(r))map.set(key(n,i),r)
 }
 return map
 }
 function apply(selector,key,map,scale=false){
 if(reduce.matches)return;
 nodes(selector).forEach((n,i)=>{const r=map.get(key(n,i));if(r)move(n,r,scale);else if(visible(rect(n)))fade(n)})
 }
 const widgetKey=n=>boardDraft?.[+n.dataset.section]?.items[+n.dataset.item];
 function widgetSnapshot(){return snapshot('.boardedit .slot',widgetKey)}
 function widgetApply(map){if(map)apply('.boardedit .slot',widgetKey,map,true)}
 let previewKey='';
 function previewDrop(p){
 const key=[p.i,p.j,p.dest,p.index].join(':');
 if(key===previewKey)return;
 previewKey=key;
 const all=nodes('.boardedit .slot');
 for(const el of all){
 if(el===p.slot)continue;
 const dest=+el.dataset.section===p.dest,j=+el.dataset.item;
 const offset=dest&&p.dest!=null?(j>=p.index?5:-5):0;
 const horizontal=el.classList.contains('sz-q')||el.classList.contains('sz-v');
 settle(el,'hint'+el.dataset.section+':'+j,parseFloat(el.dataset.nudge)||0,offset,n=>{
 el.dataset.nudge=n;el.style.translate=n?(horizontal?n+'px 0':'0 '+n+'px'):''
 },'control')
 }
 }
 const oldRender=render;
 const byAction=n=>n.getAttribute('onclick'),byIndex=(_,i)=>i;
 render=function(){
 const same=document.body.dataset.screen===tab;
 const workout=same&&tab==='Workout',history=same&&tab==='History',chart=same&&tab==='Progress';
 const oldEntries=history&&snapshot('.record',byAction);
 const oldExercises=workout&&snapshot('.exercise',byIndex);
 const oldCharts=chart&&!reduce.matches?chartState():null;
 const oldMetrics=same&&tab==='Dashboard'&&!boardDraft?nodes('.tile strong').map(n=>n.textContent):[];
 oldRender();syncBar();
 if(history)apply('.record',byAction,oldEntries);
 if(workout)apply('.exercise',byIndex,oldExercises);
 if(!same&&tab==='Workout'&&source){
 const title=root.querySelector('h2');
 if(title)move(title,source.title);
 const first=root.querySelector('.exercise');
 if(first)move(first,source.card,true)
 }
 if(oldCharts)updateCharts(oldCharts);
 if(oldMetrics.length)nodes('.tile strong').forEach((n,i)=>{if(oldMetrics[i]!==n.textContent)fade(n)})
 };
 document.addEventListener('click',e=>{
 const item=e.target.closest('.record,.session,.graphcard,.nextup');
 source=item?{card:rect(item),title:rect(item.querySelector('h3,b,span:not(.badge)')||item)}:null;
 setTimeout(()=>{source=null},0);
 const summary=e.target.closest('summary');
 if(!summary||reduce.matches)return;
 const details=summary.parentElement;
 if(details.tagName!=='DETAILS')return;
 e.preventDefault();
 const expanding=!details.open||details.dataset.closing==='1';
 const height=rect(details).height;
 if(expanding)details.open=true;
 details.style.height='auto';
 const target=expanding?rect(details).height:rect(summary).height+2;
 details.dataset.closing=expanding?'0':'1';details.style.overflow='hidden';
 settle(details,details,height,target,h=>details.style.height=h+'px','layout',undefined,()=>{
 details.open=expanding;details.style.height='';details.style.overflow='';delete details.dataset.closing
 })
 },true);
 document.addEventListener('change',e=>{
 if(!e.target.matches('input[type=checkbox]')||reduce.matches)return;
 const check=e.target;
 settle(check,check,.84,1,v=>check.style.scale=v===1?'':String(v),'control')
 },true);
 const oldTick=tick;
 tick=function(){
 const timer=$('#timer'),shown=timer?.style.display==='block';
 oldTick();if(timer&&!shown&&timer.style.display==='block')fade(timer)
 };
 const oldAdd=addSet;
 addSet=function(i,warm){oldAdd(i,warm);const ex=nodes('.exercise')[i];if(ex){const rows=nodes('.sets',ex);fade(warm?rows[1]:rows.at(-1))}}


 function chartState(){
 const state=new Map();
 for(const chart of nodes('.chart')){
 if(!visible(rect(chart)))continue;
 const svg=chart.querySelector('svg'),poly=svg?.querySelector('polyline');
 if(poly)state.set(chart.closest('section')?.querySelector('h3')?.textContent,poly.getAttribute('points'))
 }
 return state
 }
 function updateCharts(state){
 for(const chart of nodes('.chart')){
 if(!visible(rect(chart)))continue;
 const svg=chart.querySelector('svg'),poly=svg?.querySelector('polyline');
 if(!poly)continue;
 const prev=state.get(chart.closest('section')?.querySelector('h3')?.textContent);
 const next=poly.getAttribute('points');
 if(prev===next)continue;
 if(!prev){fade(svg);continue}
 const parse=s=>s.trim().split(/\s+/).map(p=>p.split(',').map(Number));
 const a=parse(prev),b=parse(next),dots=nodes('circle',svg);
 if(a.length>160||b.length>160||dots.length!==b.length){fade(svg);continue}
 const pairs=b.map(([x,y],i)=>{
 const f=i*(a.length-1)/Math.max(1,b.length-1),j=Math.floor(f),k=Math.min(j+1,a.length-1);
 return [x,y,a[j][1]+(a[k][1]-a[j][1])*(f-j)-y]
 });
 nodes('text',svg).forEach(t=>fade(t));
 settle(poly,poly,100,0,n=>{
 poly.setAttribute('points',pairs.map(([x,y,d],i)=>{
 const cy=y+d*n/100;dots[i]?.setAttribute('cy',cy);return x+','+cy
 }).join(' '))
 })
 }
 }
 let scrub=null;
 function readPoint(e){
 const {svg,dots,readout}=scrub,r=rect(svg);
 const x=(e.clientX-r.left)/r.width*330;
 let lo=0,hi=dots.length-1;
 while(lo<hi){const m=(lo+hi)>>1;if(+dots[m].getAttribute('cx')<x)lo=m+1;else hi=m}
 if(lo&&Math.abs(+dots[lo-1].getAttribute('cx')-x)<Math.abs(+dots[lo].getAttribute('cx')-x))lo--;
 const dot=dots[lo];
 if(dot===scrub.dot)return;
 scrub.dot?.classList.remove('reading');dot.classList.add('reading');scrub.dot=dot;
 readout.textContent=dot.querySelector('title').textContent
 }
 root.addEventListener('pointerdown',e=>{
 const svg=e.target.closest('.chart svg');if(!svg||!e.isPrimary)return;
 const dots=nodes('circle,rect[data-bar]',svg),readout=svg.parentElement.querySelector('.chart-readout');
 if(!dots.length||!readout)return;
 scrub={id:e.pointerId,dots,svg,readout};svg.setPointerCapture(e.pointerId);readPoint(e)
 });
 root.addEventListener('pointermove',e=>{if(scrub?.id===e.pointerId)readPoint(e)});
 function stopRead(e){if(scrub?.id===e.pointerId){scrub.dot?.classList.remove('reading');scrub=null}}
 for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,stopRead);
 function followSwipe(x){
 if(reduce.matches)return;
 const strip=root.querySelector('.strip .chosen');
 if(!strip)return;
 jobs.delete(strip);
 strip.style.setProperty('--travel',clampMotion(x*.17,-46,46)+'px')
 }
 function resetSwipe(){
 const strip=root.querySelector('.strip .chosen');if(!strip)return;
 const x=parseFloat(strip.style.getPropertyValue('--travel'))||0;
 settle(strip,strip,x,0,v=>strip.style.setProperty('--travel',v+'px'),'indicator')
 }
 function clampMotion(n,min,max){return Math.min(max,Math.max(min,n))}
 return {syncBar,previewDrop,widgetSnapshot,widgetApply,dragSheet,releaseSheet,followSwipe,resetSwipe,
 grabSheet(){jobs.delete(sheet);detachOrigin();return offset},place(x){jobs.delete(bar);place(x)}}
}

