/* Shared online/same-device data layer used by Knowledge War, invite notices and the solo quiz.
   With WAR_CONFIG.firebase set it talks to Firebase (players on different phones). Otherwise it uses this device only. */
const WarNet=(function(){
 function LocalDB(){
  const KEY='mkwar_local_v1',lis=[];let tree=read();
  function read(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}}
  const getAt=(t,p)=>p.split('/').reduce((o,k)=>o==null?o:o[k],t);
  function setAt(t,p,v){const ks=p.split('/');let o=t;for(let i=0;i<ks.length-1;i++){if(typeof o[ks[i]]!=='object'||o[ks[i]]===null)o[ks[i]]={};o=o[ks[i]]}if(v===null||v===undefined)delete o[ks[ks.length-1]];else o[ks[ks.length-1]]=v}
  const write=()=>{try{localStorage.setItem(KEY,JSON.stringify(tree))}catch{}};
  const clone=v=>v===undefined?null:JSON.parse(JSON.stringify(v));
  const notify=()=>lis.forEach(l=>{const v=clone(getAt(tree,l.p)),s=JSON.stringify(v);if(s!==l.s){l.s=s;l.cb(v)}});
  setInterval(()=>{const t=read();if(JSON.stringify(t)!==JSON.stringify(tree)){tree=t;notify()}},250);
  return {
   serverNow:()=>Date.now(),
   get:async p=>{tree=read();return clone(getAt(tree,p))},
   set:async(p,v)=>{tree=read();setAt(tree,p,v);write();notify()},
   remove:async p=>{tree=read();setAt(tree,p,null);write();notify()},
   transaction:async(p,fn)=>{tree=read();const nv=fn(clone(getAt(tree,p)));if(nv===undefined)return {committed:false};setAt(tree,p,nv);write();notify();return {committed:true}},
   on:(p,cb)=>{const l={p,cb,s:'__init__'};lis.push(l);setTimeout(()=>{const v=clone(getAt(tree,p));l.s=JSON.stringify(v);cb(v)},0);return()=>{const i=lis.indexOf(l);if(i>-1)lis.splice(i,1)}}
  };
 }
 const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Could not load '+src));document.head.appendChild(s)});
 async function FirebaseDB(cfg){
  if(!window.firebase){await loadScript('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');await loadScript('https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js')}
  const app=firebase.apps.length?firebase.app():firebase.initializeApp(cfg),fdb=firebase.database(app);let off=0;
  fdb.ref('.info/serverTimeOffset').on('value',s=>{off=s.val()||0});
  const ref=p=>fdb.ref('war/'+p);
  return {
   serverNow:()=>Date.now()+off,
   get:async p=>(await ref(p).once('value')).val(),
   set:(p,v)=>ref(p).set(v),
   remove:p=>ref(p).remove(),
   transaction:async(p,fn)=>{const r=await ref(p).transaction(fn);return {committed:r.committed}},
   on:(p,cb)=>{const r=ref(p),h=r.on('value',s=>cb(s.val()));return()=>r.off('value',h)}
  };
 }


 let shared=null;
 async function open(){
  if(shared)return shared;
  const cfg=(typeof WAR_CONFIG!=='undefined'&&WAR_CONFIG&&WAR_CONFIG.firebase)||null;
  try{shared={db:cfg?await FirebaseDB(cfg):LocalDB(),online:!!cfg}}
  catch(e){shared={db:LocalDB(),online:false,error:true}}
  return shared;
 }
 return {LocalDB,FirebaseDB,open};
})();
