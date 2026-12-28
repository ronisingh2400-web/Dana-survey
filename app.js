import { makeZip } from "./zip.js";

const config = window.DANA_CONFIG || {};
const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
const languageSelect = document.querySelector("#language");
const categories = {
  mba: { en: "MBA Student", hi: "एमबीए विद्यार्थी" },
  college: { en: "Other College Student", hi: "अन्य कॉलेज विद्यार्थी" },
  faculty: { en: "Faculty Member", hi: "शिक्षक / फैकल्टी सदस्य" },
  general: { en: "Family / General Consumer", hi: "परिवार / आम उपभोक्ता" },
  retailer: { en: "Retailer", hi: "दुकानदार" }
};
const ageLabels = { "18-25": "18–25 years", "26-35": "26–35 years", "36-45": "36–45 years", "46-60": "46–60 years" };
const categoryKeys = Object.keys(categories);
const ageTargets = { "18-25": 8, "26-35": 8, "36-45": 7, "46-60": 7 };
const questions = {
  consumer: [
    { key: "products", en: "Which local food or agricultural products from Bihar do you currently buy?", hi: "आप बिहार के कौन-से स्थानीय खाद्य या कृषि उत्पाद अभी खरीदते हैं?", type: "textarea", placeholder: "For example: makhana, sattu, rice…" },
    { key: "sources", en: "Where do you usually buy them, and which brand or seller do you use?", hi: "आप इन्हें आमतौर पर कहाँ से खरीदते हैं, और कौन-सा ब्रांड या विक्रेता चुनते हैं?", type: "textarea" },
    { key: "problems", en: "What is the biggest problem you face with these products?", hi: "इन उत्पादों में आपको सबसे बड़ी समस्या क्या लगती है?", type: "problem", options: ["Price", "Quality", "Freshness", "Packaging", "Availability", "Trust", "Other"] },
    { key: "frequency", en: "How often do you buy these products?", hi: "आप इन उत्पादों को कितनी बार खरीदते हैं?", type: "problem", options: ["Daily", "Weekly", "Every 2–3 weeks", "Monthly", "Every few months", "Rarely","other"] },
    { key: "pack_size", en: "What pack size do you prefer?", hi: "आपको किस पैक का आकार पसंद है?", type: "text", placeholder: "For example: 250 g, 1 kg" },
    { key: "price", en: "What price do you usually pay for that pack? (₹)", hi: "उस पैक के लिए आप आमतौर पर कितनी कीमत देते हैं? (₹)", type: "number", placeholder: "Price in rupees" },
    { key: "try_new", en: "If a new local brand offered good quality, hygienic handling and convenient packaging at a reasonable price, would you try it?", hi: "यदि नया स्थानीय ब्रांड अच्छी गुणवत्ता, स्वच्छ रख-रखाव और सुविधाजनक पैक उचित कीमत पर दे, तो क्या आप उसे आज़माएँगे?", type: "radio", options: ["Yes", "Maybe", "No"] },
    { key: "try_reason", en: "Why or why not?", hi: "क्यों या क्यों नहीं?", type: "textarea" },
    { key: "repeat_buy", en: "If you liked a sample, would you pay for it and buy it again?", hi: "यदि नमूना पसंद आए, तो क्या आप उसका भुगतान करके दोबारा खरीदेंगे?", type: "radio", options: ["Yes", "Maybe", "No"] },
    { key: "repeat_factors", en: "What would influence your decision?", hi: "आपके निर्णय को कौन-सी बातें प्रभावित करेंगी?", type: "textarea" }
  ],
  retailer: [
    { key: "products", en: "Which local food or agricultural products sell fastest in your shop?", hi: "आपकी दुकान में कौन-से स्थानीय खाद्य या कृषि उत्पाद सबसे तेज़ बिकते हैं?", type: "textarea" },
    { key: "brands", en: "Which brands, pack sizes and price points sell best?", hi: "कौन-से ब्रांड, पैक आकार और कीमतें सबसे अच्छी बिकती हैं?", type: "textarea" },
    { key: "complaints", en: "What problems do customers complain about most?", hi: "ग्राहक सबसे अधिक किन समस्याओं की शिकायत करते हैं?", type: "textarea" },
    { key: "terms", en: "What margin, minimum supply and payment terms would you expect from a new brand?", hi: "नए ब्रांड से आप कितना मार्जिन, न्यूनतम आपूर्ति और भुगतान की क्या शर्तें चाहेंगे?", type: "textarea" },
    { key: "requirements", en: "What are your requirements for expiry dates, returns, packaging and product compliance?", hi: "समाप्ति तिथि, वापसी, पैकेजिंग और उत्पाद अनुपालन के लिए आपकी क्या आवश्यकताएँ हैं?", type: "textarea" }
  ]
};
const labels = {
  en: {
    navHome: "Home", navConsumer: "Consumer survey", navRetailer: "Retailer survey", navAdmin: "Research dashboard",
    footer: "Independent research into local food preferences in Bihar. Responses are anonymous and used only for research.",
    heroEyebrow: "Local knowledge. Better choices.", heroTitle: "Bihar ki mitti,<br>har ghar ki pasand.", tagline: "Har Ghar DANA",
    heroCopy: "We’re listening to households and local shops across Bihar to understand what people truly want from the food grown and made here. Honest answers will guide our research—not a sales pitch.",
    startConsumer: "Start consumer survey", startRetailer: "Start retailer survey", adminButton: "View research dashboard",
    responseLimit: "Initial research responses", respondents: "completed responses", remaining: "responses remaining",
    privacyTitle: "Your privacy matters.", privacy: "This short research survey does not ask for your name, phone number or email. Answers are stored securely and only authorised DANA researchers can view individual responses. You may skip the interview; please answer honestly.",
    purposeTitle: "Research, not a store.", purpose: "DANA is exploring quality local food and agricultural products from Bihar. This research helps us understand real preferences before considering any future product. It is not an offer to sell.",
    howTitle: "A careful first study", howCopy: "A small, capped study helps us learn what to investigate next. Findings describe only the people interviewed—they do not represent all of Bihar.",
    consumerTitle: "For consumers", consumerCopy: "Seven neutral questions about products you buy, shopping habits and what matters to you. No answers are considered right or wrong.",
    retailerTitle: "For retailers", retailerCopy: "Five questions about products that move, customer feedback and practical requirements for a new local brand.",
    statusUnavailable: "Connect Supabase to open the surveys.", statusClosed: "Thank you! DANA's initial research survey has reached its response limit.",
    closedTitle: "Research target completed", closedCopy: "Thank you! DANA's initial research survey has reached its response limit.",
    surveyConsumer: "Consumer interview", surveyRetailer: "Retailer interview", category: "Respondent category", chooseCategory: "Choose a category",
    age: "Age group", chooseAge: "Choose an age group", consent: "I understand that my anonymous answers will be stored for DANA's market research. I agree to take part.",
    submit: "Review and submit", submitting: "Saving response…", listen: "Start listening", stop: "Stop listening", speak: "Read question aloud",
    micUnavailable: "Speech recognition is not available in this browser. You can type every answer manually.",
    micHelp: "Your browser may ask for microphone permission. Speech is transcribed for editing; audio is not retained by DANA. Hindi and English depend on browser support. Bhojpuri recognition has not been verified.",
    voiceLang: "Interview speech", editAnswer: "Edit answer", responseSaved: "Response saved. Thank you for sharing your honest perspective.",
    networkError: "The response could not be saved. Check your connection and try again; your answers remain on this screen.",
    setup: "Backend setup required", setupText: "Configure Supabase in config.js and apply the included database migration before collecting responses.",
    statusError: "The research service is unavailable. Response availability could not be confirmed.",
    surveyClosed: "Survey closed", categoryFull: "Category quota full", quotaOpen: "Category quota progress", progress: "Interview progress",
    login: "Administrator sign in", email: "Email", password: "Password", signIn: "Sign in", signOut: "Sign out",
    dashboard: "Research dashboard", loading: "Loading research data…", adminOnly: "Sign in with an authorised administrator account to view private responses.",
    noAdmin: "This account is not authorised to view research responses.", fullSample: "Full sample", filteredSample: "Filtered subset",
    total: "Completed responses", consumerCount: "Consumers", retailerCount: "Retailers", capacity: "Responses remaining",
    categoriesTitle: "Category quota progress", agesTitle: "Consumer age-group progress", filtersTitle: "Filter the research",
    ageRetailerNote: "Age-group filters apply only to consumers; retailer records are not compared by age.",
    filterCategory: "Categories (select multiple)", filterType: "Respondent type", filterAge: "Consumer age group",
    filterProduct: "Product mentioned", filterFrequency: "Purchase frequency", filterTry: "Would try a new brand",
    filterRepeat: "Would buy again", filterFrom: "Submitted from", filterTo: "Submitted through",
    all: "All", consumers: "Consumers", retailers: "Retailers", any: "Any", clear: "Clear filters",
    matching: "Matching responses", chartsTitle: "What respondents told us", productsTitle: "Product opportunity shortlist",
    noData: "No responses match these filters.", smallSample: "Small sample: fewer than five matching responses. Treat patterns as exploratory, not reliable estimates.",
    productChart: "Most-mentioned products", problemChart: "Reported product problems", frequencyChart: "Purchase frequency",
    interestChart: "Trial and repeat-purchase interest", retailerTitle: "Retailer feedback", responsesTitle: "Saved responses",
    exportExcel: "Download Excel (.xlsx)", exportWord: "Generate Word report (.docx)", exportFiltered: "Exports use active dashboard filters.",
    reportDate: "Report date", insightsLabel: "Exploratory score—not a demand forecast.", opportunityReasons: "Observed evidence",
    nextTest: "Validate next", insufficient: "Insufficient data — collect more responses.",
    settingsTitle: "Research settings", maxResponses: "Maximum completed responses", reopen: "Survey open",
    enforceAge: "Enforce consumer age-group quotas", saveSettings: "Save settings", settingsSaved: "Settings saved and change logged.",
    project: "Research project", projectName: "New project name", startProject: "Start a new project (preserve previous responses)",
    archivedProject: "This is a past research project. Its data can be reviewed and exported; settings apply only to the active project.",
    confirmProject: "Start a new DANA research project? Previous responses will remain saved in the archived project.",
    closedStatus: "Survey closed", openStatus: "Survey open", latest: "Latest successful submission",
    respondent: "Respondent", categoryCol: "Category", ageCol: "Age group", typeCol: "Type", submitted: "Submitted",
    correct: "Correct answers", correctPrompt: "Edit answers JSON. Corrections are recorded in the audit log.",
    correctionSaved: "Correction saved and audited.", noResponses: "No saved responses yet.",
    submitError: "Could not submit", consentRequired: "Please confirm consent to take part.",
    categoryRequired: "Choose a respondent category.", ageRequired: "Choose a consumer age group.",
    neutralNote: "Please answer from your own experience. There are no right or wrong answers.",
    manualClosed: "This research survey is currently closed by the administrator.",
    dashboardNote: "Individual responses are private and visible only to authorised administrators.",
    adminSetup: "Create your first admin account in Supabase Auth, then add its user ID to public.admin_users as described in README.",
    save: "Save", cancel: "Cancel", setupShort: "Database not configured", select: "Select…",
    purchase: "Purchase", heard: "Responses", count: "Count", reportTitle: "DANA | Bihar Local Food Market Research",
    methodology: "Methodology", limitations: "Limitations", opportunities: "Potential opportunities", recommendations: "Next validation steps",
    noSummary: "No genuine responses are available yet. This report contains no findings."
  },
  hi: {
    navHome: "मुखपृष्ठ", navConsumer: "उपभोक्ता सर्वेक्षण", navRetailer: "दुकानदार सर्वेक्षण", navAdmin: "रिसर्च डैशबोर्ड",
    footer: "बिहार में स्थानीय खाद्य पसंद पर स्वतंत्र शोध। उत्तर गुमनाम हैं और केवल शोध में उपयोग होंगे।",
    heroEyebrow: "स्थानीय समझ। बेहतर विकल्प।", heroTitle: "बिहार की मिट्टी,<br>हर घर की पसंद।", tagline: "हर घर DANA",
    heroCopy: "हम बिहार के घरों और दुकानों से यह समझने के लिए बात कर रहे हैं कि लोग यहाँ उगाए और बनाए गए भोजन से वास्तव में क्या चाहते हैं। ईमानदार जवाब हमारे शोध का मार्गदर्शन करेंगे—यह बिक्री का प्रस्ताव नहीं है।",
    startConsumer: "उपभोक्ता सर्वेक्षण शुरू करें", startRetailer: "दुकानदार सर्वेक्षण शुरू करें", adminButton: "रिसर्च डैशबोर्ड देखें",
    responseLimit: "प्रारंभिक शोध प्रतिक्रियाएँ", respondents: "पूर्ण प्रतिक्रियाएँ", remaining: "प्रतिक्रियाएँ शेष",
    privacyTitle: "आपकी गोपनीयता महत्वपूर्ण है।", privacy: "यह छोटा शोध सर्वेक्षण आपका नाम, फोन नंबर या ईमेल नहीं पूछता। जवाब सुरक्षित रखे जाते हैं और केवल अधिकृत DANA शोधकर्ता व्यक्तिगत जवाब देख सकते हैं। आप साक्षात्कार छोड़ सकते हैं; कृपया ईमानदारी से जवाब दें।",
    purposeTitle: "शोध, दुकान नहीं।", purpose: "DANA बिहार के गुणवत्तापूर्ण स्थानीय खाद्य और कृषि उत्पादों की खोज कर रहा है। यह शोध किसी भविष्य के उत्पाद पर विचार करने से पहले वास्तविक पसंद समझने में मदद करेगा। यह बिक्री का प्रस्ताव नहीं है।",
    howTitle: "एक सावधानीपूर्वक प्रारंभिक अध्ययन", howCopy: "सीमित अध्ययन हमें आगे की जाँच समझने में मदद करता है। नतीजे केवल साक्षात्कार दिए लोगों के बारे में हैं—वे पूरे बिहार का प्रतिनिधित्व नहीं करते।",
    consumerTitle: "उपभोक्ताओं के लिए", consumerCopy: "आपके खरीदे उत्पाद, खरीदारी की आदतों और आपकी प्राथमिकताओं पर सात निष्पक्ष प्रश्न। कोई जवाब सही या गलत नहीं है।",
    retailerTitle: "दुकानदारों के लिए", retailerCopy: "तेज़ी से बिकने वाले उत्पादों, ग्राहक प्रतिक्रिया और नए स्थानीय ब्रांड की व्यावहारिक ज़रूरतों पर पाँच प्रश्न।",
    statusUnavailable: "सर्वेक्षण शुरू करने के लिए Supabase कनेक्ट करें।", statusClosed: "धन्यवाद! DANA का प्रारंभिक शोध सर्वेक्षण अपनी प्रतिक्रिया सीमा तक पहुँच गया है।",
    closedTitle: "शोध लक्ष्य पूरा हुआ", closedCopy: "धन्यवाद! DANA का प्रारंभिक शोध सर्वेक्षण अपनी प्रतिक्रिया सीमा तक पहुँच गया है।",
    surveyConsumer: "उपभोक्ता साक्षात्कार", surveyRetailer: "दुकानदार साक्षात्कार", category: "उत्तरदाता की श्रेणी", chooseCategory: "श्रेणी चुनें",
    age: "आयु वर्ग", chooseAge: "आयु वर्ग चुनें", consent: "मैं समझता/समझती हूँ कि मेरे गुमनाम जवाब DANA के बाज़ार शोध के लिए रखे जाएँगे। मैं भाग लेने के लिए सहमत हूँ।",
    submit: "जाँचकर जमा करें", submitting: "जवाब सहेजा जा रहा है…", listen: "सुनना शुरू करें", stop: "सुनना बंद करें", speak: "प्रश्न सुनें",
    micUnavailable: "इस ब्राउज़र में वाक् पहचान उपलब्ध नहीं है। आप सभी जवाब हाथ से लिख सकते हैं।",
    micHelp: "ब्राउज़र माइक्रोफ़ोन अनुमति माँग सकता है। बोल को संपादन योग्य पाठ में बदला जाएगा; DANA ऑडियो नहीं रखता। हिंदी और अंग्रेज़ी ब्राउज़र समर्थन पर निर्भर हैं। भोजपुरी पहचान सत्यापित नहीं हुई है.",
    voiceLang: "साक्षात्कार की भाषा", editAnswer: "जवाब संपादित करें", responseSaved: "जवाब सहेज लिया गया। अपना विचार साझा करने के लिए धन्यवाद।",
    networkError: "जवाब सहेजा नहीं जा सका। कनेक्शन जाँचकर फिर कोशिश करें; आपके जवाब इसी स्क्रीन पर रहेंगे।",
    setup: "बैकएंड सेटअप आवश्यक", setupText: "जवाब एकत्र करने से पहले config.js में Supabase कॉन्फ़िगर करें और शामिल डेटाबेस माइग्रेशन लागू करें।",
    statusError: "शोध सेवा उपलब्ध नहीं है। जवाब की उपलब्धता की पुष्टि नहीं हो सकी।",
    surveyClosed: "सर्वेक्षण बंद", categoryFull: "श्रेणी का कोटा पूरा", quotaOpen: "श्रेणी कोटा प्रगति", progress: "साक्षात्कार प्रगति",
    login: "प्रशासक साइन इन", email: "ईमेल", password: "पासवर्ड", signIn: "साइन इन", signOut: "साइन आउट",
    dashboard: "रिसर्च डैशबोर्ड", loading: "शोध डेटा लोड हो रहा है…", adminOnly: "निजी जवाब देखने के लिए अधिकृत प्रशासक खाते से साइन इन करें।",
    noAdmin: "यह खाता शोध जवाब देखने के लिए अधिकृत नहीं है।", fullSample: "पूरा नमूना", filteredSample: "फ़िल्टर किया समूह",
    total: "पूर्ण जवाब", consumerCount: "उपभोक्ता", retailerCount: "दुकानदार", capacity: "जवाब शेष",
    categoriesTitle: "श्रेणी कोटा प्रगति", agesTitle: "उपभोक्ता आयु-वर्ग प्रगति", filtersTitle: "शोध फ़िल्टर करें",
    ageRetailerNote: "आयु-वर्ग फ़िल्टर केवल उपभोक्ताओं पर लागू होता है; दुकानदारों की आयु से तुलना नहीं होती।",
    filterCategory: "श्रेणियाँ (एक से अधिक चुनें)", filterType: "उत्तरदाता प्रकार", filterAge: "उपभोक्ता आयु वर्ग",
    filterProduct: "बताया गया उत्पाद", filterFrequency: "खरीद आवृत्ति", filterTry: "नया ब्रांड आज़माएँगे",
    filterRepeat: "दोबारा खरीदेंगे", filterFrom: "शुरुआत की तारीख", filterTo: "अंतिम तारीख",
    all: "सभी", consumers: "उपभोक्ता", retailers: "दुकानदार", any: "कोई भी", clear: "फ़िल्टर हटाएँ",
    matching: "मेल खाते जवाब", chartsTitle: "उत्तरदाताओं ने क्या बताया", productsTitle: "उत्पाद अवसरों की सूची",
    noData: "इन फ़िल्टर से कोई जवाब मेल नहीं खाता।", smallSample: "छोटा नमूना: पाँच से कम मेल खाते जवाब। रुझानों को खोजपूर्ण मानें, विश्वसनीय अनुमान नहीं।",
    productChart: "सबसे अधिक बताए उत्पाद", problemChart: "बताई गई उत्पाद समस्याएँ", frequencyChart: "खरीद आवृत्ति",
    interestChart: "आज़माने और दोबारा खरीदने की रुचि", retailerTitle: "दुकानदार प्रतिक्रिया", responsesTitle: "सहेजे जवाब",
    exportExcel: "Excel डाउनलोड करें (.xlsx)", exportWord: "Word रिपोर्ट बनाएँ (.docx)", exportFiltered: "एक्सपोर्ट सक्रिय डैशबोर्ड फ़िल्टर का उपयोग करेंगे।",
    reportDate: "रिपोर्ट की तारीख", insightsLabel: "खोजपूर्ण स्कोर—मांग का पूर्वानुमान नहीं।", opportunityReasons: "देखे गए प्रमाण",
    nextTest: "अगली जाँच", insufficient: "पर्याप्त डेटा नहीं — अधिक जवाब एकत्र करें।",
    settingsTitle: "शोध सेटिंग", maxResponses: "अधिकतम पूर्ण जवाब", reopen: "सर्वेक्षण खुला",
    enforceAge: "उपभोक्ता आयु-वर्ग कोटा लागू करें", saveSettings: "सेटिंग सहेजें", settingsSaved: "सेटिंग सहेजी और बदलाव दर्ज किया गया।",
    project: "शोध परियोजना", projectName: "नई परियोजना का नाम", startProject: "नई परियोजना शुरू करें (पुराने जवाब सुरक्षित रहेंगे)",
    archivedProject: "यह पिछली शोध परियोजना है। इसका डेटा देखा और एक्सपोर्ट किया जा सकता है; सेटिंग केवल सक्रिय परियोजना पर लागू होती है।",
    confirmProject: "नई DANA शोध परियोजना शुरू करें? पुराने जवाब पिछली परियोजना में सुरक्षित रहेंगे।",
    closedStatus: "सर्वेक्षण बंद", openStatus: "सर्वेक्षण खुला", latest: "नवीनतम सफल जमा",
    respondent: "उत्तरदाता", categoryCol: "श्रेणी", ageCol: "आयु वर्ग", typeCol: "प्रकार", submitted: "जमा किया",
    correct: "जवाब सुधारें", correctPrompt: "जवाब JSON संपादित करें। सुधार ऑडिट लॉग में दर्ज होंगे।",
    correctionSaved: "सुधार सहेजा और ऑडिट किया गया।", noResponses: "अभी कोई जवाब सहेजा नहीं गया।",
    submitError: "जमा नहीं हो सका", consentRequired: "कृपया भाग लेने की सहमति दें।",
    categoryRequired: "उत्तरदाता की श्रेणी चुनें।", ageRequired: "उपभोक्ता आयु वर्ग चुनें।",
    neutralNote: "कृपया अपने अनुभव के आधार पर जवाब दें। कोई जवाब सही या गलत नहीं है।",
    manualClosed: "प्रशासक ने फिलहाल यह शोध सर्वेक्षण बंद किया है।",
    dashboardNote: "व्यक्तिगत जवाब निजी हैं और केवल अधिकृत प्रशासकों को दिखेंगे।",
    adminSetup: "Supabase Auth में पहला एडमिन खाता बनाएँ, फिर उसका user ID README के अनुसार public.admin_users में जोड़ें।",
    save: "सहेजें", cancel: "रद्द करें", setupShort: "डेटाबेस सेट नहीं है", select: "चुनें…",
    purchase: "खरीद", heard: "जवाब", count: "गिनती", reportTitle: "DANA | बिहार स्थानीय खाद्य बाज़ार शोध",
    methodology: "कार्यप्रणाली", limitations: "सीमाएँ", opportunities: "संभावित अवसर", recommendations: "अगले सत्यापन चरण",
    noSummary: "अभी कोई वास्तविक जवाब उपलब्ध नहीं है। इस रिपोर्ट में निष्कर्ष नहीं हैं।"
  }
};

let language = "en";
let surveyStatus = null;
let dashboardStatus = null;
let activeView = "home";
let surveyKind = "consumer";
let adminSession = readSession();
let responses = [];
let projects = [];
let selectedProjectId = null;
let activeFilters = {};
let toastTimer;
let dashboardRefreshTimer;

function t(key) { return (labels[language] || labels.en)[key] || labels.en[key] || key; }
function text(key, lang = language) { return labels[lang][key] || labels.en[key] || key; }
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function categoryName(key) { return categories[key]?.[language] || key || "—"; }
function optionLabel(option) {
  if (language !== "hi") return option;
  const hindi = {
    Price: "कीमत", Quality: "गुणवत्ता", Freshness: "ताज़गी", Packaging: "पैकेजिंग",
    Availability: "उपलब्धता", Trust: "भरोसा", Other: "अन्य",
    Yes: "हाँ", Maybe: "शायद", No: "नहीं",
   Daily: "रोज़ाना", Weekly: "साप्ताहिक", "Every 2–3 weeks": "हर 2–3 सप्ताह", Monthly: "मासिक",
    "Every few months": "हर कुछ महीने", Rarely: "कभी-कभार", Other: "अन्य",
  };
  return hindi[option] || option;
}
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
}
function setLanguage(value) {
  language = value === "hi" ? "hi" : "en";
  localStorage.setItem("dana-language", language);
  document.documentElement.lang = language;
  document.querySelectorAll("[data-t]").forEach(node => { node.textContent = t(node.dataset.t); });
  render();
}
languageSelect.value = localStorage.getItem("dana-language") || "en";
language = languageSelect.value;
languageSelect.addEventListener("change", () => setLanguage(languageSelect.value));
document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => {
  if (button.dataset.view === "survey") openSurvey(button.dataset.kind);
  else showView(button.dataset.view);
}));
document.querySelector("#brand-home").addEventListener("click", event => { event.preventDefault(); showView("home"); });

function readSession() {
  try { return JSON.parse(sessionStorage.getItem("dana-admin-session") || "null"); } catch { return null; }
}
function saveSession(value) {
  adminSession = value;
  if (value) sessionStorage.setItem("dana-admin-session", JSON.stringify(value));
  else sessionStorage.removeItem("dana-admin-session");
}
function configured() { return Boolean(config.supabaseUrl && config.supabaseAnonKey); }
function apiUrl(path) { return `${String(config.supabaseUrl || "").replace(/\/+$/, "")}${path}`; }
async function request(path, options = {}, auth = false, retried = false) {
  if (!configured()) throw new Error(t("setupText"));
  const headers = { apikey: config.supabaseAnonKey, "Content-Type": "application/json", ...(options.headers || {}) };
  if (auth && adminSession?.access_token) headers.Authorization = `Bearer ${adminSession.access_token}`;
  const response = await fetch(apiUrl(path), { ...options, headers });
  if (response.status === 401 && auth && !retried && adminSession?.refresh_token) {
    const refreshed = await fetch(apiUrl("/auth/v1/token?grant_type=refresh_token"), {
      method: "POST", headers: { apikey: config.supabaseAnonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: adminSession.refresh_token })
    });
    if (refreshed.ok) {
      const next = await refreshed.json();
      saveSession(next);
      return request(path, options, auth, true);
    }
    saveSession(null);
  }
  const body = await response.text();
  let data = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (!response.ok) throw new Error(data?.message || data?.msg || data?.hint || data?.error_description || data?.error || `Request failed (${response.status})`);
  return data;
}
async function rpc(name, args = {}, auth = false) {
  return request(`/rest/v1/rpc/${name}`, { method: "POST", body: JSON.stringify(args) }, auth);
}
async function refreshStatus() {
  if (!configured()) { surveyStatus = null; return; }
  surveyStatus = await rpc("get_survey_status");
}
function currentClosed() { return Boolean(surveyStatus && !surveyStatus.is_open); }
function showView(view) {
  clearInterval(dashboardRefreshTimer);
  dashboardRefreshTimer = null;
  activeView = view;
  languageSelect.disabled = view === "survey";
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function openSurvey(kind) {
  clearInterval(dashboardRefreshTimer);
  dashboardRefreshTimer = null;
  surveyKind = kind;
  activeView = "survey";
  languageSelect.disabled = true;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function render() {
  document.querySelectorAll(".nav-link").forEach(button => button.classList.toggle("active",
    button.dataset.view === activeView && (activeView !== "survey" || button.dataset.kind === surveyKind)));
  if (activeView === "home") renderHome();
  else if (activeView === "survey") renderSurvey();
  else renderAdmin();
}
function statusStrip() {
  if (!surveyStatus) return `<div class="notice warn">${esc(configured() ? t("statusError") : t("setupText"))}</div>`;
  const count = surveyStatus?.total || 0;
  const limit = surveyStatus?.limit || 35;
  const remaining = surveyStatus?.remaining ?? limit;
  const percent = Math.min(100, Math.round(count / Math.max(1, limit) * 100));
  return `<div class="status-strip"><div><div class="status-label">${esc(t("responseLimit"))}</div><div class="status-number">${count} / ${limit} <span class="small">${esc(t("respondents"))}</span></div></div><div class="progress" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div><div><div class="status-label">${esc(t("remaining"))}</div><div class="status-number">${remaining}</div></div></div>`;
}
function renderHome() {
  const closed = currentClosed();
  const reached = Boolean(surveyStatus && surveyStatus.total >= surveyStatus.limit);
  const unavailable = !configured() || !surveyStatus;
  const adminButton = configured() ? `<button class="btn btn-light" data-action="admin">${esc(t("adminButton"))} →</button>` : "";
  app.innerHTML = `<section class="hero"><div class="container hero-grid"><div>
    <div class="eyebrow">${esc(t("heroEyebrow"))}</div><h1>${t("heroTitle")}</h1><div class="tagline">${esc(t("tagline"))}</div>
    <p class="hero-copy">${esc(t("heroCopy"))}</p><div class="hero-actions">
      <button class="btn btn-primary" data-action="consumer" ${closed || unavailable ? "disabled" : ""}>${esc(t("startConsumer"))} <span aria-hidden="true">→</span></button>
      <button class="btn btn-outline" data-action="retailer" ${closed || unavailable ? "disabled" : ""}>${esc(t("startRetailer"))} <span aria-hidden="true">→</span></button>${adminButton}
    </div><p class="hero-note">${esc(t("purposeTitle"))} ${esc(t("purpose"))}</p>
  </div><div class="hero-art" aria-label="DANA seed illustration"><div class="art-sun"></div>
    <svg class="grain-illustration" viewBox="0 0 330 280" aria-hidden="true"><path d="M165 251V75m0 127c-47-8-84-34-104-77m104 47c42-10 75-36 94-77m-94 52c-29-11-51-31-65-60m65 35c28-12 49-33 62-61M161 239c-39 3-74-5-101-25m109 15c35 3 65-5 93-25"/>
      <path d="M61 101c30 4 50 20 63 49-29 1-49-13-63-49Zm130 4c13-29 35-45 65-50-13 34-35 50-65 50ZM101 57c28 12 44 33 48 63-28-8-45-28-48-63Zm81 5c20-25 45-36 75-33-22 29-46 41-75 33Zm-29-32c23 21 31 47 24 77-23-18-32-43-24-77Zm-83 162c31-5 57 3 79 24-30 12-56 5-79-24Zm174 0c-31-5-57 3-79 24 30 12 56 5 79-24Z"/></svg>
    <div class="art-caption">Bihar ki mitti se, har ghar tak.</div></div></div></section>
    <section class="container" style="padding-top:20px">${statusStrip()}${closed ? `<div class="notice warn" style="margin-top:14px"><strong>${esc(reached ? t("closedTitle") : t("surveyClosed"))}.</strong> ${esc(reached ? t("closedCopy") : t("manualClosed"))}</div>` : ""}</section>
    <section class="section"><div class="container"><div class="section-heading"><div><div class="eyebrow">${esc(t("purposeTitle"))}</div><h2>${esc(t("howTitle"))}</h2></div><p>${esc(t("howCopy"))}</p></div>
    <div class="card-grid"><article class="card feature-card"><div class="feature-icon" aria-hidden="true">◉</div><h3>${esc(t("consumerTitle"))}</h3><p>${esc(t("consumerCopy"))}</p></article>
      <article class="card feature-card"><div class="feature-icon" aria-hidden="true">⌂</div><h3>${esc(t("retailerTitle"))}</h3><p>${esc(t("retailerCopy"))}</p></article>
      <article class="card feature-card"><div class="feature-icon" aria-hidden="true">✳</div><h3>${esc(t("purposeTitle"))}</h3><p>${esc(t("purpose"))}</p></article></div>
    <div class="privacy-box"><strong>${esc(t("privacyTitle"))}</strong> ${esc(t("privacy"))}</div></div></section>
    ${!configured() ? `<section class="container" style="padding-bottom:36px"><div class="notice warn"><strong>${esc(t("setup"))}.</strong> ${esc(t("setupText"))}</div></section>` : ""}`;
  app.querySelector('[data-action="consumer"]')?.addEventListener("click", () => openSurvey("consumer"));
  app.querySelector('[data-action="retailer"]')?.addEventListener("click", () => openSurvey("retailer"));
  app.querySelector('[data-action="admin"]')?.addEventListener("click", () => showView("admin"));
}
function inputControl(question) {
  const id = `answer-${question.key}`;
  const voiceId = `voice-${question.key}`;
  let control;
  if (question.type === "problem") {
    control = `<div class="input-row"><input class="field" id="${voiceId}" data-choice-transcript="${question.key}" placeholder="${language === "hi" ? "बोली गई समस्या (संपादित करें, फिर विकल्प चुनें)" : "Spoken problem (edit, then choose an option)"}"><button class="voice-btn" type="button" data-voice="${voiceId}" aria-label="${esc(t("listen"))}" title="${esc(t("listen"))}">🎙</button><button class="edit-btn" type="button" data-edit="${voiceId}" aria-label="${esc(t("editAnswer"))}" title="${esc(t("editAnswer"))}">✎</button></div>
      <div class="choice-list" style="margin-top:9px">${question.options.map(option => `<label class="choice"><input type="radio" name="${question.key}" value="${esc(option)}" required> ${esc(optionLabel(option))}</label>`).join("")}</div>
      <input class="field" id="problem-other" name="problem_other" placeholder="${language === "hi" ? "अन्य समस्या (वैकल्पिक)" : "Other problem (optional)"}" style="margin-top:9px">`;
  } else if (question.type === "radio") {
    control = `<div class="input-row"><input class="field" id="${voiceId}" data-choice-transcript="${question.key}" placeholder="${language === "hi" ? "बोला गया जवाब (संपादित करें, फिर विकल्प चुनें)" : "Spoken answer (edit, then choose an option)"}"><button class="voice-btn" type="button" data-voice="${voiceId}" aria-label="${esc(t("listen"))}" title="${esc(t("listen"))}">🎙</button><button class="edit-btn" type="button" data-edit="${voiceId}" aria-label="${esc(t("editAnswer"))}" title="${esc(t("editAnswer"))}">✎</button></div>
      <div class="choice-list" style="margin-top:9px">${question.options.map(option => `<label class="choice"><input type="radio" name="${question.key}" value="${esc(option)}" required> ${esc(optionLabel(option))}</label>`).join("")}</div>`;
  } else if (question.type === "select") {
    control = `<div class="input-row"><input class="field" id="${voiceId}" data-choice-transcript="${question.key}" placeholder="${language === "hi" ? "बोला गया जवाब (संपादित करें, फिर विकल्प चुनें)" : "Spoken answer (edit, then choose an option)"}"><button class="voice-btn" type="button" data-voice="${voiceId}" aria-label="${esc(t("listen"))}" title="${esc(t("listen"))}">🎙</button><button class="edit-btn" type="button" data-edit="${voiceId}" aria-label="${esc(t("editAnswer"))}" title="${esc(t("editAnswer"))}">✎</button></div>
      <select class="field" id="${id}" name="${question.key}" required style="margin-top:9px"><option value="">${esc(t("select"))}</option>${question.options.map(option => `<option value="${esc(option)}">${esc(optionLabel(option))}</option>`).join("")}</select>`;
  } else if (question.type === "number") {
    control = `<div class="input-row"><input class="field" id="${id}" name="${question.key}" type="number" min="0" max="1000000" step="0.01" inputmode="decimal" placeholder="${esc(question.placeholder || "")}" required><button class="voice-btn" type="button" data-voice="${id}" aria-label="${esc(t("listen"))}" title="${esc(t("listen"))}">🎙</button><button class="edit-btn" type="button" data-edit="${id}" aria-label="${esc(t("editAnswer"))}" title="${esc(t("editAnswer"))}">✎</button></div>`;
  } else {
    const textarea = question.type === "textarea";
    control = `<div class="input-row">${textarea
      ? `<textarea class="field" id="${id}" name="${question.key}" rows="2" maxlength="4000" placeholder="${esc(question.placeholder || "")}" required></textarea>`
      : `<input class="field" id="${id}" name="${question.key}" maxlength="4000" placeholder="${esc(question.placeholder || "")}" required>`}
      <button class="voice-btn" type="button" data-voice="${id}" aria-label="${esc(t("listen"))}" title="${esc(t("listen"))}">🎙</button><button class="edit-btn" type="button" data-edit="${id}" aria-label="${esc(t("editAnswer"))}" title="${esc(t("editAnswer"))}">✎</button></div>`;
  }
  return control;
}
function surveyQuestionGroups(isConsumer) {
  if (!isConsumer) return questions.retailer.map(question => ({ title: question[language], fields: [question] }));
  const fields = Object.fromEntries(questions.consumer.map(question => [question.key, question]));
  const prompts = language === "hi" ? [
    "आप बिहार के कौन-से स्थानीय खाद्य या कृषि उत्पाद अभी खरीदते हैं?",
    "आप इन्हें आमतौर पर कहाँ से खरीदते हैं, और कौन-सा ब्रांड या विक्रेता चुनते हैं?",
    "इन उत्पादों में सबसे बड़ी समस्या क्या है: कीमत, गुणवत्ता, ताज़गी, पैकेजिंग, उपलब्धता, भरोसा या कुछ और?",
    "आप इन उत्पादों को कितनी बार खरीदते हैं?",
    "आपको किस पैक का आकार पसंद है और आप आमतौर पर कितनी कीमत देते हैं?",
    "यदि नया स्थानीय ब्रांड अच्छी गुणवत्ता, स्वच्छ रख-रखाव और सुविधाजनक पैक उचित कीमत पर दे, तो क्या आप उसे आज़माएँगे? क्यों या क्यों नहीं?",
    "यदि नमूना पसंद आए, तो क्या आप उसका भुगतान करके दोबारा खरीदेंगे? आपके निर्णय को क्या प्रभावित करेगा?"
  ] : [
    questions.consumer[0].en,
    questions.consumer[1].en,
    "What is the biggest problem with these products: price, quality, freshness, packaging, availability, trust or something else?",
    questions.consumer[3].en,
    "What pack size do you prefer, and what price do you usually pay?",
    "If a new local brand offered good quality, hygienic handling and convenient packaging at a reasonable price, would you try it? Why or why not?",
    "If you liked a sample, would you pay for it and buy it again? What would influence your decision?"
  ];
  return [
    { title: prompts[0], fields: [fields.products] },
    { title: prompts[1], fields: [fields.sources] },
    { title: prompts[2], fields: [fields.problems] },
    { title: prompts[3], fields: [fields.frequency] },
    { title: prompts[4], fields: [fields.pack_size, fields.price] },
    { title: prompts[5], fields: [fields.try_new, fields.try_reason] },
    { title: prompts[6], fields: [fields.repeat_buy, fields.repeat_factors] }
  ];
}
function renderQuestionGroup(group, number) {
  return `<section class="question"><div class="question-head"><span class="qnum">${number}</span><div><h3>${esc(group.title)}</h3></div>
    <button class="voice-btn" type="button" data-speak="${esc(group.title)}" aria-label="${esc(t("speak"))}" title="${esc(t("speak"))}">🔊</button></div>
    ${group.fields.map((question, index) => `<div ${index ? 'style="margin-top:12px"' : ""}>${index ? `<label class="small" for="answer-${esc(question.key)}">${esc(question[language])}</label>` : ""}${inputControl(question)}</div>`).join("")}</section>`;
}
function renderSurvey() {
  if (!configured() || !surveyStatus) {
    app.innerHTML = `<section class="page-head"><div class="container"><div class="eyebrow">DANA · Har Ghar DANA</div><h1>${esc(t("setup"))}</h1><p>${esc(configured() ? t("statusError") : t("setupText"))}</p></div></section><div class="container survey-wrap"><div class="notice warn">${esc(configured() ? t("statusError") : t("setupText"))}</div><button class="btn btn-outline" data-action="home" style="margin-top:18px">← ${esc(t("navHome"))}</button></div>`;
    app.querySelector('[data-action="home"]').addEventListener("click", () => showView("home"));
    return;
  }
  if (currentClosed()) {
    const reached = surveyStatus.total >= surveyStatus.limit;
    app.innerHTML = `<section class="page-head"><div class="container"><div class="eyebrow">DANA · Har Ghar DANA</div><h1>${esc(reached ? t("closedTitle") : t("surveyClosed"))}</h1><p>${esc(reached ? t("closedCopy") : t("manualClosed"))}</p></div></section><div class="container survey-wrap"><div class="notice warn">${esc(reached ? t("statusClosed") : t("manualClosed"))}</div><button class="btn btn-outline" data-action="home" style="margin-top:18px">← ${esc(t("navHome"))}</button></div>`;
    app.querySelector('[data-action="home"]').addEventListener("click", () => showView("home"));
    return;
  }
  const isConsumer = surveyKind === "consumer";
  const groups = surveyQuestionGroups(isConsumer);
  const unavailable = !configured();
  app.innerHTML = `<section class="page-head"><div class="container"><div class="eyebrow">DANA · Har Ghar DANA</div><h1>${esc(t(isConsumer ? "surveyConsumer" : "surveyRetailer"))}</h1><p>${esc(t("neutralNote"))}</p></div></section>
    <div class="survey-wrap"><div class="survey-shell"><div class="survey-top"><span class="badge">${esc(isConsumer ? t("consumers") : t("retailers"))}</span><span class="steps">${groups.length} ${language === "hi" ? "प्रश्न" : "questions"} · ${esc(t("progress"))}</span></div>
    ${unavailable ? `<div class="notice warn" style="margin:16px 20px 0">${esc(t("setupText"))}</div>` : ""}
    <form id="survey-form" novalidate><section class="question"><div class="question-head"><span class="qnum">•</span><div><h3>${esc(t("category"))}</h3></div></div>
    ${isConsumer ? `<select class="field" name="category" id="category" required><option value="">${esc(t("chooseCategory"))}</option>${categoryKeys.filter(k => k !== "retailer").map(k => `<option value="${k}">${esc(categoryName(k))}</option>`).join("")}</select>
    <label class="small" for="age-group" style="display:block;margin:13px 0 6px">${esc(t("age"))}</label><select class="field" name="age_group" id="age-group" required><option value="">${esc(t("chooseAge"))}</option>${Object.keys(ageTargets).map(k => `<option value="${k}">${ageLabels[k]}</option>`).join("")}</select>` :
      `<select class="field" name="category" id="category" required><option value="retailer">${esc(categoryName("retailer"))}</option></select>`}
    </section>${groups.map((group, index) => renderQuestionGroup(group, index + 1)).join("")}
    <section class="question"><label class="choice" style="width:100%;line-height:1.5"><input name="consent" type="checkbox" required> ${esc(t("consent"))}</label></section>
    <p id="survey-error" class="form-error hidden" role="alert"></p><div class="survey-bottom"><span class="small">🔒 ${esc(t("privacyTitle"))}</span><button class="btn btn-primary" id="submit-survey" type="submit" ${unavailable ? "disabled" : ""}>${esc(t("submit"))} <span aria-hidden="true">→</span></button></div></form></div>
    <p class="small" style="margin:13px 5px">${esc(t("micHelp"))}</p><div id="voice-message" class="small hidden" role="status" style="margin:0 5px 12px"></div></div>`;
  const form = app.querySelector("#survey-form");
  form.addEventListener("submit", submitSurvey);
  form.addEventListener("click", handleSurveyAction);
  app.querySelector("#category").addEventListener("change", () => renderQuotaNotice());
  app.querySelector("#age-group")?.addEventListener("change", () => renderQuotaNotice());
  renderQuotaNotice();
}
function renderQuotaNotice() {
  const holder = app.querySelector("#quota-notice");
  holder?.remove();
  const submitButton = app.querySelector("#submit-survey");
  if (submitButton) submitButton.disabled = !configured();
  if (!surveyStatus) return;
  const category = app.querySelector("#category")?.value;
  const age = app.querySelector("#age-group")?.value;
  let message = "";
  let full = false;
  if (category && category !== "retailer") {
    const target = Number(surveyStatus.category_quotas?.[category] ?? 0);
    const count = Number(surveyStatus.category_counts?.[category] ?? 0);
    if (count >= target) { full = true; message = `${t("categoryFull")}: ${categoryName(category)} (${count}/${target})`; }
  } else if (category === "retailer") {
    const count = Number(surveyStatus.category_counts?.retailer ?? 0);
    const target = Number(surveyStatus.category_quotas?.retailer ?? 5);
    if (count >= target) { full = true; message = `${t("categoryFull")}: ${categoryName("retailer")} (${count}/${target})`; }
  }
  if (!full && age && surveyStatus.age_quota_enforced) {
    const count = Number(surveyStatus.age_counts?.[age] ?? 0);
    const target = ageTargets[age];
    if (count >= target) { full = true; message = `${t("categoryFull")}: ${ageLabels[age]} (${count}/${target})`; }
  }
  if (!message) return;
  const note = document.createElement("div");
  note.id = "quota-notice";
  note.className = "notice warn";
  note.style.margin = "12px 20px 0";
  note.textContent = message;
  app.querySelector("#survey-form").prepend(note);
  submitButton.disabled = true;
}
let speechRecognition = null;
function handleSurveyAction(event) {
  const edit = event.target.closest("[data-edit]");
  if (edit) {
    event.preventDefault();
    const target = document.getElementById(edit.dataset.edit);
    target?.focus();
    if (target && "select" in target) target.select();
    return;
  }
  const voice = event.target.closest("[data-voice]");
  if (voice) {
    event.preventDefault();
    const target = document.getElementById(voice.dataset.voice);
    if (!("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      const message = app.querySelector("#voice-message");
      message.textContent = t("micUnavailable");
      message.classList.remove("hidden");
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (speechRecognition) {
      speechRecognition.stop();
      speechRecognition = null;
      voice.classList.remove("listening");
      voice.setAttribute("aria-label", t("listen"));
      return;
    }
    const recognition = new Recognition();
    recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    voice.classList.add("listening");
    voice.setAttribute("aria-label", t("stop"));
    const message = app.querySelector("#voice-message");
    message.textContent = t("listen") + "…";
    message.classList.remove("hidden");
    recognition.onresult = result => {
      const words = Array.from(result.results).map(row => row[0].transcript).join("");
      if (target) target.value = words;
      if (result.results[result.results.length - 1].isFinal) {
        const group = target?.dataset.choiceTranscript;
        if (group) applySpokenChoice(group, words);
        message.textContent = `${t("editAnswer")}: ${words}`;
      }
    };
    recognition.onerror = error => {
      message.textContent = error.error === "not-allowed" ? "Microphone permission was not granted. You can type the answer." : `Speech recognition error: ${error.error}`;
    };
    recognition.onend = () => { voice.classList.remove("listening"); voice.setAttribute("aria-label", t("listen")); speechRecognition = null; };
    speechRecognition = recognition;
    try { recognition.start(); } catch (error) { message.textContent = error.message; speechRecognition = null; voice.classList.remove("listening"); }
    return;
  }
  const speak = event.target.closest("[data-speak]");
  if (speak) {
    event.preventDefault();
    if (!("speechSynthesis" in window)) { notify(t("micUnavailable")); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(speak.dataset.speak);
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(utterance);
  }
  function applySpokenChoice(group, transcript) {
    const normalized = transcript.trim().toLocaleLowerCase().replace(/[.,!?।]/g, "");
    if (!normalized) return;
    const options = Array.from(app.querySelectorAll(`[name="${group}"]`));
    const match = options.find(option => {
      const canonical = option.value.toLocaleLowerCase();
      const localized = optionLabel(option.value).toLocaleLowerCase();
      return normalized === canonical || normalized.includes(canonical) || normalized === localized || normalized.includes(localized);
    });
    if (match) {
      match.checked = true;
      match.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
}
async function submitSurvey(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const errorNode = form.querySelector("#survey-error");
  const submitButton = form.querySelector("#submit-survey");
  errorNode.classList.add("hidden");
  if (!configured()) { errorNode.textContent = t("setupText"); errorNode.classList.remove("hidden"); return; }
  const category = form.elements.category.value;
  const age = form.elements.age_group?.value || null;
  if (!category) { errorNode.textContent = t("categoryRequired"); errorNode.classList.remove("hidden"); return; }
  if (category !== "retailer" && !age) { errorNode.textContent = t("ageRequired"); errorNode.classList.remove("hidden"); return; }
  if (!form.elements.consent.checked) { errorNode.textContent = t("consentRequired"); errorNode.classList.remove("hidden"); return; }
  const answers = {};
  if (surveyKind === "consumer") {
    for (const question of questions.consumer) {
      if (question.key === "problems") {
        const selected = form.querySelector('[name="problems"]:checked')?.value || "";
        const other = form.elements.problem_other.value.trim();
        answers.problems = selected === "Other" && other ? `Other: ${other}` : selected;
      } else if (question.type === "radio") {
        answers[question.key] = form.querySelector(`[name="${question.key}"]:checked`)?.value || "";
      } else answers[question.key] = form.elements[question.key].value.trim();
    }
  } else {
    for (const question of questions.retailer) answers[question.key] = form.elements[question.key].value.trim();
  }
  const missing = Object.entries(answers).find(([, value]) => !String(value ?? "").trim());
  if (missing) {
    const field = form.elements[missing[0]] || form.querySelector(`[name="${missing[0]}"]`);
    errorNode.textContent = language === "hi" ? "कृपया सभी आवश्यक प्रश्नों के उत्तर दें।" : "Please answer all required questions.";
    errorNode.classList.remove("hidden");
    field?.focus();
    return;
  }
  if (surveyKind === "consumer" && (!Number.isFinite(Number(answers.price)) || Number(answers.price) < 0)) {
    errorNode.textContent = language === "hi" ? "कृपया रुपये में मान्य कीमत दर्ज करें।" : "Enter a valid price in rupees.";
    errorNode.classList.remove("hidden");
    form.elements.price.focus();
    return;
  }
  const storageKey = "dana-pending-respondent";
  let respondentId = sessionStorage.getItem(storageKey);
  if (!respondentId) { respondentId = crypto.randomUUID(); sessionStorage.setItem(storageKey, respondentId); }
  const categoryByKind = category;
  submitButton.disabled = true;
  submitButton.textContent = t("submitting");
  try {
    await rpc("submit_research_response", {
      p_respondent_id: respondentId, p_category: categoryByKind, p_age_group: categoryByKind === "retailer" ? null : age, p_answers: answers
    });
    sessionStorage.removeItem(storageKey);
    try { await refreshStatus(); } catch { surveyStatus = null; }
    notify(t("responseSaved"));
    if (adminSession?.access_token) await loadAdminData().catch(() => {});
    showCompletion();
  } catch (error) {
    errorNode.textContent = `${t("submitError")}: ${error.message || t("networkError")}`;
    errorNode.classList.remove("hidden");
    submitButton.disabled = false;
    submitButton.textContent = t("submit");
  }
}
function showCompletion() {
  const closed = currentClosed();
  languageSelect.disabled = false;
  app.innerHTML = `<section class="page-head"><div class="container"><div class="eyebrow">DANA · Har Ghar DANA</div><h1>${esc(language === "hi" ? "धन्यवाद!" : "Thank you!")}</h1><p>${esc(t("responseSaved"))}</p></div></section>
  <div class="container survey-wrap"><div class="notice">${esc(t("responseSaved"))}</div>${closed ? `<div class="notice warn" style="margin-top:12px">${esc(t("statusClosed"))}</div>` : statusStrip()}<button class="btn btn-primary" data-action="home" style="margin-top:18px">${esc(t("navHome"))} →</button></div>`;
  app.querySelector('[data-action="home"]').addEventListener("click", () => showView("home"));
}

function loginMarkup() {
  return `<section class="admin"><div class="container"><div class="card login-card"><div class="eyebrow">DANA · ${esc(t("navAdmin"))}</div><h2>${esc(t("login"))}</h2><p class="small">${esc(t("dashboardNote"))}</p>
  ${!configured() ? `<div class="notice warn">${esc(t("setupText"))}</div>` : ""}
  <form id="login-form"><label class="small" for="login-email">${esc(t("email"))}</label><input class="field" type="email" id="login-email" required autocomplete="username">
  <label class="small" for="login-password">${esc(t("password"))}</label><input class="field" type="password" id="login-password" required autocomplete="current-password">
  <p class="form-error hidden" id="login-error"></p><button class="btn btn-primary" type="submit" ${!configured() ? "disabled" : ""}>${esc(t("signIn"))} →</button></form>
  <p class="small" style="margin-top:16px">${esc(t("adminSetup"))}</p></div></div></section>`;
}
async function signIn(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const error = form.querySelector("#login-error");
  error.classList.add("hidden");
  try {
    const session = await request("/auth/v1/token?grant_type=password", {
      method: "POST", body: JSON.stringify({ email: form.elements["login-email"].value, password: form.elements["login-password"].value })
    });
    saveSession(session);
    const membership = await request(`/rest/v1/admin_users?select=user_id&user_id=eq.${encodeURIComponent(session.user.id)}`, {}, true);
    if (!membership?.length) { saveSession(null); throw new Error(t("noAdmin")); }
    await loadAdminData();
    render();
  } catch (failure) {
    error.textContent = failure.message || t("adminOnly");
    error.classList.remove("hidden");
  }
}
async function loadAdminData() {
  const currentStatus = await rpc("get_survey_status", {}, true);
  if (!selectedProjectId) selectedProjectId = currentStatus.project_id;
  const projectId = encodeURIComponent(selectedProjectId);
  const query = `/rest/v1/responses?select=respondent_id,project_id,respondent_type,category,age_group,answers,completed,submitted_at&completed=eq.true&project_id=eq.${projectId}&order=submitted_at.desc`;
  const [rows, status, projectRows] = await Promise.all([
    loadAllResponses(query),
    rpc("get_survey_status", { p_project_id: selectedProjectId }, true),
    request("/rest/v1/research_projects?select=id,name,is_active,created_at&order=created_at.desc", {}, true)
  ]);
  responses = rows || [];
  dashboardStatus = status;
  projects = projectRows || [];
}
async function loadAllResponses(query) {
  const allRows = [];
  for (let offset = 0; offset < 10000; offset += 1000) {
    const page = await request(query, { headers: { Range: `${offset}-${offset + 999}` } }, true);
    allRows.push(...page);
    if (page.length < 1000) break;
  }
  return allRows;
}
function renderAdmin() {
  if (!adminSession?.access_token) { app.innerHTML = loginMarkup(); app.querySelector("#login-form").addEventListener("submit", signIn); return; }
  app.innerHTML = `<section class="admin"><div class="container"><div class="notice">${esc(t("loading"))}</div></div></section>`;
  loadAdminData().then(() => {
    renderDashboard();
    clearInterval(dashboardRefreshTimer);
    dashboardRefreshTimer = setInterval(async () => {
      if (activeView !== "admin" || !adminSession?.access_token) return;
      try { await loadAdminData(); renderDashboard(); }
      catch (error) { notify(`Dashboard refresh failed: ${error.message || t("adminOnly")}`); }
    }, 30_000);
  }).catch(error => {
    app.innerHTML = `<section class="admin"><div class="container"><div class="notice warn">${esc(error.message || t("adminOnly"))}</div><button class="btn btn-outline" data-action="signout" style="margin-top:14px">${esc(t("signOut"))}</button></div></section>`;
    app.querySelector('[data-action="signout"]').addEventListener("click", signOut);
  });
}
function signOut() {
  saveSession(null);
  responses = [];
  projects = [];
  selectedProjectId = null;
  dashboardStatus = null;
  showView("admin");
}
function quotaRows(counts, quotas, labelsMap) {
  return Object.entries(quotas).map(([key, target]) => {
    const count = Number(counts?.[key] || 0);
    const percentage = Math.min(100, Math.round(count / Math.max(1, target) * 100));
    return `<div class="quota-row"><span>${esc(labelsMap[key] || categoryName(key))}</span><div class="progress" role="progressbar" aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percentage}%"></span></div><span class="count">${count}/${target}</span></div>`;
  }).join("");
}
function renderDashboard() {
  const filtered = filterResponses(responses, activeFilters);
  const consumers = responses.filter(row => row.respondent_type === "consumer").length;
  const retailers = responses.length - consumers;
  const latest = responses[0]?.submitted_at ? new Date(responses[0].submitted_at).toLocaleString() : "—";
  const selectedProject = projects.find(project => project.id === selectedProjectId);
  app.innerHTML = `<section class="admin"><div class="container"><div class="admin-head"><div><div class="eyebrow">DANA · Har Ghar DANA</div><h1>${esc(t("dashboard"))}</h1><p>${esc(t("dashboardNote"))}</p></div>
    <div class="admin-actions"><button class="btn btn-outline btn-small" data-action="excel">${esc(t("exportExcel"))}</button><button class="btn btn-primary btn-small" data-action="word">${esc(t("exportWord"))}</button><button class="btn btn-light btn-small" data-action="signout">${esc(t("signOut"))}</button></div></div>
    <div class="kpis"><div class="kpi"><div class="kpi-label">${esc(t("total"))}</div><div class="kpi-value">${responses.length} / ${esc(dashboardStatus?.limit ?? 35)}</div><div class="kpi-sub">${Math.round(responses.length / Math.max(1, dashboardStatus?.limit ?? 35) * 100)}% ${esc(t("progress"))}</div></div>
    <div class="kpi"><div class="kpi-label">${esc(t("consumerCount"))}</div><div class="kpi-value">${consumers}</div><div class="kpi-sub">${esc(t("respondents"))}</div></div>
    <div class="kpi"><div class="kpi-label">${esc(t("retailerCount"))}</div><div class="kpi-value">${retailers}</div><div class="kpi-sub">${esc(t("respondents"))}</div></div>
    <div class="kpi"><div class="kpi-label">${esc(t("latest"))}</div><div class="kpi-value" style="font-size:15px">${esc(latest)}</div><div class="kpi-sub">${dashboardStatus?.is_open ? t("openStatus") : t("closedStatus")}</div></div></div>
    <section class="panel" style="margin-bottom:16px"><label class="small" for="project-picker">${esc(t("project"))}</label><select id="project-picker" class="field" style="margin-top:7px">${projects.map(project=>`<option value="${esc(project.id)}" ${project.id===selectedProjectId?"selected":""}>${esc(project.name)}${project.is_active?" · active":""}</option>`).join("")}</select><p class="small" style="margin:8px 0 0">${esc(selectedProject?.name || dashboardStatus?.project_name || "")}</p></section>
    <div class="admin-grid"><section class="panel"><h2>${esc(t("categoriesTitle"))}</h2>${quotaRows(dashboardStatus?.category_counts, dashboardStatus?.category_quotas || {}, Object.fromEntries(categoryKeys.map(key => [key, categoryName(key)])))}</section>
    <section class="panel"><h2>${esc(t("agesTitle"))}</h2>${quotaRows(dashboardStatus?.age_counts, ageTargets, ageLabels)}<p class="small">${dashboardStatus?.age_quota_enforced ? esc(t("enforceAge")) : (language === "hi" ? "आयु-वर्ग कोटा लागू नहीं है।" : "Age-group quota enforcement is off.")}</p></section></div>
    <section class="panel"><h2>${esc(t("filtersTitle"))}</h2>${filterMarkup()}${activeFilters.age && (activeFilters.type === "retailer" || activeFilters.categories?.includes("retailer")) ? `<div class="notice" style="margin:10px 0">${esc(t("ageRetailerNote"))}</div>` : ""}<div class="filter-actions"><span class="matching">${esc(t("matching"))}: <strong>${filtered.length}</strong> / ${responses.length} · ${esc(filtered.length === responses.length ? t("fullSample") : t("filteredSample"))}</span><button class="btn btn-light btn-small" data-action="clear">${esc(t("clear"))}</button></div>${filtered.length < 5 ? `<div class="notice warn" style="margin-bottom:15px">${esc(t("smallSample"))}</div>` : ""}
    <p class="small">${esc(t("exportFiltered"))} ${esc(t("dashboardNote"))}</p></section>
    <div class="admin-grid"><section class="panel"><h2>${esc(t("chartsTitle"))}</h2><h3>${esc(t("productChart"))}</h3><div id="product-chart" class="chart-list">${barChart(productCounts(filtered, "consumer"))}</div><h3 style="margin-top:20px">${esc(t("problemChart"))}</h3><div id="problem-chart" class="chart-list">${barChart(answerCounts(filtered.filter(r => r.respondent_type === "consumer"), "problems"))}</div></section>
    <section class="panel"><h2>${esc(t("chartsTitle"))}</h2><h3>${esc(t("frequencyChart"))}</h3><div class="chart-list">${barChart(answerCounts(filtered.filter(r => r.respondent_type === "consumer"), "frequency"))}</div><h3 style="margin-top:20px">${esc(t("interestChart"))}</h3><div class="chart-list">${barChart(interestCounts(filtered))}</div></section></div>
    <section class="panel" style="margin-bottom:16px"><h2>${esc(t("productsTitle"))}</h2><p class="small">${esc(t("insightsLabel"))} ${esc(t("smallSample"))}</p>${renderOpportunities(filtered)}</section>
    <section class="panel" style="margin-bottom:16px"><h2>${esc(t("retailerTitle"))}</h2>${renderRetailerSummary(filtered)}</section>
    <section class="panel" style="margin-bottom:16px"><h2>${esc(t("responsesTitle"))} <span class="badge">${filtered.length}</span></h2>${renderResponseTable(filtered)}</section>
    <section class="panel"><h2>${esc(t("settingsTitle"))}</h2>${dashboardStatus?.is_active_project ? `<form id="settings-form" class="settings-grid">
      <label>${esc(t("maxResponses"))}<input name="max_responses" type="number" min="1" max="10000" required value="${esc(dashboardStatus?.limit || 35)}"></label>
      <label class="checkline"><input name="is_open" type="checkbox" ${dashboardStatus?.is_open ? "checked" : ""}> ${esc(t("reopen"))}</label>
      <label class="checkline"><input name="age_quota_enforced" type="checkbox" ${dashboardStatus?.age_quota_enforced ? "checked" : ""}> ${esc(t("enforceAge"))}</label>
      <label class="checkline"><input name="new_project" type="checkbox"> ${esc(t("startProject"))}</label>
      <label class="project-name-field hidden">${esc(t("projectName"))}<input name="project_name" maxlength="100"></label>
      <button class="btn btn-primary btn-small" type="submit">${esc(t("saveSettings"))}</button></form><p class="small">${esc(t("adminSetup"))}</p>` : `<div class="notice">${esc(t("archivedProject"))}</div>`}</section>
    </div></section>`;
  app.querySelector('[data-action="signout"]').addEventListener("click", signOut);
  app.querySelector('[data-action="clear"]').addEventListener("click", () => { activeFilters = {}; renderDashboard(); });
  app.querySelector('[data-action="excel"]').addEventListener("click", () => downloadWorkbook(filtered));
  app.querySelector('[data-action="word"]').addEventListener("click", () => downloadReport(filtered));
   const wordBtn = app.querySelector('[data-action="word"]');
  if (wordBtn && !app.querySelector('[data-action="ppt"]')) {
    const pptBtn = document.createElement("button");
    pptBtn.className = "btn btn-outline btn-small";
    pptBtn.dataset.action = "ppt";
    pptBtn.textContent = "Export PPT";
    pptBtn.addEventListener("click", () => downloadPptReport(filtered));
    wordBtn.after(pptBtn);
  }
  
  app.querySelector("#project-picker").addEventListener("change", async event => {
    selectedProjectId = event.currentTarget.value;
    try { await loadAdminData(); renderDashboard(); }
    catch (error) { notify(error.message || t("adminOnly")); }
  });
  app.querySelectorAll("[data-filter]").forEach(control => control.addEventListener("input", updateFilters));
  app.querySelectorAll("[data-filter]").forEach(control => control.addEventListener("change", updateFilters));
  app.querySelector("#settings-form")?.addEventListener("submit", saveSettings);
  app.querySelector("#settings-form")?.elements.new_project.addEventListener("change", event => {
    app.querySelector(".project-name-field").classList.toggle("hidden", !event.currentTarget.checked);
  });
  app.querySelectorAll("[data-correct]").forEach(button => button.addEventListener("click", correctResponse));
}
function filterMarkup() {
  const filters = activeFilters;
  const categoryOptions = categoryKeys.map(key => `<option value="${key}" ${filters.categories?.includes(key) ? "selected" : ""}>${esc(categoryName(key))}</option>`).join("");
  const freq = ["Daily", "Weekly", "Every 2–3 weeks", "Monthly", "Every few months", "Rarely", "other"];
  const yesNo = ["Yes", "Maybe", "No"];
  return `<div class="filters"><label>${esc(t("filterCategory"))}<select data-filter="categories" multiple size="3">${categoryOptions}</select></label>
  <label>${esc(t("filterType"))}<select data-filter="type"><option value="">${esc(t("all"))}</option><option value="consumer" ${filters.type === "consumer" ? "selected" : ""}>${esc(t("consumers"))}</option><option value="retailer" ${filters.type === "retailer" ? "selected" : ""}>${esc(t("retailers"))}</option></select></label>
  <label>${esc(t("filterAge"))}<select data-filter="age"><option value="">${esc(t("all"))}</option>${Object.keys(ageTargets).map(key => `<option value="${key}" ${filters.age === key ? "selected" : ""}>${ageLabels[key]}</option>`).join("")}</select></label>
  <label>${esc(t("filterProduct"))}<input data-filter="product" type="search" placeholder="${language === "hi" ? "उत्पाद का नाम" : "Search product"}" value="${esc(filters.product || "")}"></label>
  <label>${esc(t("filterFrequency"))}<select data-filter="frequency"><option value="">${esc(t("all"))}</option>${freq.map(x => `<option ${filters.frequency === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>
  <label>${esc(t("filterTry"))}<select data-filter="try"><option value="">${esc(t("any"))}</option>${yesNo.map(x => `<option ${filters.try === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>
  <label>${esc(t("filterRepeat"))}<select data-filter="repeat"><option value="">${esc(t("any"))}</option>${yesNo.map(x => `<option ${filters.repeat === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>
  <label>${esc(t("filterFrom"))}<input data-filter="from" type="date" value="${esc(filters.from || "")}"></label>
  <label>${esc(t("filterTo"))}<input data-filter="to" type="date" value="${esc(filters.to || "")}"></label></div>`;
}
function updateFilters() {
  const read = selector => app.querySelector(`[data-filter="${selector}"]`);
  const categoriesSelected = Array.from(read("categories").selectedOptions).map(option => option.value);
  activeFilters = {
    categories: categoriesSelected,
    type: read("type").value,
    age: read("age").value,
    product: read("product").value,
    frequency: read("frequency").value,
    try: read("try").value,
    repeat: read("repeat").value,
    from: read("from").value,
    to: read("to").value
  };
  renderDashboard();
}
function filterResponses(rows, filters) {
  return rows.filter(row => {
    if (filters.categories?.length && !filters.categories.includes(row.category)) return false;
    if (filters.type && row.respondent_type !== filters.type) return false;
    if (filters.age && row.age_group !== filters.age) return false;
    if (filters.product && !String(row.answers?.products || "").toLocaleLowerCase().includes(filters.product.toLocaleLowerCase())) return false;
    if (filters.frequency && row.answers?.frequency !== filters.frequency) return false;
    if (filters.try && row.answers?.try_new !== filters.try) return false;
    if (filters.repeat && row.answers?.repeat_buy !== filters.repeat) return false;
    const date = new Date(row.submitted_at);
    if (filters.from && date < new Date(`${filters.from}T00:00:00`)) return false;
    if (filters.to && date > new Date(`${filters.to}T23:59:59`)) return false;
    return true;
  });
}
function splitTerms(value) {
  return String(value || "").split(/[,;\n]+/).map(term => term.trim()).filter(Boolean);
}
function productCounts(rows, type = null) {
  const tally = new Map();
  rows.filter(row => !type || row.respondent_type === type).forEach(row => splitTerms(row.answers?.products).forEach(term => {
    const key = term.toLocaleLowerCase();
    const current = tally.get(key) || { label: term, value: 0 };
    current.value++;
    tally.set(key, current);
  }));
  return [...tally.values()].sort((a, b) => b.value - a.value).slice(0, 8);
}
function answerCounts(rows, key) {
  const tally = new Map();
  rows.forEach(row => splitTerms(row.answers?.[key]).forEach(term => tally.set(term.trim(), (tally.get(term.trim()) || 0) + 1)));
  return [...tally].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 8);
}
function interestCounts(rows) {
  const out = [];
  for (const [key, title] of [["try_new", "Trial"], ["repeat_buy", "Repeat purchase"]]) {
    for (const { label, value } of answerCounts(rows.filter(row => row.respondent_type === "consumer"), key)) {
      out.push({ label: `${title} · ${label}`, value });
    }
  }
  return out.sort((a, b) => b.value - a.value);
}
function barChart(data) {
  if (!data.length) return `<div class="empty">${esc(t("noData"))}</div>`;
  const max = Math.max(...data.map(item => item.value), 1);
  return data.map(item => `<div class="bar-row"><span title="${esc(item.label)}">${esc(item.label)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, item.value / max * 100)}%"></div></div><span>${item.value}</span></div>`).join("");
}
function opportunityRankings(rows) {
  const consumers = rows.filter(row => row.respondent_type === "consumer");
  const retailers = rows.filter(row => row.respondent_type === "retailer");
  const products = productCounts(consumers, "consumer");
  if (consumers.length < 5 || !products.length) return [];
  const max = Math.max(...products.map(p => p.value), 1);
  return products.map(product => {
    const term = product.label.toLocaleLowerCase();
    const mentions = consumers.filter(row => splitTerms(row.answers?.products).some(value => value.toLocaleLowerCase() === term));
    const retailerMentions = retailers.filter(row => splitTerms(row.answers?.products).some(value => value.toLocaleLowerCase() === term)).length;
    const positiveTrial = mentions.filter(row => row.answers.try_new === "Yes").length;
    const positiveRepeat = mentions.filter(row => row.answers.repeat_buy === "Yes").length;
    const problemCount = mentions.filter(row => Boolean(row.answers.problems)).length;
    const purchaseOften = mentions.filter(row => ["Weekly", "Every 2–3 weeks", "Monthly"].includes(row.answers.frequency)).length;
    const score = Math.round((product.value / max * 30) + (purchaseOften / mentions.length * 20) +
      (problemCount / mentions.length * 10) + (positiveTrial / mentions.length * 20) +
      (positiveRepeat / mentions.length * 15) + (retailerMentions ? 5 : 0));
    const prices = mentions.map(row => Number(row.answers.price)).filter(value => Number.isFinite(value) && value >= 0).sort((a,b) => a-b);
    const median = prices.length ? (prices.length % 2 ? prices[(prices.length - 1) / 2] : (prices[prices.length / 2 - 1] + prices[prices.length / 2]) / 2) : null;
    return { ...product, mentions, retailerMentions, positiveTrial, positiveRepeat, problemCount, purchaseOften, score, median };
  }).sort((a,b) => b.score-a.score);
}
function renderOpportunities(rows) {
  const consumers = rows.filter(row => row.respondent_type === "consumer");
  const rankings = opportunityRankings(rows);
  if (consumers.length < 5 || !rankings.length) return `<div class="notice warn">${esc(t("insufficient"))}</div>`;
  return `<p class="small">Exploratory score (0–100): mentions 30%, monthly-or-more purchase 20%, reported problems 10%, positive trial 20%, positive repeat purchase 15%, retailer mention 5%. Price is reported as a sample median only; no affordability benchmark is assumed.</p>
    ${rankings.slice(0,5).map(item => `<article class="card" style="margin:12px 0;padding:15px 17px"><div style="display:flex;justify-content:space-between;gap:15px"><strong>${esc(item.label)}</strong><span class="badge">${item.score}/100 · ${item.value} consumer mentions</span></div><p class="small" style="margin:8px 0">${esc(t("opportunityReasons"))}: ${item.purchaseOften}/${item.value} bought monthly or more; ${item.problemCount}/${item.value} reported a problem; ${item.positiveTrial}/${item.value} would try; ${item.positiveRepeat}/${item.value} would repeat; ${item.retailerMentions} retailer mentions.${item.median !== null ? ` Median reported price (all products in these respondents): ₹${item.median.toFixed(2)}.` : ""}</p><p class="small" style="margin:0"><strong>${esc(t("nextTest"))}:</strong> validate product-specific pack, price, quality and supply with a broader, geographically diverse sample and paid product trials.</p></article>`).join("")}`;
}
function renderRetailerSummary(rows) {
  const retailers = rows.filter(row => row.respondent_type === "retailer");
  if (!retailers.length) return `<div class="empty">${esc(t("noData"))}</div>`;
  return `<div class="table-wrap"><table class="data-table"><thead><tr><th>${esc(t("respondent"))}</th><th>${esc(language === "hi" ? "तेज़ी से बिकते उत्पाद" : "Fast-moving products")}</th><th>${esc(language === "hi" ? "ब्रांड, पैक और कीमत" : "Brands, pack sizes & price")}</th><th>${esc(language === "hi" ? "मार्जिन, आपूर्ति और भुगतान" : "Margin, supply & payment")}</th><th>${esc(language === "hi" ? "अनुपालन और वापसी" : "Compliance & returns")}</th></tr></thead><tbody>${retailers.map(row => `<tr><td>${esc(row.respondent_id.slice(0,8))}</td><td>${esc(row.answers.products)}</td><td>${esc(row.answers.brands)}</td><td>${esc(row.answers.terms)}</td><td>${esc(row.answers.requirements)}</td></tr>`).join("")}</tbody></table></div>`;
}
function renderResponseTable(rows) {
  if (!rows.length) return `<div class="empty">${esc(t("noResponses"))}</div>`;
  return `<div class="table-wrap"><table class="data-table"><thead><tr><th>${esc(t("respondent"))}</th><th>${esc(t("typeCol"))}</th><th>${esc(t("categoryCol"))}</th><th>${esc(t("ageCol"))}</th><th>${esc(t("submitted"))}</th><th></th></tr></thead><tbody>${rows.map(row => `<tr><td>${esc(row.respondent_id.slice(0,8))}</td><td>${esc(row.respondent_type)}</td><td>${esc(categoryName(row.category))}</td><td>${esc(row.age_group ? ageLabels[row.age_group] : "—")}</td><td>${esc(new Date(row.submitted_at).toLocaleString())}</td><td><button class="btn btn-light btn-small" data-correct="${esc(row.respondent_id)}">${esc(t("correct"))}</button></td></tr>`).join("")}</tbody></table></div>`;
}
async function correctResponse(event) {
  const row = responses.find(item => item.respondent_id === event.currentTarget.dataset.correct);
  if (!row) return;
  const value = window.prompt(t("correctPrompt"), JSON.stringify(row.answers, null, 2));
  if (value === null) return;
  try {
    const answers = JSON.parse(value);
    await rpc("admin_correct_response", { p_id: row.respondent_id, p_answers: answers }, true);
    await loadAdminData();
    renderDashboard();
    notify(t("correctionSaved"));
  } catch (error) { notify(error.message || "Correction failed."); }
}
async function saveSettings(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const max = Number(form.elements.max_responses.value);
  if (!Number.isInteger(max) || max < 1 || max > 10000) { notify("Choose a response limit from 1 to 10000."); return; }
  const newProject = form.elements.new_project.checked;
  if (newProject && !window.confirm(t("confirmProject"))) return;
  try {
    const updated = await rpc("admin_update_settings", {
      p_max_responses: max,
      p_is_open: form.elements.is_open.checked,
      p_age_quota_enforced: form.elements.age_quota_enforced.checked,
      p_new_project: newProject,
      p_project_name: form.elements.project_name.value.trim() || null
    }, true);
    if (newProject) {
      selectedProjectId = updated.project_id;
      activeFilters = {};
      await refreshStatus();
    }
    await loadAdminData();
    renderDashboard();
    notify(t("settingsSaved"));
  } catch (error) { notify(error.message || "Could not save settings."); }
}

function xml(value) {
  return String(value ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
}
function dateTimeNumber(value) {
  const time = Date.parse(value);
  return Number.isFinite(time) ? time / 86400000 + 25569 : "";
}
function excelCell(value, reference) {
  if (value && typeof value === "object" && Number.isFinite(value.date)) {
    return `<c r="${reference}" s="1"><v>${value.date}</v></c>`;
  }
  if (typeof value === "number" && Number.isFinite(value)) return `<c r="${reference}"><v>${value}</v></c>`;
  if (value === null || value === undefined || value === "") return `<c r="${reference}"/>`;
  return `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`;
}
function columnName(number) {
  let result = "";
  while (number > 0) { const remainder = (number - 1) % 26; result = String.fromCharCode(65 + remainder) + result; number = Math.floor((number - 1) / 26); }
  return result;
}
function sheetXml(rows) {
  const maxCols = Math.max(1, ...rows.map(row => row.length));
  const lastCell = `${columnName(maxCols)}${Math.max(1, rows.length)}`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${lastCell}"/><sheetViews><sheetView workbookViewId="0"/></sheetViews><cols><col min="1" max="${maxCols}" width="22" customWidth="1"/></cols><sheetFormatPr defaultRowHeight="16"/><sheetData>${rows.map((row, rowIndex) => `<row r="${rowIndex+1}">${row.map((value,colIndex)=>excelCell(value,`${columnName(colIndex+1)}${rowIndex+1}`)).join("")}</row>`).join("")}</sheetData><autoFilter ref="A1:${lastCell}"/></worksheet>`;
}
function workbookBlob(rowsBySheet) {
  const names = Object.keys(rowsBySheet);
  const overrides = names.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
  const workbookSheets = names.map((name, i) => `<sheet name="${xml(name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("");
  const sheetRels = names.map((_, i) => `<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("");
  const files = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${overrides}</Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${workbookSheets}</sheets></workbook>`,
    "xl/styles.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd hh:mm"/></numFmts><fonts count="1"><font><sz val="11"/><name val="Aptos"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheetRels}</Relationships>`
  };
  files["xl/_rels/workbook.xml.rels"] = files["xl/_rels/workbook.xml.rels"].replace(
    "</Relationships>",
    `<Relationship Id="rId${names.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`
  );
  names.forEach((name, i) => { files[`xl/worksheets/sheet${i+1}.xml`] = sheetXml(rowsBySheet[name]); });
  return makeZip(files);
}
function reportData(rows) {
  const consumers = rows.filter(row => row.respondent_type === "consumer");
  const retailers = rows.filter(row => row.respondent_type === "retailer");
  const counts = key => Object.fromEntries(answerCounts(rows, key).map(x => [x.label, x.value]));
  const ageCount = Object.fromEntries(Object.keys(ageTargets).map(age => [age, consumers.filter(row => row.age_group === age).length]));
  const categoryCount = Object.fromEntries(categoryKeys.map(key => [categoryName(key), rows.filter(row => row.category === key).length]));
  return { consumers, retailers, counts, ageCount, categoryCount };
}
function downloadWorkbook(rows) {
  const { consumers, retailers, counts, ageCount, categoryCount } = reportData(rows);
  const prices = consumers.map(row => Number(row.answers.price)).filter(value => Number.isFinite(value));
  const consumerHeaders = ["Respondent ID","Respondent category","Age group","Products currently bought","Usual store / seller","Product problems","Purchase frequency","Preferred pack size","Price paid (INR)","Would try a new brand","Reason for trial decision","Would repeat purchase","Repeat-purchase factors","Submission date"];
  const retailerHeaders = ["Respondent ID","Fast-moving local products","Best-selling brands, pack sizes and prices","Customer complaints","Expected margin, supply and payment terms","Expiry, returns, packaging and compliance","Submission date"];
  const sheets = {
    "Consumer Responses": [consumerHeaders, ...consumers.map(row => [row.respondent_id,categoryName(row.category),ageLabels[row.age_group],row.answers.products,row.answers.sources,row.answers.problems,row.answers.frequency,row.answers.pack_size,Number(row.answers.price),row.answers.try_new,row.answers.try_reason,row.answers.repeat_buy,row.answers.repeat_factors,{date:dateTimeNumber(row.submitted_at)}])],
    "Retailer Responses": [retailerHeaders, ...retailers.map(row => [row.respondent_id,row.answers.products,row.answers.brands,row.answers.complaints,row.answers.terms,row.answers.requirements,{date:dateTimeNumber(row.submitted_at)}])],
    "Research Summary": [["Metric","Value"],["Research project",dashboardStatus?.project_name || ""],["Export scope",rows.length === responses.length ? "Full selected project" : "Filtered subset"],["Completed responses",rows.length],["Consumer responses",consumers.length],["Retailer responses",retailers.length],
      ...Object.entries(categoryCount).map(([key,value])=>[`Category: ${key}`,value]), ...Object.entries(ageCount).map(([key,value])=>[`Consumer age ${key}`,value]),
      ["Product mention frequency",""],...productCounts(consumers).map(item=>[item.label,item.value]),
      ["Purchase frequency",""],...Object.entries(counts("frequency")).map(([key,value])=>[key,value]),
      ["Common customer problems",""],...Object.entries(counts("problems")).map(([key,value])=>[key,value]),
      ["Preferred pack sizes",""],...Object.entries(counts("pack_size")).map(([key,value])=>[key,value]),
      ["Reported price range (INR)",""],["Minimum", consumers.length ? Math.min(...consumers.map(row=>Number(row.answers.price)).filter(Number.isFinite)) : ""],
      ["Maximum", consumers.length ? Math.max(...consumers.map(row=>Number(row.answers.price)).filter(Number.isFinite)) : ""],
      ["Would try a new brand",""],...Object.entries(counts("try_new")).map(([key,value])=>[key,value]),
      ["Would buy again",""],...Object.entries(counts("repeat_buy")).map(([key,value])=>[key,value]),
      ["Retailer requirements",retailers.map(row=>row.answers.requirements).join(" | ")]],
    "Charts and Analysis": [["Analysis","Count"],["Product mentions",""],...productCounts(consumers).map(item=>[item.label,item.value]),
      ["Purchase frequency",""],...Object.entries(counts("frequency")).map(([key,value])=>[key,value]),
      ["Customer problem categories",""],...Object.entries(counts("problems")).map(([key,value])=>[key,value]),
      ["Pack-size preference",""],...Object.entries(counts("pack_size")).map(([key,value])=>[key,value]),
      ["Reported prices (INR)",""],["Minimum",prices.length ? Math.min(...prices) : ""],["Maximum",prices.length ? Math.max(...prices) : ""],
      ["Trial responses",""],...Object.entries(counts("try_new")).map(([key,value])=>[key,value]),
      ["Repeat-purchase responses",""],...Object.entries(counts("repeat_buy")).map(([key,value])=>[key,value])]
  };
  const blob = workbookBlob(sheets);
  saveDownload(blob, `DANA-research-${new Date().toISOString().slice(0,10)}.xlsx`);
}
function docParagraph(value, style) {
  return `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}<w:r><w:t xml:space="preserve">${xml(value)}</w:t></w:r></w:p>`;
}
function docPageBreak() { return `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`; }
function docTable(headers, rows) {
  const allRows = [headers, ...rows];
  const cellWidth = Math.floor(9000 / Math.max(1, headers.length));
  return `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="5" w:color="D4A648"/><w:left w:val="single" w:sz="4" w:color="D8D5CB"/><w:bottom w:val="single" w:sz="5" w:color="D4A648"/><w:right w:val="single" w:sz="4" w:color="D8D5CB"/><w:insideH w:val="single" w:sz="4" w:color="D8D5CB"/><w:insideV w:val="single" w:sz="4" w:color="D8D5CB"/></w:tblBorders></w:tblPr>${allRows.map((row, ri)=>`<w:tr>${row.map(cell=>`<w:tc><w:tcPr><w:tcW w:w="${cellWidth}" w:type="dxa"/>${ri===0?'<w:shd w:fill="173C2C"/>':''}</w:tcPr><w:p><w:r>${ri===0?'<w:rPr><w:color w:val="FFFFFF"/><w:b/></w:rPr>':''}<w:t xml:space="preserve">${xml(cell)}</w:t></w:r></w:p></w:tc>`).join("")}</w:tr>`).join("")}</w:tbl>`;
}
function wordBlob(rows) {
  const { consumers, retailers, categoryCount, ageCount } = reportData(rows);
  const opportunities = opportunityRankings(rows);
  const products = productCounts(consumers);
  const problems = answerCounts(consumers, "problems");
  const freq = answerCounts(consumers, "frequency");
  const pack = answerCounts(consumers, "pack_size");
  const trial = answerCounts(consumers, "try_new");
  const repeat = answerCounts(consumers, "repeat_buy");
  const prices = consumers.map(row => Number(row.answers.price)).filter(value => Number.isFinite(value)).sort((a,b)=>a-b);
  const priceRange = prices.length ? `Reported consumer prices range from ₹${prices[0].toFixed(2)} to ₹${prices[prices.length-1].toFixed(2)} per respondent-reported pack. These are not product-specific price comparisons.` : "No reported prices are available in this sample.";
  const paragraph = (heading, data) => data.length ? `${docParagraph(heading,"Heading2")}${docTable(["Finding","Responses"],data.map(item=>[item.label,String(item.value)]))}` : docParagraph("No responses recorded.");
  const chart = (heading, data) => {
    if (!data.length) return "";
    const max = Math.max(...data.map(item => item.value), 1);
    return `${docParagraph(heading,"Heading2")}${docTable(["Response pattern","Count","Visual count"],data.slice(0,8).map(item=>[
      item.label, String(item.value), "■".repeat(Math.max(1, Math.round(item.value / max * 20)))
    ]))}`;
  };
  const body = [
    docParagraph("DANA","Title"),docParagraph("Har Ghar DANA","Subtitle"),docParagraph("Bihar ki mitti se, har ghar tak."),
    docPageBreak(),
    docParagraph(t("reportTitle"),"Heading1"),docParagraph(`${t("reportDate")}: ${new Date().toLocaleDateString()}`),
    docParagraph(`Research project: ${dashboardStatus?.project_name || "Selected project"}. ${rows.length === responses.length ? "Full selected-project sample." : `Filtered subset (${rows.length} of ${responses.length} project responses).`} Analysis includes ${rows.length} completed responses: ${consumers.length} consumers and ${retailers.length} retailers.`,"Heading2"),
    docParagraph("Research objective","Heading1"),
    docParagraph("Understand what local food and agricultural products people in the interviewed Bihar communities currently buy, their shopping preferences and unmet needs, and the practical requirements retailers would expect before DANA considers product sampling or a pilot."),
    docParagraph(`${t("methodology")}`,"Heading1"),
    docParagraph("Anonymous, interviewer-led cross-sectional survey. Consumers answered seven questions; retailers answered five. Responses were stored in the configured Supabase database. Only completed submissions are included."),
    docParagraph("Consumer survey questions:","Heading2"),
    ...surveyQuestionGroups(true).map((group,index)=>docParagraph(`${index+1}. ${group.title}`)),
    docParagraph("Retailer survey questions:","Heading2"),
    ...questions.retailer.map((question,index)=>docParagraph(`${index+1}. ${question[language]}`)),
    docParagraph("Retailer questions: fast-selling local products; best-selling brands, pack sizes and prices; customer complaints; expected margin, supply and payment terms; expiry, returns, packaging and compliance requirements."),
    docParagraph("Respondent profile","Heading1"),
    docTable(["Profile","Responses"],[...Object.entries(categoryCount),...Object.entries(ageCount).map(([age,count])=>[`Consumer age ${age}`,count])]),
    docParagraph("Consumer findings","Heading1"),
    chart("Most-mentioned Bihar local products",products),
    paragraph("Purchase behaviour and frequency",freq),
    paragraph("Preferred pack sizes",pack),
    docParagraph(priceRange),
    chart("Reported product problems",problems),
    chart("Willingness to try a new brand",trial),
    chart("Repeat-purchase interest",repeat),
    docParagraph(`Median reported price is descriptive only. ${consumers.length} consumer responses were included; no market price benchmark was used.`),
    docParagraph("Retailer findings","Heading1"),
    retailers.length ? docTable(["Retailer response","Fast-moving products","Brands, packs & price","Customer complaints","Margin / supply / payment","Compliance requirements"],retailers.map(row=>[row.respondent_id.slice(0,8),row.answers.products,row.answers.brands,row.answers.complaints,row.answers.terms,row.answers.requirements])) : docParagraph("No retailer responses are included in this filtered sample."),
    docParagraph("Exploratory product opportunities","Heading1"),
    docParagraph(consumers.length < 5 ? "Insufficient data — collect more responses. No product opportunity ranking is presented." :
      `Potential opportunities are exploratory, non-AI heuristic signals based on ${consumers.length} consumer responses. Mentions and interest in this small sample do not prove demand across Bihar or guarantee profitability.`),
    ...(opportunities.length ? [
      docParagraph("Exploratory score weights: product mentions 30%; monthly-or-more purchase 20%; respondents reporting a problem 10%; positive trial interest 20%; positive repeat interest 15%; retailer mention 5%. Reported prices have no external affordability benchmark and are not scored."),
      docTable(["Product","Score / 100","Consumer evidence","Next validation"],opportunities.slice(0,5).map(item=>[
        item.label, String(item.score), `${item.value} product mentions; ${item.purchaseOften} monthly-or-more; ${item.problemCount} reported a problem; ${item.positiveTrial} would try; ${item.positiveRepeat} would repeat; ${item.retailerMentions} retailer mentions`,
        "Validate a representative sample, product-specific price, quality and supply; run paid trials."
      ]))
    ] : []),
    docParagraph("Recommendations for sampling and pilot testing","Heading1"),
    docParagraph("Interview a larger, geographically diverse sample; keep questions neutral; conduct blind product samples; measure actual willingness to pay; test packaging, shelf life, sourcing reliability and retailer terms before any pilot."),
    docParagraph("Limitations and conclusion","Heading1"),
    docParagraph(`${rows.length} completed responses are included${rows.length !== responses.length ? ` (filtered from ${responses.length} saved records)` : ""}. This is a small convenience sample, not a representative estimate of Bihar. Self-reported answers may differ from actual purchases. Product-specific prices, demand, and supply feasibility require further validation. No findings were generated from synthetic or test responses.`)
  ].join("");
  const files = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/document.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>`,
    "word/styles.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="20"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:b/><w:color w:val="173C2C"/><w:sz w:val="48"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:rPr><w:color w:val="73583C"/><w:sz w:val="28"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:rPr><w:b/><w:color w:val="173C2C"/><w:sz w:val="30"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:rPr><w:b/><w:color w:val="24543C"/><w:sz w:val="24"/></w:rPr></w:style></w:styles>`,
    "word/_rels/document.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`
  };
  return makeZip(files);
}
function saveDownload(blob, filename) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function downloadReport(rows) {
  saveDownload(wordBlob(rows), `DANA-research-report-${new Date().toISOString().slice(0,10)}.docx`);
}
function downloadPptReport(rows) {
  const { consumers, retailers, categoryCount, ageCount } = reportData(rows);
  const products = productCounts(consumers);
  const problems = answerCounts(consumers, "problems");
  const slideHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://w3.org'>
    <head><meta charset='utf-8'><title>DANA Research Deck</title>
    <style>
      body { font-family: Arial, sans-serif; color: #173c2c; }
      .slide { page-break-after: always; padding: 30px; border: 2px solid #173c2c; margin-bottom: 20px; }
      h1 { color: #173c2c; font-size: 28px; } h2 { color: #2b5944; font-size: 22px; }
      table { width: 100%; border-collapse: collapse; margin-top: 15px; }
      th, td { border: 1px solid #ccc; padding: 10px; text-align: left; }
      th { background: #173c2c; color: #fff; }
    </style></head><body>
    <div class="slide"><h1>DANA — Har Ghar DANA</h1><h2>Market Research Summary Deck</h2><p>Date: ${new Date().toLocaleDateString()} | Total Responses: ${rows.length} (Consumers: ${consumers.length}, Retailers: ${retailers.length})</p></div>
    <div class="slide"><h2>1. Respondent Profile</h2><table><tr><th>Category</th><th>Count</th></tr>${Object.entries(categoryCount).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join("")}</table></div>
    <div class="slide"><h2>2. Top Products & Key Problems</h2><table><tr><th>Top Products</th><th>Mentions</th></tr>${products.map(p=>`<tr><td>${esc(p.label)}</td><td>${p.value}</td></tr>`).join("")}</table><br><table><tr><th>Major Problems</th><th>Count</th></tr>${problems.map(p=>`<tr><td>${esc(p.label)}</td><td>${p.value}</td></tr>`).join("")}</table></div>
    </body></html>`;
  const blob = new Blob([slideHtml], { type: "application/vnd.ms-powerpoint" });
  saveDownload(blob, `DANA-presentation-${new Date().toISOString().slice(0,10)}.ppt`);
}


async function initialize() {
  if (configured()) {
    try { await refreshStatus(); }
    catch (error) { notify(`Research service unavailable: ${error.message}`); }
  }
  render();
}
initialize();
