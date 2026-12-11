/* Shows Knowledge War invitations on ANY page of the site, so a friend can accept without opening the war page first. */
(async function(){
 if(document.getElementById('warApp')||typeof Profile==='undefined'||typeof WarNet==='undefined')return;
 const p=Profile.current();if(!p||!/^[A-Za-z0-9_.]{3,16}$/.test(p.name))return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let db;try{db=(await WarNet.open()).db}catch{return}
 const lower=p.name.toLowerCase();let inv={},linv={};
 const box=document.createElement('div');box.className='mk-invites';document.body.appendChild(box);
 const beat=()=>db.set('presence/'+p.id,{name:p.name,avatar:p.avatar,st:'idle',ts:db.serverNow()});
 beat();setInterval(beat,5000);window.addEventListener('beforeunload',()=>{try{db.remove('presence/'+p.id)}catch{}});
 function draw(){
  const ok=i=>i&&db.serverNow()-i.ts<120000;
  box.innerHTML=Object.entries(inv).filter(([,i])=>ok(i)).map(([c,i])=>`<div class="mk-inv"><span>👥 <b>@${esc(i.from)}</b> invited you to a Knowledge War</span><span><button class="btn btn-primary" data-a="r:${c}">Accept</button><button class="btn btn-ghost" data-d="i:${c}">Decline</button></span></div>`).join('')
   +Object.entries(linv).filter(([,i])=>ok(i)).map(([c,i])=>`<div class="mk-inv"><span>🏠 <b>@${esc(i.from)}</b> invited you to a room: ${esc(i.topic)}</span><span><button class="btn btn-primary" data-a="l:${c}">Join</button><button class="btn btn-ghost" data-d="l:${c}">Decline</button></span></div>`).join('');
 }
 db.on('invites/'+lower,v=>{inv=v||{};draw()});db.on('linv/'+p.id,v=>{linv=v||{};draw()});setInterval(draw,4000);
 box.addEventListener('click',e=>{
  const a=e.target.closest('[data-a]'),d=e.target.closest('[data-d]');
  if(a){const[k,c]=a.dataset.a.split(':');db.remove(k==='r'?`invites/${lower}/${c}`:`linv/${p.id}/${c}`);location.href='war.html?'+(k==='r'?'room=':'lobby=')+c}
  if(d){const[k,c]=d.dataset.d.split(':');db.remove(k==='i'?`invites/${lower}/${c}`:`linv/${p.id}/${c}`)}
 });
})();
