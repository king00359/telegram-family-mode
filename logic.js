// Telegram Family Mode Mini App v1 — original concept logic.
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

  var api = { classify: classify, organize: organize, ageMax: ageMax };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.FamilyMode = api;
})(typeof window !== "undefined" ? window : globalThis);
