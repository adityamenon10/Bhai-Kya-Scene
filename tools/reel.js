/* @@REEL-JS@@ Shorts-style reading add-on. Runs inside the page's main block, just before
   start(), after the reading and accounts add-ons. Stories open full screen, one at a time:
   swipe left for the next story and right for the one before, with the card following the
   finger. From Today the run goes on into the Feed for readers who are logged in. */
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
const reelList=()=>(typeof authed==='function'&&!authed())?TODAY.slice():TODAY.concat(FEED.map(s=>s.id));
const reelOpen=id=>{if(!byId(id))return;openSheet(id,reelList())};
const reelRM=()=>document.documentElement.classList.contains('rm')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const _reelToday=renderToday;
renderToday=function(){_reelToday.apply(this,arguments);
 const deck=$('deck');if(!deck||!TODAY.length)return;
 if(!$('reel-go')){const id=TODAY[Math.min(st.idx||0,TODAY.length-1)];
  deck.insertAdjacentHTML('beforebegin',`<button type="button" class="btn pri wide reelgo" id="reel-go" data-reel="${esc(id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>${esc(rt().start)}</button>`)}
 const h=document.querySelector('#v-today .swipeh');if(h)h.textContent=rt().hint};
if(typeof R==='object'&&R)R.today=renderToday;
const _reelSheet=renderSheet;
renderSheet=function(){_reelSheet.apply(this,arguments);
 if(!sheet||sheet.list.length<2)return;let seen=false;try{seen=!!localStorage.getItem(RHKEY)}catch(e){}
 if(!seen)$('sheetIn').insertAdjacentHTML('beforeend',`<p class="reelhint" id="reelhint">${esc(rt().hint)}</p>`)};
let rpx=null,rpy=null;
document.addEventListener('pointerdown',e=>{rpx=e.clientX;rpy=e.clientY},true);
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-reel]');if(b){e.preventDefault();reelOpen(b.dataset.reel);return}
 const d=e.target.closest('#deck');
 if(d&&!e.target.closest('button,a,summary,input,select,label')&&!(rpx!=null&&Math.hypot(e.clientX-rpx,e.clientY-rpy)>10)){
  const id=TODAY[Math.min(st.idx||0,TODAY.length-1)];if(id)reelOpen(id)}
});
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
