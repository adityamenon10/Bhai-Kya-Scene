/* @@AUTH-JS@@ accounts add-on. Runs inside the page's main block, just before start(),
   after the reading add-on. Adds sign up and log in (email, or Google), keeps the Today tab
   open to everyone and asks for an account before Feed, Tea and States. Once logged in,
   streak, read and saved stories, followed states, quiz answers and settings sync to the
   reader's account. With no Firebase settings it runs as a preview: pretend accounts that
   stay on this device. */
const AUTH_CFG=/*@@AUTH-CONFIG@@*/null/*@@AUTH-CONFIG-END@@*/;
const FB='https://www.gstatic.com/firebasejs/13.5.1/';
const GATED=['feed','tea','fin','states'];
const AT={
 en:{gateH:'Log in to keep reading',gateP:"Today's stories are free. Make a free account to open the Feed, Tea and States.",upH:'Make your free account',inH:'Welcome back',up:'Sign up',in:'Log in',name:'Your name',email:'Email',pass:'Password',hint:'At least 8 characters',go:'Continue with Google',or:'or',forgot:'Forgot password?',resetOk:'If that email has an account, a reset link is on its way.',notNow:'Not now',why:'Your account keeps your streak, saved stories and settings in sync on every phone.',pol:'Privacy policy',synced:'Your streak, saved stories and settings stay in sync on every phone you log in on.',verify:"We've sent you an email to confirm your address.",out:'Log out',del:'Delete account',delQ:"Delete your account and everything saved in it? You can't undo this.",delYes:'Yes, delete it',cancel:'Cancel',relog:'For safety, log out and log in again, then delete your account.',gone:'Your account is deleted.',hi:'Welcome, {n}',bye:"You've logged out.",guest:'Not logged in',wait:'One moment…',eInuse:'That email already has an account. Try logging in.',eBad:"That email or password doesn't match.",eWeak:'Use at least 8 characters for your password.',eMail:"That email doesn't look right.",eName:'Add your name.',eMany:'Too many tries. Wait a few minutes and try again.',eNet:"You're offline. Connect and try again.",ePop:"Google sign-in didn't open here. Use email, or open the site in your browser.",eDom:"Google sign-in isn't switched on for this site yet.",eOther:'Something went wrong. Try again.',prev:'Preview: these accounts are pretend and stay on this device until the account service is connected.',lock:'Log in to open'},
 hi:{gateH:'आगे पढ़ने के लिए लॉग इन करें',gateP:'आज की ख़बरें मुफ़्त हैं। फ़ीड, टी और राज्य खोलने के लिए मुफ़्त अकाउंट बनाएँ।',upH:'अपना मुफ़्त अकाउंट बनाएँ',inH:'फिर से स्वागत है',up:'साइन अप',in:'लॉग इन',name:'आपका नाम',email:'ईमेल',pass:'पासवर्ड',hint:'कम से कम 8 अक्षर',go:'Google से जारी रखें',or:'या',forgot:'पासवर्ड भूल गए?',resetOk:'अगर इस ईमेल का अकाउंट है, तो रीसेट लिंक भेज दिया गया है।',notNow:'अभी नहीं',why:'आपका अकाउंट आपकी स्ट्रीक, सेव की गई ख़बरें और सेटिंग हर फ़ोन पर एक जैसी रखता है।',pol:'प्राइवेसी पॉलिसी',synced:'जिस भी फ़ोन पर आप लॉग इन करें, आपकी स्ट्रीक, सेव की गई ख़बरें और सेटिंग वहाँ मिलेंगी।',verify:'आपका ईमेल पक्का करने के लिए हमने एक ईमेल भेजा है।',out:'लॉग आउट',del:'अकाउंट हटाएँ',delQ:'अपना अकाउंट और उसमें सेव सब कुछ हटाएँ? यह वापस नहीं होगा।',delYes:'हाँ, हटाएँ',cancel:'रद्द करें',relog:'सुरक्षा के लिए लॉग आउट करके फिर लॉग इन करें, फिर अकाउंट हटाएँ।',gone:'आपका अकाउंट हटा दिया गया है।',hi:'स्वागत है, {n}',bye:'आप लॉग आउट हो गए हैं।',guest:'लॉग इन नहीं',wait:'एक पल…',eInuse:'इस ईमेल का अकाउंट पहले से है। लॉग इन करके देखें।',eBad:'ईमेल या पासवर्ड मेल नहीं खाता।',eWeak:'पासवर्ड में कम से कम 8 अक्षर रखें।',eMail:'यह ईमेल सही नहीं लग रहा।',eName:'अपना नाम लिखें।',eMany:'बहुत बार कोशिश हुई। कुछ मिनट रुककर फिर कोशिश करें।',eNet:'आप ऑफ़लाइन हैं। इंटरनेट जोड़कर फिर कोशिश करें।',ePop:'यहाँ Google साइन-इन नहीं खुला। ईमेल से करें, या साइट ब्राउज़र में खोलें।',eDom:'इस साइट के लिए Google साइन-इन अभी चालू नहीं है।',eOther:'कुछ गड़बड़ हुई। फिर कोशिश करें।',prev:'प्रीव्यू: ये अकाउंट असली नहीं हैं और सर्विस जुड़ने तक इसी डिवाइस पर रहते हैं।',lock:'खोलने के लिए लॉग इन करें'},
 bn:{gateH:'আরও পড়তে লগ ইন করুন',gateP:'আজকের খবর ফ্রি। ফিড, টি আর রাজ্য খুলতে একটা ফ্রি অ্যাকাউন্ট খুলুন।',upH:'আপনার ফ্রি অ্যাকাউন্ট খুলুন',inH:'আবার স্বাগতম',up:'সাইন আপ',in:'লগ ইন',name:'আপনার নাম',email:'ইমেল',pass:'পাসওয়ার্ড',hint:'অন্তত ৮টি অক্ষর',go:'Google দিয়ে চালিয়ে যান',or:'অথবা',forgot:'পাসওয়ার্ড ভুলে গেছেন?',resetOk:'এই ইমেলে অ্যাকাউন্ট থাকলে রিসেট লিংক পাঠানো হয়েছে।',notNow:'এখন নয়',why:'অ্যাকাউন্ট থাকলে আপনার স্ট্রিক, সেভ করা খবর আর সেটিং সব ফোনে এক থাকে।',pol:'প্রাইভেসি পলিসি',synced:'যে ফোনেই লগ ইন করুন, আপনার স্ট্রিক, সেভ করা খবর আর সেটিং সেখানে পাবেন।',verify:'আপনার ইমেল নিশ্চিত করতে আমরা একটা ইমেল পাঠিয়েছি।',out:'লগ আউট',del:'অ্যাকাউন্ট মুছুন',delQ:'অ্যাকাউন্ট আর তাতে সেভ করা সব মুছবেন? এটা ফেরানো যাবে না।',delYes:'হ্যাঁ, মুছুন',cancel:'বাতিল',relog:'নিরাপত্তার জন্য লগ আউট করে আবার লগ ইন করুন, তারপর অ্যাকাউন্ট মুছুন।',gone:'আপনার অ্যাকাউন্ট মুছে ফেলা হয়েছে।',hi:'স্বাগতম, {n}',bye:'আপনি লগ আউট করেছেন।',guest:'লগ ইন করা নেই',wait:'এক মুহূর্ত…',eInuse:'এই ইমেলে আগেই অ্যাকাউন্ট আছে। লগ ইন করে দেখুন।',eBad:'ইমেল বা পাসওয়ার্ড মিলছে না।',eWeak:'পাসওয়ার্ডে অন্তত ৮টি অক্ষর দিন।',eMail:'ইমেলটা ঠিক মনে হচ্ছে না।',eName:'আপনার নাম লিখুন।',eMany:'অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট পরে আবার চেষ্টা করুন।',eNet:'আপনি অফলাইনে। ইন্টারনেট চালু করে আবার চেষ্টা করুন।',ePop:'এখানে Google সাইন-ইন খুলল না। ইমেল ব্যবহার করুন, বা সাইটটা ব্রাউজারে খুলুন।',eDom:'এই সাইটে Google সাইন-ইন এখনও চালু হয়নি।',eOther:'কিছু একটা গোলমাল হয়েছে। আবার চেষ্টা করুন।',prev:'প্রিভিউ: এই অ্যাকাউন্টগুলো আসল নয়, সার্ভিস যুক্ত না হওয়া পর্যন্ত এই ডিভাইসেই থাকে।',lock:'খুলতে লগ ইন করুন'},
 mr:{gateH:'पुढे वाचण्यासाठी लॉग इन करा',gateP:'आजच्या बातम्या मोफत आहेत. फीड, टी आणि राज्ये उघडण्यासाठी मोफत खाते तयार करा.',upH:'तुमचे मोफत खाते तयार करा',inH:'पुन्हा स्वागत आहे',up:'साइन अप',in:'लॉग इन',name:'तुमचे नाव',email:'ईमेल',pass:'पासवर्ड',hint:'किमान 8 अक्षरे',go:'Google ने पुढे चला',or:'किंवा',forgot:'पासवर्ड विसरलात?',resetOk:'या ईमेलचे खाते असल्यास रीसेट लिंक पाठवली आहे.',notNow:'आत्ता नको',why:'खात्यामुळे तुमची स्ट्रीक, सेव्ह केलेल्या बातम्या आणि सेटिंग्ज प्रत्येक फोनवर सारख्या राहतात.',pol:'प्रायव्हसी पॉलिसी',synced:'ज्या फोनवर लॉग इन कराल तिथे तुमची स्ट्रीक, सेव्ह केलेल्या बातम्या आणि सेटिंग्ज मिळतील.',verify:'तुमचा ईमेल पक्का करण्यासाठी आम्ही एक ईमेल पाठवला आहे.',out:'लॉग आउट',del:'खाते हटवा',delQ:'तुमचे खाते आणि त्यात सेव्ह केलेले सगळे हटवायचे? हे परत आणता येणार नाही.',delYes:'हो, हटवा',cancel:'रद्द करा',relog:'सुरक्षेसाठी लॉग आउट करून पुन्हा लॉग इन करा, मग खाते हटवा.',gone:'तुमचे खाते हटवले आहे.',hi:'स्वागत आहे, {n}',bye:'तुम्ही लॉग आउट झालात.',guest:'लॉग इन केलेले नाही',wait:'एक क्षण…',eInuse:'या ईमेलचे खाते आधीच आहे. लॉग इन करून पाहा.',eBad:'ईमेल किंवा पासवर्ड जुळत नाही.',eWeak:'पासवर्डमध्ये किमान 8 अक्षरे ठेवा.',eMail:'हा ईमेल बरोबर वाटत नाही.',eName:'तुमचे नाव लिहा.',eMany:'खूप वेळा प्रयत्न झाले. काही मिनिटांनी पुन्हा प्रयत्न करा.',eNet:'तुम्ही ऑफलाइन आहात. इंटरनेट जोडून पुन्हा प्रयत्न करा.',ePop:'इथे Google साइन-इन उघडले नाही. ईमेल वापरा, किंवा साइट ब्राउझरमध्ये उघडा.',eDom:'या साइटसाठी Google साइन-इन अजून सुरू नाही.',eOther:'काहीतरी चुकले. पुन्हा प्रयत्न करा.',prev:'प्रीव्ह्यू: ही खाती खरी नाहीत आणि सेवा जोडेपर्यंत याच डिव्हाइसवर राहतात.',lock:'उघडण्यासाठी लॉग इन करा'},
 ta:{gateH:'தொடர்ந்து படிக்க உள்நுழையுங்கள்',gateP:'இன்றைய செய்திகள் இலவசம். ஃபீட், டீ, மாநிலங்களைத் திறக்க இலவசக் கணக்கு தொடங்குங்கள்.',upH:'உங்கள் இலவசக் கணக்கைத் தொடங்குங்கள்',inH:'மீண்டும் வருக',up:'பதிவு செய்',in:'உள்நுழை',name:'உங்கள் பெயர்',email:'மின்னஞ்சல்',pass:'கடவுச்சொல்',hint:'குறைந்தது 8 எழுத்துகள்',go:'Google மூலம் தொடருங்கள்',or:'அல்லது',forgot:'கடவுச்சொல் மறந்ததா?',resetOk:'இந்த மின்னஞ்சலுக்குக் கணக்கு இருந்தால், மாற்றும் இணைப்பு அனுப்பப்பட்டது.',notNow:'இப்போது வேண்டாம்',why:'கணக்கு இருந்தால் உங்கள் ஸ்ட்ரீக், சேமித்த செய்திகள், அமைப்புகள் எல்லா போனிலும் ஒன்றாக இருக்கும்.',pol:'தனியுரிமைக் கொள்கை',synced:'எந்த போனில் உள்நுழைந்தாலும் உங்கள் ஸ்ட்ரீக், சேமித்த செய்திகள், அமைப்புகள் அங்கே இருக்கும்.',verify:'உங்கள் மின்னஞ்சலை உறுதிசெய்ய ஒரு மின்னஞ்சல் அனுப்பியுள்ளோம்.',out:'வெளியேறு',del:'கணக்கை நீக்கு',delQ:'உங்கள் கணக்கையும் அதில் சேமித்த அனைத்தையும் நீக்கவா? இதைத் திரும்பப் பெற முடியாது.',delYes:'ஆம், நீக்கு',cancel:'ரத்து',relog:'பாதுகாப்புக்காக வெளியேறி மீண்டும் உள்நுழைந்து, பிறகு கணக்கை நீக்குங்கள்.',gone:'உங்கள் கணக்கு நீக்கப்பட்டது.',hi:'வருக, {n}',bye:'நீங்கள் வெளியேறினீர்கள்.',guest:'உள்நுழையவில்லை',wait:'ஒரு நொடி…',eInuse:'இந்த மின்னஞ்சலுக்கு ஏற்கெனவே கணக்கு உள்ளது. உள்நுழைந்து பாருங்கள்.',eBad:'மின்னஞ்சல் அல்லது கடவுச்சொல் பொருந்தவில்லை.',eWeak:'கடவுச்சொல்லில் குறைந்தது 8 எழுத்துகள் வையுங்கள்.',eMail:'இந்த மின்னஞ்சல் சரியாகத் தெரியவில்லை.',eName:'உங்கள் பெயரைச் சேருங்கள்.',eMany:'பல முறை முயன்றுவிட்டீர்கள். சில நிமிடங்கள் கழித்து முயலுங்கள்.',eNet:'நீங்கள் ஆஃப்லைனில் உள்ளீர்கள். இணைத்து மீண்டும் முயலுங்கள்.',ePop:'இங்கே Google உள்நுழைவு திறக்கவில்லை. மின்னஞ்சல் பயன்படுத்துங்கள், அல்லது தளத்தை உலாவியில் திறங்கள்.',eDom:'இந்தத் தளத்துக்கு Google உள்நுழைவு இன்னும் இயக்கப்படவில்லை.',eOther:'ஏதோ தவறு நடந்தது. மீண்டும் முயலுங்கள்.',prev:'முன்னோட்டம்: இந்தக் கணக்குகள் உண்மையானவை அல்ல; சேவை இணையும் வரை இந்தச் சாதனத்திலேயே இருக்கும்.',lock:'திறக்க உள்நுழையுங்கள்'},
 gu:{gateH:'આગળ વાંચવા લૉગ ઇન કરો',gateP:'આજના સમાચાર મફત છે. ફીડ, ટી અને રાજ્યો ખોલવા મફત એકાઉન્ટ બનાવો.',upH:'તમારું મફત એકાઉન્ટ બનાવો',inH:'ફરી સ્વાગત છે',up:'સાઇન અપ',in:'લૉગ ઇન',name:'તમારું નામ',email:'ઇમેઇલ',pass:'પાસવર્ડ',hint:'ઓછામાં ઓછા 8 અક્ષર',go:'Google થી આગળ વધો',or:'અથવા',forgot:'પાસવર્ડ ભૂલી ગયા?',resetOk:'આ ઇમેઇલનું એકાઉન્ટ હોય તો રીસેટ લિંક મોકલી છે.',notNow:'હમણાં નહીં',why:'એકાઉન્ટથી તમારી સ્ટ્રીક, સેવ કરેલા સમાચાર અને સેટિંગ દરેક ફોન પર સરખાં રહે છે.',pol:'પ્રાઇવસી પોલિસી',synced:'જે ફોન પર લૉગ ઇન કરો ત્યાં તમારી સ્ટ્રીક, સેવ કરેલા સમાચાર અને સેટિંગ મળશે.',verify:'તમારો ઇમેઇલ પાકો કરવા અમે એક ઇમેઇલ મોકલ્યો છે.',out:'લૉગ આઉટ',del:'એકાઉન્ટ કાઢી નાખો',delQ:'તમારું એકાઉન્ટ અને તેમાં સેવ કરેલું બધું કાઢી નાખવું છે? આ પાછું નહીં આવે.',delYes:'હા, કાઢી નાખો',cancel:'રદ કરો',relog:'સલામતી માટે લૉગ આઉટ કરી ફરી લૉગ ઇન કરો, પછી એકાઉન્ટ કાઢી નાખો.',gone:'તમારું એકાઉન્ટ કાઢી નાખ્યું છે.',hi:'સ્વાગત છે, {n}',bye:'તમે લૉગ આઉટ થયા.',guest:'લૉગ ઇન નથી',wait:'એક પળ…',eInuse:'આ ઇમેઇલનું એકાઉન્ટ પહેલેથી છે. લૉગ ઇન કરી જુઓ.',eBad:'ઇમેઇલ કે પાસવર્ડ મળતો નથી.',eWeak:'પાસવર્ડમાં ઓછામાં ઓછા 8 અક્ષર રાખો.',eMail:'આ ઇમેઇલ બરાબર લાગતો નથી.',eName:'તમારું નામ લખો.',eMany:'ઘણી વાર પ્રયત્ન થયો. થોડી મિનિટ પછી ફરી પ્રયત્ન કરો.',eNet:'તમે ઑફલાઇન છો. ઇન્ટરનેટ જોડી ફરી પ્રયત્ન કરો.',ePop:'અહીં Google સાઇન-ઇન ખુલ્યું નહીં. ઇમેઇલ વાપરો, અથવા સાઇટ બ્રાઉઝરમાં ખોલો.',eDom:'આ સાઇટ માટે Google સાઇન-ઇન હજુ ચાલુ નથી.',eOther:'કંઈક ગડબડ થઈ. ફરી પ્રયત્ન કરો.',prev:'પ્રીવ્યૂ: આ એકાઉન્ટ સાચાં નથી અને સેવા જોડાય ત્યાં સુધી આ ડિવાઇસ પર જ રહે છે.',lock:'ખોલવા લૉગ ઇન કરો'},
 kn:{gateH:'ಮುಂದೆ ಓದಲು ಲಾಗ್ ಇನ್ ಮಾಡಿ',gateP:'ಇಂದಿನ ಸುದ್ದಿಗಳು ಉಚಿತ. ಫೀಡ್, ಟೀ ಮತ್ತು ರಾಜ್ಯಗಳನ್ನು ತೆರೆಯಲು ಉಚಿತ ಖಾತೆ ಮಾಡಿ.',upH:'ನಿಮ್ಮ ಉಚಿತ ಖಾತೆ ಮಾಡಿ',inH:'ಮತ್ತೆ ಸ್ವಾಗತ',up:'ಸೈನ್ ಅಪ್',in:'ಲಾಗ್ ಇನ್',name:'ನಿಮ್ಮ ಹೆಸರು',email:'ಇಮೇಲ್',pass:'ಪಾಸ್‌ವರ್ಡ್',hint:'ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು',go:'Google ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ',or:'ಅಥವಾ',forgot:'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?',resetOk:'ಈ ಇಮೇಲ್‌ಗೆ ಖಾತೆ ಇದ್ದರೆ, ರೀಸೆಟ್ ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗಿದೆ.',notNow:'ಈಗ ಬೇಡ',why:'ಖಾತೆಯಿಂದ ನಿಮ್ಮ ಸ್ಟ್ರೀಕ್, ಉಳಿಸಿದ ಸುದ್ದಿಗಳು ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಎಲ್ಲ ಫೋನ್‌ಗಳಲ್ಲೂ ಒಂದೇ ಇರುತ್ತವೆ.',pol:'ಗೌಪ್ಯತಾ ನೀತಿ',synced:'ಯಾವ ಫೋನ್‌ನಲ್ಲಿ ಲಾಗ್ ಇನ್ ಮಾಡಿದರೂ ನಿಮ್ಮ ಸ್ಟ್ರೀಕ್, ಉಳಿಸಿದ ಸುದ್ದಿಗಳು ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಅಲ್ಲಿರುತ್ತವೆ.',verify:'ನಿಮ್ಮ ಇಮೇಲ್ ಖಚಿತಪಡಿಸಲು ನಾವು ಒಂದು ಇಮೇಲ್ ಕಳುಹಿಸಿದ್ದೇವೆ.',out:'ಲಾಗ್ ಔಟ್',del:'ಖಾತೆ ಅಳಿಸಿ',delQ:'ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಅದರಲ್ಲಿ ಉಳಿಸಿದ ಎಲ್ಲವನ್ನೂ ಅಳಿಸಬೇಕೇ? ಇದನ್ನು ಹಿಂಪಡೆಯಲು ಆಗದು.',delYes:'ಹೌದು, ಅಳಿಸಿ',cancel:'ರದ್ದು',relog:'ಸುರಕ್ಷತೆಗಾಗಿ ಲಾಗ್ ಔಟ್ ಮಾಡಿ ಮತ್ತೆ ಲಾಗ್ ಇನ್ ಮಾಡಿ, ನಂತರ ಖಾತೆ ಅಳಿಸಿ.',gone:'ನಿಮ್ಮ ಖಾತೆ ಅಳಿಸಲಾಗಿದೆ.',hi:'ಸ್ವಾಗತ, {n}',bye:'ನೀವು ಲಾಗ್ ಔಟ್ ಆಗಿದ್ದೀರಿ.',guest:'ಲಾಗ್ ಇನ್ ಆಗಿಲ್ಲ',wait:'ಒಂದು ಕ್ಷಣ…',eInuse:'ಈ ಇಮೇಲ್‌ಗೆ ಈಗಾಗಲೇ ಖಾತೆ ಇದೆ. ಲಾಗ್ ಇನ್ ಮಾಡಿ ನೋಡಿ.',eBad:'ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದುತ್ತಿಲ್ಲ.',eWeak:'ಪಾಸ್‌ವರ್ಡ್‌ನಲ್ಲಿ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿರಲಿ.',eMail:'ಈ ಇಮೇಲ್ ಸರಿಯಾಗಿ ಕಾಣುತ್ತಿಲ್ಲ.',eName:'ನಿಮ್ಮ ಹೆಸರು ಸೇರಿಸಿ.',eMany:'ತುಂಬಾ ಬಾರಿ ಪ್ರಯತ್ನಿಸಿದ್ದೀರಿ. ಕೆಲವು ನಿಮಿಷ ಬಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',eNet:'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ಸಂಪರ್ಕಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',ePop:'ಇಲ್ಲಿ Google ಸೈನ್-ಇನ್ ತೆರೆಯಲಿಲ್ಲ. ಇಮೇಲ್ ಬಳಸಿ, ಅಥವಾ ಸೈಟ್ ಅನ್ನು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ.',eDom:'ಈ ಸೈಟ್‌ಗೆ Google ಸೈನ್-ಇನ್ ಇನ್ನೂ ಆನ್ ಆಗಿಲ್ಲ.',eOther:'ಏನೋ ತಪ್ಪಾಯಿತು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',prev:'ಪ್ರಿವ್ಯೂ: ಈ ಖಾತೆಗಳು ನಿಜವಲ್ಲ; ಸೇವೆ ಸಂಪರ್ಕವಾಗುವವರೆಗೆ ಈ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತವೆ.',lock:'ತೆರೆಯಲು ಲಾಗ್ ಇನ್ ಮಾಡಿ'},
 ml:{gateH:'തുടർന്ന് വായിക്കാൻ ലോഗിൻ ചെയ്യൂ',gateP:'ഇന്നത്തെ വാർത്തകൾ സൗജന്യമാണ്. ഫീഡ്, ടീ, സംസ്ഥാനങ്ങൾ തുറക്കാൻ സൗജന്യ അക്കൗണ്ട് ഉണ്ടാക്കൂ.',upH:'നിങ്ങളുടെ സൗജന്യ അക്കൗണ്ട് ഉണ്ടാക്കൂ',inH:'വീണ്ടും സ്വാഗതം',up:'സൈൻ അപ്പ്',in:'ലോഗിൻ',name:'നിങ്ങളുടെ പേര്',email:'ഇമെയിൽ',pass:'പാസ്‌വേഡ്',hint:'കുറഞ്ഞത് 8 അക്ഷരങ്ങൾ',go:'Google വഴി തുടരൂ',or:'അല്ലെങ്കിൽ',forgot:'പാസ്‌വേഡ് മറന്നോ?',resetOk:'ഈ ഇമെയിലിന് അക്കൗണ്ട് ഉണ്ടെങ്കിൽ റീസെറ്റ് ലിങ്ക് അയച്ചിട്ടുണ്ട്.',notNow:'ഇപ്പോൾ വേണ്ട',why:'അക്കൗണ്ട് ഉണ്ടെങ്കിൽ നിങ്ങളുടെ സ്ട്രീക്ക്, സേവ് ചെയ്ത വാർത്തകൾ, സെറ്റിംഗുകൾ എല്ലാ ഫോണിലും ഒരുപോലെയിരിക്കും.',pol:'സ്വകാര്യതാ നയം',synced:'ഏത് ഫോണിൽ ലോഗിൻ ചെയ്താലും നിങ്ങളുടെ സ്ട്രീക്ക്, സേവ് ചെയ്ത വാർത്തകൾ, സെറ്റിംഗുകൾ അവിടെ കാണാം.',verify:'നിങ്ങളുടെ ഇമെയിൽ ഉറപ്പാക്കാൻ ഞങ്ങൾ ഒരു ഇമെയിൽ അയച്ചിട്ടുണ്ട്.',out:'ലോഗ് ഔട്ട്',del:'അക്കൗണ്ട് ഡിലീറ്റ് ചെയ്യൂ',delQ:'നിങ്ങളുടെ അക്കൗണ്ടും അതിൽ സേവ് ചെയ്തതെല്ലാം ഡിലീറ്റ് ചെയ്യണോ? ഇത് തിരികെ കിട്ടില്ല.',delYes:'അതെ, ഡിലീറ്റ് ചെയ്യൂ',cancel:'റദ്ദാക്കൂ',relog:'സുരക്ഷയ്ക്കായി ലോഗ് ഔട്ട് ചെയ്ത് വീണ്ടും ലോഗിൻ ചെയ്യൂ, പിന്നെ അക്കൗണ്ട് ഡിലീറ്റ് ചെയ്യൂ.',gone:'നിങ്ങളുടെ അക്കൗണ്ട് ഡിലീറ്റ് ചെയ്തു.',hi:'സ്വാഗതം, {n}',bye:'നിങ്ങൾ ലോഗ് ഔട്ട് ചെയ്തു.',guest:'ലോഗിൻ ചെയ്തിട്ടില്ല',wait:'ഒരു നിമിഷം…',eInuse:'ഈ ഇമെയിലിന് ഇതിനകം അക്കൗണ്ട് ഉണ്ട്. ലോഗിൻ ചെയ്തു നോക്കൂ.',eBad:'ഇമെയിലോ പാസ്‌വേഡോ ശരിയാകുന്നില്ല.',eWeak:'പാസ്‌വേഡിൽ കുറഞ്ഞത് 8 അക്ഷരങ്ങൾ വേണം.',eMail:'ഈ ഇമെയിൽ ശരിയാണെന്ന് തോന്നുന്നില്ല.',eName:'നിങ്ങളുടെ പേര് ചേർക്കൂ.',eMany:'ഒരുപാട് തവണ ശ്രമിച്ചു. കുറച്ച് മിനിറ്റ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കൂ.',eNet:'നിങ്ങൾ ഓഫ്‌ലൈനാണ്. കണക്റ്റ് ചെയ്ത് വീണ്ടും ശ്രമിക്കൂ.',ePop:'ഇവിടെ Google സൈൻ-ഇൻ തുറന്നില്ല. ഇമെയിൽ ഉപയോഗിക്കൂ, അല്ലെങ്കിൽ സൈറ്റ് ബ്രൗസറിൽ തുറക്കൂ.',eDom:'ഈ സൈറ്റിന് Google സൈൻ-ഇൻ ഇതുവരെ ഓണാക്കിയിട്ടില്ല.',eOther:'എന്തോ പിശക് പറ്റി. വീണ്ടും ശ്രമിക്കൂ.',prev:'പ്രിവ്യൂ: ഈ അക്കൗണ്ടുകൾ യഥാർത്ഥമല്ല; സേവനം ബന്ധിപ്പിക്കുന്നതുവരെ ഈ ഉപകരണത്തിൽ മാത്രം.',lock:'തുറക്കാൻ ലോഗിൻ ചെയ്യൂ'},
 or:{gateH:'ଆଗକୁ ପଢ଼ିବା ପାଇଁ ଲଗ୍ ଇନ୍ କରନ୍ତୁ',gateP:'ଆଜିର ଖବର ମାଗଣା। ଫିଡ୍, ଟି ଓ ରାଜ୍ୟ ଖୋଲିବାକୁ ଏକ ମାଗଣା ଆକାଉଣ୍ଟ ତିଆରି କରନ୍ତୁ।',upH:'ଆପଣଙ୍କ ମାଗଣା ଆକାଉଣ୍ଟ ତିଆରି କରନ୍ତୁ',inH:'ପୁଣି ସ୍ୱାଗତ',up:'ସାଇନ୍ ଅପ୍',in:'ଲଗ୍ ଇନ୍',name:'ଆପଣଙ୍କ ନାମ',email:'ଇମେଲ୍',pass:'ପାସୱାର୍ଡ',hint:'ଅତି କମରେ 8ଟି ଅକ୍ଷର',go:'Google ସହ ଜାରି ରଖନ୍ତୁ',or:'କିମ୍ବା',forgot:'ପାସୱାର୍ଡ ଭୁଲିଗଲେ?',resetOk:'ଏହି ଇମେଲର ଆକାଉଣ୍ଟ ଥିଲେ ରିସେଟ୍ ଲିଙ୍କ ପଠାଯାଇଛି।',notNow:'ଏବେ ନୁହେଁ',why:'ଆକାଉଣ୍ଟ ଥିଲେ ଆପଣଙ୍କ ଷ୍ଟ୍ରିକ୍, ସେଭ୍ କରିଥିବା ଖବର ଓ ସେଟିଂ ସବୁ ଫୋନରେ ସମାନ ରହେ।',pol:'ଗୋପନୀୟତା ନୀତି',synced:'ଯେଉଁ ଫୋନରେ ଲଗ୍ ଇନ୍ କରିବେ, ସେଠାରେ ଆପଣଙ୍କ ଷ୍ଟ୍ରିକ୍, ସେଭ୍ କରିଥିବା ଖବର ଓ ସେଟିଂ ମିଳିବ।',verify:'ଆପଣଙ୍କ ଇମେଲ ନିଶ୍ଚିତ କରିବାକୁ ଆମେ ଏକ ଇମେଲ ପଠାଇଛୁ।',out:'ଲଗ୍ ଆଉଟ୍',del:'ଆକାଉଣ୍ଟ ଡିଲିଟ୍ କରନ୍ତୁ',delQ:'ଆପଣଙ୍କ ଆକାଉଣ୍ଟ ଓ ସେଥିରେ ସେଭ୍ ହୋଇଥିବା ସବୁକିଛି ଡିଲିଟ୍ କରିବେ? ଏହା ଫେରିବ ନାହିଁ।',delYes:'ହଁ, ଡିଲିଟ୍ କରନ୍ତୁ',cancel:'ବାତିଲ୍',relog:'ସୁରକ୍ଷା ପାଇଁ ଲଗ୍ ଆଉଟ୍ କରି ପୁଣି ଲଗ୍ ଇନ୍ କରନ୍ତୁ, ତା’ପରେ ଆକାଉଣ୍ଟ ଡିଲିଟ୍ କରନ୍ତୁ।',gone:'ଆପଣଙ୍କ ଆକାଉଣ୍ଟ ଡିଲିଟ୍ ହୋଇଗଲା।',hi:'ସ୍ୱାଗତ, {n}',bye:'ଆପଣ ଲଗ୍ ଆଉଟ୍ କଲେ।',guest:'ଲଗ୍ ଇନ୍ ହୋଇନାହିଁ',wait:'ଟିକିଏ ରୁହନ୍ତୁ…',eInuse:'ଏହି ଇମେଲର ଆକାଉଣ୍ଟ ଆଗରୁ ଅଛି। ଲଗ୍ ଇନ୍ କରି ଦେଖନ୍ତୁ।',eBad:'ଇମେଲ କିମ୍ବା ପାସୱାର୍ଡ ମେଳ ଖାଉନାହିଁ।',eWeak:'ପାସୱାର୍ଡରେ ଅତି କମରେ 8ଟି ଅକ୍ଷର ରଖନ୍ତୁ।',eMail:'ଏହି ଇମେଲ ଠିକ୍ ଲାଗୁନାହିଁ।',eName:'ଆପଣଙ୍କ ନାମ ଲେଖନ୍ତୁ।',eMany:'ବହୁତ ଥର ଚେଷ୍ଟା ହେଲା। କିଛି ମିନିଟ୍ ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',eNet:'ଆପଣ ଅଫଲାଇନରେ ଅଛନ୍ତି। ଇଣ୍ଟରନେଟ ଯୋଡ଼ି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',ePop:'ଏଠାରେ Google ସାଇନ୍-ଇନ୍ ଖୋଲିଲା ନାହିଁ। ଇମେଲ ବ୍ୟବହାର କରନ୍ତୁ, କିମ୍ବା ସାଇଟଟି ବ୍ରାଉଜରରେ ଖୋଲନ୍ତୁ।',eDom:'ଏହି ସାଇଟ ପାଇଁ Google ସାଇନ୍-ଇନ୍ ଏଯାଏଁ ଚାଲୁ ହୋଇନାହିଁ।',eOther:'କିଛି ଭୁଲ୍ ହେଲା। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',prev:'ପ୍ରିଭ୍ୟୁ: ଏହି ଆକାଉଣ୍ଟଗୁଡ଼ିକ ପ୍ରକୃତ ନୁହେଁ; ସେବା ଯୋଡ଼ାହେବା ଯାଏଁ ଏହି ଡିଭାଇସରେ ରହେ।',lock:'ଖୋଲିବାକୁ ଲଗ୍ ଇନ୍ କରନ୍ତୁ'},
 pa:{gateH:'ਅੱਗੇ ਪੜ੍ਹਨ ਲਈ ਲੌਗ ਇਨ ਕਰੋ',gateP:'ਅੱਜ ਦੀਆਂ ਖ਼ਬਰਾਂ ਮੁਫ਼ਤ ਹਨ। ਫ਼ੀਡ, ਟੀ ਅਤੇ ਰਾਜ ਖੋਲ੍ਹਣ ਲਈ ਮੁਫ਼ਤ ਖਾਤਾ ਬਣਾਓ।',upH:'ਆਪਣਾ ਮੁਫ਼ਤ ਖਾਤਾ ਬਣਾਓ',inH:'ਫਿਰ ਤੋਂ ਜੀ ਆਇਆਂ ਨੂੰ',up:'ਸਾਈਨ ਅੱਪ',in:'ਲੌਗ ਇਨ',name:'ਤੁਹਾਡਾ ਨਾਂ',email:'ਈਮੇਲ',pass:'ਪਾਸਵਰਡ',hint:'ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ',go:'Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ',or:'ਜਾਂ',forgot:'ਪਾਸਵਰਡ ਭੁੱਲ ਗਏ?',resetOk:'ਜੇ ਇਸ ਈਮੇਲ ਦਾ ਖਾਤਾ ਹੈ, ਤਾਂ ਰੀਸੈੱਟ ਲਿੰਕ ਭੇਜ ਦਿੱਤਾ ਹੈ।',notNow:'ਹੁਣ ਨਹੀਂ',why:'ਖਾਤੇ ਨਾਲ ਤੁਹਾਡੀ ਸਟ੍ਰੀਕ, ਸੇਵ ਕੀਤੀਆਂ ਖ਼ਬਰਾਂ ਅਤੇ ਸੈਟਿੰਗਾਂ ਹਰ ਫ਼ੋਨ ਉੱਤੇ ਇੱਕੋ ਜਿਹੀਆਂ ਰਹਿੰਦੀਆਂ ਹਨ।',pol:'ਪਰਾਈਵੇਸੀ ਨੀਤੀ',synced:'ਜਿਸ ਵੀ ਫ਼ੋਨ ਉੱਤੇ ਲੌਗ ਇਨ ਕਰੋ, ਤੁਹਾਡੀ ਸਟ੍ਰੀਕ, ਸੇਵ ਕੀਤੀਆਂ ਖ਼ਬਰਾਂ ਅਤੇ ਸੈਟਿੰਗਾਂ ਉੱਥੇ ਮਿਲਣਗੀਆਂ।',verify:'ਤੁਹਾਡੀ ਈਮੇਲ ਪੱਕੀ ਕਰਨ ਲਈ ਅਸੀਂ ਇੱਕ ਈਮੇਲ ਭੇਜੀ ਹੈ।',out:'ਲੌਗ ਆਊਟ',del:'ਖਾਤਾ ਮਿਟਾਓ',delQ:'ਆਪਣਾ ਖਾਤਾ ਅਤੇ ਉਸ ਵਿੱਚ ਸੇਵ ਸਭ ਕੁਝ ਮਿਟਾਉਣਾ ਹੈ? ਇਹ ਵਾਪਸ ਨਹੀਂ ਹੋਵੇਗਾ।',delYes:'ਹਾਂ, ਮਿਟਾਓ',cancel:'ਰੱਦ ਕਰੋ',relog:'ਸੁਰੱਖਿਆ ਲਈ ਲੌਗ ਆਊਟ ਕਰਕੇ ਫਿਰ ਲੌਗ ਇਨ ਕਰੋ, ਫਿਰ ਖਾਤਾ ਮਿਟਾਓ।',gone:'ਤੁਹਾਡਾ ਖਾਤਾ ਮਿਟਾ ਦਿੱਤਾ ਗਿਆ ਹੈ।',hi:'ਜੀ ਆਇਆਂ ਨੂੰ, {n}',bye:'ਤੁਸੀਂ ਲੌਗ ਆਊਟ ਹੋ ਗਏ ਹੋ।',guest:'ਲੌਗ ਇਨ ਨਹੀਂ',wait:'ਇੱਕ ਪਲ…',eInuse:'ਇਸ ਈਮੇਲ ਦਾ ਖਾਤਾ ਪਹਿਲਾਂ ਹੀ ਹੈ। ਲੌਗ ਇਨ ਕਰਕੇ ਵੇਖੋ।',eBad:'ਈਮੇਲ ਜਾਂ ਪਾਸਵਰਡ ਮੇਲ ਨਹੀਂ ਖਾਂਦਾ।',eWeak:'ਪਾਸਵਰਡ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ ਰੱਖੋ।',eMail:'ਇਹ ਈਮੇਲ ਠੀਕ ਨਹੀਂ ਲੱਗਦੀ।',eName:'ਆਪਣਾ ਨਾਂ ਲਿਖੋ।',eMany:'ਬਹੁਤ ਵਾਰ ਕੋਸ਼ਿਸ਼ ਹੋਈ। ਕੁਝ ਮਿੰਟ ਰੁਕ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',eNet:'ਤੁਸੀਂ ਔਫ਼ਲਾਈਨ ਹੋ। ਇੰਟਰਨੈੱਟ ਜੋੜ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',ePop:'ਇੱਥੇ Google ਸਾਈਨ-ਇਨ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਈਮੇਲ ਵਰਤੋ, ਜਾਂ ਸਾਈਟ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਖੋਲ੍ਹੋ।',eDom:'ਇਸ ਸਾਈਟ ਲਈ Google ਸਾਈਨ-ਇਨ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ।',eOther:'ਕੁਝ ਗੜਬੜ ਹੋ ਗਈ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',prev:'ਪ੍ਰੀਵਿਊ: ਇਹ ਖਾਤੇ ਅਸਲੀ ਨਹੀਂ; ਸੇਵਾ ਜੁੜਨ ਤੱਕ ਇਸੇ ਡਿਵਾਈਸ ਉੱਤੇ ਰਹਿੰਦੇ ਹਨ।',lock:'ਖੋਲ੍ਹਣ ਲਈ ਲੌਗ ਇਨ ਕਰੋ'},
 as:{gateH:'আগলৈ পঢ়িবলৈ লগ ইন কৰক',gateP:'আজিৰ খবৰ বিনামূলীয়া। ফিড, টি আৰু ৰাজ্য খুলিবলৈ এটা বিনামূলীয়া একাউণ্ট খোলক।',upH:'আপোনাৰ বিনামূলীয়া একাউণ্ট খোলক',inH:'পুনৰ স্বাগতম',up:'চাইন আপ',in:'লগ ইন',name:'আপোনাৰ নাম',email:'ইমেইল',pass:'পাছৱৰ্ড',hint:'অন্ততঃ ৮টা আখৰ',go:'Google ৰে আগবাঢ়ক',or:'বা',forgot:'পাছৱৰ্ড পাহৰিলে?',resetOk:'এই ইমেইলৰ একাউণ্ট থাকিলে ৰিছেট লিংক পঠিওৱা হৈছে।',notNow:'এতিয়া নহয়',why:'একাউণ্ট থাকিলে আপোনাৰ ষ্ট্ৰীক, ছেভ কৰা খবৰ আৰু ছেটিং সকলো ফোনত একে থাকে।',pol:'গোপনীয়তা নীতি',synced:'যিখন ফোনতে লগ ইন কৰক, আপোনাৰ ষ্ট্ৰীক, ছেভ কৰা খবৰ আৰু ছেটিং তাত পাব।',verify:'আপোনাৰ ইমেইল নিশ্চিত কৰিবলৈ আমি এটা ইমেইল পঠিয়াইছোঁ।',out:'লগ আউট',del:'একাউণ্ট মচক',delQ:'আপোনাৰ একাউণ্ট আৰু তাত ছেভ কৰা সকলো মচিব নেকি? এইটো ঘূৰাই পোৱা নাযায়।',delYes:'হয়, মচক',cancel:'বাতিল',relog:'সুৰক্ষাৰ বাবে লগ আউট কৰি পুনৰ লগ ইন কৰক, তাৰ পিছত একাউণ্ট মচক।',gone:'আপোনাৰ একাউণ্ট মচা হ’ল।',hi:'স্বাগতম, {n}',bye:'আপুনি লগ আউট কৰিলে।',guest:'লগ ইন কৰা নাই',wait:'এক মুহূৰ্ত…',eInuse:'এই ইমেইলৰ একাউণ্ট আগৰে পৰা আছে। লগ ইন কৰি চাওক।',eBad:'ইমেইল বা পাছৱৰ্ড মিলা নাই।',eWeak:'পাছৱৰ্ডত অন্ততঃ ৮টা আখৰ দিয়ক।',eMail:'এই ইমেইলটো শুদ্ধ যেন লগা নাই।',eName:'আপোনাৰ নাম লিখক।',eMany:'বহুবাৰ চেষ্টা কৰা হ’ল। কেইমিনিটমান পিছত আকৌ চেষ্টা কৰক।',eNet:'আপুনি অফলাইনত আছে। সংযোগ কৰি আকৌ চেষ্টা কৰক।',ePop:'ইয়াত Google চাইন-ইন নুখুলিল। ইমেইল ব্যৱহাৰ কৰক, বা চাইটটো ব্ৰাউজাৰত খোলক।',eDom:'এই চাইটৰ বাবে Google চাইন-ইন এতিয়াও চালু হোৱা নাই।',eOther:'কিবা ভুল হ’ল। আকৌ চেষ্টা কৰক।',prev:'প্ৰিভিউ: এই একাউণ্টবোৰ সঁচা নহয়; সেৱা সংযোগ নোহোৱালৈকে এই ডিভাইচতে থাকে।',lock:'খুলিবলৈ লগ ইন কৰক'}
};
const at=()=>Object.assign({},AT.en,AT[st.lang]||{});
const AKEY='bks-acct';
let acct=null;try{acct=JSON.parse(localStorage.getItem(AKEY)||'null')}catch(e){}
if(acct&&(typeof acct!=='object'||!acct.uid))acct=null;
const authed=()=>!!acct;
let au={open:false,mode:'up',pend:null,err:'',info:'',busy:false,delq:false,mmsg:''};
const avOf=uid=>{let h=0;for(const c of String(uid))h=(h*31+c.charCodeAt(0))>>>0;return h%AVS.length};
const profOf=a=>a?{name:a.name||String(a.email||'').split('@')[0]||'Reader',av:avOf(a.uid),via:a.via,uid:a.uid}:null;
function setAcct(u){acct=u?{uid:u.uid,email:u.email||'',name:u.name||'',via:u.via||'email',verified:!!u.verified}:null;
 try{acct?localStorage.setItem(AKEY,JSON.stringify(acct)):localStorage.removeItem(AKEY)}catch(e){}
 st.prof=profOf(acct)}

/* ---------- account service: Firebase, or a pretend one for the preview ---------- */
function fbBackend(c){
 let A=null,M=null,p=null;
 const load=()=>p||(p=Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-auth.js')]).then(([app,auth])=>{M=auth;A=auth.getAuth(app.initializeApp(c));return A}).catch(e=>{p=null;throw {code:'auth/network-request-failed'}}));
 const U=u=>u&&{uid:u.uid,email:u.email||'',name:u.displayName||'',via:(u.providerData||[]).some(x=>x.providerId==='google.com')?'Google':'email',verified:!!u.emailVerified};
 const url=uid=>'https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(c.projectId)+'/databases/(default)/documents/users/'+encodeURIComponent(uid);
 async function req(method,uid,body,keep){await load();const u=A.currentUser;if(!u||u.uid!==uid)throw {code:'auth/no-current-user'};
  const r=await fetch(url(uid),{method,headers:{Authorization:'Bearer '+await u.getIdToken(),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,keepalive:!!keep});
  if(r.status===404)return null;if(!r.ok)throw {code:'db/'+r.status};return method==='GET'?r.json():true}
 return {preview:false,load,
  watch(cb){load().then(()=>M.onAuthStateChanged(A,u=>cb(U(u)))).catch(()=>{})},
  async signUp(n,e,pw){await load();const r=await M.createUserWithEmailAndPassword(A,e,pw);try{await M.updateProfile(r.user,{displayName:n})}catch(x){}try{await M.sendEmailVerification(r.user)}catch(x){}return Object.assign(U(r.user),{name:n})},
  async logIn(e,pw){await load();return U((await M.signInWithEmailAndPassword(A,e,pw)).user)},
  /* the popup has to open straight from the tap, so this stays synchronous once the SDK is loaded */
  google(){if(!A)return load().then(()=>this.google());const g=new M.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});return M.signInWithPopup(A,g).then(r=>U(r.user))},
  async reset(e){await load();await M.sendPasswordResetEmail(A,e)},
  async logOut(){await load();await M.signOut(A)},
  async remove(){await load();await M.deleteUser(A.currentUser)},
  async get(uid){const d=await req('GET',uid);try{return d&&d.fields&&d.fields.data?JSON.parse(d.fields.data.stringValue):null}catch(x){return null}},
  put(uid,o,keep){return req('PATCH',uid,{fields:{data:{stringValue:JSON.stringify(o)},updated:{timestampValue:new Date().toISOString()}}},keep)},
  del(uid){return req('DELETE',uid)}};
}
function previewBackend(){
 const PK='bks-auth-preview';
 const db=()=>{try{const v=JSON.parse(localStorage.getItem(PK)||'null');if(v&&v.users)return v}catch(e){}return {users:{},docs:{},cur:null}};
 const put_=v=>{try{localStorage.setItem(PK,JSON.stringify(v))}catch(e){}};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const fail=code=>{throw {code}};
 const me=(v,uid)=>{const u=Object.values(v.users).find(x=>x.uid===uid);return u&&{uid:u.uid,email:u.email,name:u.name,via:u.via,verified:u.via==='Google'}};
 /* no passwords are kept in the preview: any password of 8 or more characters logs in */
 return {preview:true,load:()=>Promise.resolve(),
  watch(cb){const v=db();cb(v.cur?me(v,v.cur):null)},
  async signUp(n,e,pw){await wait(350);const v=db(),k=e.toLowerCase();if(v.users[k])fail('auth/email-already-in-use');const uid='p'+Date.now().toString(36);v.users[k]={uid,email:e,name:n,via:'email'};v.cur=uid;put_(v);return me(v,uid)},
  async logIn(e,pw){await wait(350);const v=db(),u=v.users[e.toLowerCase()];if(!u||u.via!=='email')fail('auth/invalid-credential');v.cur=u.uid;put_(v);return me(v,u.uid)},
  async google(){await wait(350);const v=db(),k='preview.google@example.com';if(!v.users[k])v.users[k]={uid:'pg1',email:k,name:'Preview reader',via:'Google'};v.cur='pg1';put_(v);return me(v,'pg1')},
  async reset(e){await wait(350)},
  async logOut(){const v=db();v.cur=null;put_(v)},
  async remove(){const v=db();for(const k in v.users)if(v.users[k].uid===v.cur)delete v.users[k];v.cur=null;put_(v)},
  async get(uid){await wait(150);const d=db().docs[uid];return d?JSON.parse(d):null},
  async put(uid,o){const v=db();v.docs[uid]=JSON.stringify(o);put_(v);return true},
  async del(uid){const v=db();delete v.docs[uid];put_(v);return true}};
}
const BE=AUTH_CFG&&AUTH_CFG.apiKey?fbBackend(AUTH_CFG):previewBackend();

/* ---------- sync: what the account keeps ---------- */
const SYNC=['read','saved','fav','rep','quiz','streak','rx','lang','theme','hc','fs','rm'];
const PREFS=['lang','theme','hc','fs','rm'];
function pack(){const o={v:1};SYNC.forEach(k=>{if(st[k]!==undefined)o[k]=st[k]});
 let s=JSON.stringify(o);if(s.length>180000){o.read={};S.forEach(x=>{if(st.read[x.id])o.read[x.id]=true});s=JSON.stringify(o)}
 return s}
function mergeIn(c){if(!c||typeof c!=='object')return;
 const ob=x=>x&&typeof x==='object'?x:{};
 ['read','saved','fav','rep'].forEach(k=>{const m=Object.assign({},ob(st[k]));for(const id in ob(c[k]))if(c[k][id])m[id]=c[k][id];st[k]=m});
 st.rx=Object.assign({},ob(c.rx),ob(st.rx));
 const q=Object.assign({},ob(st.quiz));for(const k in ob(c.quiz))q[k]=Object.assign({},ob(c.quiz[k]),ob(q[k]));st.quiz=q;
 const a=st.streak||{n:0,last:''},b=ob(c.streak);if(b.last&&(b.last>(a.last||'')||(b.last===a.last&&(b.n||0)>(a.n||0))))st.streak={n:b.n||0,last:b.last};
 PREFS.forEach(k=>{if(c[k]!==undefined)st[k]=c[k]});if(!T[st.lang]&&st.lang!=='en')st.lang='en'}
let lastPush='',syncOff=false;
async function syncIn(){if(!acct)return;const uid=acct.uid;
 try{const c=await BE.get(uid);if(!acct||acct.uid!==uid)return;mergeIn(c);all();await pushNow()}catch(e){}}
async function pushNow(keep){if(!acct||syncOff)return;const s=pack();if(s===lastPush)return;
 try{await BE.put(acct.uid,JSON.parse(s),keep);lastPush=s}catch(e){}}
setInterval(()=>{if(acct&&navigator.onLine!==false)pushNow()},8000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')pushNow(true)});

/* ---------- the pop-up ---------- */
const errKey=c=>({'auth/email-already-in-use':'eInuse','auth/invalid-credential':'eBad','auth/wrong-password':'eBad','auth/user-not-found':'eBad','auth/invalid-login-credentials':'eBad','auth/weak-password':'eWeak','auth/password-does-not-meet-requirements':'eWeak','auth/invalid-email':'eMail','auth/missing-email':'eMail','auth/too-many-requests':'eMany','auth/network-request-failed':'eNet','auth/popup-blocked':'ePop','auth/popup-closed-by-user':'','auth/cancelled-popup-request':'','auth/operation-not-supported-in-this-environment':'ePop','auth/web-storage-unsupported':'ePop','auth/unauthorized-domain':'eDom','auth/operation-not-allowed':'eDom'})[c&&c.code]??'eOther';
const gIco='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="16.2" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor" font-family="system-ui,sans-serif">G</text></svg>';
const lockIco='<svg class="lk-i" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="2" fill="currentColor"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
function gateHTML(){const A_=at(),up=au.mode==='up',g=!!au.pend;
 return `<div class="ag-in" role="document">
 <button type="button" class="ag-x" data-ax="close" aria-label="${esc(A_.notNow)}">✕</button>
 <h2 id="ag-h">${esc(g?A_.gateH:up?A_.upH:A_.inH)}</h2>
 <p class="sub">${esc(g?A_.gateP:A_.why)}</p>
 <div class="seg ag-seg" role="group"><button type="button" data-ax="mode" data-v="up" aria-pressed="${up}">${esc(A_.up)}</button><button type="button" data-ax="mode" data-v="in" aria-pressed="${!up}">${esc(A_.in)}</button></div>
 <form id="ag-form" novalidate>
  ${up?`<label class="field">${esc(A_.name)}<input id="ag-name" maxlength="30" autocomplete="name" required></label>`:''}
  <label class="field">${esc(A_.email)}<input id="ag-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required></label>
  <label class="field">${esc(A_.pass)}<input id="ag-pass" type="password" minlength="8" autocomplete="${up?'new-password':'current-password'}" required>${up?`<small>${esc(A_.hint)}</small>`:''}</label>
  <p class="ag-err" id="ag-err" role="alert">${au.err?esc(A_[au.err]):''}</p>
  ${au.info?`<p class="ag-info" role="status">${esc(A_[au.info])}</p>`:''}
  <button type="submit" class="btn pri wide ag-go" ${au.busy?'disabled':''}>${esc(au.busy?A_.wait:up?A_.up:A_.in)}</button>
  ${up?'':`<button type="button" class="ag-link" data-ax="forgot">${esc(A_.forgot)}</button>`}
 </form>
 <p class="ag-or"><span>${esc(A_.or)}</span></p>
 <button type="button" class="signb" data-ax="google" ${au.busy?'disabled':''}>${gIco}${esc(A_.go)}</button>
 ${BE.preview?`<p class="demo">${ico.key}<span>${esc(A_.prev)}</span></p>`:''}
 <p class="ag-fine">${esc(A_.why)} <a href="privacy.html" target="_blank" rel="noopener">${esc(A_.pol)}</a></p>
 ${g?`<button type="button" class="ag-link ag-later" data-ax="close">${esc(A_.notNow)}</button>`:''}
</div>`}
let agLast=null;
function gateEl(){let el=$('agate');if(!el){el=document.createElement('div');el.id='agate';el.className='agate';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','ag-h');document.body.appendChild(el)}return el}
function renderGate(keep){const el=gateEl();if(!au.open){el.hidden=true;el.innerHTML='';return}
 const v={};if(keep)['ag-name','ag-email'].forEach(i=>{const x=$(i);if(x)v[i]=x.value});
 el.innerHTML=gateHTML();el.hidden=false;for(const i in v){const x=$(i);if(x)x.value=v[i]}}
function openGate(pend,mode){if(!au.open)agLast=document.activeElement;au.open=true;au.pend=pend||null;au.mode=mode||'up';au.err='';au.info='';au.busy=false;
 BE.load().catch(()=>{});renderGate();document.body.style.overflow='hidden';
 setTimeout(()=>($(au.mode==='up'?'ag-name':'ag-email')||$('ag-email'))?.focus(),30)}
function closeGate(){au.open=false;renderGate();if(!sheet)document.body.style.overflow='';agLast?.focus?.()}
async function done(u,isNew){setAcct(u);const p=au.pend;au.busy=false;closeGate();
 if(p)_goTab(p);else all();
 toast(fmt(at().hi,{n:st.prof.name}));
 await syncIn();if(isNew&&!u.verified&&u.via==='email'){au.mmsg='verify';if(st.tab==='me')all()}}
async function submitGate(){if(au.busy)return;const A_=at(),up=au.mode==='up';
 const n=($('ag-name')?.value||'').trim().slice(0,30),e=($('ag-email')?.value||'').trim(),pw=$('ag-pass')?.value||'';
 const bad=k=>{au.err=k;au.info='';renderGate(true);$(k==='eName'?'ag-name':k==='eMail'?'ag-email':'ag-pass')?.focus()};
 if(up&&!n)return bad('eName');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return bad('eMail');if(pw.length<8)return bad(up?'eWeak':'eBad');
 au.busy=true;au.err='';au.info='';renderGate(true);
 try{const u=up?await BE.signUp(n,e,pw):await BE.logIn(e,pw);await done(u,up)}
 catch(x){au.busy=false;const k=errKey(x);au.err=k;renderGate(true);if(k==='eInuse'){au.mode='in';renderGate(true);$('ag-pass')?.focus()}else $('ag-email')?.focus()}}
function googleGate(){if(au.busy)return;au.err='';au.info='';
 let r;try{r=BE.google()}catch(x){r=Promise.reject(x)}
 au.busy=true;renderGate(true);
 Promise.resolve(r).then(u=>done(u,false)).catch(x=>{au.busy=false;au.err=errKey(x);renderGate(true)})}
async function forgotGate(){const e=($('ag-email')?.value||'').trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){au.err='eMail';au.info='';renderGate(true);$('ag-email')?.focus();return}
 au.busy=true;au.err='';renderGate(true);
 try{await BE.reset(e);au.info='resetOk'}catch(x){const k=errKey(x);if(k==='eNet'||k==='eMany')au.err=k;else au.info='resetOk'}
 au.busy=false;renderGate(true)}
document.addEventListener('submit',e=>{if(e.target.id==='ag-form'){e.preventDefault();submitGate()}});
document.addEventListener('keydown',e=>{if(!au.open)return;
 if(e.key==='Escape'){e.stopImmediatePropagation();closeGate();return}
 if(e.key==='Tab'){const f=[...gateEl().querySelectorAll('button:not([disabled]),input,a[href]')];if(!f.length)return;const i=f.indexOf(document.activeElement);
  if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}},true);
document.addEventListener('click',e=>{if(e.target.id==='agate'){closeGate();return}
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 /* the original "delete my data" also clears what the account keeps, but keeps the account */
 if(d.delyes&&acct){const uid=acct.uid;BE.del(uid).catch(()=>{});setTimeout(()=>{st.prof=profOf(acct);lastPush=pack();all()},0);return}
 if(!d.ax)return;
 const k=d.ax;
 if(k==='close'){closeGate();return}
 if(k==='mode'){au.mode=d.v;au.err='';au.info='';renderGate(true);$(au.mode==='up'?'ag-name':'ag-email')?.focus();return}
 if(k==='google'){googleGate();return}
 if(k==='forgot'){forgotGate();return}
 if(k==='open'){openGate(null,d.v);return}
 if(k==='out'){logOutNow();return}
 if(k==='del'){au.delq=true;au.mmsg='';all();document.querySelector('[data-ax="delno"]')?.focus();return}
 if(k==='delno'){au.delq=false;all();document.querySelector('[data-ax="del"]')?.focus();return}
 if(k==='delyes'){deleteNow();return}
});
function wipeLocal(){const keep={};PREFS.forEach(k=>keep[k]=st[k]);const ed=st.ed;st=Object.assign(fresh(),keep,{ed,tab:'me'});lastPush=''}
async function logOutNow(){try{await BE.logOut()}catch(e){}setAcct(null);wipeLocal();au.delq=false;au.mmsg='';all();toast(at().bye)}
async function deleteNow(){if(!acct)return;const uid=acct.uid;syncOff=true;
 try{await BE.del(uid)}catch(e){}
 try{await BE.remove();setAcct(null);wipeLocal();au.delq=false;au.mmsg='gone';syncOff=false;all()}
 catch(x){au.delq=false;au.mmsg=x&&x.code==='auth/requires-recent-login'?'relog':errKey(x)||'eOther';all()}}

/* ---------- Me tab: the account section ---------- */
const _aMe=R.me;
R.me=function(){_aMe();const sec=$('v-me').querySelector('section.sec');if(!sec)return;const A_=at(),T_=t();
 const msg=au.mmsg?`<p class="msg" role="status">${esc(A_[au.mmsg]||'')}</p>`:'';
 sec.classList.add('ag-acct');
 sec.innerHTML=`<h2>${esc(T_.account)}</h2>`+(acct?`<div class="prof">${avatar(st.prof?st.prof.av:0)}<span><b>${esc(fmt(T_.signedAs,{n:st.prof?st.prof.name:''}))}</b><small>${esc(acct.email)}</small></span></div>
  <div class="pad" style="padding-top:0"><p class="ab">${esc(A_.synced)}</p>${msg}
  <div class="acts"><button class="btn" data-ax="out">${esc(A_.out)}</button></div>
  ${au.delq?`<p style="font-weight:700;margin:14px 0 8px">${esc(A_.delQ)}</p><div class="acts"><button class="btn dangf" data-ax="delyes">${esc(A_.delYes)}</button><button class="btn" data-ax="delno">${esc(A_.cancel)}</button></div>`:`<button class="ag-link ag-del" data-ax="del">${esc(A_.del)}</button>`}</div>`
 :`<div class="prof">${guestAv}<span><b>${esc(A_.guest)}</b><small>${esc(A_.why)}</small></span></div>
  <div class="pad" style="padding-top:0">${msg}<div class="acts"><button class="btn pri" data-ax="open" data-v="up">${esc(A_.up)}</button><button class="btn" data-ax="open" data-v="in">${esc(A_.in)}</button></div>
  ${BE.preview?`<p class="demo">${ico.key}<span>${esc(A_.prev)}</span></p>`:''}</div>`);
};

/* ---------- the gate: Today stays open, Feed, Tea and States need an account ---------- */
const _goTab=goTab;
goTab=function(k){if(GATED.includes(k)&&!authed()){openGate(k);return}_goTab(k)};
const _aAll=all;
all=function(){_aAll();document.querySelectorAll('#tabs .tab[data-tab]').forEach(b=>{const lk=GATED.includes(b.dataset.tab)&&!authed();b.classList.toggle('lk',lk);
 if(lk&&!b.querySelector('.lk-i'))b.insertAdjacentHTML('beforeend',lockIco);if(!lk)b.querySelector('.lk-i')?.remove()});
 if(au.open)renderGate(true)};
const _aStart=start;
start=function(d){_aStart(d);
 /* the old demo profile was never a real account */
 st.prof=profOf(acct);
 if(GATED.includes(st.tab)&&!authed())st.tab='today';
 all();
 if(acct){lastPush='';syncIn()}
 BE.watch(u=>{if(u&&(!acct||acct.uid!==u.uid)){setAcct(u);all();syncIn()}else if(!u&&acct&&!au.busy){setAcct(null);wipeLocal();st.tab='today';all()}
  else if(u&&acct&&u.verified!==acct.verified){setAcct(Object.assign({},acct,{verified:u.verified,name:acct.name||u.name}))}})};
/* @@AUTH-END@@ */
