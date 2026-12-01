let S={tickets:[]};
function ico(){const r=S.tickets.some(isAct)&&!$('#n').value.trim(),nm=r?'pause':'play';if(ico.l!==nm){ico.l=nm;$('#s').innerHTML=ic(nm,16)}$('#s').title=r?'Pause':'Start'}
function render(){const a=S.tickets.find(isAct);
if(cfo&&!a)cf(false);$('#st').textContent=a?a.name:'Idle';$('#pill').classList.toggle('run',!!a);ico();if(ddo)fillDD();tick()}
function tick(){const a=S.tickets.find(isAct);$('#tm').textContent=a?fmt(tot(a)):'00:00:00';$('#it').textContent='IST '+istT()}
$('#s').onclick=()=>{const v=$('#n').value.trim();if(v){api.start(v);$('#n').value=''}else if(S.tickets.some(isAct))api.pause();else $('#n').focus()};
$('#n').onkeydown=e=>{if(e.key==='Enter')$('#s').click();else if(e.key==='Escape')hideDD()};$('#n').oninput=()=>{ico();if(ddo)fillDD()};
let cfo=false;const cf=v=>{cfo=v;$('#cf').classList.toggle('on',v)};
$('#d').onclick=()=>{const a=S.tickets.find(isAct);if(!a)return;$('#cft').textContent='Mark "'+a.name+'" as completed?';cf(true);$('#cfy').focus()};
$('#cfy').onclick=()=>{cf(false);api.done()};$('#cfn').onclick=()=>cf(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cfo)cf(false)});
$('#x').onclick=()=>api.hideMini();
$('#ico').innerHTML=ic('clock',18);$('#d').innerHTML=ic('check',16);$('#x').innerHTML=ic('minus',16);
api.on(d=>{S=d;render()});setInterval(()=>{if(!document.hidden)tick()},1000);
api.get().then(d=>{S=d;render()});

let ddo=false;
const hm=ms=>{const m=Math.round(ms/6e4);return Math.floor(m/60)+'h '+m%60+'m'};
const dlab=t=>{const n=Math.round((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5);return n<=0?'today':n===1?'yesterday':new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
const SL={paused:'Paused',completed:'Completed'},SC={paused:'#f59e0b',completed:'#6b7280'};
function fillDD(){const q=$('#n').value.trim().toLowerCase(),now=Date.now(),
L=S.tickets.filter(t=>t.status==='paused'&&!isAct(t)&&t.sessions.length&&t.name.toLowerCase().includes(q)).map(t=>({t,last:Math.max(...t.sessions.map(s=>s.e||now))})).sort((a,b)=>b.last-a.last).slice(0,40);
$('#dd').innerHTML='<div class=mh>PAUSED</div><div id=dl2>'+(L.map(({t,last})=>`<div class=ro data-n="${esc(t.name)}"><i class=dt style="background:${SC[t.status]||'#555'}"></i><div class=nx><div class=nn>${esc(t.name)}</div><div class=ss>${SL[t.status]||''} · ${hm(tot(t))} · ${dlab(last)}</div></div>${ic('play',14)}</div>`).join('')||'<div class=em>No paused tickets</div>')+'</div>';
api.compact(116+$('#dd').offsetHeight+6)}
function showDD(){ddo=true;$('#ar').classList.add('o');$('#dd').style.display='block';fillDD()}
function hideDD(){ddo=false;$('#ar').classList.remove('o');$('#dd').style.display='none';api.compact(116);setTimeout(()=>{if(!ddo)api.compact(116)},250)}
$('#ar').innerHTML=ic('chev',16);$('#ar').onclick=()=>ddo?hideDD():showDD();document.addEventListener('mousedown',e=>{if(ddo&&!e.target.closest('#dd,#ar'))hideDD()});window.onblur=()=>{if(ddo)hideDD()};
$('#dd').onmousedown=e=>{e.preventDefault();const r=e.target.closest('.ro');if(r){api.start(r.dataset.n);$('#n').value='';hideDD()}};
