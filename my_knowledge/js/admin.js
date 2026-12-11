/* Admin dashboard. Content is saved in this browser (localStorage). Use "Backup & Publish" to share it with everyone. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='mk_custom_content_v1',KINDS=['questions','lessons','facts','quotes'];
const ALL_LEVELS=['Kindergarten','Elementary School','Middle School','High School','Advanced / General Knowledge'];
const QSUBJ=['Mathematics','English','Science','Biology','Chemistry','Physics'];
const LIMITS={'Kindergarten':10,'Elementary School':50,'Middle School':60,'High School':100,'Advanced / General Knowledge':100};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function load(){let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}KINDS.forEach(k=>d[k]=d[k]||[]);return d}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)}
let view='overview',editId=null;
function save(d,msg){localStorage.setItem(KEY,JSON.stringify(d));render();toast(msg||'Saved in this browser.')}
const site=()=>(typeof SITE_CONTENT!=='undefined'&&SITE_CONTENT)||{questions:[],lessons:[],facts:[],quotes:[]};
const opts=(arr,sel)=>arr.map(x=>`<option ${x===sel?'selected':''}>${E(x)}</option>`).join('');
const fld=(label,inner,wide)=>`<div class="${wide?'wide':''}"><label>${label}</label>${inner}</div>`;
const row=(id,title,sub)=>`<div class="admin-row"><div><b>${title}</b><small>${sub}</small></div><div class="row-actions"><button data-edit="${E(id)}">Edit</button><button class="delete" data-del="${E(id)}">Delete</button></div></div>`;

/* Bulk paste format:  Q: question / A) B) C) D) / Answer: B / Explanation: ... (blank line between questions) */
const SAMPLE='Q: What is the capital of Nigeria?\nA) Lagos\nB) Abuja\nC) Kano\nD) Ibadan\nAnswer: B\nExplanation: Abuja is the capital city.\n\nQ: Which gas do plants take in for photosynthesis?\nA) Oxygen\nB) Nitrogen\nC) Carbon dioxide\nD) Hydrogen\nAnswer: C';
function parseBulk(text){
 const items=[];let skipped=0;
 text.split(/\n\s*\n+/).map(b=>b.trim()).filter(Boolean).forEach(block=>{
  let q=[],o=[],ans=-1,ex='';
  block.split('\n').forEach(l=>{l=l.trim();let m;
   if(m=l.match(/^answer\s*[:\-]\s*([A-Da-d])/i))ans='ABCD'.indexOf(m[1].toUpperCase());
   else if(m=l.match(/^explanation\s*[:\-]\s*(.+)/i))ex=m[1];
   else if((m=l.match(/^\(?([A-Da-d])[\).:]\s*(.+)/))&&o.length<4)o.push(m[2].trim());
   else if(!o.length)q.push(l.replace(/^(q(uestion)?\s*\d*\s*[:.\)]|\d+[\.\)])\s*/i,''));});
  if(q.join(' ').trim()&&o.length>=2&&ans>=0&&ans<o.length)items.push({q:q.join(' ').trim(),options:o,answer:ans,explanation:ex});else skipped++;
 });
 return {items,skipped};
}
const bulkBox=(id)=>`<textarea id="${id}" class="bulk-box" placeholder="${E(SAMPLE)}"></textarea><div class="admin-note">Format: start with <code>Q:</code>, then options <code>A)</code> to <code>D)</code>, then <code>Answer: B</code>. Add <code>Explanation:</code> if you like. Leave a blank line between questions.</div>`;


/* ---- Past paper importer: reads a PDF (or pasted text) and finds numbered questions with A-E options ---- */
function parsePast(text){
 text=text.replace(/\r/g,'').replace(/[ \t]+/g,' ');
 let body=text;const key={};
 const km=[...text.matchAll(/\n\s*(answers?|answer key|marking scheme|solutions)\b[^\n]*\n/gi)].pop();
 if(km&&km.index>text.length*0.4){body=text.slice(0,km.index);for(const m of text.slice(km.index).matchAll(/(\d{1,3})\s*[\.\-:\)]?\s*([A-E])(?![A-Za-z])/g))key[+m[1]]=m[2]}
 const starts=[];let want=1;
 for(const m of body.matchAll(/(?:^|\n)\s*(\d{1,3})\s*[\.\)]\s+(?=\S)/g)){const n=+m[1];if(n===want||(!starts.length&&n<=3)){starts.push({n,i:m.index,len:m[0].length});want=n+1}}
 const items=[];
 starts.forEach((s,k)=>{
  const block=body.slice(s.i+s.len,k+1<starts.length?starts[k+1].i:body.length).replace(/\s*\n\s*/g,' ').trim();
  const marks=[];let need='A';
  for(const m of block.matchAll(/(?:^|\s)\(?([A-E])[\.\)]\s+/g)){if(m[1]===need){marks.push(m);need=String.fromCharCode(need.charCodeAt(0)+1)}}
  if(marks.length<2){items.push({n:s.n,q:block,options:[],answer:-1});return}
  const qt=block.slice(0,marks[0].index).trim(),opts=marks.map((m,j)=>block.slice(m.index+m[0].length,j+1<marks.length?marks[j+1].index:block.length).trim());
  let ans=-1,ex='';const last=opts[opts.length-1],am=last.match(/\s*(?:correct answer|answer|ans)\s*[:\-]?\s*\(?([A-E])\)?\.?\s*(.*)$/i);
  if(am){ans='ABCDE'.indexOf(am[1].toUpperCase());opts[opts.length-1]=last.slice(0,am.index).trim();ex=am[2]||''}
  else if(key[s.n])ans='ABCDE'.indexOf(key[s.n]);
  items.push({n:s.n,q:qt,options:opts,answer:ans<opts.length?ans:-1,explanation:ex});
 });
 return items;
}
async function pdfToText(file){
 if(!window.pdfjsLib){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=res;s.onerror=()=>rej(new Error('Could not load the PDF reader. Check your internet connection, or copy the text from your PDF viewer and paste it below.'));document.head.appendChild(s)})}
 pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
 const doc=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;let out='';
 for(let p=1;p<=doc.numPages;p++){const tc=await (await doc.getPage(p)).getTextContent();let y=null,line='';
  for(const it of tc.items){const yy=Math.round(it.transform[5]);if(y!==null&&Math.abs(yy-y)>3){out+=line.trim()+'\n';line=''}line+=it.str+(it.hasEOL?'\n':' ');y=yy}
  out+=line.trim()+'\n\n'}
 if(out.replace(/\s/g,'').length<50)throw new Error('This PDF has no readable text (it may be scanned photos). Type or paste the questions instead.');
 return out;
}
function previewImport(items){
 const box=$('#pdfPreview');
 if(!items.length){box.innerHTML='<div class="admin-empty">No numbered questions with options (A, B, C, D) were found. Check the text above.</div>';return}
 box.innerHTML=`<p><b>${items.length}</b> question${items.length===1?'':'s'} found. Check the answers, untick any you do not want, then save.</p>`+items.map((it,i)=>`<div class="imp-row ${it.options.length<2?'bad':''}"><label class="imp-top"><input type="checkbox" data-i="${i}" ${it.options.length>=2&&it.answer>=0?'checked':''}><span><b>${it.n}.</b> ${E(it.q)}</span></label><ul>${it.options.map((o,j)=>`<li><b>${'ABCDE'[j]}.</b> ${E(o)}</li>`).join('')}</ul>${it.options.length<2?'<small>No options found, so this one cannot be saved.</small>':`<label>Correct answer <select data-a="${i}"><option value="-1">choose…</option>${it.options.map((_,j)=>`<option value="${j}" ${it.answer===j?'selected':''}>${'ABCDE'[j]}</option>`).join('')}</select></label>`}</div>`).join('')+'<div class="btn-row"><button class="btn btn-primary" id="impSave" type="button">Save ticked questions</button></div>';
 $('#impSave').onclick=()=>{
  const subj=$('#pSubj').value.trim(),yr=Number($('#pYear').value);if(!subj||!yr){toast('Enter the exam, year and subject above first.');return}
  const d=load(),out=[];
  box.querySelectorAll('input[data-i]:checked').forEach(c=>{const i=+c.dataset.i,it=items[i],sel=box.querySelector(`select[data-a="${i}"]`),a=sel?+sel.value:-1;if(a>=0&&it.options.length>=2)out.push({id:'custom_p_'+Date.now()+'_'+i,level:'Exam Prep',subject:subj,exam:$('#pExam').value,year:yr,q:it.q,options:it.options,answer:a,explanation:it.explanation||''})});
  if(!out.length){toast('Tick at least one question and choose its correct answer.');return}
  d.questions.push(...out);save(d,`Saved ${out.length} past question(s).`);
 };
}

function stats(){
 const d=load(),s=site(),built=Object.values(CURR).reduce((n,o)=>n+Object.values(o).reduce((m,a)=>m+a.length,0),0)+KG_TOPICS.length;
 const pastLocal=d.questions.filter(q=>q.exam).length,pastSite=s.questions.filter(q=>q.exam).length;
 return [[defaultQuestions.length+EXAM_Q.length,'Built-in questions'],[d.questions.length-pastLocal,'Your questions'],[pastLocal+pastSite,'Past exam questions'],[built,'Built-in lessons'],[d.lessons.length,'Your lessons'],[defaultFacts.length+d.facts.length,'Facts'],[defaultQuotes.length+d.quotes.length,'Quotes']].map(([n,l])=>`<div class="admin-stat"><b>${n}</b><span>${l}</span></div>`).join('');
}

function render(){
 const d=load(),root=$('#adminContent');
 $$('.admin-tab').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 if(view==='overview'){
  root.innerHTML=`<h2>Overview</h2><p>Everything you add here appears on the website in this browser straight away.</p><div class="admin-stats">${stats()}</div>
  <div class="admin-note"><b>Question limits per level</b> (set in <code>js/bank.js</code>): ${ALL_LEVELS.map(l=>`${E(l.replace(' / General Knowledge',''))} <b>${LIMITS[l]}</b>`).join(' · ')}.<br>Maths, Nigerian states and capitals, grammar, and more are generated automatically so the big quizzes have enough questions. Add your own in <b>Questions</b> or <b>Past Questions</b>.</div>
  <div class="admin-note"><b>Adding a recent exam?</b> Open <b>Past Questions</b>, choose the exam, year and subject, and paste the questions. Students will then see that year in <b>Exam Practice</b>.</div>`;
 }else if(view==='questions'){
  const list=d.questions.filter(q=>!q.exam),e=list.find(q=>q.id===editId)||{};
  root.innerHTML=`<h2>Questions</h2><p>Add multiple-choice questions for the Solo Quiz and Group Arena.</p>
  <form id="qForm" class="admin-form">${fld('Education level',`<select name="level">${opts(ALL_LEVELS,e.level||'High School')}</select>`)}${fld('Subject',`<select name="subject">${opts([...QSUBJ],e.subject||'Science')}</select><small class="field-note">Kindergarten questions are shown in one mixed set.</small>`)}
  ${fld('Question','<textarea name="q" required></textarea>',1)}${[0,1,2,3].map(i=>fld('Option '+'ABCD'[i],`<input type="text" name="o${i}" required>`)).join('')}${fld('Correct answer','<select name="ans"><option>A</option><option>B</option><option>C</option><option>D</option></select>')}${fld('Explanation','<input type="text" name="ex">')}
  <div class="wide btn-row"><button class="btn btn-primary" type="submit">${editId?'Update question':'Add question'}</button>${editId?'<button class="btn btn-ghost" type="button" id="cancel">Cancel</button>':''}</div></form>
  <details><summary>Paste many questions at once</summary><div class="admin-form"><div>${fld('Education level',`<select id="bLevel">${opts(ALL_LEVELS,'High School')}</select>`)}</div><div>${fld('Subject',`<select id="bSubj">${opts(QSUBJ,'Science')}</select>`)}</div><div class="wide">${bulkBox('bText')}<button class="btn btn-primary" id="bSave" type="button">Import questions</button></div></div></details>
  <div class="admin-list"><h3>Your questions (${list.length})</h3>${list.map(q=>row(q.id,E(q.q),`<span class="pill">${E(q.level)}</span>${E(q.subject)}`)).join('')||'<div class="admin-empty">No custom questions yet.</div>'}</div>`;
  if(editId){const f=$('#qForm');f.q.value=e.q;e.options.forEach((o,i)=>f['o'+i].value=o);f.ans.value='ABCD'[e.answer];f.ex.value=e.explanation||''}
  $('#qForm').onsubmit=ev=>{ev.preventDefault();const f=ev.target,item={id:editId||'custom_q_'+Date.now(),level:f.level.value,subject:f.subject.value,q:f.q.value.trim(),options:[0,1,2,3].map(i=>f['o'+i].value.trim()),answer:'ABCD'.indexOf(f.ans.value),explanation:f.ex.value.trim()};d.questions=editId?d.questions.map(x=>x.id===editId?item:x):[...d.questions,item];editId=null;save(d)};
  $('#bSave').onclick=()=>{const r=parseBulk($('#bText').value);if(!r.items.length){toast('No valid questions found. Check the format.');return}d.questions.push(...r.items.map((x,i)=>({...x,id:'custom_q_'+Date.now()+'_'+i,level:$('#bLevel').value,subject:$('#bSubj').value})));save(d,`Imported ${r.items.length} question(s)${r.skipped?`, skipped ${r.skipped}`:''}.`)};
 }else if(view==='past'){
  const list=d.questions.filter(q=>q.exam),groups={};
  list.forEach(q=>{const k=[q.exam,q.year,q.subject].join('|');(groups[k]=groups[k]||[]).push(q)});
  const subjects=[...new Set(EXAMS.flatMap(x=>x.subjects))];
  root.innerHTML=`<h2>Past Questions</h2><p>Add questions from a real exam year. Students choose the exam, subject and year in <b>Exam Practice</b>.</p>
  <div class="admin-note">Only add questions you have the right to use. Past papers belong to the exam bodies, so check their terms. You can also write your own questions in the style of the exam.</div>
  <div class="admin-form">${fld('Exam',`<select id="pExam">${EXAMS.map(x=>`<option value="${x.id}">${E(x.name)}</option>`).join('')}</select>`)}${fld('Year',`<input type="number" id="pYear" min="1990" max="2100" value="${new Date().getFullYear()}">`)}${fld('Subject',`<input type="text" id="pSubj" list="pSubjList" value="English Language"><datalist id="pSubjList">${subjects.map(s=>`<option value="${E(s)}">`).join('')}</datalist>`,1)}
  <div class="wide">${bulkBox('pText')}<button class="btn btn-primary" id="pSave" type="button">Save past questions</button></div></div>
  <details open><summary>📄 Import from a PDF</summary><div class="admin-note">Choose a PDF of past questions. The text is read in your browser and turned into questions that you can check before saving. It works with PDFs that contain real text, not scanned photos. Only import papers you have permission to use. If the PDF reader cannot load, copy the text from your PDF viewer and paste it below.</div><input type="file" id="pdfFile" accept="application/pdf"><textarea id="pdfText" class="bulk-box" placeholder="The text from your PDF appears here. You can also paste text yourself."></textarea><div class="btn-row"><button class="btn btn-primary" id="pdfParse" type="button">Find the questions</button></div><div id="pdfPreview"></div></details>
  <div class="admin-list"><h3>Saved past questions (${list.length})</h3>${Object.entries(groups).sort().map(([k,a])=>{const [ex,y,s]=k.split('|'),n=(EXAMS.find(x=>x.id===ex)||{}).short||ex;return `<div class="admin-row"><div><b>${E(n)} · ${E(y)} · ${E(s)}</b><small>${a.length} question${a.length===1?'':'s'}</small></div><div class="row-actions"><button class="delete" data-delgroup="${E(k)}">Delete all</button></div></div>`}).join('')||'<div class="admin-empty">No past questions yet.</div>'}</div>`;
  $('#pSave').onclick=()=>{const r=parseBulk($('#pText').value),subj=$('#pSubj').value.trim(),yr=Number($('#pYear').value);if(!subj||!yr){toast('Enter a subject and year.');return}if(!r.items.length){toast('No valid questions found. Check the format.');return}d.questions.push(...r.items.map((x,i)=>({...x,id:'custom_p_'+Date.now()+'_'+i,level:'Exam Prep',subject:subj,exam:$('#pExam').value,year:yr})));save(d,`Saved ${r.items.length} past question(s)${r.skipped?`, skipped ${r.skipped}`:''}.`)};
  $('#pdfFile').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;toast('Reading the PDF…');try{$('#pdfText').value=await pdfToText(f);toast('PDF read. Now press “Find the questions”.')}catch(e){toast(e.message||'Could not read the PDF.')}};
  $('#pdfParse').onclick=()=>previewImport(parsePast($('#pdfText').value));
  $$('[data-delgroup]').forEach(b=>b.onclick=()=>{if(!confirm('Delete all questions in this group?'))return;const k=b.dataset.delgroup;d.questions=d.questions.filter(q=>!(q.exam&&[q.exam,q.year,q.subject].join('|')===k));save(d,'Deleted.')});
  return;
 }else if(view==='lessons'){
  const e=d.lessons.find(x=>x.id===editId)||{};
  root.innerHTML=`<h2>Lessons</h2><p>Add a lesson to any level. It appears under its subject in <b>Learn</b>. Use the exact subject name, such as Mathematics, English, Science, Biology, Chemistry or Physics.</p>
  <form id="lForm" class="admin-form">${fld('Education level',`<select name="level">${opts(ALL_LEVELS,e.level||'High School')}</select>`)}${fld('Subject',`<input type="text" name="subject" list="lsList" required placeholder="Biology, Economics, Mathematics…"><datalist id="lsList">${[...new Set([...Object.values(CURR).flatMap(o=>Object.keys(o))])].map(s=>`<option value="${E(s)}">`).join('')}</datalist>`)}${fld('Topic title','<input type="text" name="title" required>')}
  ${fld('Short summary','<input type="text" name="summary">',1)}${fld('Lesson text (blank line between paragraphs)','<textarea name="body" class="big" required></textarea>',1)}${fld('Link to a full lesson (optional)','<input type="url" name="link" placeholder="https://…">',1)}
  <div class="wide btn-row"><button class="btn btn-primary" type="submit">${editId?'Update lesson':'Add lesson'}</button>${editId?'<button class="btn btn-ghost" type="button" id="cancel">Cancel</button>':''}</div></form>
  <div class="admin-list"><h3>Your lessons (${d.lessons.length})</h3>${d.lessons.map(l=>row(l.id,E(l.title),`<span class="pill">${E(l.level)}</span>${E(l.subject)}`)).join('')||'<div class="admin-empty">No custom lessons yet.</div>'}</div>`;
  if(editId){const f=$('#lForm');['subject','title','summary','body','link'].forEach(k=>f[k].value=e[k]||'')}
  $('#lForm').onsubmit=ev=>{ev.preventDefault();const f=ev.target,item={id:editId||'custom_l_'+Date.now(),level:f.level.value,subject:f.subject.value.trim(),title:f.title.value.trim(),summary:f.summary.value.trim(),body:f.body.value.trim(),link:f.link.value.trim()};d.lessons=editId?d.lessons.map(x=>x.id===editId?item:x):[...d.lessons,item];editId=null;save(d)};
 }else if(view==='facts'){
  const e=d.facts.find(x=>x.id===editId)||{};
  root.innerHTML=`<h2>Fun Facts</h2><p>Add a fact with a source so it can be checked.</p>
  <form id="fForm" class="admin-form">${fld('Category',`<select name="category">${opts(['Science','Social & History','Nature & Animals','Inventions'],e.category)}</select>`)}${fld('Emoji','<input type="text" name="emoji" maxlength="4" placeholder="🌍">')}${fld('Title','<input type="text" name="title" required>',1)}${fld('Short text (shown on the card)','<textarea name="text" required></textarea>',1)}${fld('Full explanation','<textarea name="detail"></textarea>',1)}${fld('Source','<input type="text" name="source" placeholder="NASA, Smithsonian, Britannica…">',1)}
  <div class="wide btn-row"><button class="btn btn-primary" type="submit">${editId?'Update fact':'Add fact'}</button>${editId?'<button class="btn btn-ghost" type="button" id="cancel">Cancel</button>':''}</div></form>
  <div class="admin-list"><h3>Your facts (${d.facts.length})</h3>${d.facts.map(x=>row(x.id,E((x.emoji||'✦')+' '+x.title),`<span class="pill">${E(x.category)}</span>${E(x.source||'')}`)).join('')||'<div class="admin-empty">No custom facts yet.</div>'}</div>`;
  if(editId){const f=$('#fForm');['emoji','title','text','detail','source'].forEach(k=>f[k].value=e[k]||'')}
  $('#fForm').onsubmit=ev=>{ev.preventDefault();const f=ev.target,item={id:editId||'custom_f_'+Date.now(),category:f.category.value,emoji:f.emoji.value.trim()||'✦',title:f.title.value.trim(),text:f.text.value.trim(),detail:f.detail.value.trim(),source:f.source.value.trim()};d.facts=editId?d.facts.map(x=>x.id===editId?item:x):[...d.facts,item];editId=null;save(d)};
 }else if(view==='quotes'){
  const e=d.quotes.find(x=>x.id===editId)||{};
  root.innerHTML=`<h2>Quotes</h2><p>Add an educational quote. Please check the wording and who said it.</p>
  <form id="uForm" class="admin-form">${fld('Quote','<textarea name="text" required></textarea>',1)}${fld('Author','<input type="text" name="author" required placeholder="Name, or “African proverb”">')}${fld('Group',`<input type="text" name="tag" list="tagList" value="Learning"><datalist id="tagList">${[...new Set(defaultQuotes.map(q=>q.tag))].map(t=>`<option value="${E(t)}">`).join('')}</datalist>`)}
  <div class="wide btn-row"><button class="btn btn-primary" type="submit">${editId?'Update quote':'Add quote'}</button>${editId?'<button class="btn btn-ghost" type="button" id="cancel">Cancel</button>':''}</div></form>
  <div class="admin-list"><h3>Your quotes (${d.quotes.length})</h3>${d.quotes.map(x=>row(x.id,'“'+E(x.text)+'”','— '+E(x.author)+` · ${E(x.tag)}`)).join('')||'<div class="admin-empty">No custom quotes yet.</div>'}</div>`;
  if(editId){const f=$('#uForm');['text','author','tag'].forEach(k=>f[k].value=e[k]||'')}
  $('#uForm').onsubmit=ev=>{ev.preventDefault();const f=ev.target,item={id:editId||'custom_u_'+Date.now(),text:f.text.value.trim(),author:f.author.value.trim(),tag:f.tag.value.trim()||'Learning'};d.quotes=editId?d.quotes.map(x=>x.id===editId?item:x):[...d.quotes,item];editId=null;save(d)};
 }else if(view==='security'){
  root.innerHTML=`<h2>Security</h2><p>This page is locked with a passcode. The default is <code>MyKnowledge#2026</code>, so change it now.</p>
  <div class="admin-note"><b>Change the passcode</b><br>Choose a new passcode below. A new <code>admin-config.js</code> file is downloaded. Replace <code>js/admin-config.js</code> with it.</div>
  <form id="pwForm" class="admin-form">${fld('New passcode (8 or more characters)','<input type="password" name="p1" minlength="8" required autocomplete="new-password">')}${fld('Repeat passcode','<input type="password" name="p2" minlength="8" required autocomplete="new-password">')}<div class="wide btn-row"><button class="btn btn-primary" type="submit">Create new admin-config.js</button></div></form>
  <div class="admin-note"><b>Please know the limits.</b> A passcode on a plain website only stops casual visitors, because the check runs in the visitor’s browser. For real protection, use one of these:<br>• <b>Best:</b> keep <code>admin.html</code>, <code>js/admin.js</code>, <code>js/lock.js</code> and <code>js/admin-config.js</code> on your own computer and do not upload them. Publish only with <code>content.js</code>.<br>• Or use your host’s password protection (for example Netlify or Cloudflare Access).<br>Visitors cannot change what other people see from this page, because new content only goes live when you upload <code>content.js</code>.</div>`;
  $('#pwForm').onsubmit=ev=>{ev.preventDefault();const f=ev.target;if(f.p1.value!==f.p2.value){toast('The passcodes do not match.');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(["const ADMIN_HASH='"+adminHash(f.p1.value)+"';\n"],{type:'text/javascript'}));a.download='admin-config.js';a.click();f.reset();toast('admin-config.js downloaded. Replace js/admin-config.js with it.')};
  return;
 }else{
  root.innerHTML=`<h2>Backup &amp; Publish</h2><p>Content you add is stored in <b>this browser only</b>. To show it to every visitor, publish it:</p>
  <div class="admin-note"><b>Publish to everyone</b><br>1. Press <b>Download content.js</b>.<br>2. In your website folder, replace <code>js/content.js</code> with the downloaded file.<br>3. Upload the folder to your host again.</div>
  <div class="btn-row"><button class="btn btn-primary" id="pubBtn">⬇ Download content.js</button><button class="btn btn-ghost" id="expBtn">Export backup (.json)</button><label class="btn btn-ghost" style="margin:0;cursor:pointer">Import backup<input type="file" id="impFile" accept=".json" hidden></label><button class="btn btn-ghost" id="clrBtn" style="color:#c44949">Clear this browser’s content</button></div>
  <p class="admin-note">Already published content stays in <code>content.js</code>. When you download a new one, it includes the old published items plus everything you added here.</p>`;
  const dl=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()};
  $('#pubBtn').onclick=()=>{const s=site(),m={};KINDS.forEach(k=>{const seen=new Set();m[k]=[...(s[k]||[]),...d[k]].filter(x=>!seen.has(x.id)&&seen.add(x.id))});dl('content.js','/* Published content for everyone. Replace js/content.js with this file. */\nconst SITE_CONTENT='+JSON.stringify(m,null,1)+';\n','text/javascript');toast('content.js downloaded.')};
  $('#expBtn').onclick=()=>dl('my-knowledge-backup.json',JSON.stringify(d,null,2),'application/json');
  $('#impFile').onchange=async ev=>{try{const x=JSON.parse(await ev.target.files[0].text());KINDS.forEach(k=>{const ids=new Set(d[k].map(i=>i.id));(x[k]||[]).forEach(i=>{if(!ids.has(i.id))d[k].push(i)})});save(d,'Backup imported.')}catch{toast('That file could not be read.')}};
  $('#clrBtn').onclick=()=>{if(confirm('Clear all content stored in this browser? Published content.js is not affected.')){localStorage.removeItem(KEY);render();toast('Cleared.')}};
  return;
 }
 root.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!confirm('Delete this item?'))return;KINDS.forEach(k=>d[k]=d[k].filter(x=>x.id!==b.dataset.del));save(d,'Deleted.')});
 root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{editId=b.dataset.edit;render();window.scrollTo({top:0})});
 $('#cancel')?.addEventListener('click',()=>{editId=null;render()});
}
$$('.admin-tab').forEach(b=>b.onclick=()=>{view=b.dataset.view;editId=null;render()});
render();
