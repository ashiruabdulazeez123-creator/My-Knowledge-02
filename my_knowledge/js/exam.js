/* Exam practice: choose an exam, subject and year, then practise. */
(function(){
 const root=$('#examApp');if(!root)return;
 const E=escapeHTML,enc=encodeURIComponent,P=new URLSearchParams(location.search),ex=EXAMS.find(x=>x.id===P.get('e'));
 const pk=userKey('mk_exam_progress_v1'),getP=()=>{try{return JSON.parse(localStorage.getItem(pk))||[]}catch{return[]}},setP=a=>{try{localStorage.setItem(pk,JSON.stringify(a))}catch{}};
 if(!ex){
  document.title='Exam Practice | MY KNOWLEDGE';
  root.innerHTML=`<div class="page-head"><div class="eyebrow">EXAM PRACTICE · NIGERIA</div><h1>Choose your <span>exam</span></h1><p>Pick an exam to see how it works, then practise by subject and year. The built-in questions are original practice questions. Real past papers can be added in Admin.</p></div>
  <div class="pick-grid">${EXAMS.map(x=>`<a class="pick-card" href="exam.html?e=${x.id}"><span class="pc-icon">${x.emoji}</span><h3>${E(x.short)}</h3><p>${E(x.who)}</p><span class="card-link">Open ${E(x.short)} →</span></a>`).join('')}</div>`;
  return;
 }
 document.title=ex.short+' | MY KNOWLEDGE';
 const paid=ex.id!=='ncee';   /* every exam except Common Entrance has paid past papers */
 const pastAll=()=>paid?[]:allQuestions().filter(q=>q.level==='Exam Prep'&&q.exam===ex.id);
 const myPlans=()=>Object.entries(Paywall.plans().plans).filter(([,p])=>Paywall.covers(p,ex.id)).map(([id,p])=>({id,...p}));
 const subjects=()=>paid?[...new Set(myPlans().flatMap(p=>p.subjects))]:[...new Set([...ex.subjects,...pastAll().map(q=>q.subject)])];
 let sub=P.get('s')&&subjects().includes(P.get('s'))?P.get('s'):subjects()[0];
 function examPool(s,year){
  const sj=q=>s==='Mixed'||q.subject===s,past=pastAll().filter(q=>sj(q)&&(!year||String(q.year)===String(year)));
  if(year)return{past,pool:past};
  const seen=new Set(),base=ex.level?poolFor(ex.level,s==='Mixed'?'Mixed':(EXAM_ALIAS[s]||s)):poolFor('Exam Prep',s).filter(q=>!q.exam),pool=[...past,...base].filter(q=>!seen.has(q.q)&&seen.add(q.q));
  return{past,pool};
 }
 const yrs=[];for(let y=new Date().getFullYear();y>=2000;y--)yrs.push(y);
 const study=ex.subjects.filter(s=>SYLLABUS[s]);
 const done=getP();
 root.innerHTML=`<nav class="crumbs"><a href="exam.html">Exam Practice</a><i>›</i><span>${E(ex.short)}</span></nav>
 <div class="page-head"><div class="eyebrow">${ex.emoji} ${E(ex.body.toUpperCase())}</div><h1>${E(ex.name)}</h1><p>${E(ex.who)}${ex.site?` Official website: <b>${E(ex.site)}</b>`:''}</p></div>
 ${paid?'<div id="exPlans"></div>':''}
 <div class="exam-layout">
  <form class="setup-card" id="exForm"><h3>Practise past questions</h3><p class="muted">${paid?'Pick a subject and a year. Past papers from 2020 are paid; the syllabus practice is free.':'Pick a subject and a year, then start.'}</p>
   <div class="step-label"><span>1</span> Subject</div><div class="chip-group" id="exSubj"></div>
   <div class="step-label"><span>2</span> Paper</div><select id="exYear" aria-label="Exam year"></select>
   <div class="step-label"><span>3</span> Number of questions</div>
   <div class="count-row"><input type="range" id="exRange" min="1" max="100" value="10" aria-label="Number of questions"><input type="number" id="exCount" min="1" max="100" value="10" aria-label="Number of questions"><button type="button" class="chip mini" data-set="10">10</button><button type="button" class="chip mini" data-set="25">25</button><button type="button" class="chip mini" id="exMax" data-set="max">Max</button></div>
   <div class="avail" id="exAvail"></div><div id="exLock"></div>
   <div class="exam-actions"><button class="btn btn-primary" type="submit" id="exStart">Start practice →</button></div></form>
  <div class="exam-info">
   <div class="info-card"><h4>📋 Format</h4><p>${E(ex.format)}</p></div>
   <div class="info-card"><h4>🏅 Grading</h4><p>${E(ex.grading)}</p></div>
   <div class="info-card"><h4>💡 Tips</h4><ul>${ex.tips.map(t=>`<li>${E(t)}</li>`).join('')}</ul></div>
   <p class="muted small">Always confirm dates, fees and subject rules on the official website before you register.</p>
  </div></div>
 ${study.length?`<div class="page-head sub"><div class="eyebrow">STUDY PLAN</div><h2>Tick off topics as you revise</h2></div><div class="study-grid">${study.map(s=>`<details class="study-card"><summary><b>${E(s)}</b><span id="prog-${E(s.replace(/\W/g,''))}"></span></summary>${SYLLABUS[s].map(t=>`<label class="check"><input type="checkbox" data-k="${E(ex.id+'|'+s+'|'+t)}" ${done.includes(ex.id+'|'+s+'|'+t)?'checked':''}> ${E(t)}</label>`).join('')}${(CURR['High School']||{})[s]?`<a class="card-link" href="learn.html?level=High%20School&subject=${enc(s)}">Open ${E(s)} lessons →</a>`:''}</details>`).join('')}</div>`:''}`;
 const $s=s=>root.querySelector(s);
 const GROUPS=[['Core',['English Language','Mathematics']],['Science',['Biology','Chemistry','Physics']],['Arts',['Literature in English','Government','History','Civic Education']],['Commercial',['Economics','Commerce','Accounting']]];
 function paidGroups(){const pl=myPlans(),n={};pl.forEach(p=>p.subjects.forEach(s=>n[s]=(n[s]||0)+1));const g=[],shared=Object.keys(n).filter(s=>n[s]>1);if(shared.length)g.push(['Core · every department',shared]);pl.forEach(p=>{const own=p.subjects.filter(s=>n[s]===1);if(own.length)g.push([p.name+(pl.length>1?' department':''),own])});return g}
 function drawSubj(){
  const all=subjects(),chip=s=>`<button type="button" class="chip ${s===sub?'active':''}" data-v="${E(s)}">${E(s)}</button>`;let html;
  if(paid)html=paidGroups().map(([g,arr])=>`<div class="chip-sub">${E(g)}</div>`+arr.map(chip).join('')).join('');
  else if(ex.level)html=all.map(chip).join('');
  else{const used=new Set();html=GROUPS.map(([g,arr])=>{const have=arr.filter(s=>all.includes(s));have.forEach(s=>used.add(s));return have.length?`<div class="chip-sub">${g}</div>`+have.map(chip).join(''):''}).join('');const other=all.filter(s=>!used.has(s));if(other.length)html+='<div class="chip-sub">Other</div>'+other.map(chip).join('')}
  $s('#exSubj').innerHTML=html+`<div class="chip-sub">Mixed</div><button type="button" class="chip ${sub==='Mixed'?'active':''}" data-v="Mixed">🎲 Mixed</button>`;
 }
 function drawYears(keep){
  if(paid){
   const cur=new Date().getFullYear(),first=Paywall.plans().firstYear,open=!!Paywall.unlockedFor(ex.id,sub),o=['<option value="">Syllabus practice (original questions, free)</option>'];
   if(sub!=='Mixed')for(let y=cur;y>=first;y--){const n=Paywall.count(ex.id,sub,y);o.push(n?`<option value="${y}">${y} past paper — ${n} questions${open?'':' 🔒'}</option>`:`<option value="${y}" disabled>${y} — not uploaded yet</option>`)}
   const el=$s('#exYear');el.innerHTML=o.join('');const k=String(keep||'');el.value=[...el.options].some(x=>x.value===k&&!x.disabled)?k:'';return;
  }
  const cnt={};pastAll().filter(q=>sub==='Mixed'||q.subject===sub).forEach(q=>cnt[q.year]=(cnt[q.year]||0)+1);
  const ys=Object.keys(cnt).sort((a,b)=>b-a);
  $s('#exYear').innerHTML='<option value="">Syllabus practice (original questions)</option>'+ys.map(y=>`<option value="${y}">${y} past questions — ${cnt[y]} saved</option>`).join('');
  $s('#exYear').value=ys.includes(String(keep))?String(keep):'';
 }
 function lockHTML(){
  const pls=Paywall.planFor(ex.id,sub),P=Paywall.plans(),price=Paywall.naira(P.price);
  if(!pls.length)return '';
  const one=pls.length===1?pls[0]:null,what=one?`The <b>${E(one.name)}</b> plan costs <b>${price}</b> once. It opens every core ${E(one.name)} subject (${E(one.subjects.join(', '))}) and every past paper from ${P.firstYear} onwards.`:`${E(sub)} is a core subject in every department. Each department plan costs <b>${price}</b> once and opens all its core subjects and every past paper from ${P.firstYear} onwards. Pick yours:`;
  return `<div class="lock-card"><div class="lock-ico">🔒</div><h4>This past paper is paid</h4><p>${what}</p><div class="lock-btns">${pls.map(p=>`<button type="button" class="btn btn-primary" data-buy="${p.id}">🔓 Unlock ${E(p.name)} · ${price}</button>`).join('')}</div><button type="button" class="linklike" data-restore="1">Already paid? Restore my purchase</button></div>`;
 }
 let flash='';
 function refresh(){
  const yr=$s('#exYear').value,c=$s('#exCount'),g=$s('#exRange'),lock=$s('#exLock'),btn=$s('#exStart');
  lock.innerHTML='';c.disabled=g.disabled=false;btn.textContent='Start practice →';const presets=root.querySelectorAll('[data-set]'),setPresets=v=>presets.forEach(b=>{b.disabled=v});setPresets(false);
  if(paid&&yr){
   const n=Paywall.count(ex.id,sub,yr);
   if(!Paywall.unlockedFor(ex.id,sub)){c.disabled=g.disabled=true;setPresets(true);btn.disabled=true;$s('#exAvail').innerHTML=`<b>${n}</b> questions in the ${yr} paper.`;lock.innerHTML=lockHTML();return}
   const tag=ex.id+sub+yr;g.max=c.max=n;if(c.dataset.paper!==tag){c.dataset.paper=tag;c.value=n}const v=Math.min(Math.max(Number(c.value)||n,1),n);c.value=v;g.value=v;$s('#exMax').textContent=`Max (${n})`;
   btn.disabled=false;btn.textContent='Start past paper →';
   $s('#exAvail').innerHTML=`${flash}<b>${n}</b> questions from the real ${yr} paper, in paper order. You can practise the whole paper or only the first few questions.`;flash='';return;
  }
  const r=examPool(sub,yr),cap=Math.max(1,Math.min(levelMax(ex.level||'Exam Prep'),r.pool.length)),ok=r.pool.length>0;
  c.dataset.paper='';
  if(ok){g.max=c.max=cap;const v=Math.min(Math.max(Number(c.value)||10,1),cap);c.value=v;g.value=v;$s('#exMax').textContent=`Max (${cap})`}btn.disabled=!ok;
  $s('#exAvail').innerHTML=(flash&&paid?flash:'')+(yr?`<b>${r.past.length}</b> past question${r.past.length===1?'':'s'} saved for ${yr}.`:`<b>${r.pool.length}</b> questions ready to practise. These are original questions written for the syllabus, not official past papers.${paid?' Official past papers from '+Paywall.plans().firstYear+' are in the year list above.':(pastAll().length?'':' Real past papers appear here by year once the site owner adds them.')}`);flash='';
 }
 drawSubj();drawYears(P.get('y'));refresh();
 if(paid)Paywall.load().then(()=>{if(!Paywall.configured())return;const k=$s('#exYear').value;drawPlans();drawSubj();drawYears(k);refresh()});
 $s('#exSubj').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;sub=b.dataset.v;drawSubj();drawYears($s('#exYear').value);refresh()};
 $s('#exYear').onchange=refresh;
 $s('#exRange').oninput=e=>{$s('#exCount').value=e.target.value};
 $s('#exCount').onchange=refresh;
 root.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{$s('#exCount').value=b.dataset.set==='max'?$s('#exRange').max:b.dataset.set;refresh()});
 function drawPlans(){
  const box=$s('#exPlans');if(!box)return;
  const P=Paywall.plans(),pls=myPlans(),on=Paywall.configured(),price=Paywall.naira(P.price);
  box.innerHTML=`<div class="plan-card"><div class="plan-head"><div class="plan-ico">🎓</div><div><h3>Real past papers from ${P.firstYear}</h3><p>Pay <b>${price}</b> once for your department and open <b>every core subject</b>, every year, for every exam. Papers play in the real printed order.</p></div></div>
   <div class="plan-grid">${pls.map(p=>`<div class="plan-box ${Paywall.has(p.id)?'own':''}"><b>${E(p.name)}</b><span class="plan-price">${price}</span><small>${E(p.subjects.join(' · '))}</small>${Paywall.has(p.id)?'<em class="plan-ok">✅ Unlocked</em>':`<button type="button" class="btn btn-primary" data-buy="${p.id}" ${on?'':'disabled'}>${on?'🔓 Unlock':'Opens soon'}</button>`}</div>`).join('')}</div>
   ${on?'<button type="button" class="linklike" data-restore="1">Already paid? Restore my purchase</button>':'<p class="small muted center">Payments are not open yet. Syllabus practice below is free.</p>'}</div>`;
 }
 async function buyClick(e,mount){
  const buy=e.target.closest('[data-buy]'),rs=e.target.closest('[data-restore]');if(!buy&&!rs)return;
  try{if(buy)after(await Paywall.buy(buy.dataset.buy));if(rs)after(await Paywall.restoreUI())}
  catch(err){mount.insertAdjacentHTML('afterbegin',`<p class="war-fix bad">${E(err.message)}${err.reference?` Your payment reference is <b>${E(err.reference)}</b>. Keep it, then tap “Restore my purchase”.`:''}</p>`)}
 }
 const after=r=>{if(!r)return;const p=Paywall.plans().plans[r.dept];flash=`<span class="war-fix good">✅ ${E(p?p.name:'Your')} plan is unlocked. Good luck!</span><br>`;const k=$s('#exYear').value;drawPlans();drawYears(k);refresh()};
 $s('#exLock').onclick=e=>buyClick(e,$s('#exLock'));
 if(paid){drawPlans();$s('#exPlans').onclick=e=>buyClick(e,$s('#exPlans'))}
 $s('#exForm').onsubmit=async e=>{
  e.preventDefault();const yr=$s('#exYear').value;
  if(paid&&yr){
   const btn=$s('#exStart'),old=btn.textContent;btn.disabled=true;btn.textContent='Loading the paper…';
   try{
    const qs=await Paywall.questions(ex.id,sub,yr),pool=qs.map(q=>({...q,subject:sub,level:'Exam Prep',exam:ex.id,year:yr}));
    startQuiz({level:'Exam Prep',subject:sub,count:$s('#exCount').value,pool,label:`${ex.short} ${yr} · ${sub}`,ordered:true,uncapped:true});
   }catch(err){drawYears(yr);refresh();$s('#exAvail').insertAdjacentHTML('afterbegin',`<span class="war-fix bad">${E(err.message)}</span><br>`);return}
   finally{btn.disabled=false;btn.textContent=old}
   return;
  }
  const r=examPool(sub,yr);if(!r.pool.length)return;startQuiz({level:ex.level||'Exam Prep',subject:sub,count:$s('#exCount').value,pool:r.pool,label:`${ex.short}${yr?' '+yr:''} · ${sub==='Mixed'?'All subjects':sub}`});
 };
 function prog(){study.forEach(s=>{const el=$s('#prog-'+s.replace(/\W/g,''));if(!el)return;const d=getP(),n=SYLLABUS[s].filter(t=>d.includes(ex.id+'|'+s+'|'+t)).length;el.textContent=`${n}/${SYLLABUS[s].length}`})}
 root.querySelectorAll('.check input').forEach(i=>i.onchange=()=>{let d=getP();d=i.checked?[...d,i.dataset.k]:d.filter(x=>x!==i.dataset.k);setP(d);prog()});prog();
})();
