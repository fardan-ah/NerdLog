document.querySelectorAll('[data-ic]').forEach(e=>e.innerHTML=ic(e.dataset.ic,18));
let S={tickets:[],sheets:[]},tab='dash',cur=0,flt='all',qs='',tm,showM=false;
const LBL={in_progress:'In progress',paused:'Paused',completed:'Completed'},ST=['To do','In progress','Done','Blocked'];
const sv=()=>{clearTimeout(tm);tm=setTimeout(()=>api.sheets(S.sheets),400)};
const sc=v=>'pill s'+String(v||'To do').replace(/\W/g,'');
function render(){document.body.dataset.t=tab;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));({tickets:rT,pend:rP,work:rW,dash:rD,calc:rC})[tab]();sb()}
function go(t){tab=t;fx();render();const v=$('#v');v.classList.remove('fi');void v.offsetWidth;v.classList.add('fi')}
function sb(){const a=S.tickets.find(isAct);$('#sb').title=a?a.name:'Idle';$('#sb').innerHTML=a?`<span style="color:#34d399">\u25cf Running</span><b>${fmt(tot(a))}</b>`:'Idle<b>00:00:00</b>'}
const dk=d=>new Date(d).toLocaleDateString('en-CA'),D0=t=>{const d=new Date(t);d.setHours(0,0,0,0);return+d},nx=t=>{const d=new Date(t);d.setDate(d.getDate()+1);return+d};
const fh=m=>{m=Math.round(Math.abs(m));return Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')};
let mo=new Date(new Date().getFullYear(),new Date().getMonth(),1),sel=dk(Date.now());
const svh=()=>api.hours({hours:S.hours,cfg:S.cfg});
const okT=t=>{const o=sumSoar(t);return t.status==='completed'&&o!=null&&Math.abs(tot(t)-o)<=6e4};
const soarOk=t=>{const o=sumSoar(t);return o!=null&&Math.abs(tot(t)-o)<=6e4};
function perDay(t,cb){t.sessions.forEach(s=>{let x=s.s;const e=s.e||Date.now();while(x<e){const b=Math.min(e,nx(D0(x)));cb(dk(x),b-x);x=b}})}
function dashData(y,m){const mp=dk(new Date(y,m,1)).slice(0,7),TD={},P={list:[],ms:0,cm:0};
S.tickets.forEach(t=>{if(!t.sessions.length)return;const ok=okT(t);let mm=0;
perDay(t,(k,ms)=>{if(k.slice(0,7)!==mp)return;mm+=ms;if(ok){const z=TD[k]||(TD[k]={ms:0,l:[]});z.ms+=ms;const q=z.l.find(w=>w.t===t);q?q.ms+=ms:z.l.push({t,ms})}});
if(!soarOk(t)&&mm>0){P.list.push({t,ms:tot(t),mm});P.ms+=mm;if(t.status==='completed')P.cm+=mm}});
return{TD,P}}
let fxT;const fx=()=>{const v=$('#v');v.classList.add('fx');clearTimeout(fxT);fxT=setTimeout(()=>v.classList.remove('fx'),1000)};
function cuRun(){if(document.documentElement.classList.contains('rm'))return;document.querySelectorAll('[data-cu]').forEach(el=>{const to=+el.dataset.cu;if(!(to>0))return;const f=el.dataset.fn==='fh'?fh:v=>(v/60).toFixed(1)+'h',t0=performance.now(),step=n=>{const p=Math.min(1,(n-t0)/700);el.textContent=f(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
function doneFx(r){r.classList.add('flash');r.insertAdjacentHTML('beforeend','<svg class=tkd width=32 height=32 viewBox="0 0 24 24" fill=none stroke=#34d399 stroke-width=2.5 stroke-linecap=round stroke-linejoin=round><circle cx=12 cy=12 r=10 stroke-width=2 opacity=.5 /><path d="M7 12.5l3.5 3.5L17 9"/></svg>')}
function rD(){
const H=S.hours||(S.hours={}),C=S.cfg||(S.cfg={goal:140,off:true}),y=mo.getFullYear(),m=mo.getMonth(),n=new Date(y,m+1,0).getDate(),td=dk(Date.now()),g=C.goal*60,
{TD,P}=dashData(y,m),
D=[...Array(n)].map((_,i)=>{const d=new Date(y,m,i+1),w=d.getDay(),k=dk(d),tk=(TD[k]?TD[k].ms:0)/6e4,mn=H[k]||0;return{i:i+1,k,off:C.off&&(w===5||w===6),min:tk+mn,tk,mn}}),
W=D.filter(x=>!x.off),done=D.reduce((a,x)=>a+x.min,0),rem=Math.max(0,g-done),left=W.filter(x=>x.k>td).length,
exp=g/Math.max(1,W.length)*W.filter(x=>x.k<=td).length,diff=done-exp,pct=Math.min(1,done/g),
mn=mo.toLocaleDateString('en-GB',{month:'long',year:'numeric'}),
hh=v=>(v/60).toFixed(1).replace(/\.0$/,'')+'h',
pm=P.ms/6e4,tkS=D.reduce((q,x)=>q+x.tk,0),mnS=D.reduce((q,x)=>q+x.mn,0),sd=D.find(x=>x.k===sel)||{min:0,tk:0,mn:0},
dRows=(TD[sel]?TD[sel].l:[]).map(z=>`<div class=dr><span>${esc(z.t.name)}</span><b>${fh(z.ms/6e4)}</b></div>`).join('')+(sd.mn?`<div class=dr><span>Manual</span><b>${fh(sd.mn)}</b></div>`:''),
pl=P.list.slice().sort((p,q)=>q.mm-p.mm),
pw=`<div class="xg pw"><small class=xl>PENDING IN SOAR</small><div class=pwb style="color:${pm>0?'#f5b446':'#34d399'}" data-cu="${pm}" data-fn=h1>${pm>0?(pm/60).toFixed(1)+'h':'0h'}</div><div class=mu style="font-size:12px">${pm>0?P.list.length+' ticket'+(P.list.length>1?'s':'')+' not updated in SOAR':'All tickets are updated in SOAR'}</div>${P.cm>0?`<div class=mu style="font-size:12px;margin-top:4px">Total becomes ${hh(done+P.cm/6e4)} once completed tickets are updated</div>`:''}<div class=dl>${pl.slice(0,4).map(z=>`<div class=dr><span>${esc(z.t.name)}${z.t.status!=='completed'?' · '+LBL[z.t.status]:''}</span><b>${fh(z.mm/6e4)}</b><button class="soar new" data-a=soar data-i="${z.t.id}" data-ms="${z.ms}" title="Mark as updated in SOAR">Update</button></div>`).join('')}</div>${pl.length>4?`<div class=mu style="font-size:12px;margin-top:6px">+${pl.length-4} more · Tickets tab, Not in SOAR filter</div>`:''}${pm>P.cm/6e4?`<div class=mu style="font-size:12px;margin-top:6px">${hh(pm-P.cm/6e4)} of this is on open tickets (counts after Done and SOAR)</div>`:''}</div>`,
st=rem===0?['Goal reached','#34d399','target hit']:Math.abs(diff)<1?['On track','#34d399','right on pace']:diff>0?['+'+fh(diff),'#34d399','ahead of pace']:['\u2212'+fh(diff),'#f5b446','behind pace'],
lv=x=>x.min>=240?' l3':x.min>=120?' l2':x.min>0?' l1':'',
cal=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<div class=xw>${x}</div>`).join('')+'<div></div>'.repeat(new Date(y,m,1).getDay())+D.map(x=>`<button class="xd${lv(x)}${x.off?' off':''}${x.k===td?' td':''}${x.k===sel?' sel':''}" data-a=pd data-day="${x.k}" title="${x.k} · ${x.min?fh(x.min)+(x.tk&&x.mn?' (tickets '+fh(x.tk)+' + manual '+fh(x.mn)+')':x.tk?' from tickets':' manual'):'nothing logged'}">${x.i}<small>${x.min?hh(x.min):''}</small></button>`).join('');
$('#v').innerHTML=`<div class=xh><h1>Dashboard</h1><span class=xn><button data-a=pm title="Previous month">‹</button><b>${mn}</b><button data-a=nm title="Next month">›</button></span><button class=pri data-a=pd data-day="${sel}">＋ Log hours</button></div>
<div class=xtl>
<div class="xg xt rg2"><svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="21" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/><circle class=rgd cx="27" cy="27" r="21" fill="none" stroke="#f0a04b" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(pct*131.9).toFixed(1)} 132" transform="rotate(-90 27 27)"/></svg><div><small>LOGGED</small><b data-cu="${done}" data-fn=h1>${(done/60).toFixed(1)}h</b><span>of ${C.goal}h · ${Math.round(pct*100)}% · tickets ${hh(tkS)} + manual ${hh(mnS)}</span></div></div>
<div class="xg xt"><small>REMAINING</small><b data-cu="${rem}" data-fn=fh>${rem===0?'0h':fh(rem)}</b><span>to reach goal</span></div>
<div class="xg xt"><small>NEEDED / DAY</small><b>${rem===0?'—':left?fh(rem/left):'—'}</b><span>${left} working day${left===1?'':'s'} left</span></div>
<div class="xg xt"><small>STATUS</small><b style="color:${st[1]}">${st[0]}</b><span>${st[2]}</span></div></div>
<div class=xcols><div class=xg><div class=xcal>${cal}</div><div class=xleg>less <i style="background:rgba(240,160,75,.16)"></i><i style="background:rgba(240,160,75,.34)"></i><i style="background:rgba(240,160,75,.6)"></i> more<span>dashed = Fri/Sat off</span></div></div>
<div class=xside>${pw}<div class=xg><small class=xl>SELECTED DAY</small><div class=xdt>${new Date(sel+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}</div><div class=mu>${sd.min?fh(sd.min)+' logged':'Nothing logged'}</div>${dRows?`<div class=dl>${dRows}</div>`:''}
<div class=xin><input id=hh type=number min=0 step=any placeholder=0 title=Hours> h <input id=hm type=number min=0 max=59 placeholder=0 title=Minutes> m</div>
<div class=xin><button class=pri data-a=ah>＋ Add</button><button data-a=sh title="Replace this day's manual time with this value (0 clears it)">Set total</button></div></div>
<div class=xg><small class=xl>SETTINGS</small><div class=xs><span>Monthly goal</span><span><input id=gl type=number min=1 value=${C.goal} style="width:76px"> h</span></div>
<label class=xs><span>Fri &amp; Sat week-off</span><input type=checkbox id=fo ${C.off?'checked':''}></label>
<label class=xs><span>Reduce motion</span><input type=checkbox id=rmo ${localStorage.getItem('nl_rm')==='1'?'checked':''}></label>
<div class=mu style="margin-top:8px;font-size:12px">${W.length} working days · ${(g/60/Math.max(1,W.length)).toFixed(1)} h/day</div></div></div></div>`;
document.querySelectorAll('.xd').forEach((el,i)=>el.style.animationDelay=(i*18)+'ms');if($('#v').classList.contains('fx'))cuRun()}
function rT(){const n=s=>s==='soar'?rows().filter(r=>r.st!=='ok').length:S.tickets.filter(t=>s==='all'||t.status===s).length;
$('#v').innerHTML=`<h1>Tickets</h1><div class=bar>${['all','in_progress','paused','completed','soar'].map(x=>`<button class="chip ${x==='soar'?'sf ':''}${x===flt?'on':''}" data-f=${x}>${x==='all'?'All':x==='soar'?'Not in SOAR':LBL[x]} · ${n(x)}</button>`).join('')}<input id=q placeholder="Search tickets…" value="${esc(qs)}" style="margin-left:auto"><button data-a=man>＋ Manual ticket</button><button class=pri data-a=mini>Timer popup</button></div>${showM?`<div class="panel bar" id=mf><input id=mn list=mdl placeholder="Ticket name / ID"><datalist id=mdl>${S.tickets.map(t=>`<option value="${esc(t.name)}">`).join('')}</datalist><input id=md type=date value="${new Date().toLocaleDateString('en-CA')}"><input id=mt type=time value="09:00" title="Start time"><input id=mh type=number min=0 value=1 style="width:70px" title=Hours> h <input id=mi type=number min=0 max=59 value=0 style="width:70px" title=Minutes> m <select id=ms><option value=completed>Completed</option><option value=paused>Paused</option></select><button class=pri data-a=msave>Save</button></div>`:''}<div id=tl></div>`;fillT()}
const dl=a=>{const t0=dayStart(),d=new Date(a),o={weekday:'short',day:'numeric',month:'short'};if(d.getFullYear()!==new Date().getFullYear())o.year='numeric';return a===t0?'Today':nx(a)===t0?'Yesterday':d.toLocaleDateString('en-GB',o).replace(',','')};
function rows(){const now=Date.now();
return S.tickets.filter(t=>t.sessions.length).map(t=>{const ms=tot(t),last=Math.max(...t.sessions.map(s=>s.e||now)),day=D0(last),o=sumSoar(t);
return{t,a:day,k:dk(day),ms,n:t.sessions.length,last,run:isAct(t),diff:o==null?0:ms-o,st:o==null?'new':Math.abs(ms-o)>6e4?'stale':'ok'}}).filter(r=>r.ms>0)}
function fillT(){const hh=x=>new Date(x).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),G={},
R=rows().filter(r=>r.t.name.toLowerCase().includes(qs)&&(flt==='all'?1:flt==='soar'?r.st!=='ok':r.t.status===flt));
R.forEach(r=>(G[r.a]=G[r.a]||[]).push(r));
const row=r=>{const t=r.t,lc=(t.comments||[]).slice(-1)[0],pl=r.st==='ok'?ic('check',13)+' Updated in SOAR':r.st==='stale'?(r.diff>0?'+'+fmt(r.diff):'−'+fmt(-r.diff))+' to update':'○ Updated in SOAR',
tp={new:'Click once this time is entered in SOAR',ok:'Entered in SOAR. Click to undo',stale:'New time was added after you updated SOAR. Click once you have updated it again'}[r.st];
return`<div class="tk ${t.status}"><i class="dot ${t.status}"></i><div class=nm>${esc(t.name)}<small>${LBL[t.status]} · ${r.n} session${r.n>1?'s':''} · last ${r.run?'Running now':hh(r.last)}</small>${lc?`<small class=cl>${esc(lc.text)}</small>`:''}</div><b>${fmt(r.ms)}</b><button class="soar ${r.st}" data-a=soar data-i="${t.id}" data-day="${r.k}" data-ms="${r.ms}" title="${tp}">${pl}</button><button class=cmb data-a=cm data-i="${t.id}" title=Comments>${ic('msg',15)}${(t.comments||[]).length?' '+t.comments.length:''}</button><div class=ac><button data-a=ed data-i="${t.id}" title=Edit>${ic('edit',15)}</button>${t.status==='in_progress'?`<button data-a=pause title=Pause>${ic('pause',15)}</button>`:`<button data-a=start data-i="${t.id}" title="${t.status==='completed'?'Reopen':'Resume'}">${ic('play',15)}</button>`}${t.status!=='completed'?`<button data-a=done data-i="${t.id}" title=Done>${ic('check',15)}</button>`:''}<button data-a=del data-i="${t.id}" title=Delete>${ic('trash',15)}</button></div></div>`};
$('#tl').innerHTML=Object.keys(G).map(Number).sort((a,b)=>b-a).map(a=>{const g=G[a].sort((x,y)=>y.last-x.last);
return`<div class=dh><span>${ic('clock',14)} ${dl(a)}</span><span><b>${fmt(g.reduce((s,r)=>s+r.ms,0))}</b> · SOAR ${g.filter(r=>r.st==='ok').length}/${g.length} updated</span></div>`+g.map(row).join('')}).join('')||'<p class=mu>No tickets match.</p>'}
function rW(){const sh=S.sheets;if(cur>=sh.length)cur=0;const s=sh[cur];
$('#v').innerHTML=`<h1>Work Done</h1><div class=bar>${sh.map((x,i)=>`<button class="chip ${i===cur?'on':''}" data-s=${i}>${esc(x.name)}</button>`).join('')}<button class=pri data-a=ns>＋ New sheet</button></div>`+(s?`<div class=bar><input id=sn class=sn value="${esc(s.name)}"><button data-a=ar>＋ Row</button><button data-a=ac>＋ Column</button><button data-a=csv>Export CSV</button><button data-a=ds>Delete sheet</button></div><div class=sc><table><tr><th><th>${s.cols.map((c,j)=>`<th><input class=h data-c=${j} value="${esc(c)}">`).join('')}<th></tr>${s.rows.map((r,i)=>`<tr><td class=n>${i+1}${s.cols.map((c,j)=>c.trim().toLowerCase()==='status'?`<td><select class="${sc(r[j])}" data-r=${i} data-c=${j}>${ST.map(o=>`<option ${o===(r[j]||'To do')?'selected':''}>${o}</option>`).join('')}</select>`:`<td><input data-r=${i} data-c=${j} value="${esc(r[j]||'')}">`).join('')}<td><button data-a=dr data-i=${i} title=Delete>${ic('trash',14)}</button></tr>`).join('')}</table></div>`:'<p class=mu>Create a sheet, e.g. one per client or application.</p>')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,t=S.tickets.find(x=>x.id===d.i),s=S.sheets[cur];
if(d.t)return go(d.t);if(d.k!==undefined)return press(d.k);if(d.f){flt=d.f;return render()}if(d.s!==undefined){cur=+d.s;return render()}
switch(d.a){case'start':api.start(t.name);break;case'pause':api.pause();break;case'done':{const r=b.closest('.tk');if(r&&!document.documentElement.classList.contains('rm')){doneFx(r);setTimeout(()=>api.done(d.i),420)}else api.done(d.i);break}case'mini':api.showMini();break;
case'man':showM=!showM;render();break;
case'pm':case'nm':{mo=new Date(mo.getFullYear(),mo.getMonth()+(d.a==='nm'?1:-1),1);const n=new Date();sel=n.getFullYear()===mo.getFullYear()&&n.getMonth()===mo.getMonth()?dk(n):dk(mo);fx();render();break}
case'pd':sel=d.day;render();$('#hh').focus();break;
case'ah':case'sh':{const mn=Math.round((+$('#hh').value||0)*60+(+$('#hm').value||0));
if(!(mn>=0)||(d.a==='ah'&&!mn)){note('Enter hours and/or minutes first.');break}
const H=S.hours||(S.hours={}),v=d.a==='ah'?(H[sel]||0)+mn:mn;
if(v>1440){note('A day cannot have more than 24 hours.');break}
if(v)H[sel]=v;else delete H[sel];svh();render();break}
case'soar':{const o=t?sumSoar(t):null,ms=+d.ms;if(t)api.soar(t.id,'all',o!=null&&Math.abs(ms-o)<=6e4?null:ms);break}
case'pnew':openP();break;case'pedit':openP(d.i);break;
case'pdone':api.pend('done',{id:d.i,done:d.v!=='0'});break;
case'pdel':dlg('Delete this pending ticket permanently?',{ok:'Delete',danger:true}).then(y=>{if(y)api.pend('del',{id:d.i})});break;
case'pshow':showC=!showC;render();break;
case'psv':{const tk=$('#ptk').value.trim(),cu=$('#pcu').value.trim(),ca=$('#pca').value.trim(),c=new Date($('#pdt').value+'T00:00:00').getTime();
if(!tk||!cu||isNaN(c)){note('Enter ticket ID, customer and created date.');break}
api.pend(d.i?'edit':'add',{id:d.i,tk,cu,ca,c});closeM();break}
case'cm':openM(d.i,true);break;case'ed':openM(d.i,false);break;case'mclose':closeM();break;
case'sadd':{const n=Date.now(),x=document.createElement('div');x.className='sr';x.dataset.open='0';x.innerHTML=`<input type=datetime-local class=ss value="${dtl(n-36e5)}"><input type=datetime-local class=se value="${dtl(n)}"><button data-a=srm title=Remove>${ic('trash',14)}</button>`;$('#sl').appendChild(x);break}
case'srm':b.closest('.sr').remove();break;
case'cadd':{const i=$('#cin'),v=i.value.trim();if(v&&d.i)api.comment(d.i,v);i.value='';i.focus();break}
case'cdel':api.delComment(d.i,d.cid);break;
case'esv':{const L=[...document.querySelectorAll('#ov .sr')].map(r=>({s:new Date(r.querySelector('.ss').value).getTime(),e:r.dataset.open==='1'?null:new Date(r.querySelector('.se').value).getTime()}));
if(!L.length||L.some(x=>isNaN(x.s)||(x.e!==null&&(isNaN(x.e)||x.e<=x.s)))){note('Every session needs a valid start and an end after the start. Keep at least one session.');break}
api.edit({id:d.i,name:$('#enm').value,status:$('#est').value,sessions:L}).then(r=>{if(r&&r.err)note(r.err);else closeM()});break}
case'msave':{const n=$('#mn').value.trim(),ms=(+$('#mh').value*60+ +$('#mi').value)*6e4,st=new Date($('#md').value+'T'+($('#mt').value||'09:00')).getTime();
if(!n||!(ms>0)||isNaN(st)){note('Enter a ticket name, a date and a time spent greater than 0.');break}
api.manual({name:n,s:st,ms,status:$('#ms').value});showM=false;break}
case'del':dlg('Delete this ticket and its time?',{ok:'Delete',danger:true}).then(y=>{if(y)api.del(d.i)});break;
case'ns':S.sheets.push({name:'New sheet',cols:['Application','Work done','Status','Date','Notes'],rows:[[]]});cur=S.sheets.length-1;sv();render();break;
case'ar':s.rows.push([]);sv();render();break;case'ac':s.cols.push('Column '+(s.cols.length+1));sv();render();break;
case'dr':s.rows.splice(+d.i,1);sv();render();break;
case'ds':{const ci=cur;dlg('Delete this sheet?',{ok:'Delete',danger:true}).then(y=>{if(y&&S.sheets[ci]){S.sheets.splice(ci,1);sv();render()}});break}
case'csv':{const q=v=>'"'+String(v||'').replace(/"/g,'""')+'"',c=[s.cols,...s.rows.map(r=>s.cols.map((_,j)=>r[j]))].map(r=>r.map(q).join(',')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/csv'}));a.download=s.name+'.csv';a.click()}}});
document.addEventListener('input',e=>{const i=e.target;if(i.id==='q'){qs=i.value.toLowerCase();return fillT()}const s=S.sheets[cur];if(!s)return;
if(i.id==='sn')s.name=i.value;else if(i.dataset.r!==undefined){(s.rows[+i.dataset.r]=s.rows[+i.dataset.r]||[])[+i.dataset.c]=i.value;if(i.tagName==='SELECT')i.className=sc(i.value)}else if(i.classList.contains('h'))s.cols[+i.dataset.c]=i.value;else return;sv()});
document.addEventListener('change',e=>{const i=e.target;
if(i.id==='hd'&&i.value){sel=i.value;const p=sel.split('-');mo=new Date(+p[0],+p[1]-1,1);return render()}
if(i.id==='rmo'){localStorage.setItem('nl_rm',i.checked?'1':'0');rmApply();return}
if(i.id==='fo'){S.cfg.off=i.checked;svh();return render()}
if(i.id==='gl'){if(+i.value>0){S.cfg.goal=+i.value;svh()}return render()}
if(i.id==='sn'||i.classList.contains('h'))render()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='hh'||e.target.id==='hm'))$('[data-a=ah]').click()});
api.on(d=>{S.tickets=d.tickets;S.pending=d.pending||[];if(tab==='tickets'||tab==='pend'||tab==='dash')render();else sb();if(em){const t=S.tickets.find(x=>x.id===em),c=$('#cl');if(t&&c)c.innerHTML=cmh(t)}});
setInterval(()=>{if(document.hidden)return;sb();if(tab==='tickets'&&S.tickets.some(isAct))fillT()},1000);
api.get().then(d=>{S=d;fx();render()});

let ce='',hist=[],fresh=false;
const fm=v=>isFinite(v)?String(+v.toPrecision(12)):'Error';
function ev(s){s=s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');let i=0;const pk=()=>s[i];
function E(){let v=T();while(pk()==='+'||pk()==='-'){const o=s[i++],r=T();v=o==='+'?v+r:v-r}return v}
function T(){let v=P();while(pk()==='*'||pk()==='/'){const o=s[i++],r=P();v=o==='*'?v*r:v/r}return v}
function P(){let v=F();while(pk()==='%'){i++;v/=100}return v}
function F(){if(pk()==='-'){i++;return -F()}if(pk()==='+'){i++;return F()}if(pk()==='('){i++;const v=E();if(pk()!==')')throw 0;i++;return v}
const m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return +m[0]}
const v=E();if(i<s.length)throw 0;return v}
function rC(){$('#v').innerHTML=`<h1>Calculator</h1><div class=bar style="align-items:flex-start;gap:28px"><div class=calc><div class=cd><div id=ce></div><div id=cr></div></div><div class=kp>${['C','(',')','⌫','7','8','9','÷','4','5','6','×','1','2','3','−','0','.','%','+'].map(k=>`<button data-k="${k}" class="${/[C()⌫÷×−+%]/.test(k)?'op':''}">${k}</button>`).join('')}<button class="pri eq" data-k="=">=</button></div></div><div><h3 style="margin-top:0">History</h3><div class=hist id=ch></div></div></div>`;cu()}
function cu(){let l='';try{if(ce){const r=fm(ev(ce));if(r!==ce&&r!=='Error')l=r}}catch{}
$('#ce').textContent=ce||'0';$('#cr').textContent=l;
$('#ch').innerHTML=hist.slice(-8).reverse().map(h=>`<button data-k="${h[1]}">${esc(h[0])} = ${h[1]}</button>`).join('')||'<span class=mu>No calculations yet</span>'}
function press(k){if(k==='C')ce='';else if(k==='⌫')ce=ce.slice(0,-1);
else if(k==='='){if(!ce)return;try{const r=fm(ev(ce));if(r==='Error'){$('#cr').textContent='Cannot divide by zero';return}hist.push([ce,r]);ce=r;fresh=true}catch{$('#cr').textContent='Invalid expression';return}cu();return}
else{if(fresh&&/^[\d.(]/.test(k))ce='';ce+=k}fresh=false;cu()}
document.addEventListener('keydown',e=>{if(tab!=='calc'||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
const m={'*':'×','/':'÷','-':'−',Enter:'=','=':'=',Backspace:'⌫',Escape:'C',Delete:'C'},k=m[e.key]||e.key;if(/^[\d.()+%]$|^[×÷−=⌫C]$/.test(k)){e.preventDefault();press(k)}});

/* ticket edit + comments modal */
let em=null;
const dtl=ms=>new Date(ms-new Date(ms).getTimezoneOffset()*6e4).toISOString().slice(0,16);
const sumSoar=t=>{const v=Object.values(t.soar||{});return v.length?v.reduce((x,y)=>x+y,0):null};
const sr=s=>`<div class=sr data-open="${s.e?0:1}"><input type=datetime-local class=ss value="${dtl(s.s)}">${s.e?`<input type=datetime-local class=se value="${dtl(s.e)}">`:'<span class="mu se0">running now</span>'}<button data-a=srm title=Remove>${ic('trash',14)}</button></div>`;
const cmh=t=>(t.comments||[]).slice().reverse().map(c=>`<div class=cmt><div><small class=mu>${new Date(c.t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small><br>${esc(c.text)}</div><button data-a=cdel data-i="${t.id}" data-cid="${c.id}" title=Delete>${ic('trash',14)}</button></div>`).join('')||'<span class=mu>No comments yet</span>';
function closeM(){const o=$('#ov');if(o)o.remove();em=null}
function openM(id,fc){const t=S.tickets.find(x=>x.id===id);if(!t)return;closeM();em=id;const w=document.createElement('div');w.id='ov';w.className='ov';
w.innerHTML=`<div class=md><h2>Edit ticket</h2><label>Ticket name / ID</label><input id=enm value="${esc(t.name)}"><label>Status</label>${isAct(t)?'<select id=est disabled><option>In progress (running)</option></select>':`<select id=est><option value=paused ${t.status==='paused'?'selected':''}>Paused</option><option value=completed ${t.status==='completed'?'selected':''}>Completed</option></select>`}<label>Sessions (start / end)</label><div id=sl>${t.sessions.map(sr).join('')}</div><button data-a=sadd>＋ Add session</button><label>Comments</label><div class=cin><input id=cin placeholder="Add a comment…"><button class=pri data-a=cadd data-i="${t.id}">Add</button></div><div id=cl style="margin-top:10px">${cmh(t)}</div><div class=bar style="justify-content:flex-end;margin:18px 0 0"><button data-a=mclose>Close</button><button class=pri data-a=esv data-i="${t.id}">Save changes</button></div></div>`;
document.body.appendChild(w);w.onmousedown=e=>{if(e.target===w)closeM()};(fc?$('#cin'):$('#enm')).focus()}
document.addEventListener('keydown',e=>{if(!$('#ov'))return;if(e.key==='Escape')closeM();else if(e.key==='Enter'&&e.target.id==='cin'){e.preventDefault();$('[data-a=cadd]').click()}});

/* pending tickets */
let showC=false;
function rP(){const P=S.pending||[],act=P.filter(x=>!x.done),dn=P.filter(x=>x.done),L=showC?dn:act,t0=D0(Date.now()),
age=x=>Math.max(0,Math.round(((x.done?D0(x.doneAt||Date.now()):t0)-D0(x.c))/864e5)),
aa=act.map(age),old=aa.length?Math.max(...aa):0,ov=aa.filter(v=>v>14).length,mx=Math.max(1,...L.map(age)),G={},
cl=v=>v>14?'a3':v>7?'a2':'a1',col=v=>v>14?'#fb7185':v>7?'#fbbf24':'#34d399',
dt=ms=>new Date(ms).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}+(new Date(ms).getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{}));
L.forEach(x=>(G[x.cu]=G[x.cu]||[]).push(x));
const gk=Object.keys(G).sort((p,q)=>Math.max(...G[q].map(age))-Math.max(...G[p].map(age)));
$('#v').innerHTML=`<div class=pt><h1>Pending</h1><div class=pn><b>${act.length}</b><small>total</small></div><div class=pn><b style="color:#fb7185">${old}d</b><small>oldest</small></div><div class=pn><b style="color:#fbbf24">${ov}</b><small>over 14d</small></div><button class="chip ${showC?'on':''}" data-a=pshow>Completed \u00b7 ${dn.length}</button><button class=padd data-a=pnew>\uff0b Add</button></div>`+
(gk.map(cu=>`<div class=pg><div class=pgh>${esc(cu)}<span>${G[cu].length}</span></div>`+G[cu].sort((p,q)=>age(q)-age(p)).map(x=>{const v=age(x);
return`<div class=pr><span class=ptk>${esc(x.tk)}</span>${x.ca?`<span class=pc>${esc(x.ca)}</span>`:'<span></span>'}<span class=pdt>${dt(x.c)}</span><div class=pbar><i style="width:${Math.max(4,v/mx*100)}%;background:${col(v)}"></i></div><span class="pa ${cl(v)}">${v} day${v===1?'':'s'}</span><span class=pac><button data-a=pedit data-i="${x.id}" title=Edit>${ic('edit',14)}</button><button data-a=pdone data-i="${x.id}" data-v="${x.done?0:1}" title="${x.done?'Reopen':'Mark complete'}">${ic(x.done?'play':'check',14)}</button><button data-a=pdel data-i="${x.id}" title=Delete>${ic('trash',14)}</button></span></div>`}).join('')+'</div>').join('')||`<p class=mu>${showC?'No completed tickets.':'Nothing pending. Click Add to create one.'}</p>`)}
function openP(id){const P=S.pending||[],p=id?P.find(x=>x.id===id):null;closeM();const w=document.createElement('div');w.id='ov';w.className='ov';
const u=k=>[...new Set(P.map(x=>x[k]).filter(Boolean))].map(v=>`<option value="${esc(v)}">`).join('');
w.innerHTML=`<div class=md><h2>${p?'Edit':'Add'} pending ticket</h2><label>Ticket ID / name</label><input id=ptk value="${esc(p?p.tk:'')}"><label>Customer</label><input id=pcu list=pcl value="${esc(p?p.cu:'')}"><datalist id=pcl>${u('cu')}</datalist><label>Category</label><input id=pca list=pal value="${esc(p?p.ca||'':'')}"><datalist id=pal>${u('ca')}</datalist><label>Date created</label><input id=pdt type=date value="${p?dk(p.c):dk(Date.now())}"><div class=bar style="justify-content:flex-end;margin:18px 0 0"><button data-a=mclose>Cancel</button><button class=pri data-a=psv data-i="${p?p.id:''}">Save</button></div></div>`;
document.body.appendChild(w);w.onmousedown=e=>{if(e.target===w)closeM()};$('#ptk').focus()}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&/^p(tk|cu|ca|dt)$/.test(e.target.id))$('[data-a=psv]').click()});

/* custom title bar */
const setMax=v=>{$('#wmax').innerHTML=ic(v?'rest':'max',14);$('#wmax').title=v?'Restore':'Maximize'};
$('#wmin').innerHTML=ic('minus',14);$('#wcls').innerHTML=ic('x',14);setMax(false);
$('#wmin').onclick=()=>api.win('min');$('#wmax').onclick=()=>api.win('max');$('#wcls').onclick=()=>api.win('close');
api.win('state').then(setMax);api.onMax(setMax);
