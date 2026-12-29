(()=>{
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const toast=document.createElement('div');toast.className='lift-toast';toast.hidden=true;toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);let timeout;
function notify(message){clearTimeout(timeout);toast.hidden=true;toast.replaceChildren();const mark=document.createElement('span');mark.textContent='✓';mark.setAttribute('aria-hidden','true');toast.append(mark,document.createTextNode(message));requestAnimationFrame(()=>{toast.hidden=false;timeout=setTimeout(()=>{toast.hidden=true},2200)})}
const oldFinish=finish;finish=function(){const key=active;oldFinish();if(key&&!db.drafts[key]&&db.sessions.some(s=>s.key===key))notify('Workout saved')};
const oldCardio=cardioFinish;cardioFinish=function(){const key=cardioKey;oldCardio();if(key&&!db.cardioDrafts[key]&&db.cardioLogs.some(s=>s.key===key))notify('Activity saved')};
})();
