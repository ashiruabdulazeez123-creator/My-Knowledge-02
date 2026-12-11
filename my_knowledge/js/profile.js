/* Student profiles (saved on this device), sign-in page logic and the loading screen. */
function sha256hex(msg){
 const p=[];for(let n=2;p.length<64;n++)if(p.every(q=>n%q))p.push(n);
 const fr=x=>Math.floor((x-Math.floor(x))*4294967296),K=p.map(x=>fr(Math.cbrt(x))),hh=p.slice(0,8).map(x=>fr(Math.sqrt(x)));
 const m=[...new TextEncoder().encode(msg)],bits=m.length*8;m.push(128);while(m.length%64!==56)m.push(0);
 for(let i=7;i>=0;i--)m.push(i>3?0:(bits>>>(i*8))&255);
 const rr=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let o=0;o<m.length;o+=64){
  const w=[];for(let i=0;i<16;i++)w[i]=(m[o+4*i]<<24)|(m[o+4*i+1]<<16)|(m[o+4*i+2]<<8)|m[o+4*i+3];
  for(let i=16;i<64;i++){const s0=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3),s1=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
  let [a,b,c,d,e,f,g,h]=hh;
  for(let i=0;i<64;i++){const t1=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
  [a,b,c,d,e,f,g,h].forEach((v,i)=>hh[i]=(hh[i]+v)|0);
 }
 return hh.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}

window.Profile=(function(){
 const PK='mk_profiles_v1',CK='mk_current_v1';
 const LV=['Kindergarten','Elementary School','Middle School','High School','Advanced / General Knowledge'],AV=['🦁','🐘','🦅','🐢','🦋','🚀','⭐','🎓'];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const short=l=>l.replace(' / General Knowledge','');
 const all=()=>{try{return JSON.parse(localStorage.getItem(PK))||[]}catch{return[]}};
 const saveAll=a=>{try{localStorage.setItem(PK,JSON.stringify(a))}catch{}};
 const currentId=()=>{try{return localStorage.getItem(CK)||''}catch{return''}};
 const current=()=>all().find(p=>p.id===currentId())||null;
 const userKey=base=>current()?base+':'+currentId():base;
 const hashPin=(id,pin)=>sha256hex('mk-student:'+id+':'+pin);
 function create({name,level,avatar,pin}){const id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),p={id,name,level,avatar,pinHash:pin?hashPin(id,pin):'',created:Date.now()};saveAll([...all(),p]);signIn(id);return p}
 function rename(id,name){const a=all(),p=a.find(x=>x.id===id);if(!p)return 'Profile not found.';if(!/^[A-Za-z0-9_.]{3,16}$/.test(name))return 'Usernames use 3 to 16 letters, numbers, dots or underscores, with no spaces.';if(a.some(x=>x.id!==id&&x.name.toLowerCase()===name.toLowerCase()))return 'That username is already used on this device.';p.name=name;saveAll(a);return ''}
 const verify=(p,pin)=>!p.pinHash||hashPin(p.id,pin)===p.pinHash;
 function signIn(id){try{localStorage.setItem(CK,id)}catch{}}
 function signOut(){try{localStorage.removeItem(CK)}catch{}}
 function remove(id){saveAll(all().filter(p=>p.id!==id));if(currentId()===id)signOut();['mk_stats_v1','mk_progress_v1','mk_exam_progress_v1','mk_seen_v1','mk_saved_facts_v1'].forEach(k=>{try{localStorage.removeItem(k+':'+id)}catch{}})}
 /* header chip */
 function headerChip(){const nav=document.getElementById('mainNav');if(!nav)return;const p=current(),c=document.createElement('a');c.id='userChip';c.className='user-chip';c.href='login.html';c.textContent=p?`${p.avatar} ${p.name}`:'👤 Sign in';c.title=p?'Switch student or sign out':'Sign in as a student';const adm=nav.querySelector('.nav-admin');adm?nav.insertBefore(c,adm):nav.appendChild(c)}
 /* sign-in page */
 function renderLogin(el){
  let view=current()?'me':all().length?'pick':'new',pending=null,msg='';
  const tabs=()=>`<div class="login-tabs"><button type="button" data-v="pick" class="${view==='pick'?'on':''}">Sign in</button><button type="button" data-v="new" class="${view==='new'?'on':''}">New profile</button></div>`;
  const who=p=>`<div class="me-card"><span>${esc(p.avatar)}</span><div><b>@${esc(p.name)}</b><small>${esc(short(p.level))}</small></div></div>`;
  function draw(){
   const cur=current(),list=all();let h='';
   if(view==='me'&&cur)h=`${who(cur)}<p class="login-hi">You are signed in. Your points, streak and lessons are saved under your name on this device.</p><div class="login-actions"><a class="btn btn-primary" href="index.html">Start learning →</a><button class="btn btn-ghost" type="button" data-act="out">Sign out</button><button class="btn btn-ghost" type="button" data-act="switch">Switch student</button></div>`;
   else if(view==='pick')h=tabs()+(pending?`<form id="pinForm">${who(pending)}<input type="password" inputmode="numeric" maxlength="6" id="pinIn" placeholder="Enter your PIN" autocomplete="off" required><div class="login-actions"><button class="btn btn-primary" type="submit">Sign in</button><button class="btn btn-ghost" type="button" data-act="back">Back</button></div><p class="small"><button type="button" class="linklike" data-act="forgot">Forgot your PIN? Delete this profile</button></p></form>`:`<div class="prof-grid">${list.map(p=>`<button type="button" class="prof-card" data-id="${p.id}"><span>${esc(p.avatar)}</span><b>@${esc(p.name)}</b><small>${esc(short(p.level))}${p.pinHash?' · 🔒':''}</small></button>`).join('')}</div><p class="login-guest"><a href="index.html">Continue as a guest →</a></p>`);
   else h=tabs()+`<form id="newForm"><label>Your username<input type="text" id="nName" maxlength="16" minlength="3" placeholder="For example, ada_2026" required autocomplete="off" autocapitalize="off" spellcheck="false"><small class="field-hint">3 to 16 letters, numbers, dots or underscores. Friends use it to invite you to a Knowledge War.</small></label><label>Your level<select id="nLevel">${LV.map(l=>`<option value="${l}" ${l==='High School'?'selected':''}>${esc(short(l))}</option>`).join('')}</select></label><div class="av-label">Pick your picture</div><div class="av-grid">${AV.map((a,i)=>`<label class="av"><input type="radio" name="av" value="${a}" ${i===0?'checked':''}><span>${a}</span></label>`).join('')}</div><label>PIN (optional, 4 to 6 digits)<input type="password" inputmode="numeric" id="nPin" maxlength="6" placeholder="Keeps your profile private" autocomplete="new-password"></label><button class="btn btn-primary btn-full" type="submit">Create profile and sign in</button></form><p class="login-guest"><a href="index.html">Continue as a guest →</a></p>`;
   el.innerHTML=h+(msg?`<p class="login-msg">${esc(msg)}</p>`:'');msg='';
  }
  el.onclick=e=>{
   const t=e.target.closest('[data-v],[data-act],[data-id]');if(!t)return;
   if(t.dataset.v){view=t.dataset.v;pending=null;draw()}
   else if(t.dataset.id){const p=all().find(x=>x.id===t.dataset.id);if(!p)return;if(!p.pinHash){signIn(p.id);location.href='index.html';return}pending=p;draw();const i=document.getElementById('pinIn');if(i)i.focus()}
   else if(t.dataset.act==='out'){signOut();view=all().length?'pick':'new';draw();refresh()}
   else if(t.dataset.act==='switch'){signOut();view='pick';draw();refresh()}
   else if(t.dataset.act==='back'){pending=null;draw()}
   else if(t.dataset.act==='forgot'){if(confirm('Delete this profile? Its points, streak and lessons will be lost.')){remove(pending.id);pending=null;view=all().length?'pick':'new';msg='Profile deleted.';draw()}}
  };
  el.onsubmit=e=>{e.preventDefault();
   if(e.target.id==='pinForm'){if(verify(pending,document.getElementById('pinIn').value)){signIn(pending.id);location.href='index.html'}else{msg='That PIN is not correct.';draw()}}
   else if(e.target.id==='newForm'){
    const name=document.getElementById('nName').value.trim(),pin=document.getElementById('nPin').value.trim(),level=document.getElementById('nLevel').value,av=(el.querySelector('input[name=av]:checked')||{}).value||AV[0];
    if(!/^[A-Za-z0-9_.]{3,16}$/.test(name)){msg='Usernames use 3 to 16 letters, numbers, dots or underscores, with no spaces.';draw();return}
    if(all().some(p=>p.name.toLowerCase()===name.toLowerCase())){msg='That username is already used on this device. Try a different one.';draw();return}
    if(pin&&!/^\d{4,6}$/.test(pin)){msg='A PIN must be 4 to 6 digits.';draw();return}
    create({name,level,avatar:av,pin});location.href='index.html';
   }};
  function refresh(){const c=document.getElementById('userChip');if(c){const p=current();c.textContent=p?`${p.avatar} ${p.name}`:'👤 Sign in'}}
  draw();
 }
 /* loading screen: shown once per visit */
 function splash(){
  const sp=document.getElementById('splash');if(!sp)return;
  const p=current(),h=document.getElementById('splashHello');if(h&&p)h.textContent=`Welcome back, ${p.name}!`;
  if(document.documentElement.classList.contains('no-splash')){sp.remove();return}
  const t0=performance.now(),done=()=>{setTimeout(()=>{sp.classList.add('hide');try{sessionStorage.setItem('mk_splash','1')}catch{}setTimeout(()=>sp.remove(),700)},Math.max(0,1600-(performance.now()-t0)))};
  sp.onclick=()=>{sp.classList.add('hide');try{sessionStorage.setItem('mk_splash','1')}catch{}setTimeout(()=>sp.remove(),700)};document.readyState!=='loading'?done():addEventListener('DOMContentLoaded',done);
 }
 headerChip();splash();const la=document.getElementById('loginApp');if(la)renderLogin(la);
 return {all,current,create,verify,signIn,signOut,remove,rename,userKey};
})();
function userKey(base){return Profile.userKey(base)}
