/* Solo quiz: when several people play at the same moment, each gets different questions.
   Every running quiz publishes the questions it is using; a new quiz picks from the rest first.
   Works across devices when online play (Firebase) is on, and across tabs on one device otherwise. */
const LiveQ=(function(){
 const tab=Math.random().toString(36).slice(2,9),TTL=45000;let db=null,others=new Set(),mine=[];
 const write=()=>{try{db.set('quizlive/'+tab,{ts:db.serverNow(),keys:mine})}catch{}};
 const release=()=>{mine=[];try{db&&db.remove('quizlive/'+tab)}catch{}};
 (async()=>{
  try{
   db=(await WarNet.open()).db;
   db.on('quizlive',v=>{const n=new Set();Object.entries(v||{}).forEach(([k,r])=>{if(k!==tab&&r&&db.serverNow()-r.ts<TTL)(r.keys||[]).forEach(x=>n.add(x))});others=n});
   setInterval(()=>{if(!mine.length)return;if(document.body.classList.contains('quiz-mode'))write();else release()},12000);
   window.addEventListener('beforeunload',release);
  }catch{}
 })();
 return {
  others:()=>others,
  claim:keys=>{mine=keys;if(db)write()}
 };
})();
