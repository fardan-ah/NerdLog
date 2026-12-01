const fmt=ms=>{ms=Math.max(0,Math.floor(ms/1000));const p=n=>String(n).padStart(2,'0');return p(Math.floor(ms/3600))+':'+p(Math.floor(ms%3600/60))+':'+p(ms%60)};
const tot=(t,a=0,b=Infinity)=>t.sessions.reduce((x,s)=>x+Math.max(0,Math.min(s.e||Date.now(),b)-Math.max(s.s,a)),0);
const isAct=t=>t.sessions.length&&!t.sessions[t.sessions.length-1].e;
const dayStart=()=>{const d=new Date();d.setHours(0,0,0,0);return+d};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>document.querySelector(s);
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return`hsl(${h} 70% 62%)`};

const IC={dash:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
tickets:'<path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z"/><path d="M13 5v14" stroke-dasharray="2 3"/>',
work:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
calc:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01M16 18h.01"/>',
play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',pause:'<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
check:'<path d="M4 12.5l5 5L20 6.5"/>',minus:'<path d="M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',msg:'<path d="M4 5h16v11H9l-5 4z"/>',chev:'<path d="M6 9l6 6 6-6"/>',pend:'<path d="M6 3h12M6 21h12M8 3v4l4 5-4 5v4M16 3v4l-4 5 4 5v4"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',max:'<rect x="5" y="5" width="14" height="14" rx="1.5"/>',rest:'<rect x="4" y="8" width="12" height="12" rx="1.5"/><path d="M8 8V5.5A1.5 1.5 0 0 1 9.5 4h9A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H16"/>'};
const ic=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
const istT=()=>new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true}).toUpperCase();
const istNow=()=>new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:true}).toUpperCase();

/* in-app dialogs: dlg(msg,{ok,danger,cancel,title}) -> Promise<boolean>; note(msg) */
function dlg(msg,o={}){const prev=document.activeElement;return new Promise(res=>{
const w=document.createElement('div');w.className='ov dlg';const cancel=o.cancel!==false;
w.innerHTML=`<div class="md dm"><h2>${esc(o.title||(cancel?'Please confirm':'Heads up'))}</h2><p>${esc(msg)}</p><div class=bar style="justify-content:flex-end;margin:20px 0 0">${cancel?'<button data-x=0>Cancel</button>':''}<button class="pri${o.danger?' dg':''}" data-x=1>${esc(o.ok||'OK')}</button></div></div>`;
const done=v=>{document.removeEventListener('keydown',kd,true);w.remove();try{prev&&prev.focus&&prev.focus()}catch{}res(v)};
const kd=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(false)}};
w.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b)done(b.dataset.x==='1')});
w.addEventListener('mousedown',e=>{if(e.target===w)e.stopPropagation()});
document.addEventListener('keydown',kd,true);document.body.appendChild(w);
(o.danger&&cancel?w.querySelector('[data-x="0"]'):w.querySelector('[data-x="1"]')).focus()})}
const note=(m,t)=>dlg(m,{cancel:false,title:t});

const rmApply=()=>{const r=localStorage.getItem('nl_rm')==='1';document.documentElement.classList.toggle('rm',r);document.querySelectorAll('svg').forEach(s=>{try{r?s.pauseAnimations():s.unpauseAnimations()}catch{}})};
rmApply();addEventListener('storage',e=>{if(e.key==='nl_rm')rmApply()});
