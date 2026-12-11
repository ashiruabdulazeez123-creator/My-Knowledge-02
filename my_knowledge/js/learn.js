/* Learn pages: levels → (department) → subject → topic → lesson. Each step is its own page. */
(function(){
 const app=$('#learnApp'),lessonRoot=$('#lessonApp');
 if(!app&&!lessonRoot)return;
 const P=new URLSearchParams(location.search),level=P.get('level'),dept=P.get('dept'),subject=P.get('subject'),topic=P.get('topic');
 const E=escapeHTML,enc=encodeURIComponent;
 const LV={'Kindergarten':['🌱','Pictures, sounds and first words. No subjects needed.'],'Elementary School':['🧩','Primary 1–6: Mathematics, English and Science.'],'Middle School':['🔭','JSS 1–3: Mathematics, English and Basic Science.'],'High School':['🚀','SSS 1–3: Mathematics, English, Biology, Chemistry and Physics.'],'Advanced / General Knowledge':['🌐','Deeper topics in the core subjects for exams and university.']};
 const SE={'Mathematics':'➗','English':'📖','English Language':'📖','Science':'🔬','History & Social Studies':'🏛️','Technology':'💻','General Knowledge':'🌍','Literature in English':'📚','Biology':'🧬','Chemistry':'⚗️','Physics':'⚡','Computer Studies':'💻','Government':'🏛️','History':'📜','Civic Education':'🤝','Economics':'📈','Commerce':'🛒','Accounting':'🧾','General Studies':'🌍'};
 const lnk=o=>'?'+Object.entries(o).filter(([,v])=>v).map(([k,v])=>k+'='+enc(v)).join('&');
 const short=l=>l.replace(' / General Knowledge','');
 const doneKey=userKey('mk_progress_v1'),getDone=()=>{try{return JSON.parse(localStorage.getItem(doneKey))||[]}catch{return[]}},setDone=a=>{try{localStorage.setItem(doneKey,JSON.stringify(a))}catch{}};
 const dk=(l,s,t)=>[l,s,t].join('|');
 function customLessons(l,s){return loadCustom().lessons.filter(x=>x.level===l&&(!s||x.subject===s))}
 function topicsFor(l,s){
  const base=((CURR[l]||{})[s]||[]).map(([title,body])=>({title,body,more:MORE[title]}));
  const cust=customLessons(l,s).map(x=>({title:x.title,body:x.body||x.summary||'',link:x.link,custom:true}));
  return base.concat(cust);
 }
 function subjectsOf(l,d){
  let s=(DEPTS[l]&&d&&DEPTS[l][d])?[...DEPTS[l][d].subjects]:Object.keys(CURR[l]||{});
  customLessons(l).forEach(x=>{if(x.subject&&!s.includes(x.subject)&&(!DEPTS[l]||!d))s.push(x.subject)});
  return s;
 }
 function countTopics(l){if(l==='Kindergarten')return KG_TOPICS.length+customLessons(l).length;return Object.keys(CURR[l]||{}).reduce((n,s)=>n+CURR[l][s].length,0)+customLessons(l).length}
 const crumbs=parts=>`<nav class="crumbs" aria-label="Breadcrumb"><a href="learn.html">Learn</a>${parts.map(([t,h])=>h?`<i>›</i><a href="${h}">${E(t)}</a>`:`<i>›</i><span>${E(t)}</span>`).join('')}</nav>`;
 const head=(eb,title,sub)=>`<div class="page-head"><div class="eyebrow">${eb}</div><h1>${title}</h1><p>${sub}</p></div>`;
 const card=(href,icon,title,text,go)=>`<a class="pick-card" href="${href}"><span class="pc-icon">${icon}</span><h3>${E(title)}</h3><p>${E(text)}</p><span class="card-link">${go} →</span></a>`;
 const moreHTML=m=>m?`<div class="ls-block"><h3>Key points</h3><ul class="ls-key">${m.k.map(x=>`<li>${E(x)}</li>`).join('')}</ul></div><div class="ls-example"><b>Worked example</b><p>${E(m.e)}</p></div><div class="ls-block"><h3>Check yourself</h3><p class="muted small">Tap a question to see the answer.</p>${m.c.map(([q,a])=>`<details class="ls-check"><summary>${E(q)}</summary><p>${E(a)}</p></details>`).join('')}</div><div class="ls-sum"><b>In short:</b> ${E(m.s)}</div>`:'';
 const say=t=>{if('speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.85;speechSynthesis.speak(u)}};

 /* ---------- Learn hub ---------- */
 if(app){
  if(!LEVELS.includes(level)){
   app.innerHTML=head('LEARNING HUB','Pick your <span>level</span>','Choose a level to see its subjects and topics. Every topic opens as its own lesson page.')+
   `<div class="pick-grid">${LEVELS.map(l=>card('learn.html'+lnk({level:l}),LV[l][0],short(l),LV[l][1],`${countTopics(l)} topics`)).join('')}${card('exam.html','📝','Exam Practice','WAEC, GCE, NECO, JAMB and more. Practise by subject and year.','Choose an exam')}${card('facts.html','✦','Fun Facts','Surprising facts with sources you can check.','Explore facts')}${card('quotes.html','❝','Educational Quotes','Words from teachers, writers and proverbs.','Read quotes')}</div>`;
  }else if(level==='Kindergarten'){
   document.title='Kindergarten | MY KNOWLEDGE';
   app.innerHTML=crumbs([['Kindergarten']])+head('KINDERGARTEN','Look, tap and <span>learn!</span>','Pick a picture topic. Tap any picture to hear its name.')+
   `<div class="kg-grid">${KG_TOPICS.map(t=>`<a class="kg-card" href="lesson.html${lnk({level,topic:t.t})}"><span>${t.e}</span><b>${E(t.t)}</b><small>${t.items.length} pictures</small></a>`).join('')}${customLessons(level).map(t=>`<a class="kg-card" href="lesson.html${lnk({level,topic:t.title})}"><span>📘</span><b>${E(t.title)}</b><small>Lesson</small></a>`).join('')}</div>
   <div class="kg-play"><button class="btn btn-primary" id="kgQuiz">🎯 Play a picture quiz</button></div>`;
   $('#kgQuiz').onclick=()=>startQuiz({level,subject:'Mixed',count:10});
  }else if(DEPTS[level]&&!dept&&!subject){
   document.title=short(level)+' | MY KNOWLEDGE';
   app.innerHTML=crumbs([[short(level)]])+head('SENIOR SECONDARY','Choose your <span>department</span>','In Nigerian senior secondary school, students follow Science, Arts or Commercial subjects. Pick yours to see its subjects.')+
   `<div class="pick-grid pick3">${Object.entries(DEPTS[level]).map(([n,d])=>card('learn.html'+lnk({level,dept:n}),d.emoji,n,d.desc,`${d.subjects.length} subjects`)).join('')}</div>`;
  }else if(!subject){
   const subs=subjectsOf(level,dept);
   document.title=short(level)+' | MY KNOWLEDGE';
   app.innerHTML=crumbs(DEPTS[level]?[[short(level),'learn.html'+lnk({level})],[dept]]:[[short(level)]])+head(E(short(level)).toUpperCase(),'Choose a <span>subject</span>','Pick a subject to see every topic you can study.')+
   `<div class="pick-grid">${subs.map(s=>card('learn.html'+lnk({level,dept,subject:s}),SE[s]||'📘',s,`${topicsFor(level,s).length} topics`,'See topics')).join('')}</div>`;
  }else{
   const list=topicsFor(level,subject),done=getDone();
   document.title=subject+' | MY KNOWLEDGE';
   app.innerHTML=crumbs([...(DEPTS[level]?[[short(level),'learn.html'+lnk({level})],[dept||'Subjects','learn.html'+lnk({level,dept})]]:[[short(level),'learn.html'+lnk({level})]]),[subject]])+head(E(short(level)).toUpperCase(),`${E(subject)} <span>topics</span>`,'Choose a topic to open its lesson page.')+
   `<div class="topic-list">${list.map((t,i)=>`<a class="topic-row" href="lesson.html${lnk({level,dept,subject,topic:t.title})}"><span class="tr-num">${i+1}</span><div><b>${E(t.title)}${t.custom?' <em>New</em>':''}</b><small>${E(t.body.replace(/\n/g,' ').slice(0,110))}…</small></div><span class="tr-go">${done.includes(dk(level,subject,t.title))?'✓':'→'}</span></a>`).join('')||'<div class="empty-state">No topics yet. An admin can add lessons from the Admin page.</div>'}</div>
   <div class="kg-play"><button class="btn btn-primary" id="subjQuiz">🎯 Quiz me on ${E(subject)}</button></div>`;
   $('#subjQuiz').onclick=()=>{const t=quizTarget(level,subject);startQuiz({...t,count:Math.min(10,poolSize(t.level,t.subject)||10)})};
  }
 }

 /* ---------- Lesson page ---------- */
 if(lessonRoot){
  if(level==='Kindergarten'){
   const kt=KG_TOPICS.find(t=>t.t===topic),idx=KG_TOPICS.findIndex(t=>t.t===topic);
   if(kt){
    document.title=kt.t+' | MY KNOWLEDGE';
    const pv=KG_TOPICS[idx-1],nx=KG_TOPICS[idx+1];
    lessonRoot.innerHTML=crumbs([['Kindergarten','learn.html'+lnk({level})],[kt.t]])+`<div class="kg-hero"><span class="kg-big">${kt.e}</span><h1>${E(kt.t)}</h1><p>${E(kt.intro)}</p></div>
    <div class="kg-board">${kt.items.map(([e,n])=>`<button class="kg-pic" data-say="${E(n)}"><span>${e}</span><b>${E(n)}</b></button>`).join('')}</div>
    <div class="lesson-nav">${pv?`<a class="btn btn-ghost" href="lesson.html${lnk({level,topic:pv.t})}">← ${E(pv.t)}</a>`:'<span></span>'}<button class="btn btn-primary" id="kgQuiz">🎯 Picture quiz</button>${nx?`<a class="btn btn-ghost" href="lesson.html${lnk({level,topic:nx.t})}">${E(nx.t)} →</a>`:'<span></span>'}</div>`;
    $$('.kg-pic').forEach(b=>b.onclick=()=>{say(b.dataset.say);b.classList.add('pop');setTimeout(()=>b.classList.remove('pop'),500)});
    $('#kgQuiz').onclick=()=>startQuiz({level,subject:'Mixed',count:10});
    return;
   }
  }
  const list=topicsFor(level,subject||(level==='Kindergarten'?'':subject)),i=list.findIndex(t=>t.title===topic),t=list[i]||customLessons(level).find(x=>x.title===topic);
  if(!t){lessonRoot.innerHTML=crumbs([['Not found']])+'<div class="empty-state">We could not find that lesson. <a href="learn.html">Go back to Learn</a></div>';return}
  const body=t.body||t.summary||'',done=getDone(),key=dk(level,subject,t.title);
  document.title=t.title+' | MY KNOWLEDGE';
  const q=`${t.title} ${subject||''}`.trim();
  const pv=list[i-1],nx=list[i+1];
  lessonRoot.innerHTML=crumbs([...(DEPTS[level]?[[short(level),'learn.html'+lnk({level})],[dept||'Subjects','learn.html'+lnk({level,dept})]]:[[short(level),'learn.html'+lnk({level})]]),[subject,'learn.html'+lnk({level,dept,subject})],[t.title]])+
  `<article class="lesson-page"><div class="eyebrow">${E(short(level)).toUpperCase()} / ${E(subject||'LESSON').toUpperCase()}</div><h1>${E(t.title)}</h1>
  <div class="lesson-body">${body.split('\n').filter(Boolean).map(p=>`<p>${E(p)}</p>`).join('')}</div>
  ${moreHTML(t.more)}
  ${t.link?`<a class="btn btn-primary full-link" href="${E(t.link)}" target="_blank" rel="noopener">Open the full lesson ↗</a>`:''}
  <div class="go-deeper"><h3>Go deeper</h3><p>Want to go even further? These links open in a new tab and need the internet.</p><div class="deeper-links"><a href="https://www.youtube.com/results?search_query=${enc(q+' lesson')}" target="_blank" rel="noopener">▶ Video lessons</a><a href="https://www.khanacademy.org/search?page_search_query=${enc(t.title)}" target="_blank" rel="noopener">🎓 Khan Academy</a><a href="https://en.wikipedia.org/w/index.php?search=${enc(t.title)}" target="_blank" rel="noopener">📖 Wikipedia</a></div></div>
  <div class="lesson-actions"><button class="btn btn-ghost" id="markDone">${done.includes(key)?'✓ Learned':'Mark as learned'}</button><button class="btn btn-primary" id="lessonQuiz">🎯 Quiz me on ${E(subject||'this')}</button></div>
  <div class="lesson-nav">${pv?`<a class="btn btn-ghost" href="lesson.html${lnk({level,dept,subject,topic:pv.title})}">← ${E(pv.title)}</a>`:'<span></span>'}${nx?`<a class="btn btn-ghost" href="lesson.html${lnk({level,dept,subject,topic:nx.title})}">${E(nx.title)} →</a>`:'<span></span>'}</div></article>`;
  $('#markDone').onclick=()=>{let d=getDone();d=d.includes(key)?d.filter(x=>x!==key):[...d,key];setDone(d);if(window.Motivate&&d.includes(key))Motivate.recordLesson();$('#markDone').textContent=d.includes(key)?'✓ Learned':'Mark as learned'};
  $('#lessonQuiz').onclick=()=>{const g=quizTarget(level,subject);startQuiz({...g,count:Math.min(10,poolSize(g.level,g.subject)||10),lessonTitle:t.title})};
 }
})();
