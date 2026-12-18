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
const reelList=()=>(typeof authed==='function'&&!authed())?TODAY.slice():[...new Set(TODAY.concat(FEED.map(s=>s.id)))];
const reelOpen=id=>{if(!byId(id))return;openSheet(id,reelList())};
const reelRM=()=>document.documentElement.classList.contains('rm')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const _reelSheet=renderSheet;
renderSheet=function(){_reelSheet.apply(this,arguments);
 if(!sheet||sheet.list.length<2)return;let seen=false;try{seen=!!localStorage.getItem(RHKEY)}catch(e){}
 if(!seen)$('sheetIn').insertAdjacentHTML('beforeend',`<p class="reelhint" id="reelhint">${esc(rt().hint)}</p>`)};
/* @@LANG-FILES@@ Translations live in lang/<code>.json (tools/split_lang.py writes them on every build)
   and load only when someone picks that language, which keeps the page small. Until a language's
   file arrives, and offline before it was ever loaded, stories show in English. */
(function(){
 if(typeof LANGV!=='object'||!LANGV)return;
 const got={};let busy='',tries=0;
 function want(){const l=st.lang;if(!l||l==='en'||got[l]||busy===l||!LANGV[l]||typeof fetch!=='function')return;
  busy=l;fetch('lang/'+l+'.json?v='+LANGV[l]).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
   .then(j=>{got[l]=true;busy='';tries=0;for(const s of S){const x=j[s.id];if(x)(s.t||(s.t={}))[l]=x}if(st.lang===l)all()})
   .catch(()=>{busy='';if(++tries<5)setTimeout(want,4000*tries)})}
 const _all=all;all=function(){const r=_all.apply(this,arguments);want();return r};
})();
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
 let opened=false;   /* each time the app opens, the swipe starts at the newest story (Aditya, 18 Dec) */
 function cur(){const v=ids();if(!v.length)return null;if(!opened){opened=true;st[o.cur]={}}const m=curMap();let id=m[key()];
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
/* Newest first everywhere (Aditya, 18 Dec): the day's new stories lead Feed and Tea too, not only
   Today, and Finance keeps every story it has, newest first (the weekly clear-out keeps it short). */
{const newest=(a,b)=>(b.d||'').localeCompare(a.d||'')||IDX.get(a.id)-IDX.get(b.id);
 FEED.splice(0,FEED.length,...S.filter(s=>s.s!=='fin').sort(newest));
 FINL.splice(0,FINL.length,...S.filter(s=>s.s==='fin').sort(newest))}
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
/* @@SAVED-TAB@@ The States tab is gone. In its place a Saved tab lists the stories the reader
   saved, newest first; tapping one opens it full screen and swipes through the saved ones.
   The Me tab no longer lists saved stories or favourite states. Saved asks readers to log
   in, as States did. Stories still carry their g (state) field; nothing shows it as a tab. */
{const SVT={en:{tSaved:'Saved',svSub:'Stories you saved to read again'},
 hi:{tSaved:'सेव',svSub:'दोबारा पढ़ने के लिए सेव की गई ख़बरें'},
 bn:{tSaved:'সেভ',svSub:'আবার পড়ার জন্য সেভ করা খবর'},
 mr:{tSaved:'सेव्ह',svSub:'पुन्हा वाचण्यासाठी सेव्ह केलेल्या बातम्या'},
 ta:{tSaved:'சேமித்தவை',svSub:'மீண்டும் படிக்க நீங்கள் சேமித்த கதைகள்'},
 gu:{tSaved:'સેવ',svSub:'ફરી વાંચવા માટે સેવ કરેલી વાતો'},
 kn:{tSaved:'ಉಳಿಸಿದ್ದು',svSub:'ಮತ್ತೆ ಓದಲು ನೀವು ಉಳಿಸಿದ ಸುದ್ದಿಗಳು'},
 ml:{tSaved:'സേവ്',svSub:'വീണ്ടും വായിക്കാൻ സേവ് ചെയ്ത കഥകൾ'},
 or:{tSaved:'ସେଭ୍',svSub:'ପୁଣି ପଢ଼ିବା ପାଇଁ ସେଭ୍ କରିଥିବା କାହାଣୀ'},
 pa:{tSaved:'ਸੇਵ',svSub:'ਦੁਬਾਰਾ ਪੜ੍ਹਨ ਲਈ ਸੇਵ ਕੀਤੀਆਂ ਖ਼ਬਰਾਂ'},
 as:{tSaved:'ছেভ',svSub:'আকৌ পঢ়িবলৈ ছেভ কৰা কাহিনী'}};
 for(const l in SVT)if(T[l])Object.assign(T[l],SVT[l]);
 const GP={en:"Today's stories are free. Make a free account to open the Feed, Tea, Finance and your saved stories.",
 hi:'आज की ख़बरें मुफ़्त हैं। फ़ीड, टी, फ़ाइनेंस और सेव की गई ख़बरें खोलने के लिए मुफ़्त अकाउंट बनाएँ।',
 bn:'আজকের খবর ফ্রি। ফিড, টি, ফিনান্স আর সেভ করা খবর খুলতে একটা ফ্রি অ্যাকাউন্ট খুলুন।',
 mr:'आजच्या बातम्या मोफत आहेत. फीड, टी, फायनान्स आणि सेव्ह केलेल्या बातम्या उघडण्यासाठी मोफत खाते तयार करा.',
 ta:'இன்றைய செய்திகள் இலவசம். ஃபீட், டீ, நிதி, சேமித்த கதைகளைத் திறக்க இலவசக் கணக்கு தொடங்குங்கள்.',
 gu:'આજના સમાચાર મફત છે. ફીડ, ટી, ફાઇનાન્સ અને સેવ કરેલી વાતો ખોલવા મફત એકાઉન્ટ બનાવો.',
 kn:'ಇಂದಿನ ಸುದ್ದಿಗಳು ಉಚಿತ. ಫೀಡ್, ಟೀ, ಹಣಕಾಸು ಮತ್ತು ಉಳಿಸಿದ ಸುದ್ದಿಗಳನ್ನು ತೆರೆಯಲು ಉಚಿತ ಖಾತೆ ಮಾಡಿ.',
 ml:'ഇന്നത്തെ വാർത്തകൾ സൗജന്യമാണ്. ഫീഡ്, ടീ, ഫിനാൻസ്, സേവ് ചെയ്ത കഥകൾ എന്നിവ തുറക്കാൻ സൗജന്യ അക്കൗണ്ട് ഉണ്ടാക്കൂ.',
 or:'ଆଜିର ଖବର ମାଗଣା। ଫିଡ୍, ଟି, ଫାଇନାନ୍ସ ଓ ସେଭ୍ କରିଥିବା କାହାଣୀ ଖୋଲିବାକୁ ଏକ ମାଗଣା ଆକାଉଣ୍ଟ ତିଆରି କରନ୍ତୁ।',
 pa:'ਅੱਜ ਦੀਆਂ ਖ਼ਬਰਾਂ ਮੁਫ਼ਤ ਹਨ। ਫ਼ੀਡ, ਟੀ, ਫਾਇਨੈਂਸ ਅਤੇ ਸੇਵ ਕੀਤੀਆਂ ਖ਼ਬਰਾਂ ਖੋਲ੍ਹਣ ਲਈ ਮੁਫ਼ਤ ਖਾਤਾ ਬਣਾਓ।',
 as:'আজিৰ খবৰ বিনামূলীয়া। ফিড, টি, ফাইনেন্স আৰু ছেভ কৰা কাহিনী খুলিবলৈ এটা বিনামূলীয়া একাউণ্ট খোলক।'};
 if(typeof AT!=='undefined')for(const l in GP)if(AT[l])AT[l].gateP=GP[l];
 ico.saved='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 4h14v24l-7-5-7 5z" class="tbg"/><path d="M9 4h14v24l-7-5-7 5z" class="ink" stroke-width="2.4" stroke-linejoin="round"/><circle cx="16" cy="12" r="2.6" class="pinkf"/></svg>';
 const si=TABS.indexOf('states');if(si>=0)TABS.splice(si,1,'saved');else if(!TABS.includes('saved'))TABS.splice(TABS.indexOf('me'),0,'saved');
 if(typeof GATED!=='undefined'){const gi=GATED.indexOf('states');if(gi>=0)GATED.splice(gi,1,'saved');else if(!GATED.includes('saved'))GATED.push('saved')}
 if(!$('v-saved')){const sec=document.createElement('section');sec.className='view';sec.id='v-saved';sec.hidden=true;$('v-me').before(sec)}
 if($('v-states'))$('v-states').hidden=true;
 const savedList=()=>S.filter(s=>st.saved[s.id]).sort((a,b)=>(b.d||'').localeCompare(a.d||'')||IDX.get(a.id)-IDX.get(b.id));
 R.saved=function(){const T_=t(),v=savedList();
  $('v-saved').innerHTML=`<div class="vh"><div><h1>${esc(T_.savedH)}</h1><p class="sub">${esc(v.length?fmt(T_.stories,{n:v.length}):T_.svSub)}</p></div></div>
  <div class="list">${v.length?v.map(row).join(''):`<p class="empty">${esc(T_.savedNone)}</p>`}</div>`;
  if(typeof xRows==='function')xRows($('v-saved'))};
 document.addEventListener('click',e=>{if(st.tab!=='saved')return;const b=e.target.closest&&e.target.closest('button[data-open]');
  if(!b||!$('v-saved').contains(b))return;e.stopImmediatePropagation();openSheet(b.dataset.open,savedList().map(s=>s.id))},true);
 const _rMeSv=R.me;R.me=function(){_rMeSv();const T_=t();
  $('v-me').querySelectorAll('section.sec').forEach(sec=>{const h=sec.querySelector('h2');if(h&&(h.textContent===T_.savedH||h.textContent===T_.favH))sec.remove()})};
 if(st.tab==='states'){st.tab='saved';if(typeof authed==='function'&&!authed())st.tab='today'}
}
/* @@READ-ALOUD@@ A speaker button beside Save on every story card reads the whole story
   (headline, story and the rest of it) aloud in the reader's language. Where a recording of the
   story exists (audio/<lang>/<id>.mp3, listed in audio/index.json, made by tools/voice.py with free
   open-source voices) it plays that, so it sounds the same on every phone and plays with the iPhone's
   silent switch on. Otherwise it falls back to the phone's own voice. Tap it again to stop. It stops
   by itself when another story or tab is shown. */
{const SP=window.speechSynthesis;
 const RA={en:{say:'Listen',stop:'Stop listening',none:"Your phone doesn't have a voice for English.",fail:"This recording couldn't play just now. Please try again."},
 hi:{say:'सुनें',stop:'सुनना बंद करें',none:'आपके फ़ोन में हिंदी की आवाज़ नहीं है।'},
 bn:{say:'শুনুন',stop:'শোনা বন্ধ করুন',none:'আপনার ফোনে বাংলার কোনো ভয়েস নেই।'},
 mr:{say:'ऐका',stop:'ऐकणे थांबवा',none:'तुमच्या फोनमध्ये मराठीचा आवाज नाही.'},
 ta:{say:'கேளுங்கள்',stop:'கேட்பதை நிறுத்து',none:'உங்கள் போனில் தமிழ்க் குரல் இல்லை.'},
 gu:{say:'સાંભળો',stop:'સાંભળવાનું બંધ કરો',none:'તમારા ફોનમાં ગુજરાતી અવાજ નથી.'},
 kn:{say:'ಕೇಳಿ',stop:'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ',none:'ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ.'},
 ml:{say:'കേൾക്കൂ',stop:'കേൾക്കുന്നത് നിർത്തൂ',none:'നിങ്ങളുടെ ഫോണിൽ മലയാളം ശബ്ദമില്ല.'},
 or:{say:'ଶୁଣନ୍ତୁ',stop:'ଶୁଣିବା ବନ୍ଦ କରନ୍ତୁ',none:'ଆପଣଙ୍କ ଫୋନରେ ଓଡ଼ିଆ ସ୍ୱର ନାହିଁ।'},
 pa:{say:'ਸੁਣੋ',stop:'ਸੁਣਨਾ ਬੰਦ ਕਰੋ',none:'ਤੁਹਾਡੇ ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਦੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ।'},
 as:{say:'শুনক',stop:'শুনা বন্ধ কৰক',none:'আপোনাৰ ফোনত অসমীয়া মাত নাই।'}};
 const ra=()=>Object.assign({},RA.en,RA[st.lang]||{});
 const ICO_SAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
 const ICO_STOP='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
 let cur=null;   /* id of the story being read */
 /* recordings that exist, by language */
 const LN={en:'English',hi:'Hindi',bn:'Bengali',mr:'Marathi',ta:'Tamil',gu:'Gujarati',kn:'Kannada',ml:'Malayalam',or:'Odia',pa:'Punjabi',as:'Assamese'};
 let AUD={},PK={},audState='loading';   /* PK: recordings kept several to a file (lang -> id -> [file,start,length]) */
 /* The list is read again when the language changes, when the app comes back on screen and every
    5 minutes, so an app left open for hours still finds new recordings and drops deleted ones. */
 let idxAt=0,idxBusy=false,idxTry=0;
 function loadIdx(){if(typeof fetch!=='function'){audState='failed (no fetch)';return}if(idxBusy)return;idxBusy=true;idxAt=Date.now();
  const ac=typeof AbortController==='function'?new AbortController():null,lim=setTimeout(()=>{try{ac&&ac.abort()}catch(e){}idxBusy=false},15000);
  idxTry++;(idxTry%2?fetch('audio/index.json?t='+Date.now(),ac?{cache:'no-store',signal:ac.signal}:{cache:'no-store'}):fetch('audio/index.json')).then(r=>{clearTimeout(lim);if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
  .then(j=>{const pk=j._packs||{},A={},P={};for(const l in j)if(l!=='_packs')A[l]=new Set(j[l]);
   for(const l in pk){P[l]=pk[l];A[l]=new Set([...(A[l]||[]),...Object.keys(pk[l])])}AUD=A;PK=P;audState='ok';idxBusy=false;addBtns()})
  .catch(e=>{clearTimeout(lim);idxBusy=false;if(audState!=='ok'){audState='failed ('+((e&&e.message)||e)+')';setTimeout(loadIdx,8000)}})}
 loadIdx();setInterval(()=>{if(!document.hidden)loadIdx()},300000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-idxAt>30000)loadIdx()});
 document.addEventListener('change',e=>{if(e.target&&e.target.id==='lang'){stop();loadIdx()}});
 const hasRec=(lang,id)=>!!(AUD[lang]&&AUD[lang].has(id));
 /* A small label shows, while a story is read, whether the recording or the phone's voice is
    playing, and why the phone's voice was used. "Recorded voice" appears only once the player
    reports that the recording is actually playing. */
 const DIAG=false;let dg=null;
 function diag(t,ok){if(!DIAG)return;if(!dg){dg=document.createElement('div');dg.id='ra-diag';
   dg.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;max-width:92vw;padding:7px 12px;border-radius:999px;font:600 13px/1.3 system-ui,sans-serif;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.25);pointer-events:none;text-align:center';document.body.appendChild(dg)}
  if(!t){dg.hidden=true;return}dg.hidden=false;dg.textContent=t;dg.style.background=ok===true?'#137a3a':ok===false?'#b3261e':'#444'}
 let player=null,tok=0,how='';const RECS=new Map(),LOADING=new Map();
 const INL=(window.BKS_AUD_INLINE)||{};   /* recordings built into the page itself (preview only) */
 /* A recording is fetched ahead of the tap and kept as a data: address, so the tap plays it at
    once (iPhones only let a tap start sound) and it plays inside the claude.ai preview frame, which
    allows only data: and blob: media. On the real site it plays the same way. */
 const PACKS=new Map();function packBlob(f){if(PACKS.has(f))return PACKS.get(f);
  const pr=fetch('audio/'+f).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.blob()});pr.catch(()=>PACKS.delete(f));
  PACKS.set(f,pr);if(PACKS.size>4)PACKS.delete(PACKS.keys().next().value);return pr}
 function loadRec(lang,id){const k=lang+'/'+id;if(INL[k])return Promise.resolve(INL[k]);if(RECS.has(k))return Promise.resolve(RECS.get(k));
  if(LOADING.has(k))return LOADING.get(k);
  if(typeof fetch!=='function')return Promise.reject(new Error('no fetch'));
  const pe=PK[lang]&&PK[lang][id];
  const pr=(pe?packBlob(pe[0]).then(b=>b.slice(pe[1],pe[1]+pe[2],'audio/mpeg')):fetch('audio/'+k+'.mp3').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.blob()}))
   .then(b=>new Promise((ok,no)=>{if(typeof FileReader!=='function'){ok(URL.createObjectURL(b));return}
    const fr=new FileReader();fr.onload=()=>ok(String(fr.result).replace(/^data:[^;,]*/,'data:audio/mpeg'));fr.onerror=()=>no(new Error('read failed'));fr.readAsDataURL(b)}))
   .then(u=>{if(RECS.size>=30){const o=RECS.keys().next().value;RECS.delete(o)}RECS.set(k,u);LOADING.delete(k);return u},e=>{LOADING.delete(k);throw e});
  LOADING.set(k,pr);return pr}
 const recNow=(lang,id)=>INL[lang+'/'+id]||RECS.get(lang+'/'+id)||null;
 /* On the site itself the recording plays from its own address. Only the claude.ai preview frame,
    which allows data: and blob: sound alone, needs the copies fetched ahead. */
 const DIRECT=/(^|\.)github\.io$/.test(location.hostname)||/bhaikyascene/.test(location.hostname);
 let pf=false;function prefetch(){if(pf||DIRECT)return;pf=true;setTimeout(()=>{pf=false;const lang=st.lang||'en';
  const ids=[...document.querySelectorAll('[data-say]')].map(b=>b.dataset.say).filter(id=>hasRec(lang,id)&&!recNow(lang,id)).slice(0,6);
  ids.reduce((p,id)=>p.then(()=>loadRec(lang,id).catch(()=>{})),Promise.resolve())},400)}
 function mkPlayer(){if(player)return;player=new Audio();player.setAttribute('playsinline','');player.preload='auto';
  player.addEventListener('playing',()=>{if(cur&&how==='rec')diag('Recorded voice',true)})}
 function playRec(id,lang){mkPlayer();const t=++tok;how='rec';try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  const fail=why=>{if(t!==tok||cur!==id)return;RECS.delete(lang+'/'+id);stop();diag('Recording failed: '+why,false);toast(ra().fail);loadIdx()};   /* no phone voice (Aditya, 17 Dec): say so and check the list again */
  const go=u=>{player.onended=()=>{if(t===tok&&cur===id)stop()};
   player.onerror=()=>fail('the player could not play the file'+(player.error?' (code '+player.error.code+')':''));player.src=u;const p2=player.play();
   if(p2&&p2.catch)p2.catch(e=>{if(e&&e.name==='AbortError')return;fail('the player refused to start ('+((e&&e.name)||e)+')')})};
  player.onended=null;player.onerror=null;
  const k=lang+'/'+id;
  if(!INL[k]&&!(PK[lang]&&PK[lang][id])&&DIRECT){let tried=false;const url='audio/'+k+'.mp3';
   const bad=why=>{if(t!==tok||cur!==id)return;if(tried){fail(why);return}tried=true;   /* one more try through a downloaded copy */
    fetch(url,{cache:'reload'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.blob()}).then(b=>{if(t!==tok||cur!==id)return;
     player.onerror=()=>fail('the player could not play the downloaded file');player.src=URL.createObjectURL(b);const p3=player.play();
     if(p3&&p3.catch)p3.catch(e=>{if(e&&e.name==='AbortError')return;fail('the player refused to start ('+((e&&e.name)||e)+')')})}).catch(e=>fail('the file did not load ('+((e&&e.message)||e)+')'))};
   player.onended=()=>{if(t===tok&&cur===id)stop()};player.onerror=()=>bad('the player could not play the file'+(player.error?' (code '+player.error.code+')':''));
   diag('Starting recording…');player.src=url;const p1=player.play();if(p1&&p1.catch)p1.catch(e=>{if(e&&e.name==='AbortError')return;bad('the player refused to start ('+((e&&e.name)||e)+')')});return}
  const u=recNow(lang,id);if(u){diag('Starting recording…');go(u);return}
  /* not loaded yet: unlock the player inside the tap with a silent clip, then play once it arrives */
  diag('Loading recording…');player.src=SILENT;let pr=player.play();if(pr&&pr.catch)pr.catch(()=>{});
  loadRec(lang,id).then(u=>{if(t!==tok||cur!==id)return;go(u)}).catch(e=>fail('the file did not load ('+((e&&e.message)||e)+')'))}
 /* the phone's own voice: the best one it has for the language, Premium, Enhanced or neural first */
 const vScore=v=>{const n=(v.name||'')+' '+(v.voiceURI||'');let s=0;
  if(/premium/i.test(n))s+=40;else if(/enhanced|neural|natural/i.test(n))s+=30;else if(/google/i.test(n))s+=15;
  if(/compact|eloquence|novelty|bad news|bells|bubbles|cellos|jester|organ|trinoids|whisper|zarvox|albert|bahh|boing|wobble|superstar|grandma|grandpa|rocko|shelley|sandy|flo|reed|eddy/i.test(n))s-=50;
  if(v.localService)s+=5;return s};
 const voiceFor=lang=>{const vs=(SP.getVoices()||[]).map(v=>({v,l:(v.lang||'').replace('_','-').toLowerCase()}));if(!vs.length)return undefined;
  const pick=pre=>vs.filter(x=>x.l.startsWith(pre)).sort((a,b)=>vScore(b.v)-vScore(a.v))[0];
  let best;if(lang==='en'){const i=pick('en-gb'),o=pick('en');best=i&&(!o||vScore(i.v)>=vScore(o.v)-10)?i:o}else best=pick(lang);   /* UK English first */
  return best?best.v:null};
 let keep=null;const SILENT=(()=>{const n=4000,b=new Uint8Array(44+n),dv=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
  w(0,'RIFF');dv.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,8000,true);dv.setUint32(28,8000,true);dv.setUint16(32,1,true);dv.setUint16(34,8,true);w(36,'data');dv.setUint32(40,n,true);b.fill(128,44);
  let s='';b.forEach(x=>s+=String.fromCharCode(x));return 'data:audio/wav;base64,'+btoa(s)})();
 function unmute(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{if(!keep){keep=new Audio(SILENT);keep.loop=true;keep.setAttribute('playsinline','');keep.volume=.01}const pr=keep.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
 function quiet(){try{if(keep)keep.pause()}catch(e){}}
 function stop(){cur=null;tok++;how='';diag('');try{if(player){player.pause();player.removeAttribute('src');player.load()}}catch(e){}
  quiet();try{if(SP&&(SP.speaking||SP.pending))SP.cancel()}catch(e){}paint()}   /* iPhones drop a speak() that comes right after an idle cancel() */
 const end=x=>/[.!?।॥…]["'”’)]*$/.test(x)?x:x+'.';
 function speak(id,why){const s=byId(id);if(!s)return;const lang=st.lang||'en';how='tts';diag(why||'Phone voice',false);
  if(!SP){toast(ra().none);return}const v=voiceFor(lang);if(v===null){toast(ra().none);return}
  const p=tx(s),parts=[p.h,p.k,p.m].filter(Boolean).map(x=>end(x.trim()));cur=id;unmute();paint();
  /* headline, story and the rest, read straight on, with no extra pauses */
  const one=i=>{if(cur!==id)return;if(i>=parts.length){cur=null;how='';diag('');quiet();paint();return}
   const u=new SpeechSynthesisUtterance(parts[i]);u.lang=v&&v.lang?v.lang:(lang==='en'?'en-GB':lang+'-IN');if(v)u.voice=v;u.rate=1;u.pitch=1;u.volume=1;
   let done=false;const next=()=>{if(done)return;done=true;one(i+1)};
   u.onend=next;u.onerror=e=>{if(e&&(e.error==='interrupted'||e.error==='canceled'))return;next()};SP.speak(u);try{SP.resume()}catch(e){}};
  one(0)}
 function say(id){if(!byId(id))return;const was=SP&&(SP.speaking||SP.pending);stop();const lang=st.lang||'en';
  if(hasRec(lang,id)||audState!=='ok'){cur=id;paint();playRec(id,lang);if(audState!=='ok')loadIdx();return}
  return;   /* no recording: nothing to play (the phone voice is no longer used) */
  const why='Phone voice: '+(audState!=='ok'?'the list of recordings '+(audState==='loading'?'has not loaded yet':audState):'no recording of this story in '+(LN[lang]||lang)+' yet');
  if(was)setTimeout(()=>speak(id,why),150);else speak(id,why)}   /* straight from the tap when nothing was playing, as iPhones want */
 function paint(){const R_=ra();document.querySelectorAll('[data-say]').forEach(b=>{const on=b.dataset.say===cur;
  if(b.getAttribute('aria-pressed')!==String(on)){b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on);b.innerHTML=on?ICO_STOP:ICO_SAY;b.setAttribute('aria-label',on?R_.stop:R_.say)}})}
 function addBtns(){document.querySelectorAll('.card .acts').forEach(a=>{const sv=a.querySelector('[data-save]');if(!sv)return;
   const ex=a.querySelector('[data-say]'),ok=audState!=='ok'||hasRec(st.lang||'en',sv.dataset.save);   /* until the list of recordings has loaded, every story gets the button and the tap tries its file */   /* a listen button only where a recording exists: no phone voice (Aditya, 17 Dec) */
   if(ex&&!ok){if(cur===ex.dataset.say)stop();ex.remove();return}if(ex||!ok)return;
   const b=document.createElement('button');b.className='btn icon';b.dataset.say=sv.dataset.save;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',ra().say);b.innerHTML=ICO_SAY;sv.before(b)});
  if(cur&&!document.querySelector(`[data-say="${cur}"]`)){const sh=$('sheet');if(!(sh&&!sh.hidden&&sheet&&sheet.id===cur))stop()}
  paint();prefetch()}
 let q=false;new MutationObserver(()=>{if(q)return;q=true;Promise.resolve().then(()=>{q=false;addBtns()})}).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-say]');if(!b)return;e.stopImmediatePropagation();
  if(cur===b.dataset.say)stop();else say(b.dataset.say)},true);
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tab],[data-close],#avbtn');if(b&&cur)stop()},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&cur)stop()});
 if(SP&&SP.addEventListener)SP.addEventListener('voiceschanged',()=>{});
 addBtns();
}

/* @@SHARE-LINK@@ Sharing a story sends a link to that story in the app
   (https://bhaikyascene.github.io/#story-<id>), never the news source, and opening such a link
   opens the story. It sits here, in the tools, so each day's new edition keeps it. */
{const SHARE_BASE='https://bhaikyascene.github.io/';
 document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-share]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  const s=byId(b.dataset.share);if(!s)return;const T_=t(),p=tx(s),url=SHARE_BASE+'#story-'+encodeURIComponent(s.id),txt=p.h+' · Bhai Kya Scene';
  try{if(navigator.share){await navigator.share({title:p.h,text:txt,url});return}}catch(err){if(err&&err.name==='AbortError')return}
  try{await navigator.clipboard.writeText(txt+'\n'+url);toast(T_.copied)}catch(err){toast(T_.copyFail)}},true);
 function openShared(){const m=/^#story-([\w-]+)$/.exec(location.hash||'');if(!m)return;const id=decodeURIComponent(m[1]);
  try{history.replaceState(null,'',location.pathname+location.search)}catch(err){}
  if(byId(id))openSheet(id,[id])}
 window.addEventListener('hashchange',openShared);setTimeout(openShared,0)}

/* @@APP-VERSION@@ A small line at the bottom of the Me tab says which version of the app is
   running, so a phone stuck on an old saved copy is easy to spot. When a new version's service
   worker takes over while the app is open, the app reloads once so the new version shows at once. */
{const APPV='Read aloud v6';
 const _rMeV=R.me;R.me=function(){_rMeV();const m=$('v-me');if(m&&!m.querySelector('.appv')){const p=document.createElement('p');p.className='appv';
  p.style.cssText='text-align:center;opacity:.45;font-size:12px;margin:18px 0 8px';p.textContent=APPV;m.appendChild(p)}};
 try{if('serviceWorker' in navigator&&navigator.serviceWorker.controller){let done=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(done)return;done=true;if(!document.querySelector('[data-say].on'))location.reload()})}}catch(e){}}
