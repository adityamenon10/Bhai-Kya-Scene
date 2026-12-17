/* @@REEL-JS@@ Shorts-style reading add-on. Runs inside the page's main block, just before
   start(), after the reading and accounts add-ons. Today stays as the page draws it. The Feed
   (and Finance, when the page has it) has no filters and shows one story at a time as a card that swipes in place: left for the next story, right
   for the one before, with the card following the finger. Stories opened full screen from
   other lists swipe the same way and show a two-sentence summary first. */
const RT={
 en:{start:"Swipe through today's stories",hint:'Swipe left for the next story, right to go back'},
 hi:{start:'आज की ख़बरें स्वाइप करके पढ़ें',hint:'अगली ख़बर के लिए बाएँ स्वाइप करें, पीछे जाने के लिए दाएँ'},
 bn:{start:'আজকের খবর সোয়াইপ করে পড়ুন',hint:'পরের খবরের জন্য বাঁদিকে সোয়াইপ করুন, পিছনে যেতে ডানদিকে'},
 mr:{start:'आजच्या बातम्या स्वाइप करून वाचा',hint:'पुढच्या बातमीसाठी डावीकडे स्वाइप करा, मागे जाण्यासाठी उजवीकडे'},
 ta:{start:'இன்றைய செய்திகளை ஸ்வைப் செய்து படியுங்கள்',hint:'அடுத்த செய்திக்கு இடப்பக்கம் ஸ்வைப் செய்யுங்கள், முந்தையதற்கு வலப்பக்கம்'},
 gu:{start:'આજના સમાચાર સ્વાઇપ કરીને વાંચો',hint:'આગલા સમાચાર માટે ડાબે સ્વાઇપ કરો, પાછા જવા જમણે'},
 kn:{start:'ಇಂದಿನ ಸುದ್ದಿಗಳನ್ನು ಸ್ವೈಪ್ ಮಾಡಿ ಓದಿ',hint:'ಮುಂದಿನ ಸುದ್ದಿಗೆ ಎಡಕ್ಕೆ ಸ್ವೈಪ್ ಮಾಡಿ, ಹಿಂದಕ್ಕೆ ಹೋಗಲು ಬಲಕ್ಕೆ'},
 ml:{start:'ഇന്നത്തെ വാർത്തകൾ സ്വൈപ്പ് ചെയ്ത് വായിക്കൂ',hint:'അടുത്ത വാർത്തയ്ക്ക് ഇടത്തേക്ക് സ്വൈപ്പ് ചെയ്യൂ, പിന്നോട്ട് പോകാൻ വലത്തേക്ക്'},
 or:{start:'ଆଜିର ଖବର ସ୍ୱାଇପ୍ କରି ପଢ଼ନ୍ତୁ',hint:'ପରବର୍ତ୍ତୀ ଖବର ପାଇଁ ବାମକୁ ସ୍ୱାଇପ୍ କରନ୍ତୁ, ପଛକୁ ଯିବାକୁ ଡାହାଣକୁ'},
 pa:{start:'ਅੱਜ ਦੀਆਂ ਖ਼ਬਰਾਂ ਸਵਾਈਪ ਕਰਕੇ ਪੜ੍ਹੋ',hint:'ਅਗਲੀ ਖ਼ਬਰ ਲਈ ਖੱਬੇ ਸਵਾਈਪ ਕਰੋ, ਪਿੱਛੇ ਜਾਣ ਲਈ ਸੱਜੇ'},
 as:{start:'আজিৰ খবৰ ছুইপ কৰি পঢ়ক',hint:'পিছৰ খবৰৰ বাবে বাওঁফালে ছুইপ কৰক, উভতি যাবলৈ সোঁফালে'}
};
const rt=()=>Object.assign({},RT.en,RT[st.lang]||{});
const RHKEY='bks-reelhint';
const reelSents=k=>(String(k||'').match(/[^.!?।॥]+(?:[.!?।॥]+["'”’)\]]*|$)\s*/g)||[String(k||'')]).map(x=>x).filter(x=>x.trim());
const reelList=()=>(typeof authed==='function'&&!authed())?TODAY.slice():TODAY.concat(FEED.map(s=>s.id));
const reelOpen=id=>{if(!byId(id))return;openSheet(id,reelList())};
const reelRM=()=>document.documentElement.classList.contains('rm')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const _reelSheet=renderSheet;
renderSheet=function(){_reelSheet.apply(this,arguments);
 if(!sheet||sheet.list.length<2)return;let seen=false;try{seen=!!localStorage.getItem(RHKEY)}catch(e){}
 if(!seen)$('sheetIn').insertAdjacentHTML('beforeend',`<p class="reelhint" id="reelhint">${esc(rt().hint)}</p>`)};
/* finger swipe in the full-screen story: the card follows the finger, then slides away */
(function(){
 const sh=$('sheet'),inn=$('sheetIn');if(!sh||!inn)return;
 let x0=null,y0=null,drag=false,dx=0,t0=0,busy=false;
 const canGo=step=>{if(!sheet)return false;const i=sheet.list.indexOf(sheet.id)+step;return i>=0&&i<sheet.list.length};
 const back=()=>{inn.style.transition='transform .2s ease,opacity .2s ease';inn.style.transform='';inn.style.opacity=''};
 const seen=()=>{try{localStorage.setItem(RHKEY,'1')}catch(e){}$('reelhint')?.remove()};
 function go(step){const btn=document.querySelector(`#sheetIn [data-snav="${step}"]`);if(!btn||btn.disabled){back();return}
  seen();
  if(reelRM()){inn.style.transition='none';inn.style.transform='';inn.style.opacity='';btn.click();return}
  busy=true;const w=innerWidth||400;
  inn.style.transition='transform .16s ease-in,opacity .16s ease-in';inn.style.transform=`translateX(${-step*w}px)`;inn.style.opacity='0';
  setTimeout(()=>{btn.click();inn.style.transition='none';inn.style.transform=`translateX(${step*w*.5}px)`;inn.style.opacity='0';void inn.offsetWidth;
   inn.style.transition='transform .22s ease-out,opacity .22s ease-out';inn.style.transform='';inn.style.opacity='';setTimeout(()=>{busy=false},230)},160)}
 sh.addEventListener('touchstart',e=>{if(busy||e.touches.length!==1||e.target.closest('input,select,textarea')){x0=null;return}
  x0=e.touches[0].clientX;y0=e.touches[0].clientY;drag=false;dx=0;t0=Date.now()},{passive:true});
 sh.addEventListener('touchmove',e=>{if(x0==null)return;const mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0;
  if(!drag){if(Math.abs(mx)>12&&Math.abs(mx)>Math.abs(my)*1.2)drag=true;else{if(Math.abs(my)>12)x0=null;return}}
  e.preventDefault();dx=mx;const ok=canGo(dx<0?1:-1);
  inn.style.transition='none';inn.style.transform=`translateX(${ok?dx:dx/4}px)`;inn.style.opacity=String(ok?1-Math.min(.45,Math.abs(dx)/((innerWidth||400)*1.4)):1)},{passive:false});
 const end=()=>{if(x0==null)return;x0=null;if(!drag)return;drag=false;
  const step=dx<0?1:-1,fast=Math.abs(dx)/Math.max(1,Date.now()-t0)>.45&&Math.abs(dx)>40;
  if((Math.abs(dx)>(innerWidth||400)*.2||fast)&&canGo(step))go(step);else back()};
 sh.addEventListener('touchend',end);
 sh.addEventListener('touchcancel',()=>{if(x0==null)return;x0=null;drag=false;back()});
 /* the page's own swipe check would act a second time on a finger swipe here, so it only handles a mouse in the story view */
 document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'&&e.target.closest&&e.target.closest('#sheet'))px=null},true);
 document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&sheet)seen()});
})();
/* Summary first: in the full-screen story only the first two sentences show, and
   "Tell me more" opens the rest of the story and the sources. */
let reelMoreId=null;
const _reelSheet2=renderSheet;
renderSheet=function(){_reelSheet2.apply(this,arguments);
 if(!sheet)return;const s=byId(sheet.id),card=$('scard');if(!s||!card)return;
 const h=card.querySelector('h2');const kp=h&&h.nextElementSibling;if(!kp||kp.tagName!=='P')return;
 const parts=reelSents(kp.textContent),sum=parts.slice(0,2).join('').trim(),rest=parts.slice(2).join('').trim();
 const acts=card.querySelector(':scope > .acts');const moved=[];let n=kp.nextElementSibling;
 while(n&&n!==acts){moved.push(n);n=n.nextElementSibling}
 if(!rest&&!moved.length)return;
 kp.textContent=sum;
 const box=document.createElement('div');box.className='rmore';box.id='rmore';box.hidden=true;
 if(rest){const p=document.createElement('p');p.textContent=rest;box.appendChild(p)}
 moved.forEach(x=>box.appendChild(x));
 const T_=t(),b=document.createElement('button');b.type='button';b.className='btn wide rmbtn';b.id='rmbtn';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','rmore');b.textContent=T_.more;
 kp.after(box);box.before(b);
 const show=open=>{box.hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=open?T_.less:T_.more;if(open)box.after(b);else box.before(b)};
 if(reelMoreId===s.id)show(true);
 b.addEventListener('click',e=>{e.stopPropagation();const open=box.hidden;reelMoreId=open?s.id:null;show(open)});
};
/* Feed and Finance: one story at a time, in place. Each deck opens on its newest story
   when its tab is tapped. Finance only exists when the page has a Finance tab. */
function mkDeck(kind,o){
 const isFeed=kind==='feed';
 const key=()=>isFeed?(st.sec||'all')+(st.favOnly?'|fav':''):'all';
 const ids=()=>listFor(kind).map(x=>x.id);
 const curMap=()=>(st[o.cur]=st[o.cur]||{});
 function cur(){const v=ids();if(!v.length)return null;const m=curMap();let id=m[key()];
  if(!v.includes(id))id=v[0];m[key()]=id;return id}
 const _r=R[kind];
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-tab="'+kind+'"]'))st[o.cur]={}},true);
 R[kind]=function(){if(isFeed){st.sec='all';st.favOnly=false}const id=cur();if(id)st.read[id]=true;
  _r.apply(this,arguments);
  const view=$(o.view),list=view&&view.querySelector('.list');if(!list||!id)return;
  view.querySelector('.xresume')?.remove();view.querySelector('.xprog')?.remove();view.querySelector('.chips')?.remove();
  const T_=t(),v=ids(),i=v.indexOf(id),n=v.length,s=byId(id);
  list.outerHTML=`<article class="card slide" id="${o.deck}" aria-roledescription="slide" aria-label="${esc(fmt(T_.storyOf,{i:i+1,n}))}">${storyBody(s)}</article>
 <div class="deckbar"><button class="btn icon" data-${o.nav}="-1" id="${o.nav}-back" aria-label="${esc(T_.back)}" ${i===0?'disabled':''}>${arrow('l')}</button><span class="pos">${esc(fmt(T_.storyOf,{i:i+1,n}))}</span><button class="btn icon" data-${o.nav}="1" id="${o.nav}-next" aria-label="${esc(T_.next)}" ${i>=n-1?'disabled':''}>${arrow('r')}</button></div>
 <p class="swipeh">${esc(rt().hint)}</p>`};
 function goTo(step){const v=ids(),i=v.indexOf(cur())+step;if(i<0||i>=v.length)return false;
  curMap()[key()]=v[i];st.open=null;R[kind]();save();return true}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-'+o.nav+']');if(!b||b.disabled)return;const step=+b.getAttribute('data-'+o.nav);goTo(step);
  $(step>0?o.nav+'-next':o.nav+'-back')?.focus({preventScroll:true})});
 const v=$(o.view);if(!v)return;
 let x0=null,y0=null,drag=false,dx=0,t0=0,busy=false,card=null;
 const canGo=step=>{const L_=ids(),i=L_.indexOf(cur())+step;return i>=0&&i<L_.length};
 const back=()=>{if(!card)return;card.style.transition='transform .2s ease,opacity .2s ease';card.style.transform='';card.style.opacity=''};
 function go(step){if(reelRM()){goTo(step);return}
  busy=true;const w=innerWidth||400;
  card.style.transition='transform .16s ease-in,opacity .16s ease-in';card.style.transform=`translateX(${-step*w}px)`;card.style.opacity='0';
  setTimeout(()=>{goTo(step);const c=$(o.deck);if(c){c.style.transition='none';c.style.transform=`translateX(${step*w*.5}px)`;c.style.opacity='0';void c.offsetWidth;
   c.style.transition='transform .22s ease-out,opacity .22s ease-out';c.style.transform='';c.style.opacity=''}setTimeout(()=>{busy=false},230)},160)}
 v.addEventListener('touchstart',e=>{card=e.target.closest&&e.target.closest('#'+o.deck);
  if(!card||busy||e.touches.length!==1||e.target.closest('input,select,textarea')){x0=null;return}
  x0=e.touches[0].clientX;y0=e.touches[0].clientY;drag=false;dx=0;t0=Date.now()},{passive:true});
 v.addEventListener('touchmove',e=>{if(x0==null)return;const mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0;
  if(!drag){if(Math.abs(mx)>12&&Math.abs(mx)>Math.abs(my)*1.2)drag=true;else{if(Math.abs(my)>12)x0=null;return}}
  e.preventDefault();dx=mx;const ok=canGo(dx<0?1:-1);
  card.style.transition='none';card.style.transform=`translateX(${ok?dx:dx/4}px)`;card.style.opacity=String(ok?1-Math.min(.45,Math.abs(dx)/((innerWidth||400)*1.4)):1)},{passive:false});
 const end=()=>{if(x0==null)return;x0=null;if(!drag)return;drag=false;
  const step=dx<0?1:-1,fast=Math.abs(dx)/Math.max(1,Date.now()-t0)>.45&&Math.abs(dx)>40;
  if((Math.abs(dx)>(innerWidth||400)*.2||fast)&&canGo(step))go(step);else back()};
 v.addEventListener('touchend',end);
 v.addEventListener('touchcancel',()=>{if(x0==null)return;x0=null;drag=false;back()});
 /* a mouse drag on the card works too */
 let mx0=null;v.addEventListener('pointerdown',e=>{mx0=e.pointerType==='mouse'&&e.target.closest('#'+o.deck)&&!e.target.closest('button,a,summary')?[e.clientX,e.clientY]:null});
 v.addEventListener('pointerup',e=>{if(!mx0)return;const ddx=e.clientX-mx0[0],ddy=e.clientY-mx0[1];mx0=null;if(Math.abs(ddx)>50&&Math.abs(ddx)>Math.abs(ddy)*1.4)goTo(ddx<0?1:-1)});
}
mkDeck('feed',{view:'v-feed',deck:'fdeck',nav:'fnav',cur:'fcur'});
if(R.fin&&$('v-fin'))mkDeck('fin',{view:'v-fin',deck:'ndeck',nav:'nnav',cur:'ncur'});
/* Story card extras: how long ago the story was added, and a clear label for the
   one-small-source flag (it used to borrow the "Small" text-size label). */
const istDay=dt=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(dt)}catch(e){return dt.toISOString().slice(0,10)}};
function agoText(s){const lang=st.lang||'en';let rtf;try{rtf=new Intl.RelativeTimeFormat(lang==='en'?'en':lang+'-IN',{numeric:'always'})}catch(e){rtf=new Intl.RelativeTimeFormat('en',{numeric:'always'})}
 const now=Date.now();
 if(s.at){const t0=Date.parse(s.at);if(!isNaN(t0)){const m=Math.max(0,Math.round((now-t0)/60000));
  if(m<60)return rtf.format(-Math.max(1,m),'minute');const h=Math.round(m/60);if(h<24)return rtf.format(-h,'hour');return rtf.format(-Math.round(h/24),'day')}}
 return ''}
function stampCards(){document.querySelectorAll('.card').forEach(c=>{const b=c.querySelector('[data-save]'),m=c.querySelector('.cmeta');if(!b||!m)return;
  const s=byId(b.dataset.save);if(!s)return;const txt=agoText(s);let el=m.querySelector('.ago');
  if(!txt){el?.remove();return}if(!el){el=document.createElement('span');el.className='ago';m.appendChild(el)}if(el.textContent!==txt)el.textContent=txt});
}
let stampQ=false;
new MutationObserver(()=>{if(stampQ)return;stampQ=true;Promise.resolve().then(()=>{stampQ=false;stampCards()})}).observe(document.body,{childList:true,subtree:true});
setInterval(stampCards,60000);

{const sp=document.getElementById('splash');if(sp){const hide=()=>{sp.classList.add('out');setTimeout(()=>sp.remove(),400)};
 setTimeout(hide,Math.max(300,1200-(performance.now?performance.now():0)));sp.addEventListener('click',hide)}}
