const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const storeKey = 'mk_custom_content_v1';
const savedKey = userKey('mk_saved_facts_v1');
const defaultLessons = [
 {level:'Kindergarten',subject:'Science',title:'Discover the Five Senses',summary:'Learn how we see, hear, smell, taste, and touch.',body:'Our senses help us explore the world. Eyes help us see, ears help us hear, the nose helps us smell, the tongue helps us taste, and skin helps us feel touch.\n\nTry it: Name one thing you can hear and one thing you can see around you.'},
 {level:'Elementary School',subject:'Science',title:'How Plants Grow',summary:'Meet roots, stems, leaves, and the needs of a plant.',body:'Plants need light, water, air, and suitable nutrients to grow. Roots absorb water, stems support the plant, and leaves help make food using sunlight.\n\nRemember: Different plants have different needs, so their ideal growing conditions may vary.'},
 {level:'Middle School',subject:'Science',title:'The Water Cycle',summary:'Explore evaporation, condensation, and precipitation.',body:'The Sun warms water, causing evaporation. Water vapour cools and condenses into tiny droplets that form clouds. When droplets or ice crystals become heavy enough, water falls as precipitation. The cycle continues as water collects and moves through the environment.'},
 {level:'High School',subject:'Science',title:'Introduction to Cells',summary:'Understand cells as the basic units of living things.',body:'Cells are the basic structural and functional units of living organisms. Many cells have a membrane, cytoplasm, and genetic material. Plant cells typically have a cell wall and chloroplasts, while animal cells do not have these structures.'},
 {level:'High School',subject:'Mathematics',title:'Percentages Made Simple',summary:'Learn what a percentage means and how to calculate it.',body:'Percent means “out of one hundred.” To find 20% of 50, calculate 20 ÷ 100 × 50 = 10. Percentages are useful for discounts, statistics, and comparing quantities.'},
 {level:'Advanced / General Knowledge',subject:'Technology',title:'What Makes a Website?',summary:'Explore HTML, CSS, JavaScript, and servers.',body:'HTML gives a page its structure, CSS controls its appearance, and JavaScript adds interactions. A browser loads files and displays the website. Online sites often use servers and databases to store and share information.'}
];
function loadCustom(){let l={};try{l=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}const s=(typeof SITE_CONTENT!=='undefined'&&SITE_CONTENT)||{},m={};['facts','questions','lessons','quotes'].forEach(k=>m[k]=[...(s[k]||[]),...(l[k]||[])]);return m}
function allFacts(){return [...defaultFacts,...loadCustom().facts]}
const okQ=q=>q&&q.q&&Array.isArray(q.options)&&q.options.length>=2&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length;
function allQuestions(){return [...defaultQuestions,...(typeof EXAM_Q!=='undefined'?EXAM_Q:[]),...loadCustom().questions].filter(okQ)}
function allLessons(){return loadCustom().lessons}
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const t=$('#toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2600)}
function openModal(html){$('#modalContent').innerHTML=html;$('#modalBackdrop').classList.remove('hidden')}
let groupTimer=null;
function closeModal(){clearInterval(groupTimer);groupTimer=null;document.body.classList.remove('quiz-mode');$('#modalBackdrop').classList.remove('quiz-screen');$('#modalBackdrop').classList.add('hidden')}
$('#modalClose')?.addEventListener('click',closeModal);
$('#modalBackdrop')?.addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});
$('#menuToggle')?.addEventListener('click',()=>$('#mainNav').classList.toggle('open'));
$$('.nav-link').forEach(a=>a.addEventListener('click',()=>{$$('.nav-link').forEach(x=>x.classList.remove('active'));a.classList.add('active');$('#mainNav').classList.remove('open')}));
if($('#year'))$('#year').textContent=new Date().getFullYear();

function questionPool(level,subject){let p=poolFor(level,subject);if(!p.length)p=poolFor(level,'Mixed');if(!p.length)p=allQuestions();return p}
let quizState=null;
const SEEN_KEY=userKey('mk_seen_v1');
function hq(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)}
function getSeen(){try{return new Set(JSON.parse(localStorage.getItem(SEEN_KEY))||[])}catch{return new Set()}}
function markSeen(qs){try{localStorage.setItem(SEEN_KEY,JSON.stringify([...getSeen(),...qs.map(q=>hq(q.q))].slice(-4000)))}catch{}}
function startQuiz({level,subject,count=5,lessonTitle=null,competitors=null,style='solo',pool:custom=null,label=null,ordered=false,uncapped=false}){
 const all=custom||questionPool(level,subject),seen=getSeen(),live=(style==='solo'&&typeof LiveQ!=='undefined')?LiveQ.others():new Set(),free=q=>!live.has(hq(q.q)),fresh=q=>!seen.has(hq(q.q)),available=ordered?[...all]:[...shuffle(all.filter(q=>fresh(q)&&free(q))),...shuffle(all.filter(q=>!fresh(q)&&free(q))),...shuffle(all.filter(q=>!free(q)))];
 if(!available.length){toast('No questions available yet.');return}
 const pool=available.slice(0,Math.max(1,Math.min(Number(count)||5,uncapped?available.length:levelMax(level),available.length)));
 markSeen(pool);if(!ordered&&style==='solo'&&typeof LiveQ!=='undefined')LiveQ.claim(pool.map(q=>hq(q.q)));
 quizState={pool:(ordered?pool:shuffle(pool)).map(q=>({...q,options:(ordered?x=>x:shuffle)(q.options.map((v,i)=>({v,correct:i===q.answer})))})),index:0,score:0,answered:false,level,subject,lessonTitle,competitors,style,turn:0,scores:(competitors||[]).map(()=>0),timeLeft:15,src:custom,label};
 document.body.classList.add('quiz-mode');$('#modalBackdrop').classList.add('quiz-screen');
 if(style==='group')showGroupIntro();else renderQuizQuestion();
}
function showGroupIntro(){openModal(`<div class="quiz-welcome"><div class="eyebrow">MY KNOWLEDGE · GROUP ARENA</div><div class="quiz-welcome-icon">🏆</div><h2>${escapeHTML(quizState.competitors.join(' vs '))}</h2><p>Each competitor gets a turn. You have <b>15 seconds</b> to answer each question. Correct answers turn green, wrong answers turn red, and the scoreboard reveals the winner at the end.</p><button class="btn btn-primary" id="beginGroup">Start competition →</button></div>`);$('#beginGroup').onclick=()=>renderQuizQuestion()}
function renderQuizQuestion(){
 const s=quizState;if(!s)return;clearInterval(groupTimer);groupTimer=null;
 if(s.index>=s.pool.length){renderQuizResult();return}
 const q=s.pool[s.index];s.answered=false;s.timeLeft=15;
 const turnLabel=s.style==='group'?`<div class="turn-banner"><span>🎯 Up now</span><b>${escapeHTML(s.competitors[s.turn])}</b></div><div class="scoreboard">${s.competitors.map((n,i)=>`<span class="score-chip ${i===s.turn?'current':''}">${escapeHTML(n)} <b>${s.scores[i]}</b></span>`).join('')}</div><div class="countdown-row"><span>TIME LEFT</span><b id="quizTimer">15</b><div class="timer-track"><span id="timerBar"></span></div></div>`:'';
 openModal(`<div class="quiz-topline"><div><div class="eyebrow">${s.style==='group'?'GROUP ARENA':'SOLO QUIZ'} / ${escapeHTML(s.label||(s.subject==='Mixed'?'All subjects':s.subject))}</div><h2>${s.lessonTitle?escapeHTML(s.lessonTitle):'Question time'}</h2></div><button class="quiz-exit" id="exitQuiz">Exit ✕</button></div>${turnLabel}<div class="quiz-progress"><span style="width:${s.index/s.pool.length*100}%"></span></div><div class="question-meta"><span>QUESTION ${s.index+1} OF ${s.pool.length}</span><span>${Math.round(s.index/s.pool.length*100)}% complete</span></div><div class="quiz-question">${escapeHTML(q.q)}</div><div class="answer-list">${q.options.map((o,i)=>`<button class="answer-option" data-answer="${i}"><span class="answer-letter">${String.fromCharCode(65+i)}</span><span>${escapeHTML(o.v)}</span><span class="answer-mark"></span></button>`).join('')}</div><div id="quizFeedback"></div><div class="modal-footer"><span class="muted">${s.style==='group'?'One answer per turn.':'Choose your best answer.'}</span><button class="btn btn-primary" id="nextQuestion" disabled>${s.index===s.pool.length-1?'See results':'Next question →'}</button></div>`);
 $('#exitQuiz').onclick=()=>{if(confirm('Leave this quiz? Your current progress will be lost.'))closeModal()};
 $$('.answer-option').forEach(btn=>btn.addEventListener('click',()=>answerQuestion(Number(btn.dataset.answer))));
 $('#nextQuestion').addEventListener('click',()=>{s.index++;if(s.style==='group')s.turn=(s.turn+1)%s.competitors.length;renderQuizQuestion()});
 if(s.style==='group'){
  const updateTimer=()=>{const timer=$('#quizTimer'),bar=$('#timerBar');if(!timer||!bar)return;timer.textContent=s.timeLeft;bar.style.width=(s.timeLeft/15*100)+'%';if(s.timeLeft<=5)timer.classList.add('urgent')};updateTimer();
  groupTimer=setInterval(()=>{if(s.answered){clearInterval(groupTimer);return}s.timeLeft--;updateTimer();if(s.timeLeft<=0){clearInterval(groupTimer);if(!s.answered){const correct=s.pool[s.index].options.findIndex(o=>o.correct);answerQuestion(-1);$('#quizFeedback').innerHTML='<div class="feedback timeout"><b>Time is up!</b> The correct answer is highlighted in green. Move to the next competitor.</div>';$('#nextQuestion').disabled=false;}}},1000);
 }
}
function answerQuestion(i){
 const s=quizState;if(!s||s.answered)return;s.answered=true;clearInterval(groupTimer);groupTimer=null;const q=s.pool[s.index],chosen=i>=0?q.options[i]:null;
 $$('.answer-option').forEach((b,j)=>{b.disabled=true;if(q.options[j].correct){b.classList.add('correct');$('.answer-mark',b).textContent='✓'}else if(j===i){b.classList.add('wrong');$('.answer-mark',b).textContent='✕'}});
 if(chosen?.correct){if(s.style==='group')s.scores[s.turn]++;else s.score++}
 if(i>=0)$('#quizFeedback').innerHTML=`<div class="feedback ${chosen.correct?'feedback-correct':'feedback-wrong'}"><b>${chosen.correct?'Correct! ✓':'Not correct ✕'}</b> ${escapeHTML(q.explanation||'Keep practising — every question is a chance to learn.')}${window.Motivate?`<div class="cheer">${Motivate.cheer(chosen.correct)}</div>`:''}</div>`;
 $('#nextQuestion').disabled=false;
}
function renderQuizResult(){
 const s=quizState;clearInterval(groupTimer);groupTimer=null;
 if(s.style==='group'){
 const max=Math.max(...s.scores),winners=s.competitors.filter((_,i)=>s.scores[i]===max);
 if(window.Motivate)setTimeout(Motivate.confetti,250);
 openModal(`<div class="result-screen"><div class="eyebrow">COMPETITION COMPLETE</div><div class="result-trophy">🏆</div><h2>${winners.length===1?`${escapeHTML(winners[0])} wins!`:`It’s a tie!`}</h2><p>${winners.length===1?'Congratulations to the champion!':`Tied between ${winners.map(escapeHTML).join(' and ')}.`}</p><div class="final-scoreboard">${s.competitors.map((n,i)=>`<div class="final-score ${s.scores[i]===max?'winner':''}"><span>${s.scores[i]===max?'🏆':'🎓'}</span><b>${escapeHTML(n)}</b><strong>${s.scores[i]}</strong><small>point${s.scores[i]===1?'':'s'}</small></div>`).join('')}</div><div class="result-actions"><button class="btn btn-ghost" id="closeResult">Back to home</button><button class="btn btn-primary" id="playAgain">Play again ↻</button></div></div>`);
 }else{
 const pct=Math.round(s.score/s.pool.length*100),mo=window.Motivate?Motivate.recordQuiz(s.score,s.pool.length):null;
 if(mo&&pct>=70)setTimeout(Motivate.confetti,250);
 openModal(`<div class="result-screen"><div class="eyebrow">QUIZ COMPLETE</div><div class="result-trophy">${pct>=80?'🌟':'🎓'}</div><h2>${pct>=80?'Brilliant work!':pct>=50?'Good effort!':'Keep learning!'}</h2><p>You scored <b>${s.score} out of ${s.pool.length}</b> (${pct}%). ${pct>=80?'You’re building strong knowledge.':'Review the explanations and try again to improve your score.'}</p><div class="quiz-progress"><span style="width:${pct}%"></span></div>${mo?mo.html:''}<div class="result-actions"><button class="btn btn-ghost" id="closeResult">Back to home</button><button class="btn btn-primary" id="playAgain">Try again ↻</button></div></div>`);
 }
 $('#closeResult').onclick=closeModal;$('#playAgain').onclick=()=>startQuiz({level:s.level,subject:s.subject,count:s.pool.length,lessonTitle:s.lessonTitle,competitors:s.competitors,style:s.style,pool:s.src,label:s.label});
}
$('#soloSetup')?.addEventListener('submit',e=>{e.preventDefault();try{const l=$('#soloLevel').value;startQuiz({level:l,subject:l==='Kindergarten'?'Mixed':$('#soloSubject').value,count:$('#soloCount').value})}catch(err){showProblem(err)}});

function plural(w){w=(w||'Team').trim()||'Team';return /(s|x|z|ch|sh)$/i.test(w)?w+'es':w+'s'}
function arenaSubject(){const l=$('#groupLevel').value;return l==='Kindergarten'?'Mixed':($('#groupSubject').value||'Mixed')}
function arenaCap(){const l=$('#groupLevel').value;return Math.max(1,Math.min(levelMax(l),poolSize(l,arenaSubject())))}
function renderCompetitorFields(){
 if(!$('#groupCount'))return;
 const n=Math.min(20,Math.max(2,Math.round(Number($('#groupCount').value))||2)),type=($('#groupType').value||'').trim()||'Team';
 $('#competitorCountLabel').textContent=`${n} ${plural(type).toUpperCase()}`;
 const previous=$$('.competitor-field input').map(x=>x.value);
 $('#competitorNames').innerHTML=Array.from({length:n},(_,i)=>`<label class="competitor-field"><span>${String(i+1).padStart(2,'0')}</span><input aria-label="${escapeHTML(type)} ${i+1} name" placeholder="${escapeHTML(type)} ${i+1}" value="${escapeHTML(previous[i]||'')}"></label>`).join('');
}
function refreshArenaLimits(){
 if(!$('#groupLevel'))return;
 const sel=$('#groupSubject'),lv0=$('#groupLevel').value;
 if(sel.dataset.lv!==lv0){const list=[...coreFor(lv0),'Mixed'],old=sel.value;const gr=SUBJ_GROUPS[lv0],opt=s=>`<option value="${s}">${s}</option>`;sel.innerHTML=(gr?gr.map(([g,arr])=>`<optgroup label="${g}">${arr.map(opt).join('')}</optgroup>`).join(''):coreFor(lv0).map(opt).join(''))+'<option value="Mixed">🎲 Mixed (all subjects)</option>';sel.value=list.includes(old)?old:list[0];sel.dataset.lv=lv0}
 const l=$('#groupLevel').value,cap=arenaCap(),q=$('#groupQuestions');
 $('#groupSubjectWrap').classList.toggle('hidden',l==='Kindergarten');
 q.max=cap;if(Number(q.value)>cap)q.value=cap;
 $('#groupLimit').innerHTML=`Limit for this level: <b>${levelMax(l)}</b> · ready now: <b>${poolSize(l,arenaSubject())}</b>`;
}
['groupCount','groupType'].forEach(id=>$('#'+id)?.addEventListener('input',renderCompetitorFields));
['groupLevel','groupSubject'].forEach(id=>$('#'+id)?.addEventListener('change',refreshArenaLimits));
$('#groupQuestions')?.addEventListener('change',()=>{const q=$('#groupQuestions');q.value=Math.min(Number(q.max)||5,Math.max(1,Number(q.value)||5))});
$('#groupCount')?.addEventListener('change',()=>{const c=$('#groupCount');c.value=Math.min(20,Math.max(2,Math.round(Number(c.value))||2));renderCompetitorFields()});
$('#arenaSetup')?.addEventListener('submit',e=>{e.preventDefault();try{const type=($('#groupType').value||'').trim()||'Team',l=$('#groupLevel').value,count=Math.min(arenaCap(),Math.max(1,Number($('#groupQuestions').value)||5));startQuiz({level:l,subject:arenaSubject(),count,competitors:$$('.competitor-field input').map((x,i)=>x.value.trim()||`${type} ${i+1}`),style:'group'})}catch(err){showProblem(err)}});
renderCompetitorFields();refreshArenaLimits();
function getSaved(){try{return JSON.parse(localStorage.getItem(savedKey))||[]}catch{return []}}
function setSaved(ids){localStorage.setItem(savedKey,JSON.stringify(ids));updateSavedCount()}
function updateSavedCount(){const n=getSaved().length,el=$('#savedCount');if(el)el.textContent=`${n} saved`}
let activeCategory='All',showingSaved=false;
function catClass(c){return {'Science':'sci','Social & History':'his','Nature & Animals':'nat','Inventions':'inv'}[c]||'sci'}
function factSubject(c){return {'Science':'Biology','Social & History':'History','Nature & Animals':'Biology','Inventions':'Physics'}[c]||'Mixed'}
function factQuiz(f){closeModal();startQuiz({level:'High School',subject:factSubject(f.category),count:5})}
function renderFacts(){
 if(!$('#factsGrid'))return;
 let facts=allFacts();if(activeCategory!=='All')facts=facts.filter(f=>f.category===activeCategory);if(showingSaved)facts=facts.filter(f=>getSaved().includes(f.id));
 $('#factsGrid').innerHTML=facts.length?facts.map(f=>`<article class="fact-card"><button class="fact-visual v-${catClass(f.category)}" data-fact="${escapeHTML(f.id)}" aria-label="Read ${escapeHTML(f.title)}"><span class="fv-emoji">${escapeHTML(f.emoji||'✦')}</span><span class="fv-cat">${escapeHTML(f.category.toUpperCase())}</span>${getSaved().includes(f.id)?'<span class="fv-saved">♥</span>':''}</button><div class="fact-card-content"><h3>${escapeHTML(f.title)}</h3><p>${escapeHTML(f.text)}</p><button class="fact-read-link" data-fact="${escapeHTML(f.id)}">Explore this fact →</button></div></article>`).join(''):'<div class="empty-state">No facts here yet. Try another category or add facts in Admin.</div>';
 $$('#factsGrid [data-fact]').forEach(b=>b.addEventListener('click',()=>openFactDetail(b.dataset.fact)));
 $$('#factsGrid .fact-card').forEach(c=>c.addEventListener('click',e=>{if(e.target.closest('[data-fact]'))return;openFactDetail(c.querySelector('[data-fact]').dataset.fact)}));
 const c=$('#factCount');if(c)c.textContent=`${facts.length} fact${facts.length===1?'':'s'}`;
 updateSavedCount();
}
function openFactDetail(id){
 const f=allFacts().find(x=>x.id===id);if(!f)return;
 openModal(`<article class="fact-detail"><div class="fd-visual v-${catClass(f.category)}"><span>${escapeHTML(f.emoji||'✦')}</span></div><div class="eyebrow">${escapeHTML(f.category.toUpperCase())} · FUN FACT</div><h2>${escapeHTML(f.title)}</h2><p>${escapeHTML(f.detail||f.text)}</p><div class="fact-source">Source to verify: ${escapeHTML(f.source||'Check a trusted educational reference.')}</div><div class="fact-actions"><button id="detailSave" class="small-action">${getSaved().includes(f.id)?'♥ Saved':'♡ Save fact'}</button><button id="detailShare" class="small-action">↗ Share fact</button><button id="detailQuiz" class="small-action">Test yourself →</button></div></article>`);
 $('#detailSave').onclick=()=>{const ids=getSaved();if(ids.includes(f.id))setSaved(ids.filter(x=>x!==f.id));else setSaved([...ids,f.id]);$('#detailSave').textContent=getSaved().includes(f.id)?'♥ Saved':'♡ Save fact';renderFacts()};
 $('#detailShare').onclick=()=>shareText(`${f.title}\n${f.text}\n— MY KNOWLEDGE`);
 $('#detailQuiz').onclick=()=>factQuiz(f);
}
function showFact(id){
 if(!$('#featuredFact'))return;
 const f=allFacts().find(x=>x.id===id);if(!f)return;
 $('#featuredFact').innerHTML=`<span class="fact-category">${escapeHTML(f.category.toUpperCase())}</span><h3>${escapeHTML(f.title)}</h3><p>${escapeHTML(f.detail||f.text)}${f.source?`<br><small>Source to verify: ${escapeHTML(f.source)}</small>`:''}</p><div class="fact-actions"><button id="saveFact" class="small-action">${getSaved().includes(f.id)?'♥ Saved':'♡ Save fact'}</button><button id="shareFact" class="small-action">↗ Share</button><button id="factToQuiz" class="small-action">Test yourself →</button></div>`;
 const art=$('.fact-art');if(art){art.className='fact-art v-'+catClass(f.category);art.innerHTML=`<div class="fa-emoji">${escapeHTML(f.emoji||'✦')}</div>`}
 $('#saveFact').onclick=()=>{const ids=getSaved();if(ids.includes(f.id))setSaved(ids.filter(x=>x!==f.id));else setSaved([...ids,f.id]);$('#saveFact').textContent=getSaved().includes(f.id)?'♥ Saved':'♡ Save fact';renderFacts();toast(getSaved().includes(f.id)?'Fact saved!':'Fact removed from saved facts.')};
 $('#shareFact').onclick=()=>shareText(`${f.title}\n${f.text}\n— MY KNOWLEDGE`);
 $('#factToQuiz').onclick=()=>factQuiz(f);
}
function shareText(text){if(navigator.share)navigator.share({title:'MY KNOWLEDGE Fun Fact',text}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast('Fact copied — ready to share!')).catch(()=>toast(text));else toast(text)}
$$('.fact-tab').forEach(b=>b.addEventListener('click',()=>{$$('.fact-tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');activeCategory=b.dataset.category;showingSaved=false;if($('#showSaved'))$('#showSaved').textContent='View saved →';renderFacts()}));
$('#surpriseFact')?.addEventListener('click',()=>{const facts=allFacts();const f=facts[Math.floor(Math.random()*facts.length)];showFact(f.id);toast('New fact: '+f.title)});
$('#showSaved')?.addEventListener('click',()=>{showingSaved=!showingSaved;activeCategory='All';$$('.fact-tab').forEach(x=>x.classList.toggle('active',x.dataset.category==='All'));$('#showSaved').textContent=showingSaved?'Show all facts →':'View saved →';renderFacts()});
renderFacts();showFact('f1');

/* Solo quiz setup: level chips, subject chips for that level, count slider with per-level limit */
(function(){
 const form=$('#soloSetup');if(!form)return;
 const P=new URLSearchParams(location.search),lvl=$('#soloLevel'),sub=$('#soloSubject'),cnt=$('#soloCount'),rng=$('#soloRange'),map={soloLevel:lvl,soloSubject:sub};
 const ICON={Mathematics:'➗',English:'📖',Science:'🔬',Biology:'🧬',Chemistry:'⚗️',Physics:'⚡','Literature in English':'📚',Government:'🏛️',History:'📜','Civic Education':'🤝',Economics:'📈',Commerce:'🛒',Accounting:'🧾',Mixed:'🎲'};
 [['level',lvl],['subject',sub],['count',cnt]].forEach(([k,el])=>{if(P.get(k))el.value=P.get(k)});
 if(!P.get('level')&&window.Profile&&Profile.current())lvl.value=Profile.current().level;
 function refresh(){
  const l=lvl.value,kg=l==='Kindergarten',list=[...coreFor(l),'Mixed'];
  if(!kg&&!list.includes(sub.value))sub.value=list[0];
  const chip=s=>`<button type="button" class="chip" data-value="${s}"><span>${ICON[s]||'📘'}</span>${s==='Mixed'?'Mixed (all)':s}</button>`,gr=SUBJ_GROUPS[l];
  if(!kg)$('#subjChips').innerHTML=gr?gr.map(([g,arr])=>`<div class="chip-sub">${g}</div>`+arr.map(chip).join('')).join('')+'<div class="chip-sub">Mixed</div>'+chip('Mixed'):list.map(chip).join('');
  const s=kg?'Mixed':sub.value,max=levelMax(l),n=poolSize(l,s),cap=Math.max(1,Math.min(max,n));
  $('#subjectStep').classList.toggle('hidden',kg);
  rng.min=cnt.min=1;rng.max=cnt.max=cap;
  const v=Math.min(Math.max(Number(cnt.value)||5,1),cap);cnt.value=v;rng.value=v;
  $$('.chip-group .chip').forEach(c=>c.classList.toggle('active',map[c.parentElement.dataset.target].value===c.dataset.value));
  $('#soloAvail').innerHTML=`Limit for this level: <b>${max}</b> questions · ready now: <b>${n}</b>. Every quiz picks a fresh random set for you.`;
  $('#maxBtn').textContent=`Max (${cap})`;
 }
 $$('.chip-group').forEach(g=>g.addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c)return;map[g.dataset.target].value=c.dataset.value;refresh()}));
 rng.addEventListener('input',()=>{cnt.value=rng.value});
 cnt.addEventListener('input',()=>{const v=Number(cnt.value);if(v)rng.value=v});cnt.addEventListener('change',refresh);
 $$('[data-set]').forEach(b=>b.onclick=()=>{cnt.value=b.dataset.set==='max'?rng.max:b.dataset.set;refresh()});
 refresh();
})();

/* Friendly error message if anything goes wrong */
let _lastProb=0;
function showProblem(err){console.error(err);const m=(err&&err.message)||String(err);if(Date.now()-_lastProb<4000)return;_lastProb=Date.now();if(typeof toast==='function')toast('Something went wrong: '+m+'. Refresh the page (Ctrl+Shift+R). If it keeps happening, tell your teacher.')}
window.addEventListener('error',e=>{if(e.message&&!/ResizeObserver|Script error/.test(e.message))showProblem(e.error||e.message)});
window.addEventListener('unhandledrejection',e=>showProblem(e.reason));
/* Back button under the header on every page except Home. It remembers the pages you visited on this site. */
(function(){
 const read=()=>{try{return JSON.parse(sessionStorage.getItem('mk_trail'))||[]}catch{return[]}};
 const write=t=>{try{sessionStorage.setItem('mk_trail',JSON.stringify(t.slice(-40)))}catch{}};
 function update(type){
  const t=read(),cur=location.pathname.split('/').pop()+location.search;
  if(type==='reload'){if(!t.length)t.push(cur)}
  else if(type==='back_forward'&&t.length>=2&&t[t.length-2]===cur)t.pop();
  else if(t[t.length-1]!==cur)t.push(cur);
  write(t);
 }
 const nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{};
 update(nav.type||'navigate');
 addEventListener('pageshow',e=>{if(e.persisted)update('back_forward')});
 const hd=document.querySelector('.site-header');if(!hd||document.body.dataset.page==='home')return;
 const bar=document.createElement('div');bar.className='back-bar';bar.innerHTML='<button type="button" class="back-btn" id="backBtn">← Back</button><a class="back-home" href="index.html">⌂ Home</a>';hd.insertAdjacentElement('afterend',bar);
 document.getElementById('backBtn').onclick=()=>{
  if(document.body.classList.contains('in-war')&&!confirm('Leave this war? You will forfeit the match.'))return;
  if(read().length>1)history.back();else location.href='index.html';
 };
})();
