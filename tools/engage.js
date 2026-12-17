/* @@ENGAGE-JS@@ reading add-on. Runs inside the page's main block, just before start().
   Adds: story teasers in lists, an unread dot, a reading meter and "pick up where you left off"
   in the feed, and at the end of every story an "Up next" preview, quick reactions and
   "More from" the same state. Everything stays on this device. */
const XT={
 en:{up:'Up next',nextB:'Read next story',more:'More from {g}',caught:"You've read every story in this list.",keep:'Keep reading in the feed',rq:'How did this one land?',lol:'Funny',wow:'Wild',meh:'Meh',resume:'Pick up where you left off',unread:'{n} unread'},
 hi:{up:'आगे',nextB:'अगली ख़बर पढ़ें',more:'{g} की और ख़बरें',caught:'आपने इस सूची की हर ख़बर पढ़ ली है।',keep:'फ़ीड में पढ़ते रहें',rq:'यह ख़बर कैसी लगी?',lol:'मज़ेदार',wow:'ग़ज़ब',meh:'ठीक-ठाक',resume:'जहाँ छोड़ा था, वहीं से पढ़ें',unread:'{n} बिना पढ़ी'},
 bn:{up:'এরপর',nextB:'পরের খবর পড়ুন',more:'{g}: আরও খবর',caught:'এই তালিকার সব খবর আপনি পড়ে ফেলেছেন।',keep:'ফিডে পড়তে থাকুন',rq:'এই খবরটা কেমন লাগল?',lol:'মজার',wow:'দারুণ',meh:'চলনসই',resume:'যেখানে থেমেছিলেন সেখান থেকে পড়ুন',unread:'{n}টি না-পড়া'},
 mr:{up:'पुढे',nextB:'पुढची बातमी वाचा',more:'{g}: आणखी बातम्या',caught:'या यादीतली प्रत्येक बातमी तुम्ही वाचली आहे.',keep:'फीडमध्ये वाचत राहा',rq:'ही बातमी कशी वाटली?',lol:'मजेशीर',wow:'भन्नाट',meh:'ठीकठाक',resume:'जिथे थांबलात तिथून पुढे वाचा',unread:'{n} न वाचलेल्या'},
 ta:{up:'அடுத்து',nextB:'அடுத்த செய்தியைப் படியுங்கள்',more:'{g}: மேலும் செய்திகள்',caught:'இந்தப் பட்டியலில் உள்ள எல்லா செய்திகளையும் படித்துவிட்டீர்கள்.',keep:'ஃபீடில் தொடர்ந்து படியுங்கள்',rq:'இந்தச் செய்தி எப்படி இருந்தது?',lol:'வேடிக்கை',wow:'அசத்தல்',meh:'பரவாயில்லை',resume:'விட்ட இடத்திலிருந்து தொடருங்கள்',unread:'{n} படிக்காதவை'},
 gu:{up:'હવે પછી',nextB:'આગલા સમાચાર વાંચો',more:'{g}: વધુ સમાચાર',caught:'આ યાદીના બધા સમાચાર તમે વાંચી લીધા છે.',keep:'ફીડમાં વાંચતા રહો',rq:'આ સમાચાર કેવા લાગ્યા?',lol:'મજેદાર',wow:'ગજબ',meh:'ઠીક છે',resume:'જ્યાં અટક્યા હતા ત્યાંથી વાંચો',unread:'{n} વાંચ્યા વગરના'},
 kn:{up:'ಮುಂದಿನದು',nextB:'ಮುಂದಿನ ಸುದ್ದಿ ಓದಿ',more:'{g}: ಇನ್ನಷ್ಟು ಸುದ್ದಿಗಳು',caught:'ಈ ಪಟ್ಟಿಯ ಎಲ್ಲ ಸುದ್ದಿಗಳನ್ನು ನೀವು ಓದಿದ್ದೀರಿ.',keep:'ಫೀಡ್‌ನಲ್ಲಿ ಓದುತ್ತಿರಿ',rq:'ಈ ಸುದ್ದಿ ಹೇಗಿತ್ತು?',lol:'ತಮಾಷೆ',wow:'ಅದ್ಭುತ',meh:'ಪರವಾಗಿಲ್ಲ',resume:'ನಿಲ್ಲಿಸಿದ ಕಡೆಯಿಂದ ಮುಂದುವರಿಸಿ',unread:'{n} ಓದದವು'},
 ml:{up:'അടുത്തത്',nextB:'അടുത്ത വാർത്ത വായിക്കൂ',more:'{g}: കൂടുതൽ വാർത്തകൾ',caught:'ഈ പട്ടികയിലെ എല്ലാ വാർത്തകളും നിങ്ങൾ വായിച്ചു.',keep:'ഫീഡിൽ വായന തുടരൂ',rq:'ഈ വാർത്ത എങ്ങനെ തോന്നി?',lol:'രസകരം',wow:'അമ്പരപ്പ്',meh:'കൊള്ളാം',resume:'നിർത്തിയിടത്തുനിന്ന് തുടരൂ',unread:'{n} വായിക്കാത്തവ'},
 or:{up:'ପରବର୍ତ୍ତୀ',nextB:'ପରବର୍ତ୍ତୀ ଖବର ପଢ଼ନ୍ତୁ',more:'{g}: ଆହୁରି ଖବର',caught:'ଏହି ତାଲିକାର ସବୁ ଖବର ଆପଣ ପଢ଼ିସାରିଛନ୍ତି।',keep:'ଫିଡ୍‌ରେ ପଢ଼ିବା ଜାରି ରଖନ୍ତୁ',rq:'ଏହି ଖବର କେମିତି ଲାଗିଲା?',lol:'ମଜାଦାର',wow:'ଚମତ୍କାର',meh:'ଠିକ୍ ଅଛି',resume:'ଯେଉଁଠି ଛାଡ଼ିଥିଲେ ସେଠୁ ପଢ଼ନ୍ତୁ',unread:'{n}ଟି ପଢ଼ାଯାଇନାହିଁ'},
 pa:{up:'ਅੱਗੇ',nextB:'ਅਗਲੀ ਖ਼ਬਰ ਪੜ੍ਹੋ',more:'{g}: ਹੋਰ ਖ਼ਬਰਾਂ',caught:'ਤੁਸੀਂ ਇਸ ਸੂਚੀ ਦੀਆਂ ਸਾਰੀਆਂ ਖ਼ਬਰਾਂ ਪੜ੍ਹ ਲਈਆਂ ਹਨ।',keep:'ਫ਼ੀਡ ਵਿੱਚ ਪੜ੍ਹਦੇ ਰਹੋ',rq:'ਇਹ ਖ਼ਬਰ ਕਿਵੇਂ ਲੱਗੀ?',lol:'ਮਜ਼ੇਦਾਰ',wow:'ਕਮਾਲ',meh:'ਠੀਕ-ਠਾਕ',resume:'ਜਿੱਥੇ ਛੱਡਿਆ ਸੀ ਉੱਥੋਂ ਪੜ੍ਹੋ',unread:'{n} ਅਣਪੜ੍ਹੀਆਂ'},
 as:{up:'ইয়াৰ পিছত',nextB:'পিছৰ খবৰটো পঢ়ক',more:'{g}: আৰু খবৰ',caught:'এই তালিকাৰ সকলো খবৰ আপুনি পঢ়ি শেষ কৰিলে।',keep:'ফিডত পঢ়ি থাকক',rq:'এই খবৰটো কেনে লাগিল?',lol:'ৰসাল',wow:'আচৰিত',meh:'চলিব',resume:"য'ত এৰিছিল তাৰ পৰা পঢ়ক",unread:'{n}টা পঢ়া হোৱা নাই'}
};
/* the mark-as-read button says "Read" in every language */
for(const l in T)if(T[l]&&T[l].done)T[l].got=T[l].done;
const xt=()=>Object.assign({},XT.en,XT[st.lang]||{});
const RX=[['lol','😂'],['wow','🤯'],['meh','🙄']];
const teaser=s=>{const k=String(tx(s).k||'').trim();const m=k.match(/^.+?[.!?।॥](\s|$)/);const f=(m?m[0]:k).trim();return f.length>140?f.slice(0,137).replace(/\s+\S*$/,'')+'…':f};
const byDate=(a,b)=>(b.d||'').localeCompare(a.d||'')||IDX.get(a.id)-IDX.get(b.id);
/* add a teaser line and an unread dot to every story row in a container */
function xRows(root){if(!root)return;root.querySelectorAll('button.row[data-open],button.row[data-xrel]').forEach(b=>{const s=byId(b.dataset.open||b.dataset.xrel);if(!s||b.querySelector('.tz'))return;
 const h=b.querySelector('h3');if(!h)return;const p=document.createElement('span');p.className='tz';p.textContent=teaser(s);h.after(p);
 if(!st.read[s.id]){const d=document.createElement('span');d.className='unr';d.setAttribute('aria-hidden','true');h.prepend(d)}})}
/* meter + resume button for a list */
function xProg(root,list){if(!root||!list.length)return;const head=root.querySelector('.vh');if(!head)return;const T_=t(),X=xt();
 const r=list.filter(s=>st.read[s.id]).length,n=list.length,nx=list.find(s=>!st.read[s.id]);
 const box=document.createElement('div');
 box.innerHTML=`<div class="prog xprog"><span>${esc(fmt(T_.read,{r,n}))}</span><span class="meter" aria-hidden="true"><i style="width:${r/n*100}%"></i></span></div>${nx&&r>0?`<button class="btn wide xresume" data-xresume="${nx.id}">${arrow('r')}<span>${esc(X.resume)}:</span> <b>${esc(tx(nx).h)}</b></button>`:''}`;
 head.after(...box.childNodes)}
const _rFeed=R.feed,_rTea=R.tea,_rStates=R.states,_rToday=R.today,_rMe=R.me;
R.feed=function(){_rFeed();const v=listFor('feed');xProg($('v-feed'),v);xRows($('v-feed'))};
R.tea=function(){_rTea();xProg($('v-tea'),listFor('tea'));xRows($('v-tea'))};
R.states=function(){_rStates();if(st.state){const v=S.filter(s=>s.g===st.state).sort(byDate);xProg($('v-states'),v)}xRows($('v-states'))};
R.today=function(){_rToday();const e=$('v-today').querySelector('.box.end');if(e&&(dayDone()||todayRead()===TODAY.length)&&!e.querySelector('[data-xfeed]')){const b=document.createElement('button');b.className='btn pri wide';b.style.marginTop='12px';b.dataset.xfeed='1';b.textContent=xt().keep;e.append(b)}};
R.me=function(){_rMe();xRows($('v-me'))};
/* next story for the sheet: the next unread one after this, then any unread one in the list */
function xNextId(){if(!sheet)return null;const L_=sheet.list,i=L_.indexOf(sheet.id);
 for(let j=i+1;j<L_.length;j++)if(!st.read[L_[j]])return L_[j];
 for(let j=0;j<i;j++)if(!st.read[L_[j]])return L_[j];
 return null}
const _rSheet=renderSheet;
renderSheet=function(){_rSheet();if(!sheet)return;const T_=t(),X=xt(),s=byId(sheet.id);if(!s)return;
 st.rx=st.rx||{};const my=st.rx[s.id];
 const nid=xNextId(),n=nid&&byId(nid);
 const rel=S.filter(x=>x.g===s.g&&x.id!==s.id&&x.id!==nid).sort((a,b)=>(!!st.read[a.id]-!!st.read[b.id])||byDate(a,b)).slice(0,3);
 const html=`<section class="xrx" aria-label="${esc(X.rq)}"><p>${esc(X.rq)}</p><div class="opts">${RX.map(([k,e])=>`<button data-xrx="${k}" aria-pressed="${my===k}"><span aria-hidden="true">${e}</span>${esc(X[k])}</button>`).join('')}</div></section>
 ${n?`<section class="xnext" aria-label="${esc(X.up)}"><p class="kick2">${esc(X.up)}</p><div class="peek">${caricature(n.c,'',n.id,n.s)}<div><span class="w">${esc(tx(n).w)}</span><h3>${esc(tx(n).h)}</h3>${chilis(n.l)}<p class="tz">${esc(teaser(n))}</p></div></div><button class="btn pri wide" data-xnext="${n.id}">${esc(X.nextB)} ${arrow('r')}</button></section>`
 :`<section class="xnext xdone"><p class="kick2">${esc(X.caught)}</p><p class="sub">${esc(T_.upd)}</p>${st.tab!=='feed'?`<button class="btn pri wide" data-xfeed="1">${esc(X.keep)}</button>`:''}</section>`}
 ${rel.length?`<section class="xrel"><h2>${esc(fmt(X.more,{g:gName(s.g)}))}</h2><div class="list">${rel.map(row).join('').replace(/data-open=/g,'data-xrel=')}</div></section>`:''}`;
 const c=$('scard');if(c)c.insertAdjacentHTML('afterend',html);
 xRows($('sheetIn'))};
function xGo(id){if(!sheet||!byId(id))return;if(!sheet.list.includes(id))sheet.list=[...sheet.list.slice(0,sheet.list.indexOf(sheet.id)+1),id,...sheet.list.slice(sheet.list.indexOf(sheet.id)+1)];
 dir=1;sheet.id=id;st.read[id]=true;renderSheet();save();$('sheetIn').scrollTop=0;$('sheet-close')?.focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.xnext){xGo(d.xnext);return}
 if(d.xrel){xGo(d.xrel);return}
 if(d.xrx&&sheet){st.rx=st.rx||{};const id=sheet.id;st.rx[id]=st.rx[id]===d.xrx?undefined:d.xrx;if(!st.rx[id])delete st.rx[id];const y=$('sheetIn').scrollTop;renderSheet();$('sheetIn').scrollTop=y;save();$('sheetIn').querySelector(`[data-xrx="${d.xrx}"]`)?.focus({preventScroll:true});return}
 if(d.xfeed){if(sheet)closeSheet();st.sec='all';st.favOnly=false;goTab('feed');return}
 if(d.xresume){const tab=st.tab;const v=tab==='tea'?listFor('tea'):tab==='states'&&st.state?S.filter(s=>s.g===st.state).sort(byDate):listFor('feed');openSheet(d.xresume,v.map(s=>s.id));return}
});
/* @@ENGAGE-END@@ */
