/*
 * Draws the musician's name in thin single-stroke capitals, in the manner of
 * the hand-drawn titles on the poster. Letters are 100 units tall.
 * Each entry is [width, path].
 */
(function () {
  "use strict";

  var ROUND = "C14 0 0 22 0 50C0 78 14 100 36 100";
  var O = "M36 0" + ROUND + "C58 100 72 78 72 50C72 22 58 0 36 0Z";

  var GLYPHS = {
    A: [56, "M0 100L28 0L56 100M9 68H47"],
    B: [40, "M0 0H14C40 0 40 46 14 46H0M14 46C48 46 48 100 14 100H0V0"],
    C: [58, "M58 9C52 3 45 0 36 0" + ROUND + "C45 100 52 97 58 91"],
    D: [56, "M0 0V100H14C42 100 56 78 56 50C56 22 42 0 14 0Z"],
    E: [34, "M34 0H0V100H34M0 48H28"],
    F: [34, "M34 0H0V100M0 48H28"],
    G: [60, "M58 9C52 3 45 0 36 0" + ROUND + "H60V54H36"],
    H: [48, "M0 0V100M48 0V100M0 48H48"],
    I: [0, "M0 0V100"],
    J: [26, "M26 0V78C26 107 0 107 0 82"],
    K: [44, "M0 0V100M42 0L0 58M14 40L44 100"],
    L: [34, "M0 0V100H34"],
    M: [62, "M0 100V0L31 66L62 0V100"],
    N: [48, "M0 100V0L48 100V0"],
    O: [72, O],
    P: [38, "M0 100V0H14C46 0 46 54 14 54H0"],
    Q: [72, O + "M46 76L70 104"],
    R: [42, "M0 100V0H14C46 0 46 54 14 54H0M17 54L42 100"],
    S: [40, "M38 16C35 5 28 0 20 0C8 0 2 10 2 23C2 52 40 46 40 75C40 90 31 100 20 100C9 100 2 93 0 82"],
    T: [48, "M0 0H48M24 0V100"],
    U: [50, "M0 0V68C0 90 10 100 25 100C40 100 50 90 50 68V0"],
    V: [52, "M0 0L26 100L52 0"],
    W: [76, "M0 0L19 100L38 26L57 100L76 0"],
    X: [48, "M0 0L48 100M48 0L0 100"],
    Y: [48, "M0 0L24 50L48 0M24 50V100"],
    Z: [42, "M0 0H42L0 100H42"],
    " ": [26, ""],
    "-": [18, "M0 52H18"],
    "'": [0, "M0 0V16"],
    ".": [0, "M0 99V100"],
    "[": [12, "M12 -4H0V104H12"],
    "]": [12, "M0 -4H12V104H0"]
  };

  // Drawn above the letter, centred on it. The cedilla hangs below.
  var MARKS = {
    "\u0300": "M-9 -26L5 -12",
    "\u0301": "M9 -26L-5 -12",
    "\u0302": "M-10 -12L0 -25L10 -12",
    "\u0303": "M-13 -14C-8 -26 6 -10 13 -23",
    "\u0308": "M-8 -18V-17M8 -18V-17",
    "\u0327": "M0 100V108C10 108 8 122 -6 118"
  };

  var GAP = 21;

  // Returns { width, d: [[x, path], ...] }, or null if a character has no
  // drawing, in which case the caller falls back to ordinary type.
  window.drawLettering = function (text) {
    var chars = text.toUpperCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u2010-\u2013]/g, "-").normalize("NFD");
    var x = 0, last = null, parts = [];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (MARKS[ch]) {
        if (last) parts.push([last.x + last.width / 2, MARKS[ch]]);
        continue;
      }
      var glyph = GLYPHS[ch];
      if (!glyph) return null;
      last = { x: x, width: glyph[0] };
      if (glyph[1]) parts.push([x, glyph[1]]);
      x += glyph[0] + GAP;
    }
    return { width: Math.max(0, x - GAP), parts: parts };
  };
})();
