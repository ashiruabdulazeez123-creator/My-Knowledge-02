/* Motivation: points (XP), levels, daily streaks, badges, cheers and confetti. Saved on this device only. */
window.Motivate=(function(){
 const KEY=userKey('mk_stats_v1'),q=s=>document.querySelector(s);
 const LEVELS=[[0,'Beginner','🌱'],[100,'Explorer','🧭'],[300,'Scholar','📘'],[700,'Achiever','🎖️'],[1500,'Champion','🏆'],[3000,'Genius','🧠']];
 const BADGES={first_quiz:['First quiz','🎯','Finish your first quiz'],perfect:['Perfect score','🏆','Answer every question right in a quiz of 5 or more'],streak3:['3-day streak','🔥','Learn 3 days in a row'],streak7:['7-day streak','⚡','Learn 7 days in a row'],century:['Century','💯','Answer 100 questions correctly'],curious:['Curious mind','📚','Mark 5 lessons as learned'],bookworm:['Bookworm','📖','Mark 20 lessons as learned'],scholar:['Scholar level','🎓','Reach the Scholar level'],warrior:['Pencil Warrior','⚔️','Win a Knowledge War'],veteran:['War veteran','🛡️','Play 10 Knowledge Wars']};
 const BOOST=['Small steps every day lead to big results.','You do not have to be perfect. You just have to keep practising.','Every expert was once a beginner.','Mistakes show you what to practise next.','Today is a good day to learn something new.','Your future self will thank you for studying today.','One more question can change your result.','Dream big and study daily.','Believe in your ability to grow.','Focus on progress, not perfection.','Hard work builds confidence.','Consistency beats cramming.','You are closer to your goal than you were yesterday.','Be proud of every question you try.'];
 const OK=['Great job! 🎉','Well done! 💪','You’re on fire! 🔥','Brilliant! ⭐','Keep it up! 🚀','Excellent thinking! 🧠'];
 const NO=['No problem. Every mistake is a lesson. 💡','Good try! You’ll get the next one. 🌱','Keep going. Learning takes practice. 💪','Almost there. Read the explanation and move on. 📘','Don’t give up. Champions learn from mistakes. 🏅'];
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const load=()=>{let s={};try{s=JSON.parse(localStorage.getItem(KEY))||{}}catch{}return {xp:0,quizzes:0,answered:0,correct:0,lessons:0,streak:0,best:0,last:'',badges:[],...s}};
 const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}};
 const day=(d=new Date())=>d.toLocaleDateString('en-CA');
 function touch(s){const t=day();if(s.last===t)return;const y=new Date();y.setDate(y.getDate()-1);s.streak=s.last===day(y)?s.streak+1:1;s.last=t;s.best=Math.max(s.best,s.streak)}
 function lvl(xp){let i=0;LEVELS.forEach((l,k)=>{if(xp>=l[0])i=k});const cur=LEVELS[i],nxt=LEVELS[i+1];return {name:cur[1],icon:cur[2],index:i,next:nxt?nxt[0]:null,pct:nxt?Math.round((xp-cur[0])/(nxt[0]-cur[0])*100):100}}
 function award(s,extra={}){const got=[],add=k=>{if(!s.badges.includes(k)){s.badges.push(k);got.push(k)}};
  if(s.quizzes>=1)add('first_quiz');if(extra.perfect)add('perfect');if(s.streak>=3)add('streak3');if(s.streak>=7)add('streak7');if(s.correct>=100)add('century');if(s.lessons>=5)add('curious');if(s.lessons>=20)add('bookworm');if(lvl(s.xp).index>=2)add('scholar');return got}
 const badgeToast=got=>{if(got.length&&typeof toast==='function')toast('New badge: '+got.map(k=>BADGES[k][1]+' '+BADGES[k][0]).join(', '))};
 function headerChip(){const nav=document.getElementById('mainNav');if(!nav)return;const s=load();let c=document.getElementById('streakChip');
  if(!c){c=document.createElement('a');c.id='streakChip';c.className='streak-chip';c.href='progress.html';const adm=nav.querySelector('.nav-admin');adm?nav.insertBefore(c,adm):nav.appendChild(c)}
  c.textContent=`🔥 ${s.streak} · ⭐ ${s.xp}`;c.title='My progress'}
 function recordQuiz(score,total){const s=load(),perfect=total>=5&&score===total,xp=score*10+20+(perfect?50:0);
  s.xp+=xp;s.quizzes++;s.answered+=total;s.correct+=score;touch(s);const got=award(s,{perfect});save(s);headerChip();badgeToast(got);
  const l=lvl(s.xp);
  return {xp,html:`<div class="xp-gain"><b>+${xp} XP</b><span>${l.icon} ${l.name}</span><span>🔥 ${s.streak}-day streak</span></div>${got.map(k=>`<div class="badge-new">${BADGES[k][1]} New badge: <b>${BADGES[k][0]}</b></div>`).join('')}`}}
 function recordLesson(){const s=load();s.lessons++;s.xp+=15;touch(s);const got=award(s);save(s);headerChip();if(typeof toast==='function')toast(got.length?'New badge: '+got.map(k=>BADGES[k][1]+' '+BADGES[k][0]).join(', '):'+15 XP for learning today! 🌟')}
 function recordWar(res){const s=load(),xp=res==='win'?100:res==='draw'?50:30;s.xp+=xp;s.wars=(s.wars||0)+1;if(res==='win')s.wins=(s.wins||0)+1;touch(s);const got=award(s);
  if(s.wins>=1&&!s.badges.includes('warrior')){s.badges.push('warrior');got.push('warrior')}if(s.wars>=10&&!s.badges.includes('veteran')){s.badges.push('veteran');got.push('veteran')}
  save(s);headerChip();badgeToast(got);const l=lvl(s.xp);
  return {xp,html:`<div class="xp-gain"><b>+${xp} XP</b><span>${l.icon} ${l.name}</span><span>🔥 ${s.streak}-day streak</span></div>${got.map(k=>`<div class="badge-new">${BADGES[k][1]} New badge: <b>${BADGES[k][0]}</b></div>`).join('')}`}}
 const cheer=ok=>ok?pick(OK):pick(NO);
 function confetti(){const box=document.createElement('div');box.className='confetti';const cols=['#4169f5','#43cf94','#ffb36b','#9a7bff','#ff6b8b','#ffd23f'];
  for(let i=0;i<60;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=cols[i%cols.length];p.style.animationDelay=Math.random()*.6+'s';p.style.animationDuration=(2+Math.random()*1.5)+'s';box.appendChild(p)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),4500)}
 function renderStrip(el){const s=load(),l=lvl(s.xp),d0=Math.floor(Date.now()/864e5);
  el.innerHTML=`<div class="motive"><div class="motive-main"><div class="eyebrow">${Profile.current()?'HI '+Profile.current().name.toUpperCase()+', HERE IS YOUR BOOST':'YOUR DAILY BOOST'}</div><p class="boost">“${BOOST[d0%BOOST.length]}”</p><a class="card-link" href="quiz.html">Start today’s practice →</a></div><div class="motive-stats"><div><b>🔥 ${s.streak}</b><span>day streak</span></div><div><b>⭐ ${s.xp}</b><span>XP points</span></div><div class="lv"><b>${l.icon} ${l.name}</b><div class="bar"><i style="width:${l.pct}%"></i></div><span>${l.next?(l.next-s.xp)+' XP to the next level':'Top level reached!'}</span></div><a class="mini-link" href="progress.html">${s.badges.length}/${Object.keys(BADGES).length} badges →</a></div></div>`}
 function renderProgress(el){const s=load(),l=lvl(s.xp),acc=s.answered?Math.round(s.correct/s.answered*100):0;
  el.innerHTML=`<div class="prog-hero"><div class="prog-lv"><span>${l.icon}</span><div><small>YOUR LEVEL</small><h2>${l.name}</h2></div></div><div class="bar big"><i style="width:${l.pct}%"></i></div><p>${l.next?`${s.xp} XP · ${l.next-s.xp} more XP to reach the next level`:`${s.xp} XP · you are at the top level!`}</p></div>
  <div class="prog-stats"><div><b>🔥 ${s.streak}</b><span>day streak</span></div><div><b>🏅 ${s.best}</b><span>best streak</span></div><div><b>🎯 ${s.quizzes}</b><span>quizzes finished</span></div><div><b>✅ ${acc}%</b><span>answers correct</span></div><div><b>📚 ${s.lessons}</b><span>lessons learned</span></div><div><b>⚔️ ${s.wins||0}</b><span>war wins</span></div></div>
  <h3 class="ls-h">Badges</h3><div class="badge-grid">${Object.entries(BADGES).map(([k,b])=>`<div class="badge ${s.badges.includes(k)?'on':''}"><span>${s.badges.includes(k)?b[1]:'🔒'}</span><b>${b[0]}</b><small>${b[2]}</small></div>`).join('')}</div>
  <p class="muted small">Earn 10 XP for each correct answer, 20 XP for finishing a quiz, 50 XP for a perfect score, and 15 XP for each lesson you mark as learned. Your progress is saved on this device.</p>
  <button class="btn btn-ghost" id="resetProg" type="button">Reset my progress</button>`;
  q('#resetProg').onclick=()=>{if(confirm('Reset your progress on this device?')){localStorage.removeItem(KEY);renderProgress(el);headerChip()}}}
 headerChip();const st=q('#motivateStrip');if(st)renderStrip(st);const pg=q('#progressApp');if(pg)renderProgress(pg);
 return {recordQuiz,recordLesson,recordWar,stats:load,cheer,confetti,renderStrip,renderProgress};
})();
