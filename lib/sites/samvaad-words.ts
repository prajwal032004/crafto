/** Everything Samvaad's tools speak from: nine languages, the same phrases in each, and the groups you can join. */
export type Lang = { id: string; name: string; own: string; script: string; home: [string, string]; me: [string, string, string, string]; say: [string, string][] };

/** One meaning per row, in the order every language lists its lines. */
export const meanings: [string, string, string][] = [
  ["hello", "Hello", "Meeting"],
  ["how", "How are you?", "Meeting"],
  ["fine", "I am well", "Meeting"],
  ["name", "What is your name?", "Meeting"],
  ["bye", "See you tomorrow", "Meeting"],
  ["tea", "One tea, please", "Market"],
  ["price", "How much is this?", "Market"],
  ["less", "Please reduce it a little", "Market"],
  ["thanks", "Thank you", "Market"],
  ["bus", "Where is the bus stand?", "Street"],
  ["stop", "Stop here", "Street"],
  ["slow", "Please speak slowly", "Street"],
  ["little", "I know a little of your language", "Family"],
  ["eaten", "Have you eaten?", "Family"],
];

export const langs: Lang[] = [
  { id: "hi", name: "Hindi", own: "हिन्दी", script: "dev", home: ["घर", "ghar"], me: ["मेरा नाम ", " है।", "mera naam ", " hai"], say: [
    ["नमस्ते", "namaste"], ["आप कैसे हैं?", "aap kaise hain"], ["मैं ठीक हूँ।", "main theek hoon"], ["आपका नाम क्या है?", "aapka naam kya hai"], ["कल मिलते हैं।", "kal milte hain"],
    ["एक चाय दीजिए।", "ek chai deejiye"], ["यह कितने का है?", "yeh kitne ka hai"], ["थोड़ा कम कीजिए।", "thoda kam keejiye"], ["धन्यवाद", "dhanyavaad"],
    ["बस स्टैंड कहाँ है?", "bas stand kahaan hai"], ["यहाँ रोकिए।", "yahaan rokiye"], ["धीरे बोलिए।", "dheere boliye"], ["मुझे थोड़ी हिन्दी आती है।", "mujhe thodi Hindi aati hai"], ["खाना खाया?", "khaana khaaya"]] },
  { id: "kn", name: "Kannada", own: "ಕನ್ನಡ", script: "kn", home: ["ಮನೆ", "mane"], me: ["ನನ್ನ ಹೆಸರು ", ".", "nanna hesaru ", ""], say: [
    ["ನಮಸ್ಕಾರ", "namaskaara"], ["ಹೇಗಿದ್ದೀರಾ?", "hegiddeera"], ["ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ.", "naanu chennaagiddene"], ["ನಿಮ್ಮ ಹೆಸರೇನು?", "nimma hesarenu"], ["ನಾಳೆ ಸಿಗೋಣ.", "naale sigona"],
    ["ಒಂದು ಟೀ ಕೊಡಿ.", "ondu tea kodi"], ["ಇದು ಎಷ್ಟು?", "idu eshtu"], ["ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ.", "swalpa kadime maadi"], ["ಧನ್ಯವಾದಗಳು", "dhanyavaadagalu"],
    ["ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?", "bas nildaana ellide"], ["ಇಲ್ಲಿ ನಿಲ್ಲಿಸಿ.", "illi nillisi"], ["ನಿಧಾನವಾಗಿ ಮಾತನಾಡಿ.", "nidhaanavaagi maatanaadi"], ["ನನಗೆ ಸ್ವಲ್ಪ ಕನ್ನಡ ಬರುತ್ತದೆ.", "nanage swalpa Kannada baruttade"], ["ಊಟ ಆಯ್ತಾ?", "oota aaytaa"]] },
  { id: "ta", name: "Tamil", own: "தமிழ்", script: "ta", home: ["வீடு", "veedu"], me: ["என் பேர் ", ".", "en per ", ""], say: [
    ["வணக்கம்", "vanakkam"], ["எப்படி இருக்கீங்க?", "eppadi irukkeenga"], ["நான் நல்லா இருக்கேன்.", "naan nallaa irukken"], ["உங்க பேர் என்ன?", "unga per enna"], ["நாளைக்கு பார்க்கலாம்.", "naalaikku paarkkalaam"],
    ["ஒரு டீ கொடுங்க.", "oru tea kodunga"], ["இது எவ்வளவு?", "idhu evvalavu"], ["கொஞ்சம் குறைச்சுக்கோங்க.", "konjam kuraichukkonga"], ["நன்றி", "nandri"],
    ["பஸ் ஸ்டாண்ட் எங்க இருக்கு?", "bas stand enga irukku"], ["இங்க நிறுத்துங்க.", "inga niruthunga"], ["மெதுவா பேசுங்க.", "medhuvaa pesunga"], ["எனக்கு கொஞ்சம் தமிழ் தெரியும்.", "enakku konjam Tamil theriyum"], ["சாப்பிட்டீங்களா?", "saapitteengalaa"]] },
  { id: "te", name: "Telugu", own: "తెలుగు", script: "te", home: ["ఇల్లు", "illu"], me: ["నా పేరు ", ".", "naa peru ", ""], say: [
    ["నమస్కారం", "namaskaaram"], ["ఎలా ఉన్నారు?", "elaa unnaaru"], ["నేను బాగున్నాను.", "nenu baagunnaanu"], ["మీ పేరు ఏమిటి?", "mee peru emiti"], ["రేపు కలుద్దాం.", "repu kaluddaam"],
    ["ఒక టీ ఇవ్వండి.", "oka tea ivvandi"], ["ఇది ఎంత?", "idi enta"], ["కొంచెం తగ్గించండి.", "konchem tagginchandi"], ["ధన్యవాదాలు", "dhanyavaadaalu"],
    ["బస్ స్టాండ్ ఎక్కడ ఉంది?", "bas stand ekkada undi"], ["ఇక్కడ ఆపండి.", "ikkada aapandi"], ["నెమ్మదిగా మాట్లాడండి.", "nemmadigaa maatlaadandi"], ["నాకు కొంచెం తెలుగు వచ్చు.", "naaku konchem Telugu vachchu"], ["భోజనం చేశారా?", "bhojanam chesaaraa"]] },
  { id: "bn", name: "Bengali", own: "বাংলা", script: "bn", home: ["বাড়ি", "baari"], me: ["আমার নাম ", "।", "amar naam ", ""], say: [
    ["নমস্কার", "nomoshkar"], ["আপনি কেমন আছেন?", "apni kemon achhen"], ["আমি ভালো আছি।", "ami bhalo achhi"], ["আপনার নাম কী?", "apnar naam ki"], ["কাল দেখা হবে।", "kaal dekha hobe"],
    ["একটা চা দিন।", "ekta cha din"], ["এটার দাম কত?", "etar daam koto"], ["একটু কম করুন।", "ektu kom korun"], ["ধন্যবাদ", "dhonnobad"],
    ["বাস স্ট্যান্ড কোথায়?", "bas stand kothay"], ["এখানে থামুন।", "ekhane thamun"], ["আস্তে বলুন।", "aste bolun"], ["আমি একটু বাংলা জানি।", "ami ektu Bangla jani"], ["খেয়েছেন?", "kheyechhen"]] },
  { id: "ml", name: "Malayalam", own: "മലയാളം", script: "ml", home: ["വീട്", "veedu"], me: ["എന്റെ പേര് ", ".", "ente peru ", ""], say: [
    ["നമസ്കാരം", "namaskaaram"], ["സുഖമാണോ?", "sukhamaano"], ["എനിക്ക് സുഖമാണ്.", "enikku sukhamaanu"], ["നിങ്ങളുടെ പേരെന്താണ്?", "ningalude perenthaanu"], ["നാളെ കാണാം.", "naale kaanaam"],
    ["ഒരു ചായ തരൂ.", "oru chaaya tharoo"], ["ഇതിന് എത്രയാണ്?", "ithinu ethrayaanu"], ["കുറച്ച് കുറയ്ക്കൂ.", "kurachu kuraykkoo"], ["നന്ദി", "nandi"],
    ["ബസ് സ്റ്റാൻഡ് എവിടെയാണ്?", "bas stand evideyaanu"], ["ഇവിടെ നിർത്തൂ.", "ivide nirthoo"], ["പതുക്കെ പറയൂ.", "pathukke parayoo"], ["എനിക്ക് കുറച്ച് മലയാളം അറിയാം.", "enikku kurachu Malayalam ariyaam"], ["ഊണ് കഴിച്ചോ?", "oonu kazhicho"]] },
  { id: "mr", name: "Marathi", own: "मराठी", script: "dev", home: ["घर", "ghar"], me: ["माझे नाव ", " आहे.", "maajhe naav ", " aahe"], say: [
    ["नमस्कार", "namaskaar"], ["तुम्ही कसे आहात?", "tumhi kase aahaat"], ["मी ठीक आहे.", "mee theek aahe"], ["तुमचे नाव काय आहे?", "tumche naav kaay aahe"], ["उद्या भेटू.", "udyaa bhetoo"],
    ["एक चहा द्या.", "ek chahaa dyaa"], ["हे कितीला आहे?", "he kiteelaa aahe"], ["थोडे कमी करा.", "thode kamee karaa"], ["धन्यवाद", "dhanyavaad"],
    ["बस स्टँड कुठे आहे?", "bas stand kuthe aahe"], ["इथे थांबा.", "ithe thaambaa"], ["हळू बोला.", "haloo bolaa"], ["मला थोडी मराठी येते.", "malaa thodee Marathi yete"], ["जेवण झाले का?", "jevan jhaale kaa"]] },
  { id: "gu", name: "Gujarati", own: "ગુજરાતી", script: "gu", home: ["ઘર", "ghar"], me: ["મારું નામ ", " છે.", "maarun naam ", " chhe"], say: [
    ["નમસ્તે", "namaste"], ["તમે કેમ છો?", "tame kem chho"], ["હું મજામાં છું.", "hun majaamaan chhun"], ["તમારું નામ શું છે?", "tamaarun naam shun chhe"], ["કાલે મળીએ.", "kaale maleeye"],
    ["એક ચા આપો.", "ek chaa aapo"], ["આ કેટલાનું છે?", "aa ketlaanun chhe"], ["થોડું ઓછું કરો.", "thodun ochhun karo"], ["આભાર", "aabhaar"],
    ["બસ સ્ટેન્ડ ક્યાં છે?", "bas stand kyaan chhe"], ["અહીં રોકો.", "aheen roko"], ["ધીમેથી બોલો.", "dheemethi bolo"], ["મને થોડું ગુજરાતી આવડે છે.", "mane thodun Gujarati aavde chhe"], ["તમે જમ્યા?", "tame jamyaa"]] },
  { id: "pa", name: "Punjabi", own: "ਪੰਜਾਬੀ", script: "pa", home: ["ਘਰ", "ghar"], me: ["ਮੇਰਾ ਨਾਂ ", " ਹੈ।", "mera naan ", " hai"], say: [
    ["ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "sat sri akaal"], ["ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?", "tuseen kiven ho"], ["ਮੈਂ ਠੀਕ ਹਾਂ।", "main theek haan"], ["ਤੁਹਾਡਾ ਨਾਂ ਕੀ ਹੈ?", "tuhaadaa naan kee hai"], ["ਕੱਲ੍ਹ ਮਿਲਦੇ ਹਾਂ।", "kallh milde haan"],
    ["ਇੱਕ ਚਾਹ ਦਿਓ।", "ikk chaah dio"], ["ਇਹ ਕਿੰਨੇ ਦਾ ਹੈ?", "eh kinne daa hai"], ["ਥੋੜ੍ਹਾ ਘੱਟ ਕਰੋ।", "thorhaa ghatt karo"], ["ਧੰਨਵਾਦ", "dhannvaad"],
    ["ਬੱਸ ਅੱਡਾ ਕਿੱਥੇ ਹੈ?", "bass addaa kitthe hai"], ["ਇੱਥੇ ਰੋਕੋ।", "itthe roko"], ["ਹੌਲੀ ਬੋਲੋ।", "haulee bolo"], ["ਮੈਨੂੰ ਥੋੜ੍ਹੀ ਪੰਜਾਬੀ ਆਉਂਦੀ ਹੈ।", "mainoo thorhee Punjabi aaundee hai"], ["ਰੋਟੀ ਖਾਧੀ?", "rotee khaadhee"]] },
];

/** Language, level, days (0 is Monday), start and end hour, teacher, places left, online or in the room. */
export const groups: [string, string, number[], number, number, string, number, string][] = [
  ["kn", "Beginner", [1, 3], 19, 20, "Vasudha", 3, "Room"],
  ["kn", "Improver", [5], 10, 12, "Vasudha", 2, "Room"],
  ["kn", "Beginner", [0, 2], 7, 8, "Raghu", 5, "Online"],
  ["ta", "Beginner", [0, 2], 20, 21, "Selvi", 5, "Online"],
  ["ta", "Improver", [6], 10, 12, "Selvi", 1, "Room"],
  ["hi", "Improver", [1, 3], 20, 21, "Alok", 4, "Online"],
  ["hi", "Beginner", [5], 16, 18, "Alok", 6, "Room"],
  ["bn", "Beginner", [5], 11, 13, "Rimi", 2, "Room"],
  ["bn", "Improver", [2], 19, 21, "Rimi", 3, "Online"],
  ["te", "Beginner", [1, 3], 19, 20, "Lakshmi", 4, "Online"],
  ["te", "Improver", [6], 11, 13, "Lakshmi", 4, "Room"],
  ["ml", "Beginner", [0, 2], 19, 20, "Jose", 3, "Online"],
  ["ml", "Improver", [5], 9, 11, "Jose", 5, "Room"],
  ["mr", "Beginner", [6], 16, 18, "Ketaki", 6, "Room"],
  ["mr", "Improver", [1, 3], 7, 8, "Ketaki", 2, "Online"],
  ["gu", "Beginner", [0, 2], 20, 21, "Hiral", 4, "Online"],
  ["gu", "Improver", [5], 14, 16, "Hiral", 3, "Room"],
  ["pa", "Beginner", [1, 3], 20, 21, "Gurleen", 5, "Online"],
  ["pa", "Improver", [6], 9, 11, "Gurleen", 2, "Room"],
];

/** Three short scenes. "them" is a line from the phrase list; "act" is what you see; "me" is the line to find. */
export type Beat = { them?: string; act?: string; me: string };
export const scenes: { id: string; title: string; place: string; beats: Beat[]; end: string }[] = [
  { id: "kettles", title: "At the tea stall", place: "Two kettles, one flame, and a man who has poured since six.", beats: [
    { them: "hello", act: "He looks up from the flame.", me: "hello" },
    { act: "He waits, one hand on the kettle.", me: "tea" },
    { act: "He puts a hot glass in your hand. You reach for your money.", me: "price" },
    { act: "He holds up ten fingers, twice. You pay him twenty rupees.", me: "thanks" },
    { them: "bye", act: "He has decided you are a regular.", me: "bye" }], end: "You bought a cup of tea without a word of English." },
  { id: "auto", title: "In the auto", place: "The meter is asleep. The driver is not.", beats: [
    { act: "An auto slows down beside you. You need the bus stand.", me: "bus" },
    { act: "He nods at the back seat. Before you sit, ask.", me: "price" },
    { act: "He says two hundred. It is not two hundred.", me: "less" },
    { act: "He laughs, and says one fifty, very fast.", me: "slow" },
    { act: "You agree. Ten minutes later, there it is on the left.", me: "stop" }], end: "You saved fifty rupees and arrived where you meant to." },
  { id: "chai", title: "Meeting the neighbours", place: "They heard you moving the sofa.", beats: [
    { them: "hello", act: "The door opposite opens.", me: "hello" },
    { them: "how", act: "They are pleased you answered.", me: "fine" },
    { them: "name", act: "A second neighbour arrives to listen.", me: "me" },
    { them: "eaten", act: "They talk a little faster now. Tell them the truth.", me: "little" },
    { them: "bye", act: "You are leaving with a box of sweets.", me: "bye" }], end: "You have neighbours now. And homework, since they will ask again." },
];

/** The same eight letters in every script, by their place in the alphabet. */
export const letters: [string, number][] = [["a", 0x05], ["aa", 0x06], ["ka", 0x15], ["ma", 0x2e], ["na", 0x28], ["pa", 0x2a], ["ra", 0x30], ["la", 0x32]];
