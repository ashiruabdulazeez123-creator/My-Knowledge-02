/* Educational quotes. Wording of quotes can vary slightly between sources, so check before using them in print. */
const defaultQuotes=[
 {id:'qt1',tag:'Learning',text:'Education is the most powerful weapon which you can use to change the world.',author:'Nelson Mandela'},
 {id:'qt2',tag:'Learning',text:'Education is the passport to the future, for tomorrow belongs to those who prepare for it today.',author:'Malcolm X'},
 {id:'qt3',tag:'Learning',text:'The beautiful thing about learning is that nobody can take it away from you.',author:'B.B. King'},
 {id:'qt4',tag:'Learning',text:'The more that you read, the more things you will know. The more that you learn, the more places you’ll go.',author:'Dr. Seuss'},
 {id:'qt5',tag:'Learning',text:'Education is what remains after one has forgotten what one has learned in school.',author:'Albert Einstein'},
 {id:'qt6',tag:'Learning',text:'An investment in knowledge pays the best interest.',author:'Benjamin Franklin'},
 {id:'qt7',tag:'Learning',text:'Literacy is a bridge from misery to hope.',author:'Kofi Annan'},
 {id:'qt8',tag:'Learning',text:'The function of education is to teach one to think intensively and to think critically.',author:'Martin Luther King Jr.'},
 {id:'qt9',tag:'Curiosity',text:'I have no special talent. I am only passionately curious.',author:'Albert Einstein'},
 {id:'qt10',tag:'Curiosity',text:'Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so that we may fear less.',author:'Marie Curie'},
 {id:'qt11',tag:'Curiosity',text:'The single story creates stereotypes, and the problem with stereotypes is not that they are untrue, but that they are incomplete.',author:'Chimamanda Ngozi Adichie'},
 {id:'qt12',tag:'Perseverance',text:'It does not matter how slowly you go as long as you do not stop.',author:'Confucius'},
 {id:'qt13',tag:'Perseverance',text:'Not everything that is faced can be changed, but nothing can be changed until it is faced.',author:'James Baldwin'},
 {id:'qt14',tag:'Perseverance',text:'Anyone who stops learning is old, whether at twenty or eighty.',author:'Henry Ford'},
 {id:'qt15',tag:'Perseverance',text:'Education is the key to unlock the golden door of freedom.',author:'George Washington Carver'},
 {id:'qt16',tag:'Students',text:'One child, one teacher, one book, one pen can change the world.',author:'Malala Yousafzai'},
 {id:'qt17',tag:'Students',text:'If you think education is expensive, try ignorance.',author:'Attributed to Derek Bok'},
 {id:'qt18',tag:'Students',text:'I have never let my schooling interfere with my education.',author:'Attributed to Mark Twain'},
 {id:'qt19',tag:'African wisdom',text:'Until the lions have their own historians, the history of the hunt will always glorify the hunter.',author:'Chinua Achebe'},
 {id:'qt20',tag:'African wisdom',text:'It takes a village to raise a child.',author:'African proverb'},
 {id:'qt21',tag:'African wisdom',text:'Knowledge is like a garden: if it is not cultivated, it cannot be harvested.',author:'African proverb'},
 {id:'qt22',tag:'African wisdom',text:'Wisdom is like a baobab tree; no one individual can embrace it.',author:'Ghanaian proverb'},
 {id:'qt23',tag:'African wisdom',text:'The child who is not taught will sell the family home.',author:'Yoruba proverb'}
];
function allQuotes(){const c=(typeof loadCustom==='function'?loadCustom():{});return [...defaultQuotes,...(c.quotes||[])]}
(function(){
 const root=document.querySelector('#quotesApp');if(!root)return;
 let tag='All';
 const qs=allQuotes(),day=Math.floor(Date.now()/864e5),today=qs[day%qs.length];
 const tags=['All',...new Set(qs.map(q=>q.tag))];
 root.innerHTML=`<div class="quote-hero"><span class="quote-mark">“</span><p>${escapeHTML(today.text)}</p><b>— ${escapeHTML(today.author)}</b><small>QUOTE OF THE DAY</small></div>
 <div class="fact-tabs" id="quoteTabs">${tags.map(t=>`<button class="fact-tab ${t==='All'?'active':''}" data-tag="${escapeHTML(t)}">${escapeHTML(t)}</button>`).join('')}</div>
 <div class="quote-grid" id="quoteGrid"></div>`;
 function draw(){
  const list=allQuotes().filter(q=>tag==='All'||q.tag===tag);
  document.querySelector('#quoteGrid').innerHTML=list.map((q,i)=>`<figure class="quote-card"><blockquote>“${escapeHTML(q.text)}”</blockquote><figcaption>— ${escapeHTML(q.author)}</figcaption><div class="quote-foot"><span>${escapeHTML(q.tag)}</span><button data-copy="${i}" aria-label="Copy quote">Copy ⧉</button></div></figure>`).join('')||'<div class="empty-state">No quotes here yet.</div>';
  document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>shareText(`“${list[b.dataset.copy].text}” — ${list[b.dataset.copy].author}`));
 }
 document.querySelector('#quoteTabs').onclick=e=>{const b=e.target.closest('[data-tag]');if(!b)return;tag=b.dataset.tag;document.querySelectorAll('#quoteTabs .fact-tab').forEach(x=>x.classList.toggle('active',x===b));draw()};
 draw();
})();
