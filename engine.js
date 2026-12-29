/* Pure training rules, shared with tests. */
const Training=(()=>{
const levels=[[60,120,6],[75,120,6],[90,120,6],[120,120,5],[150,120,5],[180,120,5],[240,120,4],[300,120,4],[480,120,3],[1500,0,1],[1800,0,1]];
function running(logs,level=0,threshold=2){let n=0;for(const l of logs){if(l.level!==level||!l.complete||l.pain||l.rpe<1||l.rpe>5||l.recovery==='poor')break;n++}return {count:n,next:n>=threshold?Math.min(level+1,levels.length-1):level};}
function walking(logs,minutes,cap=60){let n=0;for(const l of logs){if(!l.complete||l.pain||l.rpe<1||l.rpe>5||l.recovery==='poor'||l.target!==minutes)break;n++}return n>=2?Math.min(cap,minutes+5):minutes;}
function phase(level,seconds){let [j,w,r]=levels[level],t=seconds-300;if(t<0)return 'Warm-up · '+Math.ceil(-t)+'s';if(t<(j+w)*r){let x=t%(j+w);return `${x<j?'Jog':'Walk'} · ${Math.floor(t/(j+w))+1}/${r} · ${Math.ceil(x<j?j-x:j+w-x)}s`;}return t<(j+w)*r+300?'Cooldown walk':'Finished';}
function duration(level){let [j,w,r]=levels[level];return (600+(j+w)*r)/60;}
return {levels,running,walking,phase,duration};})();
if(typeof module!=='undefined')module.exports=Training;
