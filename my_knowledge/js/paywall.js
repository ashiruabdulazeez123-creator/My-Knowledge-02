/* Paid past papers: plans, Paystack checkout, access keys and loading of paid questions. */
const Paywall=(function(){
 const cfg=()=>(typeof PAY_CONFIG!=='undefined'&&PAY_CONFIG)||{},server=()=>String(cfg().server||'').replace(/\/+$/,''),configured=()=>!!server();
 const FALLBACK={price:7000,currency:'NGN',firstYear:2020,exams:['bece','wassce','neco','nabteb','jamb','waecgce','necogce','postutme','jupeb'],plans:{
  science:{name:'Science',subjects:['English Language','Mathematics','Physics','Chemistry','Biology'],exams:'senior'},
  art:{name:'Art',subjects:['English Language','Mathematics','Literature in English','Government','History','Civic Education'],exams:'senior'},
  commercial:{name:'Commercial',subjects:['English Language','Mathematics','Economics','Commerce','Accounting'],exams:'senior'},
  jss:{name:'JSS (BECE)',subjects:['English Language','Mathematics','Civic Education'],exams:'bece'}}};
 let plansData=FALLBACK,catalog={},ready=null;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const akey=()=>userKey('mk_access_v1'),keys=()=>{try{return JSON.parse(localStorage.getItem(akey()))||{}}catch{return{}}};
 const saveKey=(d,k)=>{try{const o=keys();o[d]=k;localStorage.setItem(akey(),JSON.stringify(o))}catch{}},dropKey=d=>{try{const o=keys();delete o[d];localStorage.setItem(akey(),JSON.stringify(o))}catch{}};
 const fail=(m,code)=>Object.assign(new Error(m),{code});
 async function api(path,opt){
  let r;try{r=await fetch(server()+path,opt)}catch{throw fail('Could not reach the server. Check your internet connection and try again.',0)}
  let j=null;try{j=await r.json()}catch{}
  if(!r.ok)throw fail((j&&j.error)||('Server error ('+r.status+')'),r.status);
  return j;
 }
 function load(){
  if(!configured())return Promise.resolve();
  return ready||(ready=Promise.all([api('/plans'),api('/catalog')]).then(([p,c])=>{plansData=p;catalog=c}).catch(()=>{ready=null}));
 }
 const covers=(p,exam)=>p.exams==='bece'?exam==='bece':exam!=='bece';
 const planFor=(exam,subject)=>Object.entries(plansData.plans).filter(([,p])=>covers(p,exam)&&p.subjects.includes(subject)).map(([id,p])=>({id,...p}));
 const unlockedFor=(exam,subject)=>planFor(exam,subject).find(p=>keys()[p.id])||null;
 const count=(exam,subject,year)=>((((catalog[exam]||{})[subject])||{})[year])||0;
 async function questions(exam,subject,year){
  const p=unlockedFor(exam,subject);if(!p)throw fail('Unlock this plan to open past papers.',402);
  try{return (await api(`/q?exam=${encodeURIComponent(exam)}&subject=${encodeURIComponent(subject)}&year=${encodeURIComponent(year)}`,{headers:{'x-access-key':keys()[p.id]}})).questions}
  catch(e){if(e.code===402){dropKey(p.id);e.message='Your access could not be confirmed. Please restore your purchase.'}throw e}
 }
 /* ---- small modal ---- */
 function modal(html,onClick,onDismiss){
  const el=document.createElement('div');el.className='wr-pop';el.innerHTML=`<div class="wr-pop-card pw-card" role="dialog" aria-modal="true">${html}</div>`;
  el.addEventListener('click',e=>{if(e.target===el){el.remove();onDismiss&&onDismiss();return}onClick&&onClick(e,el)});document.body.appendChild(el);return el;
 }
 const naira=n=>'₦'+Number(n).toLocaleString('en-NG');
 function loadPaystack(){return new Promise((res,rej)=>{if(window.PaystackPop)return res();const s=document.createElement('script');s.src='https://js.paystack.co/v1/inline.js';s.onload=res;s.onerror=()=>rej(fail('Could not load the payment window. Check your internet connection.',0));document.head.appendChild(s)})}
 function askEmail(planName){
  return new Promise(resolve=>{
   const last=(()=>{try{return localStorage.getItem('mk_pay_email')||''}catch{return''}})();
   modal(`<div class="wr-pop-ico">🔓</div><h3>Unlock ${esc(planName)}</h3><p>${naira(plansData.price)} once. All core ${esc(planName)} subjects, every past paper from ${plansData.firstYear}. Paystack will send your receipt to this email.</p><input type="email" class="pw-in" id="pwEmail" placeholder="you@example.com" value="${esc(last)}" autocomplete="email"><p class="login-msg" hidden></p><div class="wr-pop-btns"><button type="button" class="btn btn-ghost" data-x="0">Cancel</button><button type="button" class="btn btn-primary" data-x="1">Continue to pay</button></div>`,(e,m)=>{
    const b=e.target.closest('[data-x]');if(!b)return;
    if(b.dataset.x==='0'){m.remove();resolve(null);return}
    const v=m.querySelector('#pwEmail').value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){const x=m.querySelector('.login-msg');x.textContent='Enter a valid email address.';x.hidden=false;return}
    try{localStorage.setItem('mk_pay_email',v)}catch{}m.remove();resolve(v);
   },()=>resolve(null));
  });
 }
 async function verify(ref,dept){const r=await api('/pay/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({reference:ref,dept})});saveKey(r.dept,r.key);return r}
 async function buy(dept){
  if(!configured()||!cfg().paystackKey)throw fail('Payments are not switched on yet.',0);
  const plan=plansData.plans[dept],email=await askEmail(plan.name);if(!email)return null;
  await loadPaystack();
  return new Promise((resolve,reject)=>{
   let paid=false;const ref='MK'+Date.now().toString(36)+Math.random().toString(36).slice(2,7).toUpperCase(),prof=(typeof Profile!=='undefined'&&Profile.current&&Profile.current())||{};
   const h=PaystackPop.setup({key:cfg().paystackKey,email,amount:plansData.price*100,currency:'NGN',ref,metadata:{dept,uid:prof.id||'',custom_fields:[{display_name:'Plan',variable_name:'plan',value:plan.name}]},
    callback:function(resp){paid=true;const w=modal(`<div class="wr-pop-ico">⏳</div><h3>Confirming your payment…</h3><p>Please wait a moment.</p>`);verify(resp.reference,dept).then(r=>{w.remove();resolve(r)},e=>{w.remove();e.reference=resp.reference;reject(e)})},
    onClose:function(){if(!paid)resolve(null)}});
   h.openIframe();
  });
 }
 function restoreUI(){
  return new Promise(resolve=>{
   modal(`<div class="wr-pop-ico">🔑</div><h3>Restore my purchase</h3><p>Enter the email you paid with and the payment reference from your Paystack receipt.</p><input type="email" class="pw-in" id="pwRe" placeholder="Email used to pay" autocomplete="email"><input type="text" class="pw-in" id="pwRr" placeholder="Payment reference (for example MK...)" autocomplete="off"><p class="login-msg" hidden></p><div class="wr-pop-btns"><button type="button" class="btn btn-ghost" data-x="0">Cancel</button><button type="button" class="btn btn-primary" data-x="1">Restore</button></div>`,async(e,m)=>{
    const b=e.target.closest('[data-x]');if(!b)return;if(b.dataset.x==='0'){m.remove();resolve(null);return}
    const x=m.querySelector('.login-msg');b.disabled=true;
    try{const r=await api('/pay/restore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:m.querySelector('#pwRe').value,reference:m.querySelector('#pwRr').value})});saveKey(r.dept,r.key);m.remove();resolve(r)}
    catch(err){x.textContent=err.message;x.hidden=false;b.disabled=false}
   },()=>resolve(null));
  });
 }
 return {has:d=>!!keys()[d],configured,load,plans:()=>plansData,covers,planFor,unlockedFor,count,questions,buy,restoreUI,naira,hasAny:()=>Object.keys(keys()).length>0};
})();
