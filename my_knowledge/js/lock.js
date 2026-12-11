/* Passcode lock for admin.html. This is a gate for casual visitors, not bank-level security (see Admin > Security). */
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
const adminHash=pw=>sha256hex('mk-admin:'+pw);
(function(){
 const shell=document.getElementById('adminShell'),lock=document.getElementById('lockScreen');if(!shell||!lock)return;
 function open(){lock.classList.add('hidden');shell.classList.remove('hidden');const s=document.createElement('script');s.src='js/admin.js';s.onload=()=>{const t=document.createElement('script');t.src='js/admin-papers.js';document.body.appendChild(t)};document.body.appendChild(s);
  document.getElementById('lockBtn').onclick=()=>{sessionStorage.removeItem('mk_admin_ok');location.reload()}}
 if(sessionStorage.getItem('mk_admin_ok')==='1'){open();return}
 let fails=0;const msg=document.getElementById('lockMsg'),btn=document.getElementById('lockForm').querySelector('button');
 document.getElementById('lockForm').onsubmit=e=>{e.preventDefault();
  if(adminHash(document.getElementById('lockPw').value)===ADMIN_HASH){sessionStorage.setItem('mk_admin_ok','1');open();return}
  fails++;msg.textContent='Wrong passcode.';document.getElementById('lockPw').value='';
  if(fails>=5){btn.disabled=true;msg.textContent='Too many tries. Wait 30 seconds.';setTimeout(()=>{btn.disabled=false;fails=0;msg.textContent=''},30000)}};
})();
