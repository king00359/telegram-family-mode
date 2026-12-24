// Telegram Family Mode Mini App v1 — original concept logic.
// Visible helper, parent PIN demo, kind blocking. No secret monitoring,
// no token/wallet, no perfect-blocking claim. A Mini App cannot block
// other apps or sites on a child's phone; this is a parent guide/checker.
(function (root) {
  "use strict";

  var RULES = [
    { category: "adult", verdict: "blocked",
      words: ["18+", "adult dating", "porn", "nude", "sex chat", "onlyfans", "erotic"] },
    { category: "gambling", verdict: "blocked",
      words: ["betting", "casino", "free bonus", "sure odds", "bet now", "aviator", "jackpot"] },
    { category: "drugs", verdict: "blocked",
      words: ["weed for sale", "cocaine", "drugs for sale", "buy tramadol", "codeine for sale"] },
    { category: "stranger-contact", verdict: "blocked",
      words: ["send your photo", "send photo privately", "private chat with me", "keep this secret from your parents", "meet me alone", "send your address"] },
    { category: "dating", verdict: "blocked",
      words: ["dating app", "find a girlfriend", "find a boyfriend", "hookup"] },
    { category: "scam", verdict: "needs-parent",
      words: ["free crypto", "airdrop claim", "double your money", "send money to receive", "investment profit guaranteed", "free iphone giveaway"] },
    { category: "violence", verdict: "age-dependent",
      words: ["fight video", "gore", "kill", "graphic violence", "beheading"] },
    { category: "learning", verdict: "allowed",
      words: ["maths", "math", "homework", "science", "school", "lesson", "reading", "coding for kids", "geography", "history class"] },
    { category: "family", verdict: "allowed",
      words: ["mama", "papa", "family", "grandma", "aunty", "uncle"] },
    { category: "fun", verdict: "allowed",
      words: ["football", "cartoon", "music lesson", "drawing", "story time", "puzzle"] }
  ];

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

  function classify(text, band, familyModeOn) {
    band = band || "9-12";
    if (familyModeOn === undefined) familyModeOn = true;
    var t = String(text || "").trim().toLowerCase();

    if (!t) {
      return result("needs-parent", "empty",
        "Nothing was pasted yet. Paste a channel name or message title first.",
        "Ask Mama or Papa to check this with you.");
    }
    if (!familyModeOn) {
      return result("needs-parent", "family-mode-off",
        "Family Mode is off (parent choice in this demo). A parent should still review new channels.",
        "Ask Mama or Papa before opening new channels.");
    }

    var hit = null;
    for (var i = 0; i < RULES.length; i++) {
      var rule = RULES[i];
      for (var j = 0; j < rule.words.length; j++) {
        if (t.indexOf(rule.words[j]) !== -1) { hit = rule; break; }
      }
      if (hit) break;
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
