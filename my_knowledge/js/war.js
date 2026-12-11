/* Knowledge War: a 30-question general-knowledge duel. Both players get the same questions at the same time. */
(function(){
 const root=document.getElementById('warApp');if(!root)return;
 const FAST=/[?&]fast=1/.test(location.search); /* quick timings, used only for testing */
 const TOTAL=30,ANSWER_MS=FAST?1300:12000,ROUND_MS=FAST?1700:15000,COUNTDOWN_MS=FAST?1500:5000,VER=1,REV_MS=FAST?500:3000,BOARD_MS=FAST?900:5000,RR=ANSWER_MS+REV_MS+BOARD_MS;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const VALID=/^[A-Za-z0-9_.]{3,16}$/,rid=()=>Math.random().toString(36).slice(2,6);
 let db=null,me=null,online=false,stopFns=[],invites={},statusNote='';
 let srcMode='topic',ownSeq=0,lastScene=null,mode='quick',selTopic='football',pstate='idle',presence={},curL=null,curCode=null,invited={},linv={};
 const MAXQ=50,MAXP=30,BOTNAMES=['KnowledgeBot','Kbot-2','Kbot-3','Kbot-4'],SCHOOL_LEVELS=['Elementary School','Middle School','High School','Advanced / General Knowledge'];
 const TOPICS=[{id:'football',e:'⚽',l:'Football'},{id:'nigeria',e:'🇳🇬',l:'Nigeria'},{id:'tech',e:'💻',l:'Technology'},{id:'gk',e:'🌍',l:'General Knowledge'},{id:'school',e:'📚',l:'School subject'}];
 const V=()=>document.getElementById('warView');
 const cleanup=()=>{const f=stopFns;stopFns=[];f.forEach(fn=>{try{fn()}catch{}})};

 /* ---------- pop-up notices (like a game's system messages), friends list and sound ---------- */
 function popup(title,text,o={}){
  return new Promise(res=>{
   const el=document.createElement('div');el.className='wr-pop';
   el.innerHTML=`<div class="wr-pop-card" role="alertdialog" aria-modal="true"><div class="wr-pop-ico">${o.icon||'🔔'}</div><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="wr-pop-btns">${o.confirm?`<button type="button" class="btn btn-ghost" data-r="0">${esc(o.no||'Cancel')}</button>`:''}<button type="button" class="btn btn-primary" data-r="1">${esc(o.ok||'OK')}</button></div></div>`;
   el.onclick=e=>{const b=e.target.closest('[data-r]');if(b){el.remove();res(b.dataset.r==='1')}};
   document.body.appendChild(el);
  });
 }
 function toastN(text,ico='🔔'){const el=document.createElement('div');el.className='wr-toast';el.textContent=ico+' '+text;document.body.appendChild(el);setTimeout(()=>el.classList.add('out'),3800);setTimeout(()=>el.remove(),4500)}
 const fixMsg=(a,q)=>{const right=`<b>${'ABCD'[q.answer]}: ${esc(q.options[q.answer])}</b>`;return !a?`<span class="war-fix bad">⏰ Time is up. The correct answer is ${right}.</span>`:a.c===q.answer?'<span class="war-fix good">✅ Correct!</span>':`<span class="war-fix bad">❌ Not quite. The correct answer is ${right}.</span>`};
 const FKEY=()=>userKey('mk_friends_v1');
 const getFriends=()=>{try{return JSON.parse(localStorage.getItem(FKEY()))||[]}catch{return[]}};
 const saveFriends=a=>{try{localStorage.setItem(FKEY(),JSON.stringify(a.slice(0,200)))}catch{}};
 function addFriend(p){
  if(!p||!p.name||p.uid===me.uid||String(p.uid||'').startsWith('bot'))return;
  const a=getFriends(),i=a.findIndex(f=>f.name.toLowerCase()===String(p.name).toLowerCase()),old=i>-1?a[i]:{};
  const rec={uid:p.uid||old.uid||'',name:p.name,avatar:p.avatar||old.avatar||'👤',ts:Date.now()};
  if(i>-1)a[i]=rec;else a.unshift(rec);saveFriends(a);
 }
 const removeFriend=n=>saveFriends(getFriends().filter(f=>f.name.toLowerCase()!==String(n).toLowerCase()));
 function drawFriends(){
  const el=document.getElementById('wrFriends');if(!el)return;
  const on=new Map(onlineList().map(p=>[p.name.toLowerCase(),p]));
  const fr=getFriends().sort((a,b)=>(on.has(b.name.toLowerCase())?1:0)-(on.has(a.name.toLowerCase())?1:0));
  el.innerHTML=fr.length?fr.map(f=>{const p=on.get(f.name.toLowerCase());return `<div class="wr-fr"><span class="av">${esc((p&&p.avatar)||f.avatar||'👤')}</span><b>@${esc(f.name)}</b><em class="${p?'on':''}">${p?(p.st==='play'?'● In a match':'● Online'):'○ Offline'}</em><button type="button" class="btn btn-primary" data-fr="${esc(f.name)}">Invite</button><button type="button" class="wr-x" data-frdel="${esc(f.name)}" aria-label="Remove ${esc(f.name)} from friends">✕</button></div>`}).join(''):'<p class="small muted">No friends yet. Friends you invite or add after a match are saved here, so next time you only tap their name.</p>';
 }
 let AC=null;
 const soundOn=()=>{try{return localStorage.getItem('mk_war_sound')!=='0'}catch{return true}};
 function sfx(kind){
  if(!soundOn())return;
  try{
   AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
   const t=AC.currentTime,osc=(f0,f1,d,type,v,at=0)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t+at);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(g);g.connect(AC.destination);o.start(t+at);o.stop(t+at+d+.02)};
   if(kind==='hit'){osc(180,40,.28,'sawtooth',.32);osc(900,200,.09,'square',.12)}
   if(kind==='win'){[523,659,784,1047].forEach((f,i)=>osc(f,0,.3,'triangle',.24,i*.14));osc(1047,0,.7,'triangle',.18,.6)}
   if(kind==='lose'){[392,330,262].forEach((f,i)=>osc(f,0,.38,'sine',.24,i*.26))}
  }catch{}
 }


 /* ---------- same questions for both players: seeded random numbers ---------- */
 function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
 function sShuffle(arr,r){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function warQuestions(seed,n=TOTAL){
  const r=rng(seed),cand=[];WAR_SETS.forEach((s,si)=>s.d.forEach((_,pi)=>cand.push([si,pi])));
  const order=sShuffle(cand,r),per={},out=[];
  for(const [si,pi] of order){if(out.length>=n)break;if((per[si]||0)>=3)continue;per[si]=(per[si]||0)+1;
   const s=WAR_SETS[si],[a,b]=s.d[pi],pool=[...new Set(s.d.map(x=>x[1]))].filter(x=>x!==b),wrong=sShuffle(pool,r).slice(0,3),opts=sShuffle([b,...wrong],r);
   out.push({q:s.q(a),options:opts,answer:opts.indexOf(b)})}
  return sShuffle(out,r);
 }
 window.warQuestions=warQuestions;

 const {LocalDB,FirebaseDB}=WarNet;

 /* ---------- cartoon scene: winner (pencil sword, book shield) and loser on the ground (phone sword, gamepad shield) ---------- */
 const STAR='M0-9L2.6-2.8 9.2-2.8 3.9 1.2 5.9 8 0 4-5.9 8-3.9 1.2-9.2-2.8-2.6-2.8Z';
 const standing=(shirt,crown)=>`<ellipse cx="0" cy="312" rx="64" ry="10" fill="#0003"/>
  <path d="M-34 156Q-82 236-58 286L-6 236Z" fill="#ff5a6e"/>
  <rect x="-28" y="238" width="22" height="66" rx="10" fill="#2d3a8c"/><rect x="6" y="238" width="22" height="66" rx="10" fill="#2d3a8c"/>
  <ellipse cx="-19" cy="306" rx="19" ry="9" fill="#fff"/><ellipse cx="19" cy="306" rx="19" ry="9" fill="#fff"/>
  <rect x="-42" y="146" width="84" height="102" rx="28" fill="${shirt}"/><path transform="translate(0,184) scale(1.5)" d="${STAR}" fill="#fff"/>
  <path d="M-38 168Q-72 188-70 216" stroke="#f5c9a0" stroke-width="18" stroke-linecap="round" fill="none"/>
  <g transform="translate(-98,208) rotate(-8)"><rect x="-36" y="-58" width="72" height="100" rx="8" fill="#7a5cff"/><rect x="-36" y="-58" width="14" height="100" rx="7" fill="#5a3fe0"/><rect x="30" y="-54" width="10" height="92" rx="3" fill="#fff" stroke="#d6d9ee"/><rect x="-12" y="-36" width="40" height="7" rx="3.5" fill="#fff"/><rect x="-12" y="-22" width="30" height="7" rx="3.5" fill="#fff" opacity=".85"/><circle cx="8" cy="14" r="17" fill="#ffd23f"/><path transform="translate(8,14) scale(1.3)" d="${STAR}" fill="#ff8a00"/></g>
  <circle cx="-68" cy="218" r="11" fill="#f5c9a0"/>
  <path d="M38 166Q76 150 90 106" stroke="#f5c9a0" stroke-width="18" stroke-linecap="round" fill="none"/>
  <g transform="translate(90,102) rotate(-38)"><rect x="-36" y="-9" width="24" height="18" rx="5" fill="#ff8fa3"/><rect x="-12" y="-9" width="10" height="18" fill="#c9ccd6"/><rect x="-2" y="-9" width="120" height="18" fill="#ffd23f"/><rect x="-2" y="-3" width="120" height="3" fill="#f0a800"/><polygon points="118,-9 154,0 118,9" fill="#f6d7a8"/><polygon points="142,-3.5 154,0 142,3.5" fill="#333"/></g>
  <circle cx="90" cy="104" r="12" fill="#f5c9a0"/>
  <circle cx="0" cy="104" r="44" fill="#f5c9a0"/><path d="M-44 100Q-46 50 0 50Q46 50 44 100Q26 80 0 84Q-26 80-44 100Z" fill="#2b2b3a"/>
  <circle cx="-15" cy="108" r="5.5" fill="#222"/><circle cx="15" cy="108" r="5.5" fill="#222"/><circle cx="-13" cy="106" r="1.8" fill="#fff"/><circle cx="17" cy="106" r="1.8" fill="#fff"/>
  <circle cx="-28" cy="122" r="7" fill="#ff9aa8" opacity=".6"/><circle cx="28" cy="122" r="7" fill="#ff9aa8" opacity=".6"/>
  <path d="M-17 122Q0 142 17 122Z" fill="#fff" stroke="#222" stroke-width="3.5" stroke-linejoin="round"/>
  ${crown?'<path d="M-24 52L-18 26-7 42 0 22 7 42 18 26 24 52Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2.5" stroke-linejoin="round"/>':''}`;
 const lying=()=>`<ellipse cx="20" cy="314" rx="112" ry="10" fill="#0003"/>
  <rect x="64" y="268" width="84" height="20" rx="10" fill="#8a2d2d" transform="rotate(-10 64 278)"/><rect x="64" y="290" width="88" height="20" rx="10" fill="#8a2d2d" transform="rotate(5 64 300)"/>
  <ellipse cx="152" cy="258" rx="12" ry="18" fill="#fff" transform="rotate(-10 152 258)"/><ellipse cx="158" cy="304" rx="18" ry="10" fill="#fff"/>
  <rect x="-44" y="266" width="120" height="46" rx="23" fill="#ff7a59"/>
  <circle cx="-70" cy="286" r="40" fill="#f5c9a0"/><path d="M-108 276Q-104 244-70 246Q-40 246-34 270Q-56 262-76 266Q-96 266-108 276Z" fill="#2b2b3a"/>
  <path d="M-88 276l14 14m0-14l-14 14M-62 276l14 14m0-14l-14 14" stroke="#222" stroke-width="4" stroke-linecap="round"/>
  <path d="M-82 306Q-70 298-58 306" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-70" cy="311" rx="6" ry="7" fill="#ff8fa3"/>
  <g fill="#ffd23f"><path transform="translate(-98,228)" d="${STAR}"/><path transform="translate(-68,212) scale(1.3)" d="${STAR}"/><path transform="translate(-38,228)" d="${STAR}"/></g>
  <path d="M-6 278Q-28 250-22 222" stroke="#f5c9a0" stroke-width="16" stroke-linecap="round" fill="none"/>
  <g transform="translate(-22,222) rotate(18)"><rect x="-15" y="-70" width="30" height="72" rx="7" fill="#2b2f3a"/><rect x="-11" y="-64" width="22" height="52" rx="3" fill="#6fd3ff"/><path d="M-9-58l10 20 -6 8 12 18" stroke="#fff" stroke-width="1.8" fill="none"/><circle cx="0" cy="-68" r="2" fill="#555"/></g>
  <circle cx="-22" cy="222" r="10" fill="#f5c9a0"/>
  <g transform="translate(28,256) rotate(-12)"><path d="M-42 0Q-42-18-24-18H24Q42-18 42 0Q46 26 30 30Q18 30 12 16H-12Q-18 30-30 30Q-46 26-42 0Z" fill="#3b3f52"/><rect x="-32" y="-6" width="18" height="5" fill="#fff"/><rect x="-25.5" y="-12.5" width="5" height="18" fill="#fff"/><circle cx="24" cy="-8" r="4.5" fill="#ff5a5a"/><circle cx="32" cy="0" r="4.5" fill="#4aa8ff"/><circle cx="24" cy="8" r="4.5" fill="#43cf94"/><circle cx="16" cy="0" r="4.5" fill="#ffd23f"/></g>
  <path d="M62 282Q80 270 64 252" stroke="#f5c9a0" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="64" cy="252" r="10" fill="#f5c9a0"/>`;
 const tag=(x,y,text,win)=>{const w=Math.max(100,String(text).length*12+46);return `<g transform="translate(${x},${y})"><rect x="${-w/2}" y="-20" width="${w}" height="38" rx="19" fill="#fff" stroke="${win?'#ffb400':'#9aa3b8'}" stroke-width="3"/><text x="0" y="6" text-anchor="middle" font-size="18" font-weight="700" fill="#1a2b5a" font-family="Space Grotesk,Arial,sans-serif">${esc(text)}</text></g>`};
 const CROWN='<path d="M-24 52L-18 26-7 42 0 22 7 42 18 26 24 52Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2.5" stroke-linejoin="round"/>';
 const winBody=()=>`<g transform="translate(190,34)"><g class="ws-lunge"><g class="ws-hop">${standing('#4169f5',false)}<g class="ws-crown">${CROWN}</g></g></g></g>
  <g transform="translate(580,34)"><g class="ws-lstand"><g transform="scale(-1,1)">${standing('#2fae78',false)}</g></g></g>
  <g transform="translate(580,34)"><g class="ws-lie">${lying()}</g></g>
  <path class="ws-slash" d="M430 80Q510 130 540 250" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
  <circle class="ws-flash" cx="505" cy="190" r="70" fill="#fff"/>
  <g>${[[540,350,.5],[590,358,.58],[640,350,.66]].map(([x,y,d])=>`<circle class="ws-puff" cx="${x}" cy="${y}" r="22" fill="#e9dcc8" style="animation-delay:${d}s"/>`).join('')}</g>
  <g transform="rotate(-12 650 196)"><text class="ws-ko" x="650" y="196" text-anchor="middle" font-size="34" font-weight="800" fill="#e03b3b" font-family="Space Grotesk,Arial,sans-serif">K.O.</text></g>
  ${[[120,120,2.0],[330,70,2.3],[430,150,2.6],[60,230,2.15],[300,240,2.45]].map(([x,y,d])=>`<g transform="translate(${x},${y})"><path class="ws-spark" d="${STAR}" fill="#ffd23f" style="animation-delay:${d}s"/></g>`).join('')}`;
 function scene(res,w,l){
  const bg=`<defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b8cff"/><stop offset="1" stop-color="#ffd9a8"/></linearGradient></defs><rect width="760" height="380" rx="24" fill="url(#wsky)"/><circle cx="660" cy="72" r="38" fill="#fff3b0" opacity=".95"/><ellipse cx="110" cy="70" rx="46" ry="16" fill="#fff" opacity=".7"/><ellipse cx="150" cy="60" rx="34" ry="14" fill="#fff" opacity=".7"/><ellipse cx="420" cy="52" rx="40" ry="13" fill="#fff" opacity=".6"/><path d="M0 346Q190 328 380 346T760 346V380H0Z" fill="#4fbf80"/><path d="M0 362Q190 350 380 362T760 362V380H0Z" fill="#3aa56c"/>`;
  let body,tags;
  if(res==='draw'){body=`<g transform="translate(190,34)">${standing('#4169f5',false)}</g><g transform="translate(570,34) scale(-1,1)">${standing('#2fae78',false)}</g>`;tags=tag(190,26,w.name,false)+tag(570,26,l.name,false)}
  else{lastScene=[res,w,l];body=winBody();tags='<g class="ws-tags">'+tag(190,26,'👑 '+w.name,true)+tag(560,158,l.name,false)+'</g>'}
  return `<svg class="war-scene${res==='draw'?'':' ws-on'}" viewBox="0 0 760 380" role="img" aria-label="${res==='draw'?'A draw':'Winner '+esc(w.name)+' stands over defeated '+esc(l.name)}">${bg}${body}${tags}</svg>`;
 }

 window.warScene=scene;
 /* ---------- screens ---------- */
 function frame(){root.innerHTML='<div id="warInvites"></div><div id="warView"></div>'}
 function drawSignIn(){V().innerHTML=`<div class="war-panel center"><div class="war-hero-art">⚔️</div><h1>Knowledge War</h1><p class="muted">To enter the war you need a username, so friends can find and invite you.</p><div class="login-actions center"><a class="btn btn-primary" href="login.html">Create a username →</a></div></div>`}
 function drawRename(msg){V().innerHTML=`<div class="war-panel center"><h2>Choose your username</h2><p class="muted">${esc(msg)}</p><form id="renForm"><input type="text" id="renName" maxlength="16" minlength="3" placeholder="For example, ada_2026" autocomplete="off" required><button class="btn btn-primary" type="submit">Save username</button></form><p id="renMsg" class="login-msg" hidden></p></div>`}
 function drawHome(note='',to){
  cleanup();document.body.classList.remove('in-war');pstate='idle';if(to)mode=to;
  const st=Motivate.stats(),wins=st.wins||0,wars=st.wars||0;
  V().innerHTML=`<div class="war-hero"><div class="war-hero-art" aria-hidden="true">✏️⚔️</div><div><div class="eyebrow">KNOWLEDGE WAR</div><h1>Pencil <span>vs</span> Phone</h1><p>Two ways to fight. <b>Quick War</b> drops you into a random 30-question duel. <b>Custom Room</b> lets you pick the topic and the number of questions, then host friends who are online. Faster correct answers earn more points, and the winner stands tall with a pencil sword and a book shield!</p></div></div>
  <div class="war-panel"><div class="war-me"><span>${esc(me.avatar)}</span><div><b>@${esc(me.name)}</b><small>⚔️ ${wins} win${wins===1?'':'s'} · ${wars} war${wars===1?'':'s'} played</small></div><em class="war-status ${online?'on':''}">${online?'● Online worldwide':'● Same-device mode'}</em></div>
  ${note||statusNote?`<p class="war-note">${esc(note||statusNote)}</p>`:''}
  <div class="wr-tabs"><button type="button" data-mode="quick" class="${mode==='quick'?'on':''}"><b>⚡ Quick War</b><small>Random player · friends · Kbot</small></button><button type="button" data-mode="room" class="${mode==='room'?'on':''}"><b>🏠 Custom Room</b><small>Pick topic · host friends</small></button></div>
  <div id="wrBody">${mode==='quick'?quickBody():roomBody()}</div>
  ${online?'':'<p class="small muted">Worldwide matching is not switched on yet, so only this device can see other players. The site owner can switch it on with a free Firebase database (see the README).</p>'}</div>`;
  if(mode==='room'){fillSubjects();renumberOwn();drawOnline()}else drawFriends();
 }
 const quickBody=()=>`<div class="war-actions"><button class="btn btn-primary" data-act="find">▶ Play</button><button class="btn btn-ghost" data-act="bot">🤖 Practice vs Kbot</button></div>
  <p class="small muted">Play matches you with another player who wants to play right now. You both get the same 30 questions. If nobody joins, you can play Kbot instead.</p>
  <div class="wr-sec"><b>👥 Your friends</b><div id="wrFriends"></div></div>
  <form id="invForm" class="war-invite-form"><label>Not a friend yet? Type their username<span class="inv-row"><input type="text" id="invName" maxlength="17" placeholder="@username" autocomplete="off" required><button class="btn btn-ghost" type="submit">👥 Send invite</button></span></label></form>
  <ul class="war-rules"><li>30 general-knowledge questions</li><li>12 seconds for each question</li><li>100 points for a correct answer, plus up to 50 for speed</li><li>The highest score wins the war</li></ul>`;
 const ownQ=()=>{const n=++ownSeq;return `<div class="wr-oq"><div class="wr-oq-h"><b>Question <span class="wr-n"></span></b><button type="button" class="wr-x" data-oqdel="1" aria-label="Remove this question">✕</button></div><input type="text" class="wr-oq-q" maxlength="200" placeholder="Type your question here" autocomplete="off"><div class="wr-opt-list">${[0,1,2,3].map(k=>`<label class="wr-oo"><input type="radio" name="oq${n}" value="${k}" ${k===0?'checked':''} aria-label="Mark option ${'ABCD'[k]} as the correct answer"><b>${'ABCD'[k]}</b><input type="text" maxlength="100" placeholder="${k<2?'Answer option (required)':'Answer option (optional)'}" autocomplete="off"></label>`).join('')}</div><small class="muted">Tap the circle beside the correct answer.</small></div>`};
 const renumberOwn=()=>{const l=document.querySelectorAll('.wr-oq .wr-n');l.forEach((e,i)=>{e.textContent=i+1});const n=document.getElementById('wrOwnN');if(n)n.textContent=l.length};
 const roomBody=()=>`<form id="hostForm" class="wr-form"><b class="wr-h">1. Where do the questions come from?</b>
  <div class="wr-tabs wr-src"><button type="button" data-src="topic" class="${srcMode==='topic'?'on':''}"><b>🤖 Pick a topic</b><small>AI or built-in · you can add yours too</small></button><button type="button" data-src="own" class="${srcMode==='own'?'on':''}"><b>✍️ Write my own</b><small>Only your questions</small></button></div>
  <div id="wrTopicBox" ${srcMode==='topic'?'':'hidden'}><b class="wr-h">2. Pick a topic</b><div class="wr-topics">${TOPICS.map(t=>`<button type="button" class="wr-chip ${t.id===selTopic?'on':''}" data-t="${t.id}"><span>${t.e}</span>${t.l}</button>`).join('')}</div>
  <div class="wr-row" id="wrSchool" ${selTopic==='school'?'':'hidden'}><label>Level<select id="wrLevel">${SCHOOL_LEVELS.map(l=>`<option>${l}</option>`).join('')}</select></label><label>Subject<select id="wrSubject"></select></label></div>
  <label class="wr-lab">Or type any topic and the AI writes the questions<input type="text" id="wrCustom" maxlength="60" placeholder="For example: Premier League, Afrobeats, Space" autocomplete="off"></label>
  ${WAR_CONFIG.aiEndpoint?'':'<p class="small muted">AI is not switched on yet. Typed topics only work if they match a built-in topic (see the README to switch the AI on).</p>'}
  <div class="wr-row"><label>How many questions?<select id="wrCount">${[5,10,15,20,30,40,50].map(n=>`<option ${n===10?'selected':''}>${n}</option>`).join('')}</select></label><label>Difficulty (AI questions)<select id="wrDiff"><option value="medium">Medium</option><option value="hard" selected>Hard</option><option value="expert">Expert</option></select></label></div></div>
  <div id="wrOwnBox"><b class="wr-h" id="wrOwnH">${srcMode==='own'?'2. Write your questions':'Add your own questions too (optional)'}</b><label class="wr-lab" id="wrTitleBox" ${srcMode==='own'?'':'hidden'}>Room name<input type="text" id="wrTitle" maxlength="40" placeholder="For example: Class 5 revision" autocomplete="off"></label><div id="wrOwnList">${srcMode==='own'?ownQ()+ownQ()+ownQ():''}</div><button type="button" class="btn btn-ghost" data-oqadd="1">＋ Add a question</button><p class="small muted"><span id="wrOwnN">0</span> of ${MAXQ} questions written by you. Together with the topic questions, a room holds at most ${MAXQ}. Answers are shuffled for the players.</p></div>
  <p id="wrErr" class="login-msg" hidden></p>
  <b class="wr-h">3. How many players? (up to ${MAXP})</b><select id="wrMax">${Array.from({length:MAXP-1},(_,i)=>i+2).map(n=>`<option ${n===4?'selected':''}>${n}</option>`).join('')}</select>
  <button class="btn btn-primary btn-full" type="submit">🏠 Create room</button></form>
  <form id="joinForm" class="wr-join"><label>Have a room code?<span class="inv-row"><input type="text" id="joinCode" maxlength="5" placeholder="ABCDE" autocomplete="off" required><button class="btn btn-ghost" type="submit">Join</button></span></label></form>
  <p class="small muted">● <span id="wrCnt">0</span> other player(s) online now</p>`;
 function drawSearch(s){V().innerHTML=`<div class="war-panel center"><div class="radar"><i></i><i></i><i></i><span>⚔️</span></div><h2>Finding a player…</h2><p class="muted" id="srchInfo">Waiting for another player. ${s}s</p><div class="login-actions center"><button class="btn btn-ghost" data-act="cancel">Cancel</button><button class="btn btn-primary" id="srchBot" data-act="bot" hidden>🤖 Play the practice bot now</button></div></div>`}
 function drawMsg(t,sub=''){V().innerHTML=`<div class="war-panel center"><div class="radar small"><i></i><i></i><span>👥</span></div><h2>${t}</h2><p class="muted">${sub}</p><div class="login-actions center"><button class="btn btn-ghost" data-act="home">Cancel</button></div></div>`}

 /* ---------- matchmaking ---------- */
 const myInfo=()=>({uid:me.uid,name:me.name,avatar:me.avatar});
 const newMatch=async(a,b)=>{const id='m'+Date.now().toString(36)+rid(),seed=Math.floor(Math.random()*2147483647),startAt=db.serverNow()+COUNTDOWN_MS;await db.set('matches/'+id,{ver:VER,seed,startAt,a,b});return {id,seed,startAt}};
 async function findOpponent(){
  cleanup();const my=myInfo(),t0=Date.now();let over=false,taken=null;
  drawSearch(0);await db.remove('pairs/'+my.uid);
  await db.transaction('lobby',cur=>{taken=null;if(cur&&cur.uid!==my.uid&&db.serverNow()-cur.ts<12000){taken=cur;return null}return {...my,ts:db.serverNow()}});
  if(taken){const opp={uid:taken.uid,name:taken.name,avatar:taken.avatar},nm=await newMatch(opp,my);await db.set('pairs/'+opp.uid,nm.id);runMatch({...nm,me:my,opp});return}
  const un=db.on('pairs/'+my.uid,async id=>{if(!id||over)return;leave();const m=await db.get('matches/'+id);if(m)runMatch({id,seed:m.seed,startAt:m.startAt,me:my,opp:m.b})});
  const hb=setInterval(()=>db.transaction('lobby',cur=>(cur&&cur.uid===my.uid)?{...cur,ts:db.serverNow()}:undefined),4000);
  const tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000),i=document.getElementById('srchInfo'),b=document.getElementById('srchBot');if(i)i.textContent=`Waiting for another player. ${s}s`;if(b&&s>=(FAST?3:15))b.hidden=false;if(s>=(FAST?6:45)){leave();startBot()}},500);
  function leave(){if(over)return;over=true;un();clearInterval(hb);clearInterval(tick);db.transaction('lobby',cur=>(cur&&cur.uid===my.uid)?null:undefined)}
  stopFns.push(leave);
 }
 function startBot(){cleanup();runMatch({id:'bot'+Date.now(),seed:Math.floor(Math.random()*2147483647),startAt:Date.now()+COUNTDOWN_MS,me:myInfo(),opp:{uid:'bot',name:'KnowledgeBot',avatar:'🤖'},bot:true})}
 const genCode=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';return Array.from({length:5},()=>A[Math.floor(Math.random()*A.length)]).join('')};
 async function inviteFriend(raw){
  const lower=raw.trim().replace(/^@/,'').toLowerCase();
  if(!VALID.test(lower))return drawHome('Type your friend’s username: 3 to 16 letters, numbers, dots or underscores.');
  if(lower===me.name.toLowerCase())return drawHome('That is your own username.');
  const ur=await db.get('users/'+lower);if(!ur)return drawHome(`No player called “${lower}” has opened Knowledge War yet. Ask them to open this page once, then try again.`);
  cleanup();const code=genCode(),my=myInfo();let started=false;
  addFriend({uid:ur.id,name:raw.trim().replace(/^@/,''),avatar:presence[ur.id]&&presence[ur.id].avatar});
  await db.set('rooms/'+code,{host:my,ts:db.serverNow()});await db.set(`invites/${lower}/${code}`,{from:me.name,ts:db.serverNow()});
  const link=location.href.split('?')[0]+'?room='+code;
  V().innerHTML=`<div class="war-panel center"><div class="radar small"><i></i><i></i><span>👥</span></div><h2>Waiting for @${esc(lower)}…</h2><p class="muted">They get a pop-up invitation as soon as they are on the site. You can also send this link or code:</p><p class="war-code">${code}</p><input class="war-link" readonly value="${esc(link)}" onclick="this.select()"><div class="login-actions center"><button class="btn btn-ghost" data-act="home">Cancel</button></div></div>`;
  const un=db.on('rooms/'+code,async r=>{if(r&&r.guest&&!r.matchId&&!started){started=true;un();addFriend(r.guest);const nm=await newMatch(r.host,r.guest);await db.set(`rooms/${code}/matchId`,nm.id);runMatch({...nm,me:my,opp:r.guest})}});
  const to=setTimeout(()=>{if(!started){un();drawHome('Your friend did not join in time.')}},FAST?8000:120000);
  stopFns.push(()=>{un();clearTimeout(to);if(!started){db.remove('rooms/'+code);db.remove(`invites/${lower}/${code}`)}});
 }
 async function joinRoom(code){
  cleanup();const my=myInfo();let r=null;history.replaceState(null,'',location.href.split('?')[0]);
  const res=await db.transaction('rooms/'+code,cur=>{r=cur;return(cur&&cur.host&&!cur.guest&&cur.host.uid!==my.uid&&db.serverNow()-cur.ts<180000)?{...cur,guest:my}:undefined});
  if(!res.committed){drawHome('That invitation is no longer available.');return}
  addFriend(r.host);drawMsg(`Joining @${esc(r.host.name)}…`,'The war starts in a moment.');
  const un=db.on('rooms/'+code,async x=>{if(x&&x.matchId){un();const m=await db.get('matches/'+x.matchId);if(m)runMatch({id:x.matchId,seed:m.seed,startAt:m.startAt,me:my,opp:r.host})}});stopFns.push(un);
 }
 function renderInvites(){
  const el=document.getElementById('warInvites');if(!el)return;
  const ok=i=>i&&db.serverNow()-i.ts<120000,list=Object.entries(invites||{}).filter(([,i])=>ok(i)),rl=Object.entries(linv||{}).filter(([,i])=>ok(i));
  el.innerHTML=list.map(([code,i])=>`<div class="war-invite"><span>👥 <b>@${esc(i.from)}</b> invited you to a Knowledge War</span><span><button class="btn btn-primary" data-acc="${code}">Accept</button><button class="btn btn-ghost" data-dec="${code}">Decline</button></span></div>`).join('')+rl.map(([code,i])=>`<div class="war-invite"><span>🏠 <b>@${esc(i.from)}</b> invited you to a room: ${esc(i.topic)} · ${i.count} questions</span><span><button class="btn btn-primary" data-lacc="${code}">Join</button><button class="btn btn-ghost" data-ldec="${code}">Decline</button></span></div>`).join('');
 }
 function listenInvites(){const lower=me.name.toLowerCase();db.on('invites/'+lower,v=>{invites=v||{};renderInvites()});db.on('linv/'+me.uid,v=>{linv=v||{};renderInvites()})}

 /* ---------- the war itself ---------- */
 function runMatch(m){
  cleanup();document.body.classList.add('in-war');pstate='play';
  const qs=warQuestions(m.seed),myAns={},oppAns={},now=()=>m.bot?Date.now():db.serverNow();
  let curI=-1,phase='',done=false,lastOpp=0,lastCd=-1;
  window.__war={seed:m.seed,id:m.id,opp:m.opp.name,me:m.me.name};
  if(!m.bot){
   stopFns.push(db.on(`ans/${m.id}/${m.opp.uid}`,v=>{Object.keys(v||{}).forEach(k=>{if(v[k])oppAns[k]=v[k]})}));
   stopFns.push(db.on(`hb/${m.id}/${m.opp.uid}`,v=>{lastOpp=v||0}));
   const beat=()=>db.set(`hb/${m.id}/${m.me.uid}`,db.serverNow());beat();const hbi=setInterval(beat,3000);stopFns.push(()=>clearInterval(hbi));
   stopFns.push(db.on(`fx/${m.id}/${m.opp.uid}`,v=>{if(v&&!done){finish('forfeit');popup('@'+m.opp.name+' left the match','They forfeited, so you win this war. Well played!',{icon:'🏳️'})}}));
   const bye=()=>{if(!done)db.set(`fx/${m.id}/${m.me.uid}`,db.serverNow())};window.addEventListener('beforeunload',bye);stopFns.push(()=>window.removeEventListener('beforeunload',bye));
  }
  const sc=(a,i)=>(a[i]&&a[i].c===qs[i].answer)?100+Math.round(50*(1-Math.min(a[i].t,ANSWER_MS)/ANSWER_MS)):0;
  const total=a=>qs.reduce((s,_,i)=>s+sc(a,i),0),tsum=a=>qs.reduce((s,_,i)=>s+((a[i]&&a[i].c===qs[i].answer)?a[i].t:0),0);
  const side=(p,c)=>`<div class="war-side ${c}"><span class="av">${esc(p.avatar||'👤')}</span><div><b>${esc(p.name)}</b><div class="hp"><i id="hp-${c}"></i></div><small id="pts-${c}">0 pts</small></div></div>`;
  function hud(){[['me',total(myAns)],['opp',total(oppAns)]].forEach(([c,p])=>{const b=document.getElementById('hp-'+c),t=document.getElementById('pts-'+c);if(b)b.style.width=Math.min(100,p/45)+'%';if(t)t.textContent=p+' pts'})}
  function renderCountdown(n){window.scrollTo(0,0);V().innerHTML=`<div class="war-panel center"><div class="war-vs">${side(m.me,'me')}<b class="vs">VS</b>${side(m.opp,'opp')}</div><h2>Get ready…</h2><div class="war-count">${n}</div><p class="muted">Same questions, same time. Read fast!</p></div>`}
  function renderQ(i){
   const q=qs[i];
   V().innerHTML=`<div class="war-hud">${side(m.me,'me')}<div class="war-round"><small>ROUND</small><b>${i+1}</b><span>/ ${TOTAL}</span></div>${side(m.opp,'opp')}</div><div class="war-timer"><i id="wTimer"></i></div><div class="war-q"><h2>${esc(q.q)}</h2><div class="war-opts">${q.options.map((o,k)=>`<button type="button" class="war-opt" data-k="${k}"><b>${'ABCD'[k]}</b><span>${esc(o)}</span></button>`).join('')}</div><p class="war-info" id="wInfo">Pick your answer. Faster correct answers earn more points.</p></div><div class="wr-leave"><button type="button" class="btn btn-ghost" data-ff="1">🏳️ Forfeit</button></div>`;
   hud();
  }
  function answer(k){
   if(phase!=='ask'||myAns[curI]!==undefined)return;
   const t=Math.max(0,Math.min(now()-m.startAt-curI*ROUND_MS,ANSWER_MS));myAns[curI]={c:k,t};
   if(!m.bot)db.set(`ans/${m.id}/${m.me.uid}/${curI}`,{c:k,t});
   V().querySelectorAll('.war-opt').forEach(b=>{b.disabled=true;if(+b.dataset.k===k)b.classList.add('picked')});
   const i=document.getElementById('wInfo');if(i)i.textContent='Locked in ✅ Waiting for the reveal…';
  }
  function reveal(i){
   V().querySelectorAll('.war-opt').forEach(b=>{const k=+b.dataset.k;b.disabled=true;if(k===qs[i].answer)b.classList.add('right');else if(myAns[i]&&myAns[i].c===k)b.classList.add('wrong');if(oppAns[i]&&oppAns[i].c===k)b.insertAdjacentHTML('beforeend',`<em class="opp-mark">${esc(m.opp.avatar||'👤')}</em>`)});
   const info=document.getElementById('wInfo');if(info)info.innerHTML=`${fixMsg(myAns[i],qs[i])}<br>You <b>+${sc(myAns,i)}</b> · ${esc(m.opp.name)} <b>+${sc(oppAns,i)}</b>`;
   hud();
  }
  function botPlan(i){
   const lo=ANSWER_MS*0.2,hi=ANSWER_MS*0.8,t=lo+Math.random()*(hi-lo),wrong=[0,1,2,3].filter(x=>x!==qs[i].answer),c=Math.random()<0.7?qs[i].answer:wrong[Math.floor(Math.random()*3)];
   const id=setTimeout(()=>{if(!done)oppAns[i]={c,t:Math.round(t)}},t);stopFns.push(()=>clearTimeout(id));
  }
  function finish(reason){
   if(done)return;done=true;cleanup();document.body.classList.remove('in-war');pstate='idle';
   const a=total(myAns),b=total(oppAns);let res;
   if(reason==='forfeit')res='win';else if(a>b)res='win';else if(a<b)res='loss';else{const ta=tsum(myAns),tb=tsum(oppAns);res=ta<tb?'win':ta>tb?'loss':'draw'}
   drawResult({res,a,b,m,reason});
  }
  function tick(){
   if(done)return;
   const t=now()-m.startAt;
   if(t<0){const n=Math.ceil(-t/1000);if(n!==lastCd){lastCd=n;renderCountdown(n)}return}
   const i=Math.floor(t/ROUND_MS);
   if(i>=TOTAL){finish();return}
   const inRound=t-i*ROUND_MS,ph=inRound<ANSWER_MS?'ask':'reveal';
   if(i!==curI){curI=i;phase='';renderQ(i);if(m.bot)botPlan(i)}
   if(ph!==phase){phase=ph;if(ph==='reveal')reveal(i)}
   const tm=document.getElementById('wTimer');if(tm)tm.style.width=Math.max(0,100-inRound/ANSWER_MS*100)+'%';
   if(ph==='ask'&&oppAns[i]){const inf=document.getElementById('wInfo');if(inf&&myAns[i]===undefined)inf.textContent=`${m.opp.name} has answered. Hurry up!`}
   if(!m.bot&&t>(FAST?4000:9000)&&now()-lastOpp>(FAST?4000:15000)){finish('forfeit');popup('@'+m.opp.name+' lost connection','Their connection dropped, so you win by forfeit.',{icon:'📡'})}
  }
  async function forfeitMe(){
   const ok=await popup('Forfeit this match?','Leaving now counts as a loss and your opponent wins.',{icon:'🏳️',confirm:1,ok:'Forfeit',no:'Keep playing'});
   if(!ok||done)return;done=true;if(!m.bot)db.set(`fx/${m.id}/${m.me.uid}`,db.serverNow());
   cleanup();Motivate.recordWar('loss');drawHome('');popup('You forfeited','The match counts as a loss.',{icon:'🏳️'});
  }
  V().onclick=e=>{if(e.target.closest('[data-ff]'))return forfeitMe();const b=e.target.closest('.war-opt');if(b&&!b.disabled)answer(+b.dataset.k)};
  const loop=setInterval(tick,100);stopFns.push(()=>{clearInterval(loop);done=true});
  tick();
 }
 function drawResult({res,a,b,m,reason}){
  const winner=res==='loss'?m.opp:m.me,loser=res==='loss'?m.me:m.opp;
  const mo=Motivate.recordWar(res);
  if(res!=='draw'){setTimeout(()=>sfx('hit'),420);setTimeout(()=>sfx(res==='win'?'win':'lose'),1750)}
  if(res==='win')setTimeout(Motivate.confetti,1700);
  V().onclick=null;
  const human=!m.bot&&!String(m.opp.uid||'').startsWith('bot'),isFr=getFriends().some(f=>f.name.toLowerCase()===m.opp.name.toLowerCase());
  V().innerHTML=`<div class="war-result"><div class="war-banner ${res}">${res==='win'?'🏆 VICTORY!':res==='loss'?'💀 DEFEAT':'🤝 DRAW'}</div><div id="warSceneBox">${scene(res,winner,loser)}</div><div class="war-scorebox"><div><b>${esc(m.me.name)}</b><span>${a} pts</span></div><div class="vs">VS</div><div><b>${esc(m.opp.name)}</b><span>${b} pts</span></div></div>${mo.html}${m.bot?'<p class="war-note">This was a practice match against the bot.</p>':''}<div class="login-actions center"><button class="btn btn-primary" data-act="find">▶ Play again</button>${human&&!isFr?`<button class="btn btn-ghost" data-addfr="${esc(m.opp.name)}" data-uid="${esc(m.opp.uid||'')}" data-av="${esc(m.opp.avatar||'')}">➕ Add @${esc(m.opp.name)} as a friend</button>`:''}${res!=='draw'?'<button class="btn btn-ghost" data-act="replay">↻ Replay</button>':''}<button class="btn btn-ghost" data-snd="1">${soundOn()?'🔊':'🔇'}</button><button class="btn btn-ghost" data-act="home">Back to the arena</button></div></div>`;
 }

  /* ---------- presence: who is online right now ---------- */
 function startPresence(){
  const beat=()=>db.set('presence/'+me.uid,{name:me.name,avatar:me.avatar,st:pstate,ts:db.serverNow()});
  beat();setInterval(beat,5000);
  db.on('presence',v=>{presence=v||{};drawOnline();drawFriends()});
  setInterval(()=>{drawOnline();drawFriends();renderInvites()},3000);
  window.addEventListener('beforeunload',()=>{try{db.remove('presence/'+me.uid)}catch{}});
 }
 const onlineList=()=>Object.entries(presence).filter(([u,p])=>u!==me.uid&&p&&db.serverNow()-p.ts<15000).map(([uid,p])=>({uid,name:p.name,avatar:p.avatar,st:p.st}));
 function drawOnline(){
  const list=onlineList(),cnt=document.getElementById('wrCnt'),el=document.getElementById('wrOnline');
  if(cnt)cnt.textContent=list.length;
  if(!el||!curL)return;
  const inRoom=new Set(Object.keys(curL.players||{})),fr=getFriends(),isFr=p=>fr.some(f=>f.name.toLowerCase()===p.name.toLowerCase());
  const row=(uid,name,av,on,st,star)=>`<div class="wr-on"><span>${esc(av||'👤')}</span><b>${star?'⭐ ':''}@${esc(name)}</b><i class="dot ${on?'on':''}" title="${on?'Online':'Offline'}"></i>${st==='play'?'<em>In a match</em>':(invited[uid]||invited[name])?'<em>Invited ✓</em>':`<button type="button" class="btn btn-ghost" data-inv="${esc(uid||'')}" data-invn="${esc(name)}">Invite</button>`}</div>`;
  const rows=[...fr.filter(f=>!(f.uid&&inRoom.has(f.uid))).map(f=>{const p=list.find(x=>x.uid===f.uid||x.name.toLowerCase()===f.name.toLowerCase());return row(f.uid||(p&&p.uid),f.name,(p&&p.avatar)||f.avatar,!!p,p&&p.st,true)}),
   ...list.filter(p=>!inRoom.has(p.uid)&&!isFr(p)).map(p=>row(p.uid,p.name,p.avatar,true,p.st,false))].join('');
  el.innerHTML=rows||'<p class="small muted">Nobody to invite yet. Share the code or link below, or play a few matches to build your friends list.</p>';
 }
 function fillSubjects(){
  const l=document.getElementById('wrLevel'),s=document.getElementById('wrSubject');if(!l||!s)return;
  s.innerHTML=(typeof coreFor==='function'?coreFor(l.value):[]).map(x=>`<option>${x}</option>`).join('');
 }

 /* ---------- questions for custom rooms ---------- */
 const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function fromBank(k,n){
  return shuf(WAR_TOPICS[k].q).slice(0,n).map(([q,c,w])=>{const o=shuf([c,...w]);return {q,options:o,answer:o.indexOf(c)}});
 }
 function cleanQs(a,n){
  return (Array.isArray(a)?a:[]).map(x=>{
   if(!x||typeof x.q!=='string'||!Array.isArray(x.options))return null;
   const o=x.options.map(v=>String(v).slice(0,120)),ans=Number(x.answer);
   if(o.length!==4||new Set(o).size!==4||!Number.isInteger(ans)||ans<0||ans>3)return null;
   const c=o[ans],s=shuf(o);return {q:x.q.slice(0,300),options:s,answer:s.indexOf(c)};
  }).filter(Boolean).slice(0,n);
 }
 async function aiQuestions(topic,n,diff){
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),70000);
  try{
   const r=await fetch(WAR_CONFIG.aiEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic,count:n,difficulty:diff||'hard'}),signal:ctl.signal});
   if(!r.ok)throw new Error('The AI service answered with an error ('+r.status+').');
   const qs=cleanQs((await r.json()).questions,n);
   if(qs.length<Math.min(3,n))throw new Error('The AI did not return usable questions. Please try again.');
   return qs;
  }catch(e){throw new Error(e.name==='AbortError'?'The AI took too long. Please try again.':(e.message||'Could not reach the AI service.'))}
  finally{clearTimeout(to)}
 }
 const AI_TOPIC={football:'Football (soccer): world football, African football and Nigerian football',nigeria:'Nigeria: history, geography, culture, society and institutions',tech:'Technology and computing',gk:'General knowledge: world and African geography, history, science, literature, Nigeria and the world'};
 async function buildQuestions(c){
  const n=c.count;
  if(c.custom){
   if(WAR_CONFIG.aiEndpoint)return {qs:await aiQuestions(c.custom,n,c.diff)};
   const low=c.custom.toLowerCase(),k=Object.keys(WAR_TOPICS).find(k=>low.includes(WAR_TOPICS[k].label.toLowerCase())||low.includes(k)||(k==='football'&&/soccer/.test(low)));
   if(k){c.label=WAR_TOPICS[k].label;const qs=fromBank(k,n);return {qs,note:qs.length<n?`Only ${qs.length} built-in questions exist for this topic.`:''}}
   throw new Error('AI question writing is not switched on yet, so only the built-in topics work for now. Pick one of the topics above.');
  }
  if(c.kind==='school'&&typeof poolFor==='function'){
   const pool=poolFor(c.level,c.subject).filter(q=>Array.isArray(q.options)&&q.options.length>=2&&Number.isInteger(q.answer)&&q.options[q.answer]!==undefined);
   if(pool.length<3)throw new Error('That subject has too few questions at this level. Try another.');
   const qs=shuf(pool).slice(0,n).map(q=>({q:q.q,options:q.options,answer:q.answer}));return {qs,note:qs.length<n?`Only ${qs.length} questions are available for this subject.`:''};
  }
  if(AI_TOPIC[c.kind]&&WAR_CONFIG.aiEndpoint){
   try{return {qs:await aiQuestions(AI_TOPIC[c.kind],n,c.diff)}}catch(e){const qs=fromBank(c.kind,n);return {qs,note:'The AI was unavailable, so built-in questions were used.'}}
  }
  const qs=fromBank(c.kind,n);
  return {qs,note:qs.length<n?`Only ${qs.length} built-in questions exist for this topic.`:''};
 }

 /* ---------- custom rooms: host, lobby, join ---------- */
 function collectOwn(required){
  const out=[];
  for(const [n,c] of [...document.querySelectorAll('.wr-oq')].entries()){
   const q=c.querySelector('.wr-oq-q').value.trim(),opts=[...c.querySelectorAll('.wr-oo')].map(l=>({t:l.querySelector('input[type=text]').value.trim(),ok:l.querySelector('input[type=radio]').checked})).filter(x=>x.t);
   if(!q&&!opts.length)continue;
   if(!q)return {err:`Question ${n+1} has no question text.`};
   if(opts.length<2)return {err:`Question ${n+1} needs at least 2 answer options.`};
   if(new Set(opts.map(x=>x.t.toLowerCase())).size!==opts.length)return {err:`Question ${n+1} has the same answer option twice.`};
   const ok=opts.find(x=>x.ok);if(!ok)return {err:`Question ${n+1}: tap the circle beside a filled option to mark the correct answer.`};
   const o=shuf(opts.map(x=>x.t));out.push({q:q.slice(0,200),options:o,answer:o.indexOf(ok.t)});
  }
  return (out.length||!required)?{qs:out}:{err:'Add at least one question, or switch to “Pick a topic”.'};
 }
 async function hostFromForm(){
  const max=+document.getElementById('wrMax').value,err=document.getElementById('wrErr'),btn=document.querySelector('#hostForm button[type=submit]');err.hidden=true;
  const fail=m=>{err.textContent=m;err.hidden=false;err.scrollIntoView({block:'center'});btn.disabled=false;btn.textContent='🏠 Create room'};
  const own=collectOwn(srcMode==='own');if(own.err)return fail(own.err);
  let cfg;
  if(srcMode==='own')cfg={kind:'own',qs:own.qs,label:document.getElementById('wrTitle').value.trim()||'Our own quiz',e:'✍️',count:own.qs.length,max};
  else{
   const custom=document.getElementById('wrCustom').value.trim(),count=+document.getElementById('wrCount').value,diff=document.getElementById('wrDiff').value,t=TOPICS.find(x=>x.id===selTopic)||TOPICS[0],base=Math.min(count,MAXQ-own.qs.length);
   cfg=custom?{custom,label:custom,e:'🤖',count:base,diff,max}:{kind:t.id,label:t.l,e:t.e,count:base,diff,max};
   if(!custom&&t.id==='school'){cfg.level=document.getElementById('wrLevel').value;cfg.subject=document.getElementById('wrSubject').value;cfg.label=cfg.subject+' · '+cfg.level.replace(' / General Knowledge','')}
  }
  cleanup();const tok={x:false};stopFns.push(()=>{tok.x=true});
  btn.disabled=true;btn.textContent=srcMode==='own'||cfg.count<1?'⏳ Creating room…':`⏳ Writing ${cfg.count} questions…`;
  let qs=[],note='';
  try{
   if(srcMode==='own')qs=cfg.qs;
   else{if(cfg.count>0){const r=await buildQuestions(cfg);qs=r.qs;note=r.note||''}if(own.qs.length){qs=shuf([...qs,...own.qs]);cfg.label+=' + your questions'}}
  }catch(e){if(!tok.x)fail(e.message);return}
  if(tok.x)return;
  if(!qs.length)return fail('There are no questions to play. Pick a topic or write some questions.');
  const code=genCode(),my=myInfo();
  await db.set('lobbies/'+code,{host:my,topic:cfg.label,emoji:cfg.e,count:qs.length,max:cfg.max,qs,status:'lobby',bots:0,players:{[my.uid]:my},ts:db.serverNow()});
  enterLobby(code,true);if(note)toastN(note,'ℹ️');
 }
 function enterLobby(code,host){
  cleanup();let started=false;curCode=code;curL=null;invited={};pstate='lobby';
  const un=db.on('lobbies/'+code,L=>{
   if(started)return;
   if(!L){started=true;drawHome(host?'':'The host closed the room.','room');return}
   if(!host&&!(L.players&&L.players[me.uid])){started=true;drawHome('You are no longer in that room.','room');return}
   if(L.status==='playing'&&L.match){started=true;runRoomMatch(L,code);return}
   drawLobby(code,L,host);
  });
  const iv=setInterval(drawOnline,2500);
  stopFns.push(()=>{un();clearInterval(iv);if(!started){if(host)db.remove('lobbies/'+code);else db.remove(`lobbies/${code}/players/${me.uid}`)}});
 }
 function drawLobby(code,L,host){
  curL=L;const ps=Object.values(L.players||{}),bn=L.bots||0,n=ps.length+bn,link=location.href.split('?')[0]+'?lobby='+code;
  V().innerHTML=`<div class="war-panel center"><div class="eyebrow">${host?'YOU ARE THE HOST':'WAITING FOR THE HOST'}</div><p class="war-code">${code}</p><h2>${esc(L.emoji||'🏠')} ${esc(L.topic)}</h2><p class="muted">${L.count} questions · ${n}/${L.max||MAXP} players</p>
  <div class="wr-players">${ps.map(p=>`<div class="wr-pl"><span>${esc(p.avatar||'👤')}</span><b>@${esc(p.name)}</b>${p.uid===L.host.uid?'<em>👑 host</em>':''}</div>`).join('')}${Array.from({length:bn},(_,i)=>`<div class="wr-pl"><span>🤖</span><b>${BOTNAMES[i]}</b><em>bot</em></div>`).join('')}</div>
  ${host?`<div class="wr-sec"><b>Invite players who are online</b><div id="wrOnline"></div></div><div class="wr-ctl"><button type="button" class="btn btn-ghost" data-bots="-1" ${bn?'':'disabled'}>− Bot</button><button type="button" class="btn btn-ghost" data-bots="1" ${n>=(L.max||MAXP)||bn>=BOTNAMES.length?'disabled':''}>＋ Add Kbot</button></div><p class="small muted">Or share this code or link:</p><input class="war-link" readonly value="${esc(link)}" onclick="this.select()"><div class="login-actions center"><button type="button" class="btn btn-ghost" data-act="home">Close room</button><button type="button" class="btn btn-primary" data-start="1" ${n<2?'disabled':''}>⚔️ Start the war</button></div>${n<2?'<p class="small muted">You need at least 2 players. Invite someone or add Kbot.</p>':''}`:`<p class="muted">The host will start the war soon…</p><div class="login-actions center"><button type="button" class="btn btn-ghost" data-act="home">Leave room</button></div>`}</div>`;
  if(host)drawOnline();
 }
 async function inviteToLobby(uid,name){
  if(!curCode||!curL)return;
  if(!uid){const u=await db.get('users/'+String(name).toLowerCase());uid=u&&u.id}
  if(!uid){toastN('That player was not found.','⚠️');return}
  invited[uid]=1;invited[name]=1;drawOnline();
  await db.set(`linv/${uid}/${curCode}`,{from:me.name,topic:curL.topic,count:curL.count,ts:db.serverNow()});
 }
 async function changeBots(d){
  if(!curCode)return;const L=await db.get('lobbies/'+curCode);if(!L||L.status!=='lobby')return;
  const n=Object.keys(L.players||{}).length,v=Math.max(0,Math.min(BOTNAMES.length,(L.bots||0)+d));
  if(n+v<=(L.max||MAXP))await db.set(`lobbies/${curCode}/bots`,v);
 }
 async function startRoom(){
  const L=await db.get('lobbies/'+curCode);if(!L||L.status!=='lobby')return;
  const players=Object.values(L.players||{}),bots=Array.from({length:L.bots||0},(_,i)=>({uid:'bot'+i,name:BOTNAMES[i],avatar:'🤖'}));
  if(players.length+bots.length<2)return;
  await db.set(`lobbies/${curCode}/match`,{id:'r'+curCode+Date.now().toString(36),seed:Math.floor(Math.random()*2147483647),startAt:db.serverNow()+COUNTDOWN_MS,host:L.host.uid,players,bots});
  await db.set(`lobbies/${curCode}/status`,'playing');
 }
 async function joinLobby(code){
  cleanup();const my=myInfo(),L=await db.get('lobbies/'+code);
  if(!L||L.status!=='lobby')return drawHome('That room is closed or does not exist.','room');
  const ps=L.players||{};
  if(!ps[my.uid]&&Object.keys(ps).length+(L.bots||0)>=(L.max||MAXP))return drawHome('That room is full.','room');
  await db.set(`lobbies/${code}/players/${my.uid}`,my);
  enterLobby(code,false);
 }

 /* ---------- a custom-room war: any number of players, live leaderboard ---------- */
 function runRoomMatch(L,code){
  cleanup();document.body.classList.add('in-war');pstate='play';
  const mt=L.match,qs=[...L.qs],base=qs.length,plist=[...mt.players,...mt.bots],A={},gone=new Set();plist.forEach(p=>{A[p.uid]={}});mt.players.forEach(addFriend);
  const now=()=>db.serverNow();let N=qs.length,added=0,curI=-1,phase='',done=false,lastCd=-1,rev=-1;
  const planBots=i=>mt.bots.forEach((b,bi)=>{const r=rng(mt.seed+bi*7919+i*104729+1),t=Math.round(ANSWER_MS*(0.2+0.6*r())),ok=r()<0.7,w=qs[i].options.map((_,k)=>k).filter(x=>x!==qs[i].answer);A[b.uid][i]={c:(ok||!w.length)?qs[i].answer:w[Math.floor(r()*w.length)],t}});
  for(let i=0;i<N;i++)planBots(i);
  /* the host can add questions while the war is running; everyone receives them at the end of the list */
  const pushQ=q=>{qs.push(q);N=qs.length;planBots(N-1)};
  stopFns.push(db.on('extra/'+mt.id,v=>{const arr=Array.isArray(v)?v:Object.keys(v||{}).sort((a,b)=>a-b).map(k=>v[k]);let n=0;while(added<arr.length&&arr[added]){pushQ(arr[added]);added++;n++}if(n&&mt.host!==me.uid)toastN(n===1?'The host added a new question.':`The host added ${n} new questions.`,'➕')}));
  function addWindowOk(){const t=now()-mt.startAt;if(t<0)return true;const i=Math.floor(t/RR),inR=t-i*RR;return !(i>=N-1&&inR>ANSWER_MS+REV_MS-1800)}
  async function hostAdd(){
   if(mt.host!==me.uid||done)return;
   if(N>=MAXQ){toastN(`A room holds at most ${MAXQ} questions.`,'⚠️');return}
   const el=document.createElement('div');el.className='wr-pop';const n=++ownSeq;
   el.innerHTML=`<div class="wr-pop-card wr-add" role="dialog" aria-modal="true"><div class="wr-pop-ico">➕</div><h3>Add a question</h3><p>It joins the end of the list for every player. ${N} of ${MAXQ} questions so far.</p><input type="text" class="wr-oq-q" maxlength="200" placeholder="Type the question" autocomplete="off">${[0,1,2,3].map(k=>`<label class="wr-oo"><input type="radio" name="ha${n}" value="${k}" ${k===0?'checked':''} aria-label="Mark option ${'ABCD'[k]} as correct"><b>${'ABCD'[k]}</b><input type="text" maxlength="100" placeholder="${k<2?'Answer option (required)':'Answer option (optional)'}" autocomplete="off"></label>`).join('')}<p class="login-msg" hidden></p><div class="wr-pop-btns"><button type="button" class="btn btn-ghost" data-x="0">Cancel</button><button type="button" class="btn btn-primary" data-x="1">Add question</button></div></div>`;
   el.onclick=e=>{
    const b=e.target.closest('[data-x]');if(!b)return;if(b.dataset.x==='0'){el.remove();return}
    const q=el.querySelector('.wr-oq-q').value.trim(),opts=[...el.querySelectorAll('.wr-oo')].map(l=>({t:l.querySelector('input[type=text]').value.trim(),ok:l.querySelector('input[type=radio]').checked})).filter(x=>x.t),msg=el.querySelector('.login-msg');
    const bad=!q?'Type the question first.':opts.length<2?'Give at least 2 answer options.':new Set(opts.map(x=>x.t.toLowerCase())).size!==opts.length?'Two options are the same.':!opts.find(x=>x.ok)?'Tap the circle beside a filled option to mark the correct answer.':'';
    if(bad){msg.textContent=bad;msg.hidden=false;return}
    if(done||!addWindowOk()){msg.textContent='The last question is about to finish. It is too late to add one now.';msg.hidden=false;return}
    const o=shuf(opts.map(x=>x.t)),nq={q:q.slice(0,200),options:o,answer:o.indexOf(opts.find(x=>x.ok).t)};
    const idx=added;added++;pushQ(nq);db.set(`extra/${mt.id}/${idx}`,nq);el.remove();toastN(`Question added. The room now has ${N} questions.`,'✅');
   };
   document.body.appendChild(el);el.querySelector('.wr-oq-q').focus();
  }
  stopFns.push(db.on('ans/'+mt.id,v=>{Object.keys(v||{}).forEach(u=>{if(u===me.uid||!A[u]||!v[u])return;Object.keys(v[u]).forEach(k=>{if(v[u][k])A[u][k]=v[u][k]})})}));
  const sc=(u,i)=>{const a=A[u][i];return(a&&a.c===qs[i].answer)?100+Math.round(50*(1-Math.min(a.t,ANSWER_MS)/ANSWER_MS)):0};
  const tot=(u,upto)=>{let s=0;for(let i=0;i<=upto;i++)s+=sc(u,i);return s};
  const tsum=u=>{let s=0;for(let i=0;i<N;i++){const a=A[u][i];if(a&&a.c===qs[i].answer)s+=a.t}return s};
  const row=(x,k,tail)=>`<div class="wr-bd ${x.p.uid===me.uid?'me':''}"><i>${k}</i><span>${esc(x.p.avatar||'👤')}</span><b>${esc(x.p.name)}${gone.has(x.p.uid)?' 🚪':''}</b><em>${x.s}${tail||''}</em></div>`;
  function board(){const el=document.getElementById('rBoard');if(!el)return;el.innerHTML='<small>LEADERBOARD</small>'+plist.map(p=>({p,s:tot(p.uid,rev)})).sort((a,b)=>b.s-a.s).map((x,k)=>row(x,k+1)).join('')}
  function renderCountdown(n){window.scrollTo(0,0);V().innerHTML=`<div class="war-panel center"><h2>${esc(L.emoji||'🏠')} ${esc(L.topic)}</h2><div class="wr-players">${plist.map(p=>`<div class="wr-pl"><span>${esc(p.avatar||'👤')}</span><b>${esc(p.name)}</b></div>`).join('')}</div><h2>Get ready…</h2><div class="war-count">${n}</div><p class="muted">${N} questions. Same questions, same time. Read fast!</p></div>`}
  function renderQ(i){const q=qs[i];V().innerHTML=`<div class="wr-round"><small>ROUND</small> <b>${i+1}</b> <span>/ ${N}</span></div><div class="war-timer"><i id="wTimer"></i></div><div class="war-q"><h2>${esc(q.q)}</h2><div class="war-opts">${q.options.map((o,k)=>`<button type="button" class="war-opt" data-k="${k}"><b>${'ABCD'[k]}</b><span>${esc(o)}</span></button>`).join('')}</div><p class="war-info" id="wInfo">Pick your answer. Faster correct answers earn more points.</p></div><div class="wr-leave">${mt.host===me.uid?'<button type="button" class="btn btn-ghost" data-hostadd="1">➕ Add a question</button>':''}<button type="button" class="btn btn-ghost" data-ff="1">🚪 Leave room</button></div><div class="wr-board" id="rBoard"></div>`;board()}
  function answer(k){
   if(phase!=='ask'||A[me.uid][curI])return;
   const t=Math.max(0,Math.min(now()-mt.startAt-curI*RR,ANSWER_MS));A[me.uid][curI]={c:k,t};db.set(`ans/${mt.id}/${me.uid}/${curI}`,{c:k,t});
   V().querySelectorAll('.war-opt').forEach(b=>{b.disabled=true;if(+b.dataset.k===k)b.classList.add('picked')});
   const f=document.getElementById('wInfo');if(f)f.textContent='Locked in ✅ Waiting for the reveal…';
  }
  function reveal(i){
   rev=i;V().querySelectorAll('.war-opt').forEach(b=>{const k=+b.dataset.k;b.disabled=true;if(k===qs[i].answer)b.classList.add('right');else if(A[me.uid][i]&&A[me.uid][i].c===k)b.classList.add('wrong');plist.filter(p=>p.uid!==me.uid&&A[p.uid][i]&&A[p.uid][i].c===k).slice(0,5).forEach(p=>b.insertAdjacentHTML('beforeend',`<em class="opp-mark">${esc(p.avatar||'👤')}</em>`))});
   const f=document.getElementById('wInfo');if(f)f.innerHTML=`${fixMsg(A[me.uid][i],qs[i])}<br>You <b>+${sc(me.uid,i)}</b>`;board();
  }
  function renderBoard(i){
   rev=i;const cmp=(a,b)=>b.s-a.s||a.p.name.localeCompare(b.p.name),q=qs[i];
   const prev=new Map(plist.map(p=>({p,s:i>0?tot(p.uid,i-1):0})).sort(cmp).map((x,k)=>[x.p.uid,k]));
   const cur=plist.map(p=>({p,s:tot(p.uid,i),g:sc(p.uid,i)})).sort(cmp);
   window.scrollTo(0,0);
   V().innerHTML=`<div class="wr-sb"><div class="wr-round"><small>SCOREBOARD</small> <b>after question ${i+1}</b> <span>of ${N}</span></div><div class="wr-ans">✅ Answer: <b>${'ABCD'[q.answer]}: ${esc(q.options[q.answer])}</b></div><div class="wr-board">${cur.map((x,k)=>{const d=prev.get(x.p.uid)-k;return `<div class="wr-bd ${x.p.uid===me.uid?'me':''}"><i>${k+1}</i><span>${esc(x.p.avatar||'👤')}</span><b>${esc(x.p.name)}${gone.has(x.p.uid)?' 🚪':''}</b><span class="wr-gain ${x.g?'on':''}">+${x.g}</span><em>${x.s}</em><span class="wr-mv ${d>0?'up':d<0?'down':''}">${d>0?'▲'+d:d<0?'▼'+(-d):'–'}</span></div>`}).join('')}</div><p class="small muted center">Next question in <b id="nextIn">${Math.ceil(BOARD_MS/1000)}</b>…</p><div class="wr-leave">${mt.host===me.uid?'<button type="button" class="btn btn-ghost" data-hostadd="1">➕ Add a question</button>':''}<button type="button" class="btn btn-ghost" data-ff="1">🚪 Leave room</button></div></div>`;
  }
  function finish(){
   if(done)return;done=true;cleanup();document.body.classList.remove('in-war');pstate='idle';
   const rk=plist.map(p=>({p,s:tot(p.uid,N-1),t:tsum(p.uid)})).sort((a,b)=>b.s-a.s||a.t-b.t),mi=rk.findIndex(x=>x.p.uid===me.uid);
   const tie=rk.length>1&&rk[0].s===rk[1].s&&rk[0].t===rk[1].t,mine=rk[mi],res=(mi===0&&!tie)?'win':(mine.s===rk[0].s&&mine.t===rk[0].t)?'draw':'loss';
   if(mt.host===me.uid)setTimeout(()=>db.remove('lobbies/'+code),20000);
   const mo=Motivate.recordWar(res);if(res==='win')setTimeout(Motivate.confetti,300);
   const ord=n=>n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th'),med=['🥇','🥈','🥉'];
   V().onclick=null;
   V().innerHTML=`<div class="war-result"><div class="war-banner ${res}">${res==='win'?'🏆 YOU WON THE ROOM!':res==='draw'?'🤝 DRAW AT THE TOP':'🏁 YOU FINISHED '+ord(mi+1).toUpperCase()}</div>${scene(tie?'draw':'win',rk[0].p,tie?rk[1].p:rk[rk.length-1].p)}<div class="wr-board wr-final"><small>FINAL RESULT · ${esc(L.topic)}</small>${rk.map((x,k)=>row(x,med[k]||k+1,' pts')).join('')}</div>${mo.html}<div class="login-actions center"><button class="btn btn-primary" data-act="rooms">🏠 Back to rooms</button><button class="btn btn-ghost" data-act="home">Home</button></div></div>`;
  }
  function tick(){
   if(done)return;const t=now()-mt.startAt;
   if(t<0){const n=Math.ceil(-t/1000);if(n!==lastCd){lastCd=n;renderCountdown(n)}return}
   const i=Math.floor(t/RR);if(i>=N){finish();return}
   const inR=t-i*RR,ph=inR<ANSWER_MS?'ask':inR<ANSWER_MS+REV_MS?'reveal':'board';
   if(ph==='board'&&i===N-1){finish();return}
   if(i!==curI){curI=i;phase='';renderQ(i)}
   if(ph!==phase){phase=ph;if(ph==='reveal')reveal(i);if(ph==='board')renderBoard(i)}
   const tm=document.getElementById('wTimer');if(tm&&ph==='ask')tm.style.width=Math.max(0,100-inR/ANSWER_MS*100)+'%';
   if(ph==='board'){const e=document.getElementById('nextIn');if(e)e.textContent=Math.max(1,Math.ceil((RR-inR)/1000))}
  }
  stopFns.push(db.on('fx/'+mt.id,v=>{Object.keys(v||{}).forEach(u=>{if(u===me.uid||!A[u]||gone.has(u)||done)return;gone.add(u);const p=plist.find(x=>x.uid===u);toastN('@'+p.name+' left the room','🚪');board()})}));
  const bye=()=>{if(!done)db.set(`fx/${mt.id}/${me.uid}`,db.serverNow())};window.addEventListener('beforeunload',bye);stopFns.push(()=>window.removeEventListener('beforeunload',bye));
  async function leaveMe(){
   const ok=await popup('Leave this room?','You drop out of the war and your score will not count.',{icon:'🚪',confirm:1,ok:'Leave',no:'Stay'});
   if(!ok||done)return;done=true;db.set(`fx/${mt.id}/${me.uid}`,db.serverNow());if(mt.host===me.uid)db.remove('lobbies/'+code);
   cleanup();drawHome('','room');popup('You left the room','Come back any time and join another war.',{icon:'🚪'});
  }
  V().onclick=e=>{if(e.target.closest('[data-hostadd]'))return hostAdd();if(e.target.closest('[data-ff]'))return leaveMe();const b=e.target.closest('.war-opt');if(b&&!b.disabled)answer(+b.dataset.k)};
  const loop=setInterval(tick,100);stopFns.push(()=>{clearInterval(loop);done=true});tick();
 }

 /* ---------- start ---------- */
 async function init(){
  frame();V().innerHTML='<div class="war-panel center"><p class="muted">Loading the arena…</p></div>';
  const cfg=(typeof WAR_CONFIG!=='undefined'&&WAR_CONFIG&&WAR_CONFIG.firebase)||null;
  try{db=cfg?await FirebaseDB(cfg):LocalDB();online=!!cfg}catch(e){db=LocalDB();online=false;statusNote='Could not reach the online service, so only same-device mode is available right now.'}
  document.getElementById('warInvites').onclick=e=>{
   const a=e.target.closest('[data-acc]'),d=e.target.closest('[data-dec]');
   if(a){db.remove(`invites/${me.name.toLowerCase()}/${a.dataset.acc}`);joinRoom(a.dataset.acc)}
   if(d)db.remove(`invites/${me.name.toLowerCase()}/${d.dataset.dec}`);
   const la=e.target.closest('[data-lacc]'),ld=e.target.closest('[data-ldec]');
   if(la){db.remove(`linv/${me.uid}/${la.dataset.lacc}`);joinLobby(la.dataset.lacc)}
   if(ld)db.remove(`linv/${me.uid}/${ld.dataset.ldec}`);
  };
  V().addEventListener('click',e=>{
   const t=e.target.closest('[data-mode],[data-t],[data-inv],[data-bots],[data-start],[data-act],[data-fr],[data-frdel],[data-addfr],[data-snd],[data-src],[data-oqadd],[data-oqdel]');if(!t)return;const d=t.dataset;
   if(d.fr)return inviteFriend(d.fr);
   if(d.frdel){removeFriend(d.frdel);drawFriends();return}
   if(d.addfr){addFriend({uid:d.uid,name:d.addfr,avatar:d.av});t.textContent='✓ Friend added';t.disabled=true;return}
   if(d.snd){try{localStorage.setItem('mk_war_sound',soundOn()?'0':'1')}catch{}t.textContent=soundOn()?'🔊':'🔇';if(soundOn())sfx('hit');return}
   if(d.mode){mode=d.mode;drawHome();return}
   if(d.t){selTopic=d.t;V().querySelectorAll('.wr-chip').forEach(c=>c.classList.toggle('on',c.dataset.t===selTopic));const sb=document.getElementById('wrSchool');if(sb)sb.hidden=selTopic!=='school';return}
   if('inv' in d)return inviteToLobby(d.inv,d.invn);
   if(d.src){srcMode=d.src;V().querySelectorAll('[data-src]').forEach(b=>b.classList.toggle('on',b.dataset.src===srcMode));const own=srcMode==='own',l=document.getElementById('wrOwnList');document.getElementById('wrTopicBox').hidden=own;document.getElementById('wrTitleBox').hidden=!own;document.getElementById('wrOwnH').textContent=own?'2. Write your questions':'Add your own questions too (optional)';if(own&&!l.children.length)l.insertAdjacentHTML('beforeend',ownQ()+ownQ()+ownQ());renumberOwn();return}
   if(d.oqadd){const l=document.getElementById('wrOwnList');if(l.children.length>=MAXQ){toastN(`You can add up to ${MAXQ} questions.`,'⚠️');return}l.insertAdjacentHTML('beforeend',ownQ());renumberOwn();l.lastElementChild.querySelector('.wr-oq-q').focus();return}
   if(d.oqdel){const l=document.getElementById('wrOwnList');if(srcMode==='own'&&l.children.length<=1){toastN('Keep at least one question.','⚠️');return}t.closest('.wr-oq').remove();renumberOwn();return}
   if(d.bots)return changeBots(+d.bots);
   if(d.start)return startRoom();
   ({find:findOpponent,bot:startBot,cancel:()=>drawHome(),home:()=>drawHome(),rooms:()=>drawHome('','room'),replay:()=>{const b=document.getElementById('warSceneBox');if(b&&lastScene){b.innerHTML=scene(...lastScene);sfx('hit');setTimeout(()=>sfx(lastScene[0]==='loss'?'lose':'win'),1750)}}})[d.act]();
  });
  V().addEventListener('change',e=>{if(e.target.id==='wrLevel')fillSubjects()});
  V().addEventListener('submit',e=>{
   e.preventDefault();
   if(e.target.id==='invForm')inviteFriend(document.getElementById('invName').value);
   if(e.target.id==='hostForm')hostFromForm();
   if(e.target.id==='joinForm')joinLobby(document.getElementById('joinCode').value.trim().toUpperCase());
   if(e.target.id==='renForm'){const p=Profile.current(),err=Profile.rename(p.id,document.getElementById('renName').value.trim()),m=document.getElementById('renMsg');if(err){m.textContent=err;m.hidden=false}else location.reload()}
  });
  const p=Profile.current();
  if(!p){drawSignIn();return}
  me={uid:p.id,name:p.name,avatar:p.avatar};
  if(!VALID.test(me.name)){drawRename('Usernames use 3 to 16 letters, numbers, dots or underscores, with no spaces. Please choose a new one.');return}
  const claim=await db.transaction('users/'+me.name.toLowerCase(),cur=>(!cur||cur.id===me.uid)?{id:me.uid,ts:db.serverNow()}:undefined);
  if(!claim.committed){drawRename(`The username “${me.name}” is already used by another player. Please choose a different one.`);return}
  listenInvites();startPresence();
  const lob=new URLSearchParams(location.search).get('lobby');
  if(lob){history.replaceState(null,'',location.href.split('?')[0]);mode='room';joinLobby(lob.toUpperCase());return}
  const room=new URLSearchParams(location.search).get('room');
  if(room){joinRoom(room.toUpperCase());return}
  drawHome();
 }
 init();
})();
