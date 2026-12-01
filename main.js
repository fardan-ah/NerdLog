const {app,BrowserWindow,ipcMain,screen}=require('electron');
const fs=require('fs'),path=require('path');
if(!app.requestSingleInstanceLock())app.quit();
let main,mini,file,db={tickets:[],sheets:[],pending:[],hours:{},cfg:{goal:140,off:true}};
const now=()=>Date.now();
const ICO=[path.join(__dirname,'icon.ico'),path.join(__dirname,'icon.png')].find(p=>fs.existsSync(p));
app.setAppUserModelId('com.nerdlog.app');
const save=()=>{fs.writeFileSync(file+'.tmp',JSON.stringify(db));fs.renameSync(file+'.tmp',file)};
const push=()=>{save();[main,mini].forEach(w=>w&&!w.isDestroyed()&&w.webContents.send('state',db))};
const act=()=>db.tickets.find(t=>t.sessions.length&&!t.sessions[t.sessions.length-1].e);
const stopOpen=()=>{const t=act();if(t){t.sessions[t.sessions.length-1].e=now();t.status='paused'}};
function win(o,f){const w=new BrowserWindow({...o,icon:ICO,show:false,backgroundColor:o.transparent?'#00000000':'#05080f',webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:true}});w.setMenuBarVisibility(false);w.loadFile(f);w.once('ready-to-show',()=>w.show());return w}
function makeMini(){const wa=screen.getPrimaryDisplay().workArea;mini=win({width:440,height:116,x:wa.x+wa.width-460,y:wa.y+20,frame:false,transparent:true,hasShadow:false,alwaysOnTop:true,resizable:false,maximizable:false,title:'Nerdlog Timer'},'mini.html');
 const top=()=>{if(mini&&!mini.isDestroyed()){mini.setAlwaysOnTop(true,'floating');mini.moveTop()}};['restore','show','focus'].forEach(v=>mini.on(v,top))}
app.whenReady().then(()=>{
 file=path.join(app.getPath('userData'),'data.json');
 try{db=Object.assign(db,JSON.parse(fs.readFileSync(file,'utf8')))}catch{}
 main=win({width:1100,height:720,minWidth:900,minHeight:600,frame:false,title:'Nerdlog'},'index.html');makeMini();
 main.on('maximize',()=>main.webContents.send('max',true));main.on('unmaximize',()=>main.webContents.send('max',false));
 main.on('closed',()=>app.quit());
});
ipcMain.handle('get',()=>db);
ipcMain.handle('start',(e,name)=>{name=String(name||'').trim();if(!name)return;stopOpen();
 let t=db.tickets.find(x=>x.name.toLowerCase()===name.toLowerCase()&&x.status!=='completed')||db.tickets.find(x=>x.name.toLowerCase()===name.toLowerCase());
 if(!t){t={id:now().toString(36),name,sessions:[],created:now()};db.tickets.push(t)}
 t.status='in_progress';t.completedAt=null;t.sessions.push({s:now(),e:null});push()});
ipcMain.handle('pause',()=>{stopOpen();push()});
ipcMain.handle('done',(e,id)=>{const t=id?db.tickets.find(x=>x.id===id):act();if(!t)return;
 if(act()===t)stopOpen();t.status='completed';t.completedAt=now();push()});
ipcMain.handle('del',(e,id)=>{db.tickets=db.tickets.filter(x=>x.id!==id);push()});
ipcMain.handle('sheets',(e,s)=>{db.sheets=s;save()});
ipcMain.handle('hours',(e,p)=>{if(p&&p.hours&&p.cfg){db.hours=p.hours;db.cfg=p.cfg;save()}});
ipcMain.handle('soar',(e,id,key,ms)=>{const t=db.tickets.find(x=>x.id===id);if(!t)return;t.soar=t.soar||{};if(ms==null)t.soar={};else t.soar={all:ms};push()});
ipcMain.handle('showMini',()=>{if(!mini||mini.isDestroyed())makeMini();else{mini.restore();mini.show();mini.focus()}});
ipcMain.handle('hideMini',()=>{if(mini&&!mini.isDestroyed())mini.minimize()});
ipcMain.handle('compact',(e,h)=>{if(mini&&!mini.isDestroyed()){const b=mini.getBounds(),nh=Math.max(116,Math.min(420,Math.round(+h||116)));if(b.height!==nh){mini.setResizable(true);mini.setBounds({x:b.x,y:b.y,width:b.width,height:nh});mini.setResizable(false)}}});
ipcMain.handle('manual',(e,m)=>{const name=String(m.name||'').trim();if(!name||!(m.ms>0)||!(m.s>0))return;
 let t=db.tickets.find(x=>x.name.toLowerCase()===name.toLowerCase());
 if(!t){t={id:now().toString(36),name,sessions:[],created:m.s};db.tickets.push(t)}
 if(m.s<t.created)t.created=m.s;
 const ss={s:m.s,e:m.s+m.ms},l=t.sessions[t.sessions.length-1];
 if(l&&!l.e)t.sessions.splice(-1,0,ss);else{t.sessions.push(ss);t.status=m.status==='paused'?'paused':'completed';t.completedAt=t.status==='completed'?ss.e:null}
 push()});
ipcMain.handle('comment',(e,id,text)=>{const t=db.tickets.find(x=>x.id===id);text=String(text||'').trim();if(!t||!text)return;
 (t.comments=t.comments||[]).push({id:now().toString(36)+Math.random().toString(36).slice(2,5),t:now(),text});push()});
ipcMain.handle('delComment',(e,id,cid)=>{const t=db.tickets.find(x=>x.id===id);if(!t)return;t.comments=(t.comments||[]).filter(c=>c.id!==cid);push()});
ipcMain.handle('edit',(e,p)=>{const t=p&&db.tickets.find(x=>x.id===p.id);if(!t)return{err:'Ticket not found'};
 const name=String(p.name||'').trim();if(!name)return{err:'Ticket name cannot be empty'};
 if(db.tickets.some(x=>x!==t&&x.name.toLowerCase()===name.toLowerCase()))return{err:'Another ticket already has this name'};
 const was=act()===t,ss=(Array.isArray(p.sessions)?p.sessions:[]).map(s=>({s:+s.s,e:s.e==null?null:+s.e})).filter(s=>s.s>0&&(s.e===null||s.e>s.s));
 if(!ss.length)return{err:'Keep at least one valid session'};
 let op=ss.filter(s=>s.e===null).slice(0,1);const cl=ss.filter(s=>s.e!==null);
 if(op.length&&!was){op[0].e=Math.max(op[0].s+1000,now());cl.push(op[0]);op=[]}
 cl.sort((a,b)=>a.s-b.s);
 t.name=name;t.sessions=cl.concat(op);t.created=Math.min(...t.sessions.map(s=>s.s));
 t.status=op.length?'in_progress':(p.status==='completed'?'completed':'paused');
 t.completedAt=t.status==='completed'?Math.max(...cl.map(s=>s.e)):null;
 push();return{ok:1}});
ipcMain.handle('pend',(e,op,p)=>{p=p||{};const L=db.pending=db.pending||[],str=v=>String(v||'').trim();
 if(op==='add'){const tk=str(p.tk),cu=str(p.cu);if(!tk||!cu||!(+p.c>0))return;L.push({id:now().toString(36)+Math.random().toString(36).slice(2,5),tk,cu,ca:str(p.ca),c:+p.c,done:false})}
 else{const x=L.find(y=>y.id===p.id);if(!x)return;
  if(op==='edit'){const tk=str(p.tk),cu=str(p.cu);if(!tk||!cu||!(+p.c>0))return;Object.assign(x,{tk,cu,ca:str(p.ca),c:+p.c})}
  else if(op==='done'){x.done=!!p.done;x.doneAt=x.done?now():null}
  else if(op==='del')db.pending=L.filter(y=>y!==x)}
 push()});
ipcMain.handle('win',(e,a)=>{const w=BrowserWindow.fromWebContents(e.sender);if(!w)return false;
 if(a==='min')w.minimize();else if(a==='max'){w.isMaximized()?w.unmaximize():w.maximize()}else if(a==='close')w.close();
 return w.isMaximized()});
