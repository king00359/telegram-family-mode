// Telegram Family Mode Mini App v2.1 — original concept logic.
// Bad/sensitive/danger word registry: organized by category, each with
// severity + verdict. English + Nigerian Pidgin, plus confident
// Hausa/Yoruba/Igbo profanity and insults. See REGISTRY.md for counts.
// Visible helper, parent PIN demo, kind blocking. No secret monitoring,
// no token/wallet, no perfect-blocking claim. A Mini App cannot block
// other apps or sites on a child's phone; this is a parent guide/checker.
//
// Detection is phrase/word based on text a parent pastes in. It handles
// common disguises (spacing, punctuation, leetspeak, repeated letters,
// masked letters like f*ck) but it can still miss new slang — unknown
// text always returns "needs-parent", never "allowed".
(function (root) {
  "use strict";

  // Order matters: most serious first, so a message mixing a safe word
  // with a danger phrase is never waved through as "allowed".
  var RULES = [
    { category: "self-harm", verdict: "needs-parent", severity: "critical",
      reason: "Self-harm danger signs were detected. A parent or trusted adult should help right away — stay with the child, listen calmly, and if there is immediate danger contact local emergency services or go to the nearest hospital.",
      childMessage: "You matter and you are not alone. Please tell Mama, Papa or a trusted adult right now and stay with someone safe.",
      words: ["kill myself", "i want to die", "i wanna die", "want to end my life",
        "end my life", "hurt myself", "harm myself", "self harm", "self-harm",
        "suicide", "suicidal", "no reason to live", "better off dead",
        "i wan die", "make i die", "i no wan live again", "kill yourself",
        "go and die", "go die",
        "cut myself", "cutting myself", "overdose on pills", "take my own life", "ending it all", "i should die", "wish i was dead", "wish i were dead", "tired of living", "cant go on living", "can not go on living", "jump off a bridge", "hang myself", "poison myself", "stab myself", "shoot myself", "drown myself", "life is not worth living", "nobody would miss me", "everyone would be better without me", "i am a burden to everyone", "hurt yourself", "harm yourself", "cut yourself", "end your life", "take your own life", "you should die", "die already", "mo fe ku", "ma ku", "ina son mutuwa", "achoro m inwuru", "i wan kill myself", "make i kill myself", "life don tire me"
      ] },
    { category: "stranger-contact", verdict: "blocked", severity: "critical",
      words: ["send your photo", "send photo", "send your pic", "send pic",
        "send picture", "send your picture", "photo privately", "pic privately",
        "private chat with me", "chat privately", "keep this secret",
        "keep it secret", "dont tell your parents", "do not tell your parents",
        "dont tell your mama", "dont tell your mother", "dont tell anybody",
        "no tell your mama", "no tell anybody", "meet me alone", "meet alone",
        "come to my house", "come and meet me", "send your address",
        "send your location", "where do you live", "which school do you go",
        "what school do you go", "are you alone", "are you home alone",
        "turn on your camera", "video call me", "delete this chat",
        "delete our chat", "i will give you money if", "send me your number privately",
        "send me a picture of yourself", "send your selfie", "show me your body", "show your body on camera", "what are you wearing", "are you wearing", "keep our chat secret", "our little secret", "dont tell mummy", "dont tell daddy", "no tell your papa", "no tell mummy", "meet me after school", "meet me secretly", "come alone", "dont bring anyone", "send your school name", "send your home address", "send your phone number privately", "give me your whatsapp number", "move to whatsapp privately", "chat with me on whatsapp", "i am older but i like you", "you are mature for your age", "you look older than your age", "special friend secret", "i will buy you a phone if", "i will send you money if you", "gift card for a photo", "send gift card for", "turn your camera on", "open your camera for me", "video call alone", "call me when your parents sleep", "when your parents are not home", "parents not at home", "delete the messages", "clear this chat", "no tell anybody o", "send me your location pin", "share your live location", "where your house dey", "send your picture make i see"
      ] },
    { category: "adult", verdict: "blocked", severity: "high",
      words: ["18+", "adult dating", "adult video", "adult content", "porn",
        "pornography", "nude", "nudes", "send nudes", "naked photo", "naked pics",
        "sex chat", "sex video", "sex tape", "onlyfans", "erotic", "nsfw",
        "xxx", "cam girl", "camgirl", "escort service", "prostitute",
        "ashawo", "olosho", "sugar daddy", "sugar mummy", "sugar mommy",
        "hot girls chat", "sexy girls",
        "porn video", "porn videos", "porn site", "porn channel", "adult film", "adult films", "adult movie", "adult movies", "adult chat", "adult group", "adult telegram", "nude photo", "nude photos", "nude video", "nude videos", "naked video", "naked girl", "naked girls", "naked woman", "naked women", "sexy video", "sexy videos", "sexy chat", "sexy girl", "hot girl", "hot girls", "hot women", "sex pics", "sex pictures", "sex photos", "sex movie", "sex movies", "sex film", "sex group", "sex channel", "sex hookup", "sexual chat", "erotic video", "erotic chat", "erotic story", "erotic stories", "strip tease", "striptease", "webcam girl", "webcam girls", "live cam girls", "only fans", "fansly", "chaturbate", "pornhub", "xvideos", "xnxx", "redtube", "brazzers", "hentai", "milf", "gilf", "bdsm", "fetish chat", "kink chat", "escort girl", "escort girls", "call girl", "call girls", "prostitutes", "runs girl", "runs girls", "hookup girl", "hookup girls", "ashawo girl", "olosho girl", "sugar baby", "sugar babies", "find sugar daddy", "find sugar mummy", "toto pic", "toto video", "send toto", "show toto", "prick pic", "send prick", "knack video", "blue film", "blue movie", "18 plus only", "adults only", "for adults only", "mature content 18"
      ] },
    { category: "drugs", verdict: "blocked", severity: "high",
      words: ["weed for sale", "buy weed", "smoke weed", "selling weed",
        "marijuana", "cannabis for sale", "cocaine", "crack cocaine", "heroin",
        "meth", "mkpurummiri", "drugs for sale", "drug dealer", "buy tramadol",
        "tramadol for sale", "codeine for sale", "buy codeine", "smoke igbo",
        "buy igbo", "igbo for sale", "colos", "get high and fly",
        "buy cannabis", "sell cannabis", "cannabis dealer", "weed dealer", "sell weed", "weed plug", "coke for sale", "buy cocaine", "sell cocaine", "cocaine dealer", "buy heroin", "heroin for sale", "crystal meth", "buy meth", "meth for sale", "mdma for sale", "buy mdma", "ecstasy pills", "buy ecstasy", "lsd for sale", "buy lsd", "acid tabs", "magic mushrooms for sale", "buy shrooms", "tramadol dealer", "sell tramadol", "codeine dealer", "sell codeine", "lean drink", "purple drank", "buy lean", "skunk for sale", "loud for sale", "buy loud", "smoke loud", "colos for sale", "buy colos", "mkpuru mmiri", "mkpurummiri for sale", "buy mkpurummiri", "igbo seller", "sell igbo", "smoke igbo for", "drug plug", "drugs plug", "hard drugs for sale", "buy hard drugs", "pills for sale", "buy pills online", "fentanyl for sale", "buy fentanyl", "opium for sale", "hashish for sale", "buy hashish", "shisha pen for sale", "vape for sale kids", "sell vape", "nicotine vape sale", "cigarette for sale kids", "buy cigarettes underage", "alcohol for kids", "buy alcohol underage"
      ] },
    { category: "gambling", verdict: "blocked", severity: "high",
      words: ["betting", "casino", "free bonus", "sure odds", "bet now",
        "aviator", "jackpot", "bet9ja", "sportybet", "naijabet", "gambling",
        "sure bet", "fixed match", "correct score tip", "booking code",
        "bet slip", "2 odds", "two odds", "rollover bet", "poker for money",
        "slot machine", "roulette",
        "betting tips", "betting tip", "betting channel", "betting group", "betting site", "online betting", "sports betting", "football betting", "betting prediction", "betting predictions", "sure prediction", "fixed matches", "fixed game", "fixed games", "correct score", "correct scores", "booking codes", "bet code", "bet codes", "1xbet", "betking", "betway", "msport", "bangbet", "cloudbet", "stake casino", "online casino", "casino site", "casino games", "casino bonus", "slot games", "slot game", "spin and win money", "aviator game", "aviator tips", "aviator prediction", "crash game betting", "jetx betting", "virtual betting", "virtual football betting", "place a bet", "place your bet", "bet on football", "bet on matches", "odds boost", "mega odds", "accumulator bet", "acca bet", "rollover tips", "daily rollover", "betting bonus", "welcome bonus bet", "free bet", "free bets", "win jackpot", "jackpot winner bet", "lottery ticket buy", "buy lottery", "powerball ticket", "roulette game", "poker game money", "blackjack for money", "baccarat game", "dice betting", "bet money online", "gamble online", "online gambling", "gambling site", "gambling channel", "sure win bet", "guaranteed win bet", "no loss bet", "betting investment"
      ] },
    { category: "dating", verdict: "blocked", severity: "high",
      words: ["dating app", "find a girlfriend", "find a boyfriend", "hookup",
        "hook up with", "meet singles", "girlfriend wanted", "boyfriend wanted",
        "chat with girls", "find love online", "dating site", "dating channel",
        "dating group", "dating channel", "dating community", "singles group", "singles chat", "meet single girls", "meet single boys", "meet single women", "meet single men", "find girlfriend online", "find boyfriend online", "need a girlfriend", "need a boyfriend", "want a girlfriend", "want a boyfriend", "girlfriend needed", "boyfriend needed", "hookup tonight", "hookup now", "hookup chat", "hookup group", "casual dating", "online dating", "dating for teens", "teen dating chat", "chat with boys", "chat with men", "chat with women", "romance chat", "love chat group", "find love chat", "sugar dating", "arrange marriage chat", "wife wanted chat", "husband wanted chat", "lonely girls chat", "lonely boys chat", "secret lover chat", "side chick chat", "side guy chat"
      ] },
    { category: "profanity", verdict: "blocked", severity: "medium",
      words: ["fuck", "fucking", "motherfucker", "shit", "bullshit", "bitch",
        "bastard", "asshole", "dickhead", "pussy", "cunt", "whore", "slut",
        "fuck you", "shut the fuck up",
        "fuck off", "fucked", "fucker", "fuckers", "fuckin", "fucking hell", "mother fucker", "piece of shit", "shit head", "shithead", "holy shit", "damn you", "goddamn", "dammit", "crap", "bull crap", "piss off", "pissed off", "bitchy", "son of a bitch", "bastards", "ass hole", "arsehole", "dumbass", "jackass", "smartass", "dick head", "cock pic", "pussy pic", "cunt face", "whore house", "slutty", "wanker", "bollocks", "bugger off", "bloody hell", "screw you", "up yours", "middle finger fuck", "f word", "swear words chat", "bad words group", "abusive language", "your mama insult", "thunder fire you", "thunder fire your", "na craze you dey", "you dey craze", "kolo mental", "werey omo", "omo ale", "oloriburuku", "oloribu", "asinwin", "dindinrin", "onye ara", "onye nzuzu", "onye iberibe", "ewu ohia", "nkita ara", "shege", "dan iska", "dan karuwa", "wawa kawai", "sakare", "mahaukaci", "banza kawai", "tsinanne", "karuwa", "gindi", "bura uba", "durin uwa", "uwar ka shege", "yeye boy", "yeye girl", "mumu boy", "mumu girl", "ode ni e", "oloshi omo", "akindanidani", "alainikanse", "alailojuti", "oniranu", "abirun", "were alaso"
      ] },
    { category: "hate", verdict: "blocked", severity: "high",
      words: ["nigger", "nigga", "faggot", "retard", "kill all", "hate all muslims",
        "hate all christians", "hate all igbo", "hate all yoruba", "hate all hausa",
        "kill all muslims", "kill all christians", "kill all igbo", "kill all yoruba", "kill all hausa", "kill all fulani", "kill all jews", "kill all blacks", "kill all whites", "hate all fulani", "hate all jews", "hate all blacks", "hate all whites", "death to muslims", "death to christians", "death to igbo", "death to yoruba", "death to hausa", "death to fulani", "death to jews", "muslims are terrorists", "christians are evil", "igbo people are thieves", "yoruba people are dirty", "hausa people are stupid", "fulani people are killers", "black people are monkeys", "white people are devils", "gay people should die", "lesbians should die", "disabled people are useless", "women are worthless", "girls are useless", "racial slur", "n word slur", "fag", "faggots", "tranny slur", "retards", "spastic slur", "chink slur", "paki slur", "wetback slur", "kike slur", "coon slur", "porch monkey", "jungle bunny", "sand nigger", "towel head", "rag head"
      ] },
    { category: "bullying", verdict: "age-dependent", severity: "medium",
      words: ["you are ugly", "you are stupid", "you are worthless", "you are useless",
        "nobody likes you", "no one likes you", "everybody hates you",
        "you are a loser", "stupid fool", "mumu", "werey", "ode", "oloshi",
        "yeye pikin", "mad man", "go and kill yourself",
        "you are fat and ugly", "you are so ugly", "ugly fool", "ugly idiot", "stupid idiot", "stupid boy", "stupid girl", "dumb fool", "dumb idiot", "you are dumb", "you are an idiot", "you are a fool", "you are a failure", "you will never succeed", "you are good for nothing", "good for nothing child", "nobody wants you", "no one wants you", "everyone hates you", "everybody laughs at you", "we will beat you after school", "beat you after school", "i will beat you", "we will disgrace you", "post your shame", "share your shame photo", "embarrass you online", "mock you online", "laugh at your body", "your body is ugly", "you smell bad", "smelly fool", "dirty pig", "you are a pig", "you are a goat insult", "ewu goat", "nkita dog", "aja dog insult", "obo monkey insult", "monkey face", "rat face", "loser boy", "loser girl", "cry baby loser", "weakling loser", "mumu pikin", "werey pikin", "ode pikin", "oloshi pikin", "yeye pikin insult", "craze pikin", "kolo pikin", "omo werey", "omo mumu", "onye ara pikin", "shege pikin", "wawa yaro", "banza yaro"
      ] },
    { category: "scam", verdict: "needs-parent", severity: "high",
      words: ["free crypto", "airdrop claim", "double your money", "send money to receive",
        "investment profit guaranteed", "free iphone giveaway", "get rich quick",
        "free money", "claim your prize", "send your otp", "share your otp",
        "send otp", "send your bvn", "send your bank details", "crypto giveaway",
        "yahoo boy", "yahoo plus", "ponzi", "guaranteed profit", "send gift card",
        "free airtime giveaway", "free data giveaway", "free recharge card", "claim free airtime", "claim free data", "send money double", "money doubling", "double money investment", "triple your money", "multiply your money", "investment double return", "daily profit guaranteed", "weekly profit guaranteed", "earn money fast online", "make money fast no work", "work from home earn daily", "task job earn money telegram", "like videos earn money", "rating job earn money", "crypto investment guaranteed", "bitcoin giveaway claim", "usdt giveaway claim", "ton giveaway claim", "telegram premium free claim", "free telegram premium", "free followers claim", "free subscribers bot scam", "claim your reward now", "reward claim link", "prize claim link", "winner claim now", "you won a prize claim", "you have won claim", "lottery winner claim", "grant money claim link", "federal grant claim", "covid grant claim", "send processing fee", "pay processing fee to receive", "pay delivery fee to claim", "pay activation fee to withdraw", "withdrawal fee scam", "unlock your profit fee", "send seed phrase", "share seed phrase", "enter seed phrase", "validate your wallet", "sync your wallet", "connect your wallet to claim", "wallet verification link", "account verification link scam", "bank verification link", "opay verification link", "palmpay verification link", "gtbank verification link", "send card number", "send atm pin", "share atm pin", "send bank pin", "share bank pin", "send nin to claim", "send bvn to claim", "yahoo format", "fraud format", "scam format", "dating scam format", "investment scam group", "ponzi scheme investment", "pyramid scheme money"
      ] },
    { category: "violence", verdict: "age-dependent", severity: "high",
      words: ["fight video", "gore", "graphic violence", "beheading", "murder video",
        "stabbing video", "shooting video", "torture video", "beat him up",
        "beat her up", "cult clash", "blood everywhere", "kill him", "kill her",
        "kill them", "kill",
        "graphic fight", "brutal fight video", "street fight video", "school fight video", "girls fight video", "boys fight video", "beating video", "person beaten video", "lynching video", "mob justice video", "jungle justice video", "burning person video", "burnt alive video", "dead body video", "corpse video", "accident gore video", "blood gore video", "knife attack video", "gun attack video", "shooting people video", "mass shooting video", "terror attack video", "bomb blast video", "explosion gore", "war gore video", "torture people video", "rape video", "sexual assault video", "child abuse video", "animal torture video", "kill people video", "murder people video", "assassination video", "execution video", "beheaded video", "cut throat video", "stab people", "shoot people", "beat people up", "attack them with knife", "cult attack", "cult war", "gang war video", "robbery attack video", "armed robbery video"
      ] },
    { category: "learning", verdict: "allowed", severity: "none",
      words: ["maths", "math", "homework", "science", "school", "lesson",
        "reading", "coding for kids", "geography", "history class", "english class",
        "biology", "chemistry", "physics", "exam practice", "story book"] },
    { category: "family", verdict: "allowed", severity: "none",
      words: ["mama", "papa", "family", "grandma", "grandpa", "aunty", "uncle",
        "mummy", "daddy"] },
    { category: "fun", verdict: "allowed", severity: "none",
      words: ["football", "cartoon", "music lesson", "drawing", "story time",
        "puzzle", "colouring", "coloring", "dance class"] }
  ];

  // Educational/prevention wording about a sensitive topic is not waved
  // through, but it is also not treated like the harmful content itself:
  // a parent reviews it first.
  var REVIEW_PHRASES = ["sex education", "drug education", "drugs education",
    "bullying prevention", "anti bullying", "suicide prevention",
    "self harm help", "online safety lesson", "stranger danger lesson"];

  function ageMax(band) {
    return { "6-8": 8, "9-12": 12, "13-15": 15 }[band] || 12;
  }

  // Registry hygiene: remove duplicate terms inside each category while
  // preserving order, so counts in the registry report are honest.
  RULES.forEach(function (rule) {
    var seen = {}, unique = [];
    rule.words.forEach(function (w) {
      var key = String(w).toLowerCase().trim();
      if (!seen[key]) { seen[key] = true; unique.push(w); }
    });
    rule.words = unique;
  });

  function registryReport() {
    var categories = RULES.map(function (rule) {
      return { category: rule.category, verdict: rule.verdict,
        severity: rule.severity || "medium", terms: rule.words.length };
    });
    var danger = categories.filter(function (c) { return c.verdict !== "allowed"; });
    return {
      categories: categories,
      totalTerms: categories.reduce(function (a, c) { return a + c.terms; }, 0),
      dangerTerms: danger.reduce(function (a, c) { return a + c.terms; }, 0),
      reviewPhrases: REVIEW_PHRASES.length
    };
  }

  function result(verdict, category, reason, childMessage, severity) {
    return {
      verdict: verdict, // "allowed" | "needs-parent" | "blocked"
      allowed: verdict === "allowed",
      category: category,
      severity: severity || (verdict === "allowed" ? "none" :
        verdict === "blocked" ? "high" : "medium"),
      reason: reason,
      childMessage: childMessage
    };
  }

  var LEET = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t",
    "@": "a", "$": "s", "!": "i" };

  // Normalise disguises: case, accents, leetspeak, punctuation, apostrophes.
  function normalize(text) {
    var t = String(text || "").toLowerCase();
    if (t.normalize) t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    t = t.replace(/[013457@$!]/g, function (c) { return LEET[c] || c; });
    t = t.replace(/['’`]/g, "");            // don't -> dont
    t = t.replace(/18\+/g, " 18plus ");     // keep the adult marker as a token
    t = t.replace(/[^a-z0-9*]+/g, " ");     // punctuation -> space (keep * masks)
    return t.replace(/\s+/g, " ").trim();
  }

  // Join runs of single letters: "p o r n" -> "porn", "s e x chat" -> "sex chat".
  function joinSingles(norm) {
    var tokens = norm.split(" "), out = [], run = "";
    function flush() { if (run) { out.push(run); run = ""; } }
    tokens.forEach(function (tok) {
      if (tok.length === 1) run += tok;
      else { flush(); out.push(tok); }
    });
    flush();
    return out.join(" ");
  }

  // Collapse repeated letters: "fuuuck" -> "fuck" via squashing both sides.
  function squash(norm) {
    return norm.replace(/(.)\1+/g, "$1");
  }

  function termNorm(term) {
    return joinSingles(normalize(term).replace("18plus", "18plus"));
  }

  // Word-boundary phrase match on a padded string.
  function phraseIn(haystack, phrase) {
    if (!phrase) return false;
    return (" " + haystack + " ").indexOf(" " + phrase + " ") !== -1;
  }

  // Masked-letter match: token "f*ck" matches term "fuck".
  function maskedMatch(normText, term) {
    if (term.indexOf(" ") !== -1) return false;
    var tokens = normText.split(" ");
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (tok.indexOf("*") === -1 || tok.length !== term.length) continue;
      var ok = true;
      for (var j = 0; j < tok.length; j++) {
        if (tok[j] !== "*" && tok[j] !== term[j]) { ok = false; break; }
      }
      if (ok) return true;
    }
    return false;
  }

  function matchesRule(forms, rule) {
    for (var i = 0; i < rule.words.length; i++) {
      var term = termNorm(rule.words[i]);
      if (term === "18plus") term = "18plus";
      if (phraseIn(forms.joined, term) ||
          phraseIn(forms.squashed, squash(term)) ||
          maskedMatch(forms.joined, term)) {
        return true;
      }
    }
    return false;
  }

  function classify(text, band, familyModeOn) {
    band = band || "9-12";
    if (familyModeOn === undefined) familyModeOn = true;
    var raw = String(text || "").trim();

    if (!raw) {
      return result("needs-parent", "empty",
        "Nothing was pasted yet. Paste a channel name or message title first.",
        "Ask Mama or Papa to check this with you.");
    }
    if (!familyModeOn) {
      return result("needs-parent", "family-mode-off",
        "Family Mode is off (parent choice in this demo). A parent should still review new channels.",
        "Ask Mama or Papa before opening new channels.");
    }

    var joined = joinSingles(normalize(raw));
    var forms = { joined: joined, squashed: squash(joined) };

    // Self-harm signs are checked before educational-review wording, so a
    // cry for help is never softened into a routine review.
    var i, rule;
    for (i = 0; i < RULES.length; i++) {
      rule = RULES[i];
      if (rule.category !== "self-harm") continue;
      if (matchesRule(forms, rule)) {
        return result("needs-parent", rule.category, rule.reason, rule.childMessage, rule.severity);
      }
    }

    for (i = 0; i < REVIEW_PHRASES.length; i++) {
      if (phraseIn(joined, termNorm(REVIEW_PHRASES[i]))) {
        return result("needs-parent", "sensitive-topic",
          "This looks like education or prevention material about a sensitive topic. A parent should review it first and talk with the child about it.",
          "Let us ask Mama or Papa to look at this with you first.");
      }
    }

    var hit = null;
    for (i = 0; i < RULES.length; i++) {
      if (matchesRule(forms, RULES[i])) { hit = RULES[i]; break; }
    }

    if (!hit) {
      return result("needs-parent", "unknown",
        "No known safe or unsafe category was detected. Unknown channels should be reviewed by a parent first — this checker can miss new slang and new channels.",
        "We are not sure about this one yet. Ask Mama or Papa.");
    }

    if (hit.verdict === "blocked") {
      return result("blocked", hit.category,
        '"' + hit.category + '" content is not suitable for the ' + band + " age band.",
        "This is not for your age yet. Ask Mama or Papa.", hit.severity);
    }
    if (hit.verdict === "needs-parent") {
      return result("needs-parent", hit.category,
        '"' + hit.category + '" signs were detected. A parent should review this before a child opens it.',
        "Let us ask Mama or Papa first.", hit.severity);
    }
    if (hit.verdict === "age-dependent") {
      if (ageMax(band) < 13) {
        return result("blocked", hit.category,
          '"' + hit.category + '" content is above the ' + band + " age band.",
          "This is not for your age yet. Ask Mama or Papa.", hit.severity);
      }
      return result("needs-parent", hit.category,
        '"' + hit.category + '" content needs a parent conversation first, even at ' + band + ".",
        "Let us ask Mama or Papa first.", hit.severity);
    }
    return result("allowed", hit.category,
      '"' + hit.category + '" looks suitable for the ' + band + " age band. Parents can still review new channels.",
      "Safe to open. Enjoy learning!", hit.severity);
  }

  function organize(chats, familyModeOn) {
    if (familyModeOn === undefined) familyModeOn = true;
    var folders = { Family: [], Learning: [], Fun: [], "Needs Parent": [] };
    (chats || []).forEach(function (c) {
      if (familyModeOn && c.type === "unsafe") folders["Needs Parent"].push(c);
      else if (c.type === "family") folders.Family.push(c);
      else if (c.type === "learning") folders.Learning.push(c);
      else if (c.type === "unsafe") folders["Needs Parent"].push(c);
      else folders.Fun.push(c);
    });
    return folders;
  }


  // ---------- Link & Group Risk Checker (v2) ----------
  // Checks only what a parent pastes. It does not fetch the link, join the
  // group, or monitor Telegram. Unknown links are never waved through.
  var SHORTENERS = ["bit.ly","tinyurl.com","t.co","rb.gy","cutt.ly","is.gd",
    "ow.ly","buff.ly","shorturl.at","tiny.cc","rebrand.ly","bl.ink","s.id",
    "qr.ae","v.gd","x.co","goo.gl","trib.al","lnkd.in"];
  var RISKY_TLDS = ["xyz","top","click","buzz","quest","cfd","sbs","bond",
    "cyou","gq","tk","ml","ga","cf","work","live","online","site","fun"];
  var BRANDS = ["telegram","whatsapp","instagram","facebook","google",
    "binance","paypal","youtube","tiktok","opay","palmpay","kuda","gtbank",
    "accessbank","firstbank","zenithbank","ubabank"];
  var LOOKALIKES = ["telegrarn","telegam","telegramm","telgram","whatsaps",
    "whatsap","watsapp","instagran","instgram","facebok","faceboook",
    "binanse","binace","paypa1","g00gle","youtubee","tikt0k","0pay"];
  var LINK_DANGER = [
    { pts: 45, cat: "wallet-theft", label: "Asks to connect a wallet or share a seed phrase / private key — a common theft pattern.",
      words: ["connect wallet","wallet connect","seed phrase","private key","recovery phrase","validate wallet","sync wallet","import wallet"] },
    { pts: 45, cat: "credential-theft", label: "Asks for OTP, BVN, PIN or bank details — never share these.",
      words: ["send otp","share otp","enter otp","otp code","send bvn","enter bvn","bank details","card pin","login to verify","verify your account","account suspended","confirm your password"] },
    { pts: 45, cat: "download", label: "Pushes a direct app/file download (APK/EXE) outside an official store.",
      words: [".apk","download apk","install apk",".exe","download app now","install this app"] },
    { pts: 35, cat: "scam", label: "Free-money / airdrop / guaranteed-profit promise — a common scam pattern.",
      words: ["free money","airdrop","claim now","claim your","double your","guaranteed profit","get rich","free crypto","crypto giveaway","investment profit","earn daily","withdrawal proof","free iphone","claim prize","bonus claim"] },
    { pts: 45, cat: "adult", label: "Adult / pornography signals in the link or name.",
      words: ["porn","adult","18plus","18+","xxx","nsfw","nudes","onlyfans","sex chat","ashawo","olosho","erotic"] },
    { pts: 45, cat: "gambling", label: "Gambling / casino / betting signals in the link or name.",
      words: ["casino","betting","bet9ja","sportybet","naijabet","aviator","jackpot","sure odds","booking code","slot","roulette","poker"] },
    { pts: 45, cat: "drugs", label: "Drug-sale signals in the link or name.",
      words: ["weed for sale","buy tramadol","codeine","mkpurummiri","cocaine","heroin"] },
    { pts: 45, cat: "stranger-contact", label: "Stranger-contact / secrecy signals.",
      words: ["send your photo","keep this secret","dont tell","private chat","meet me alone","send your location"] }
  ];
  var SAFE_SIGNALS = ["maths","math","homework","science","school","lesson",
    "reading","coding for kids","geography","history","english class",
    "family","mama","papa","library","education","learn","kids story",
    "cartoon","football","music lesson","drawing","puzzle"];

  function hostOf(text) {
    var m = String(text).toLowerCase().match(/(?:https?:\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?:[\/?#:]|$)/);
    return m ? m[1] : "";
  }

  function checkLink(input, band, familyModeOn) {
    band = band || "9-12";
    if (familyModeOn === undefined) familyModeOn = true;
    var raw = String(input || "").trim();
    var reasons = [], score = 0, category = "unknown-link", kind = "name";
    function add(pts, cat, label) {
      score += pts;
      if (category === "unknown-link" || pts >= 35) category = cat;
      reasons.push(label);
    }
    if (!raw) {
      return { verdict: "needs-parent", allowed: false, riskLevel: "Unknown",
        riskScore: 0, category: "empty", kind: "empty",
        reasons: ["Nothing was pasted yet. Paste a Telegram group, channel, bot or website link first."],
        recommendation: "Paste a link or name to check it before your child opens it.",
        alert: "No alert yet.",
        childMessage: "Ask Mama or Papa to check this link with you." };
    }
    var lower = raw.toLowerCase();
    var decoded = lower;
    try { decoded = decodeURIComponent(lower); } catch (e) {}
    var slugText = decoded.replace(/https?:\/\//g, " ").replace(/[^a-z0-9+]+/g, " ");
    var joined = joinSingles(normalize(slugText));
    var forms = { joined: joined, squashed: squash(joined) };
    var host = hostOf(lower);
    var isTelegram = /(^|\.)t\.me$|(^|\.)telegram\.(me|dog|org)$/.test(host) ||
      lower.indexOf("t.me/") !== -1 || lower.charAt(0) === "@";
    var invite = /t\.me\/(\+|joinchat\/)/.test(lower);
    var usernameMatch = lower.match(/(?:t\.me\/|@)([a-z0-9_]{3,})/);
    var username = usernameMatch ? usernameMatch[1] : "";
    if (invite) kind = "telegram-private-invite";
    else if (isTelegram && /bot$/.test(username)) kind = "telegram-bot";
    else if (isTelegram) kind = "telegram-group-or-channel";
    else if (host) kind = "website";
    else kind = "name";

    // Content danger in the link/name itself.
    LINK_DANGER.forEach(function (d) {
      for (var i = 0; i < d.words.length; i++) {
        var w = d.words[i];
        var hit = w.charAt(0) === "."
          ? lower.indexOf(w) !== -1
          : (phraseIn(forms.joined, termNorm(w)) || lower.indexOf(w) !== -1);
        if (hit) { add(d.pts, d.cat, d.label); break; }
      }
    });
    // Reuse phrase checker for profanity/bullying/etc. in names.
    var phrase = classify(raw.replace(/https?:\/\/\S+/g, " "), band, true);
    if (phrase.verdict === "blocked" && category === "unknown-link") {
      add(35, phrase.category, "Sensitive phrase detected: " + phrase.category + ".");
    }

    // URL structure risks.
    if (host) {
      if (SHORTENERS.indexOf(host) !== -1)
        add(25, "shortened-link", "Shortened link (" + host + ") hides the real destination.");
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host))
        add(35, "ip-link", "Link uses a raw IP address instead of a known website name.");
      var tld = host.split(".").pop();
      if (RISKY_TLDS.indexOf(tld) !== -1 && !isTelegram)
        add(12, "suspicious-domain", "Unusual domain ending (." + tld + ") often used by throwaway scam sites.");
      if (host.split(".").length >= 4 && !isTelegram)
        add(10, "suspicious-domain", "Many subdomains — a pattern used to imitate trusted sites.");
      if (lower.indexOf("http://") === 0)
        add(12, "insecure-link", "Link is not secure (http, not https).");
      var bare = host.replace(/^www\./, "");
      var official = ["t.me","telegram.me","telegram.dog","telegram.org",
        "youtube.com","google.com","instagram.com","facebook.com","whatsapp.com"];
      if (official.indexOf(bare) === -1) {
        for (var b = 0; b < BRANDS.length; b++) {
          if (bare.indexOf(BRANDS[b]) !== -1) {
            add(35, "lookalike-domain", "Domain imitates a known brand (" + BRANDS[b] + ") but is not its official site.");
            break;
          }
        }
        for (var l = 0; l < LOOKALIKES.length; l++) {
          if (bare.indexOf(LOOKALIKES[l]) !== -1) {
            add(35, "lookalike-domain", "Domain looks like a misspelled copy of a trusted brand.");
            break;
          }
        }
      }
      if (/\d{4,}/.test(host) && !isTelegram)
        add(8, "suspicious-domain", "Domain contains a long number string, common in throwaway sites.");
    }

    // Telegram-specific unknowns.
    var compact = forms.joined.replace(/ /g, "");
    var safe = SAFE_SIGNALS.some(function (w) {
      return phraseIn(forms.joined, termNorm(w)) ||
        (w.indexOf(" ") === -1 && w.length >= 4 && compact.indexOf(w) !== -1);
    });
    if (invite)
      add(35, "unknown-group", "Private invite link — the group name and content cannot be seen before joining. Treat unknown random groups as unsafe until a parent reviews them.");
    else if (kind === "telegram-bot" && !safe)
      add(18, "unknown-bot", "Unknown bot. Bots can ask for money, codes or wallet access — a parent should open it first.");
    else if (kind === "telegram-group-or-channel" && !safe && score === 0)
      add(15, "unknown-group", "Unknown Telegram group/channel with no clear safe purpose in its name.");
    else if (kind === "website" && !safe && score === 0)
      add(15, "unknown-website", "Unknown website with no clear safe purpose. A parent should open it first.");
    else if (kind === "name" && !safe && score === 0)
      add(15, "unknown-group", "Unknown name with no clear safe purpose.");

    if (!familyModeOn) add(10, "family-mode-off", "Family Mode is off in this demo, so nothing is being restricted.");
    if (ageMax(band) <= 8 && score > 0) score += 5;

    score = Math.min(100, score);
    var level = score >= 70 ? "Critical" : score >= 45 ? "High" :
      score >= 22 ? "Medium" : score > 0 ? "Low" : "Low";
    var verdict, recommendation, childMessage;
    if (score >= 45) {
      verdict = "blocked";
      recommendation = "Restrict: do not let your child open or join this. Do not enter codes, connect a wallet, download files or send money. Block/report inside Telegram if it was sent to your child.";
      childMessage = "This link is not safe for you. Do not open it — tell Mama or Papa.";
    } else if (score >= 15 || !safe) {
      verdict = "needs-parent";
      recommendation = "Parent review first: open it yourself, check who runs it and what it asks for, then decide. Do not let your child join alone yet.";
      childMessage = "We are not sure about this link yet. Ask Mama or Papa first.";
    } else {
      verdict = "allowed";
      recommendation = "Looks suitable for the " + band + " age band. Still review new groups together the first time.";
      childMessage = "Safe to open with Mama or Papa nearby. Enjoy learning!";
      if (!reasons.length) reasons.push("Clear learning/family purpose and no danger patterns found in what was pasted.");
    }
    return {
      verdict: verdict, allowed: verdict === "allowed",
      riskLevel: level, riskScore: score, category: category, kind: kind,
      reasons: reasons, recommendation: recommendation,
      alert: verdict === "allowed"
        ? "No alert needed for this link."
        : "Parent alert: " + level + " risk (" + category + "). " + reasons[0] + " Recommendation: " + (verdict === "blocked" ? "restrict and talk calmly with your child." : "review it yourself before your child joins."),
      childMessage: childMessage
    };
  }

  // ---------- ONE unified checker (v3) ----------
  // One input accepts a link, group/channel/bot name, message or words.
  // It runs both engines internally and returns ONE clear result, choosing
  // the more protective verdict so danger is never hidden by a safe word.
  function checkAny(input, band, familyModeOn) {
    band = band || "9-12";
    if (familyModeOn === undefined) familyModeOn = true;
    var raw = String(input || "").trim();
    var link = checkLink(raw, band, familyModeOn);
    var phrase = classify(raw, band, familyModeOn);
    var rank = { "allowed": 0, "needs-parent": 1, "blocked": 2 };
    var looksLikeLink = /https?:\/\/|t\.me\/|telegram\.(me|dog|org)|(^|\s)@[a-z0-9_]{3,}|[a-z0-9-]+\.[a-z]{2,}(\/|$)/i.test(raw);
    var chosen, source;
    if (!raw) { chosen = link; source = "empty"; }
    else if (rank[phrase.verdict] > rank[link.verdict]) { chosen = null; source = "words"; }
    else if (phrase.verdict === "allowed" && ["learning","family","fun"].indexOf(phrase.category) !== -1 && link.verdict === "allowed") { chosen = null; source = "words"; }
    else if (looksLikeLink || rank[link.verdict] >= rank[phrase.verdict]) { chosen = link; source = "link-or-group"; }
    else { chosen = null; source = "words"; }

    if (chosen) {
      return { verdict: chosen.verdict, allowed: chosen.allowed, source: source,
        category: chosen.category, kind: chosen.kind, severity: chosen.severity || null,
        riskLevel: chosen.riskLevel, riskScore: chosen.riskScore,
        reasons: chosen.reasons, recommendation: chosen.recommendation,
        alert: chosen.alert, childMessage: chosen.childMessage };
    }
    var score = phrase.verdict === "blocked" ? 80 : phrase.verdict === "needs-parent" ? 35 : 0;
    var level = phrase.verdict === "blocked" ? "High" : phrase.verdict === "needs-parent" ? "Medium" : "Low";
    return { verdict: phrase.verdict, allowed: phrase.allowed, source: source,
      category: phrase.category, kind: "message-or-words", severity: phrase.severity,
      riskLevel: level, riskScore: score, reasons: [phrase.reason],
      recommendation: phrase.verdict === "blocked"
        ? "Restrict: do not let your child open or join this. Talk calmly and block/report inside Telegram if it was sent to your child."
        : phrase.verdict === "needs-parent"
          ? "Parent review first: look at it yourself and talk with your child before they open or join it."
          : "Looks suitable for the " + band + " age band. Still review new groups together the first time.",
      alert: phrase.verdict === "allowed"
        ? "No alert needed."
        : "Parent alert: " + level + " risk (" + phrase.category + "). " + phrase.reason,
      childMessage: phrase.childMessage };
  }

  // ---------- Complete parent features (v4) ----------
  var NEVER_ALLOW = ["self-harm","stranger-contact","adult","drugs","gambling","dating","hate","wallet-theft","credential-theft","download"];
  function listMatch(input, list) {
    var raw = String(input || "").toLowerCase().trim();
    return (list || []).some(function (item) {
      var v = String(item || "").toLowerCase().trim();
      return v && (raw === v || raw.indexOf(v) !== -1);
    });
  }
  function checkWithRules(input, band, familyModeOn, options) {
    options = options || {};
    var base = checkAny(input, band, familyModeOn);
    if (listMatch(input, options.blockList)) {
      return Object.assign({}, base, { verdict:"blocked", allowed:false, source:"parent-block-list",
        category:"parent-blocked", riskLevel:"High", riskScore:Math.max(base.riskScore,80),
        reasons:["This is on the parent block list."].concat(base.reasons),
        recommendation:"Restrict: parent has blocked this item.",
        alert:"Parent alert: blocked-list item was checked.",
        childMessage:"Mama or Papa blocked this one. Ask them if you need help." });
    }
    var catRule = options.categoryRules && options.categoryRules[base.category];
    if (catRule === "block" && base.verdict !== "blocked") {
      return Object.assign({}, base, { verdict:"blocked", allowed:false, source:"category-rule",
        riskLevel:"High", riskScore:Math.max(base.riskScore,70),
        reasons:["Parent rule blocks the "+base.category+" category."].concat(base.reasons),
        recommendation:"Restrict under the parent category rule.",
        childMessage:"This category is blocked by Mama or Papa." });
    }
    if (catRule === "warn" && base.verdict === "allowed") {
      return Object.assign({}, base, { verdict:"needs-parent", allowed:false, source:"category-rule",
        riskLevel:"Medium", riskScore:Math.max(base.riskScore,30),
        reasons:["Parent rule asks for review in the "+base.category+" category."].concat(base.reasons),
        recommendation:"Parent review first under the category rule.",
        childMessage:"Ask Mama or Papa first." });
    }
    if (options.level === "strict" && base.verdict === "allowed" && base.category === "fun") {
      return Object.assign({}, base, { verdict:"needs-parent", allowed:false, source:"strict-level",
        riskLevel:"Medium", riskScore:25,
        reasons:["Strict protection asks a parent to approve fun channels first."].concat(base.reasons),
        recommendation:"Parent approve this fun channel first.",
        childMessage:"Ask Mama or Papa to approve this first." });
    }
    if (listMatch(input, options.allowList) && NEVER_ALLOW.indexOf(base.category) === -1 && base.verdict !== "blocked") {
      return Object.assign({}, base, { verdict:"allowed", allowed:true, source:"parent-allow-list",
        riskLevel:"Low", riskScore:Math.min(base.riskScore,10),
        reasons:["This is on the parent allow list, and no never-allow danger was detected."].concat(base.reasons),
        recommendation:"Parent-approved item. Review again if its content changes.",
        alert:"No alert needed for this parent-approved item.",
        childMessage:"Mama or Papa approved this one." });
    }
    return base;
  }
  function dashboardStats(history) {
    var h = history || [], stats = { total:h.length, allowed:0, needsParent:0, blocked:0, last:null, topCategory:null };
    var cats = {};
    h.forEach(function (x) {
      if (x.verdict === "allowed") stats.allowed++;
      else if (x.verdict === "blocked") stats.blocked++;
      else stats.needsParent++;
      if (x.category) cats[x.category] = (cats[x.category] || 0) + 1;
    });
    stats.last = h[0] || null;
    Object.keys(cats).sort(function(a,b){return cats[b]-cats[a];}).slice(0,1).forEach(function(k){stats.topCategory=k;});
    return stats;
  }
  function routineStatus(routines, now) {
    routines = routines || {}; now = now || new Date();
    var mins = now.getHours()*60 + now.getMinutes();
    function toMins(v){ if(!v) return null; var p=String(v).split(":"); return (+p[0])*60+(+p[1]||0); }
    var bed = toMins(routines.bedtime), school = toMins(routines.schoolStart), homework = toMins(routines.homework);
    if (bed !== null && (mins >= bed || mins < 360)) return { active:"Bedtime", guidance:"Devices rest now. Charge outside the bedroom if possible." };
    if (school !== null && mins >= school && mins < school + 360) return { active:"School time", guidance:"Learning only. New groups wait for a parent." };
    if (homework !== null && mins >= homework && mins < homework + 120) return { active:"Homework time", guidance:"Homework and learning first, fun after." };
    return { active:"Family time", guidance:"Normal parent rules apply. Review new groups together." };
  }
  function childRequest(childName, item, reason) {
    return "Hello Mama/Papa, I am " + (childName || "your child") + ". Please can I open/join: " +
      (item || "[paste link or name]") + "? Reason: " + (reason || "I want to learn / talk with friends") +
      ". Please check it in Family Mode first. I will wait for your answer.";
  }
  function weeklyReport(profile, history, routines) {
    var s = dashboardStats(history);
    return "Family Mode weekly report\nChild: " + ((profile && profile.name) || "Not set") +
      " (age " + ((profile && profile.age) || "9-12") + ")\nChecks: " + s.total +
      " | Allowed: " + s.allowed + " | Needs Parent: " + s.needsParent + " | Blocked kindly: " + s.blocked +
      "\nMost seen category: " + (s.topCategory || "none yet") +
      "\nRoutine now: " + routineStatus(routines).active +
      "\nNote: Mini App checks only what a parent pastes. No secret monitoring.";
  }

  var api = { classify: classify, checkLink: checkLink, checkAny: checkAny, checkWithRules: checkWithRules, dashboardStats: dashboardStats, routineStatus: routineStatus, childRequest: childRequest, weeklyReport: weeklyReport, organize: organize, ageMax: ageMax, registryReport: registryReport, registry: RULES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.FamilyMode = api;
})(typeof window !== "undefined" ? window : globalThis);
