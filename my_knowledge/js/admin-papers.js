/* Admin: AI Past Papers. Upload a past-question PDF, let the AI read it, check it, then publish it behind the paywall. */
(function(){
 const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const srv=()=>String((typeof PAY_CONFIG!=='undefined'&&PAY_CONFIG.server)||'').replace(/\/+$/,''),tok=()=>sessionStorage.getItem('mk_srv_token')||'';
 const FALLBACK_SUBJECTS=['English Language','Mathematics','Physics','Chemistry','Biology','Literature in English','Government','History','Civic Education','Economics','Commerce','Accounting'];
 const exams=()=>(typeof EXAMS!=='undefined'?EXAMS:[]).filter(x=>x.id!=='ncee');
 const first=2020,cur=new Date().getFullYear(),years=[];for(let y=cur;y>=first;y--)years.push(y);
 let st={q:[],meta:null,notes:'',busy:false,stats:null,msg:''};
 const ADV_NOTE='Papers you add in the older “Past Questions” tab are free and public. Use this tab for the paid ones.';
 async function api(path,opt={}){
  if(!srv())throw new Error('The server address is not set yet. Put it in js/pay-config.js (see ai-server/README.txt, part B).');
  const r=await fetch(srv()+path,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+tok()}});
  const text=(await r.text()).trim();let j=null;try{j=text?JSON.parse(text):null}catch{throw new Error('The server sent an unreadable reply.')}
  if(!r.ok||(j&&j.error))throw new Error((j&&j.error)||('Server error '+r.status));
  return j;
 }
 const $=s=>document.querySelector(s);
 function draw(){
  const root=$('#adminContent');if(!root)return;
  document.querySelectorAll('.admin-tab').forEach(b=>b.classList.toggle('active',b.dataset.view==='papers'));
  const ex=exams(),sel=st.meta||{};
  root.innerHTML=`<h2>🤖 AI Past Papers</h2><p>Upload a past-question PDF. The AI reads it and lines the questions up. You check them, then publish. Students must pay before they can open these papers. ${ADV_NOTE}</p>
  <div class="pp-box"><b>Server</b><span class="muted">${srv()?E(srv()):'<i>not set: edit js/pay-config.js</i>'}</span>
   <div class="pp-row"><input type="password" id="ppTok" placeholder="Admin token (the ADMIN_TOKEN you set on the server)" value="${E(tok())}" autocomplete="off"><button type="button" class="btn btn-ghost" id="ppConnect">Connect</button></div><div id="ppConn" class="small muted">${st.stats?'✅ Connected.':'Not connected yet.'}</div></div>
  <form class="admin-form" id="ppForm">
   <label>Exam<select id="ppExam">${ex.map(x=>`<option value="${x.id}" ${sel.exam===x.id?'selected':''}>${E(x.short)}</option>`).join('')}</select></label>
   <label>Subject<select id="ppSub">${FALLBACK_SUBJECTS.map(s=>`<option ${sel.subject===s?'selected':''}>${E(s)}</option>`).join('')}</select></label>
   <label>Year<select id="ppYear">${years.map(y=>`<option ${String(sel.year)===String(y)?'selected':''}>${y}</option>`).join('')}</select></label>
   <label>PDF of the past paper<input type="file" id="ppFile" accept="application/pdf"></label>
   <div class="wide pp-actions"><button type="submit" class="btn btn-primary" id="ppGo">✨ Read the PDF with AI</button><button type="button" class="btn btn-ghost" id="ppManual">✍️ Type a paper by hand</button></div>
  </form>
  <div id="ppStatus" class="pp-status">${st.msg}</div>
  <div id="ppReview"></div>
  <div class="admin-list"><h3>Saved papers</h3><div id="ppSaved"></div></div>
  <div class="admin-list"><h3>💰 Sales</h3><div id="ppSales"></div></div>`;
  drawReview();drawSaved();
 }
 function flagBadges(q,i){
  const b=[];
  if(q.answer===null||q.answer===undefined)b.push('<span class="pp-b red">❗ Pick the correct answer</span>');
  else if(q.answer_source==='ai')b.push('<span class="pp-b amber">⚠ Answer chosen by the AI. Please check it.</span>');
  if(q.flag==='figure')b.push('<span class="pp-b red">🖼 Needs a diagram or figure</span>');
  if(q.flag==='passage')b.push('<span class="pp-b red">📖 Needs a reading passage</span>');
  if(q.flag==='unclear')b.push('<span class="pp-b red">🔍 Hard to read in the PDF</span>');
  if(q.flag)b.push(`<button type="button" class="pp-link" data-keep="${i}">Keep anyway</button>`);
  if(q.answer_source==='ai'&&q.answer!==null&&q.answer!==undefined)b.push(`<button type="button" class="pp-link" data-ok="${i}">✓ I checked the answer</button>`);
  return b.join(' ');
 }
 function drawReview(){
  const el=$('#ppReview');if(!el)return;
  if(!st.meta){el.innerHTML='';return}
  const m=st.meta,bad=st.q.filter(q=>q.answer===null||q.answer===undefined||q.flag).length,ai=st.q.filter(q=>q.answer_source==='ai').length;
  el.innerHTML=`<div class="pp-head"><h3>${E((exams().find(x=>x.id===m.exam)||{}).short||m.exam)} · ${E(m.subject)} · ${m.year}</h3><p class="small muted">${st.q.length} questions${st.notes?` · AI notes: ${E(st.notes)}`:''}</p>
   <p class="small">${bad?`<b class="pp-red">${bad} need attention</b> before you can publish.`:'<b class="pp-green">All questions are ready.</b>'}${ai?` ${ai} answer${ai===1?' was':'s were'} chosen by the AI, not an answer key.`:''}</p></div>
   <div id="ppList">${st.q.map((q,i)=>`<div class="pp-q ${q.flag||q.answer===null||q.answer===undefined?'warn':''}" data-i="${i}"><div class="pp-qh"><b>Q${i+1}</b><span class="pp-badges">${flagBadges(q,i)}</span><button type="button" class="pp-x" data-del="${i}" aria-label="Delete question ${i+1}">🗑</button></div>
    <textarea class="pp-qt" data-i="${i}" rows="3">${E(q.q)}</textarea>
    ${q.options.map((o,k)=>`<label class="pp-o"><input type="radio" name="pa${i}" value="${k}" ${q.answer===k?'checked':''}><b>${'ABCDE'[k]}</b><input type="text" class="pp-ot" data-i="${i}" data-k="${k}" value="${E(o)}"><button type="button" class="pp-x" data-delo="${i}:${k}" aria-label="Remove option">✕</button></label>`).join('')}
    ${q.options.length<5?`<button type="button" class="pp-link" data-addo="${i}">＋ Add option</button>`:''}</div>`).join('')}</div>
   <div class="pp-actions"><button type="button" class="btn btn-ghost" id="ppAddQ">＋ Add a question</button><button type="button" class="btn btn-primary" id="ppSave" ${bad||!st.q.length?'disabled':''}>🚀 Publish this paper</button><button type="button" class="btn btn-ghost" id="ppDiscard">Discard</button></div>`;
 }
 function drawSaved(){
  const cat=(st.stats&&st.stats.catalog)||{},rows=[];
  Object.entries(cat).forEach(([e,subs])=>Object.entries(subs).forEach(([s,ys])=>Object.entries(ys).forEach(([y,n])=>rows.push({e,s,y,n}))));
  rows.sort((a,b)=>a.e.localeCompare(b.e)||a.s.localeCompare(b.s)||b.y-a.y);
  const sv=$('#ppSaved'),sl=$('#ppSales');if(!sv)return;
  sv.innerHTML=!st.stats?'<p class="small muted">Connect to see saved papers.</p>':rows.length?rows.map(r=>`<div class="admin-row"><div><b>${E(((exams().find(x=>x.id===r.e)||{}).short)||r.e)} · ${E(r.s)} · ${r.y}</b><br><span class="small muted">${r.n} questions</span></div><div><button type="button" class="btn btn-ghost" data-edit="${r.e}|${r.s}|${r.y}">Edit</button> <button type="button" class="btn btn-ghost" data-rm="${r.e}|${r.s}|${r.y}">Delete</button></div></div>`).join(''):'<p class="small muted">No paid papers saved yet.</p>';
  if(st.stats){const s=st.stats,names={science:'Science',art:'Art',commercial:'Commercial',jss:'JSS (BECE)'};sl.innerHTML=`<div class="admin-stats"><div class="admin-stat"><b>${s.total}</b><span>purchases</span></div><div class="admin-stat"><b>₦${Number(s.revenue).toLocaleString('en-NG')}</b><span>collected</span></div></div><p class="small muted">${Object.entries(s.byDept).map(([d,n])=>`${names[d]||d}: ${n}`).join(' · ')||'No purchases yet.'} Paystack takes its own fee before the money reaches your bank.</p>`}else sl.innerHTML='<p class="small muted">Connect to see sales.</p>';
 }
 async function connect(){
  sessionStorage.setItem('mk_srv_token',$('#ppTok').value.trim());const c=$('#ppConn');c.textContent='Connecting…';
  try{st.stats=await api('/admin/stats');c.textContent='✅ Connected.';drawSaved()}catch(e){st.stats=null;c.textContent='❌ '+e.message;drawSaved()}
 }
 const b64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(new Error('Could not read that file.'));r.readAsDataURL(f)});
 async function extract(e){
  e.preventDefault();if(st.busy)return;
  const f=$('#ppFile').files[0];if(!f){$('#ppStatus').innerHTML='<span class="pp-red">Choose the PDF first.</span>';return}
  if(f.size>22*1024*1024){$('#ppStatus').innerHTML='<span class="pp-red">That PDF is larger than 22 MB. Compress it or split it first.</span>';return}
  const meta={exam:$('#ppExam').value,subject:$('#ppSub').value,year:+$('#ppYear').value};
  st.busy=true;const go=$('#ppGo');go.disabled=true;const t0=Date.now(),tm=setInterval(()=>{const s=Math.round((Date.now()-t0)/1000);$('#ppStatus').innerHTML=`⏳ The AI is reading the PDF… ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}. A long paper can take 2 to 4 minutes. Keep this page open.`},1000);
  try{
   const pdf=await b64(f),r=await api('/admin/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject:meta.subject,year:meta.year,pdf})});
   st.meta=meta;st.q=r.questions||[];st.notes=r.notes||'';st.msg=st.q.length?`✅ Found ${st.q.length} questions. Check each one below.`:'<span class="pp-red">The AI found no multiple-choice questions in that PDF.</span>';
  }catch(err){st.msg=`<span class="pp-red">${E(err.message)}</span>`}
  clearInterval(tm);st.busy=false;go.disabled=false;$('#ppStatus').innerHTML=st.msg;drawReview();
 }
 async function save(){
  const m=st.meta,ai=st.q.filter(q=>q.answer_source==='ai').length;
  if(ai&&!confirm(`${ai} answer${ai===1?'':'s'} came from the AI and ${ai===1?'was':'were'} not confirmed against an answer key. Students will see them as correct. Publish anyway?`))return;
  const b=$('#ppSave');b.disabled=true;b.textContent='Publishing…';
  try{const r=await api('/admin/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({exam:m.exam,subject:m.subject,year:m.year,questions:st.q.map(({q,options,answer})=>({q,options,answer}))})});
   st.msg=`✅ Published ${r.count} questions. Students can see it in the year list for that subject now.`;st.q=[];st.meta=null;st.stats=await api('/admin/stats');draw();$('#ppStatus').innerHTML=st.msg;
  }catch(e){b.disabled=false;b.textContent='🚀 Publish this paper';$('#ppStatus').innerHTML=`<span class="pp-red">${E(e.message)}</span>`}
 }
 document.addEventListener('click',async e=>{
  if(typeof view==='undefined'||view!=='papers')return;const t=e.target.closest('button');if(!t)return;
  const d=t.dataset,rerender=()=>{const y=window.scrollY;drawReview();window.scrollTo(0,y)};
  if(t.id==='ppConnect')return connect();
  if(t.id==='ppManual'){st.meta={exam:$('#ppExam').value,subject:$('#ppSub').value,year:+$('#ppYear').value};st.q=[{q:'',options:['','','',''],answer:null}];st.notes='';st.msg='';drawReview();return}
  if(t.id==='ppAddQ'){st.q.push({q:'',options:['','','',''],answer:null});drawReview();return}
  if(t.id==='ppDiscard'){if(confirm('Discard this paper without saving?')){st.q=[];st.meta=null;st.msg='';draw()}return}
  if(t.id==='ppSave')return save();
  if(d.del!==undefined){st.q.splice(+d.del,1);rerender();return}
  if(d.keep!==undefined){st.q[+d.keep].flag='';rerender();return}
  if(d.ok!==undefined){st.q[+d.ok].answer_source='admin';rerender();return}
  if(d.addo!==undefined){st.q[+d.addo].options.push('');rerender();return}
  if(d.delo!==undefined){const[i,k]=d.delo.split(':').map(Number),q=st.q[i];if(q.options.length<=2)return;q.options.splice(k,1);if(q.answer===k)q.answer=null;else if(q.answer>k)q.answer--;rerender();return}
  if(d.edit||d.rm){
   const[ex,s,y]=(d.edit||d.rm).split('|');
   if(d.rm){if(!confirm(`Delete ${s} ${y}? Students will lose access to this paper.`))return;try{await api('/admin/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({exam:ex,subject:s,year:+y})});st.stats=await api('/admin/stats');drawSaved()}catch(err){$('#ppStatus').innerHTML=`<span class="pp-red">${E(err.message)}</span>`}return}
   try{const r=await api(`/admin/get?exam=${encodeURIComponent(ex)}&subject=${encodeURIComponent(s)}&year=${y}`);st.meta={exam:ex,subject:s,year:+y};st.q=r.questions.map(q=>({...q,answer_source:'admin'}));st.notes='';st.msg=`Editing the saved paper. Publishing replaces it.`;draw();$('#ppStatus').innerHTML=st.msg;window.scrollTo({top:$('#ppReview').offsetTop,behavior:'smooth'})}catch(err){$('#ppStatus').innerHTML=`<span class="pp-red">${E(err.message)}</span>`}
  }
 });
 document.addEventListener('input',e=>{
  if(typeof view==='undefined'||view!=='papers')return;const t=e.target;
  if(t.classList.contains('pp-qt'))st.q[+t.dataset.i].q=t.value;
  if(t.classList.contains('pp-ot'))st.q[+t.dataset.i].options[+t.dataset.k]=t.value;
 });
 document.addEventListener('change',e=>{
  if(typeof view==='undefined'||view!=='papers')return;const t=e.target;
  if(t.type==='radio'&&t.name&&t.name.startsWith('pa')){const i=+t.name.slice(2);st.q[i].answer=+t.value;if(st.q[i].answer_source==='ai')st.q[i].answer_source='admin';drawReview()}
 });
 document.addEventListener('submit',e=>{if(e.target.id==='ppForm')extract(e)});
 /* tab button + hook into the admin page's own render() */
 const side=document.querySelector('.admin-side');
 if(side&&!side.querySelector('[data-view="papers"]')){
  const b=document.createElement('button');b.className='admin-tab';b.dataset.view='papers';b.textContent='🤖 AI Past Papers (paid)';
  const anchor=[...side.querySelectorAll('.admin-tab')].find(x=>x.dataset.view==='past')||side.querySelector('.admin-tab');
  anchor?anchor.after(b):side.appendChild(b);
  b.onclick=()=>{view='papers';draw();if(srv()&&tok()&&!st.stats)connect()};
 }
 const orig=window.render;
 window.render=function(){if(typeof view!=='undefined'&&view==='papers'){draw();return}return orig.apply(this,arguments)};
})();
