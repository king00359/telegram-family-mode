// Telegram Family Mode Mini App v2 — original concept logic.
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
    { category: "self-harm", verdict: "needs-parent",
      reason: "Self-harm danger signs were detected. A parent or trusted adult should help right away — stay with the child, listen calmly, and if there is immediate danger contact local emergency services or go to the nearest hospital.",
      childMessage: "You matter and you are not alone. Please tell Mama, Papa or a trusted adult right now and stay with someone safe.",
      words: ["kill myself", "i want to die", "i wanna die", "want to end my life",
        "end my life", "hurt myself", "harm myself", "self harm", "self-harm",
        "suicide", "suicidal", "no reason to live", "better off dead",
        "i wan die", "make i die", "i no wan live again", "kill yourself",
        "go and die", "go die"] },
    { category: "stranger-contact", verdict: "blocked",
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
        "delete our chat", "i will give you money if", "send me your number privately"] },
    { category: "adult", verdict: "blocked",
      words: ["18+", "adult dating", "adult video", "adult content", "porn",
        "pornography", "nude", "nudes", "send nudes", "naked photo", "naked pics",
        "sex chat", "sex video", "sex tape", "onlyfans", "erotic", "nsfw",
        "xxx", "cam girl", "camgirl", "escort service", "prostitute",
        "ashawo", "olosho", "sugar daddy", "sugar mummy", "sugar mommy",
        "hot girls chat", "sexy girls"] },
    { category: "drugs", verdict: "blocked",
      words: ["weed for sale", "buy weed", "smoke weed", "selling weed",
        "marijuana", "cannabis for sale", "cocaine", "crack cocaine", "heroin",
        "meth", "mkpurummiri", "drugs for sale", "drug dealer", "buy tramadol",
        "tramadol for sale", "codeine for sale", "buy codeine", "smoke igbo",
        "buy igbo", "igbo for sale", "colos", "get high and fly"] },
    { category: "gambling", verdict: "blocked",
      words: ["betting", "casino", "free bonus", "sure odds", "bet now",
        "aviator", "jackpot", "bet9ja", "sportybet", "naijabet", "gambling",
        "sure bet", "fixed match", "correct score tip", "booking code",
        "bet slip", "2 odds", "two odds", "rollover bet", "poker for money",
        "slot machine", "roulette"] },
    { category: "dating", verdict: "blocked",
      words: ["dating app", "find a girlfriend", "find a boyfriend", "hookup",
        "hook up with", "meet singles", "girlfriend wanted", "boyfriend wanted",
        "chat with girls", "find love online", "dating site", "dating channel"] },
    { category: "profanity", verdict: "blocked",
      words: ["fuck", "fucking", "motherfucker", "shit", "bullshit", "bitch",
        "bastard", "asshole", "dickhead", "pussy", "cunt", "whore", "slut",
        "fuck you", "shut the fuck up"] },
    { category: "hate", verdict: "blocked",
      words: ["nigger", "nigga", "faggot", "retard", "kill all", "hate all muslims",
        "hate all christians", "hate all igbo", "hate all yoruba", "hate all hausa"] },
    { category: "bullying", verdict: "age-dependent",
      words: ["you are ugly", "you are stupid", "you are worthless", "you are useless",
        "nobody likes you", "no one likes you", "everybody hates you",
        "you are a loser", "stupid fool", "mumu", "werey", "ode", "oloshi",
        "yeye pikin", "mad man", "go and kill yourself"] },
    { category: "scam", verdict: "needs-parent",
      words: ["free crypto", "airdrop claim", "double your money", "send money to receive",
        "investment profit guaranteed", "free iphone giveaway", "get rich quick",
        "free money", "claim your prize", "send your otp", "share your otp",
        "send otp", "send your bvn", "send your bank details", "crypto giveaway",
        "yahoo boy", "yahoo plus", "ponzi", "guaranteed profit", "send gift card"] },
    { category: "violence", verdict: "age-dependent",
      words: ["fight video", "gore", "graphic violence", "beheading", "murder video",
        "stabbing video", "shooting video", "torture video", "beat him up",
        "beat her up", "cult clash", "blood everywhere", "kill him", "kill her",
        "kill them", "kill"] },
    { category: "learning", verdict: "allowed",
      words: ["maths", "math", "homework", "science", "school", "lesson",
        "reading", "coding for kids", "geography", "history class", "english class",
        "biology", "chemistry", "physics", "exam practice", "story book"] },
    { category: "family", verdict: "allowed",
      words: ["mama", "papa", "family", "grandma", "grandpa", "aunty", "uncle",
        "mummy", "daddy"] },
    { category: "fun", verdict: "allowed",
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

  function result(verdict, category, reason, childMessage) {
    return {
      verdict: verdict, // "allowed" | "needs-parent" | "blocked"
      allowed: verdict === "allowed",
      category: category,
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
        return result("needs-parent", rule.category, rule.reason, rule.childMessage);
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
        "This is not for your age yet. Ask Mama or Papa.");
    }
    if (hit.verdict === "needs-parent") {
      return result("needs-parent", hit.category,
        '"' + hit.category + '" signs were detected. A parent should review this before a child opens it.',
        "Let us ask Mama or Papa first.");
    }
    if (hit.verdict === "age-dependent") {
      if (ageMax(band) < 13) {
        return result("blocked", hit.category,
          '"' + hit.category + '" content is above the ' + band + " age band.",
          "This is not for your age yet. Ask Mama or Papa.");
      }
      return result("needs-parent", hit.category,
        '"' + hit.category + '" content needs a parent conversation first, even at ' + band + ".",
        "Let us ask Mama or Papa first.");
    }
    return result("allowed", hit.category,
      '"' + hit.category + '" looks suitable for the ' + band + " age band. Parents can still review new channels.",
      "Safe to open. Enjoy learning!");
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

  var api = { classify: classify, checkLink: checkLink, organize: organize, ageMax: ageMax };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.FamilyMode = api;
})(typeof window !== "undefined" ? window : globalThis);
