const {contextBridge,ipcRenderer:r}=require('electron');
const i=n=>(...a)=>r.invoke(n,...a);
contextBridge.exposeInMainWorld('api',{get:i('get'),start:i('start'),pause:i('pause'),done:i('done'),del:i('del'),sheets:i('sheets'),showMini:i('showMini'),hideMini:i('hideMini'),compact:i('compact'),manual:i('manual'),soar:i('soar'),edit:i('edit'),comment:i('comment'),delComment:i('delComment'),hours:i('hours'),pend:i('pend'),win:i('win'),onMax:f=>r.on('max',(e,v)=>f(v)),on:f=>r.on('state',(e,d)=>f(d))});
