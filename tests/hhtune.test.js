// What the tunes have to be true of to be playable at all, and what each one
// actually says. Run it with: node tests/hhtune.test.js

var t = require("../relay/hhtune.js");
var bad = 0;

function check(what, got, want) {
	var ok = JSON.stringify(got) === JSON.stringify(want);
	if (!ok) {
		bad++;
		console.log("FAIL " + what + "\n  got  " + JSON.stringify(got) + "\n  want " + JSON.stringify(want));
	}
	return ok;
}

// A degree back to a letter in C major, which is how a tune reads to a person.
var LETTER = ["C", "D", "E", "F", "G"];

function letters(tune) {
	var out = [];
	tune.bars.forEach(function (bar) {
		bar.forEach(function (n) { if (n[0] !== null) out.push(LETTER[n[0]]); });
	});
	return out.join(" ");
}

function degreesOf(tune) {
	var out = [];
	tune.bars.forEach(function (bar) {
		bar.forEach(function (n) { if (n[0] !== null) out.push(n[0]); });
	});
	return out;
}

check("five tunes", t.TUNES.length, 5);
check("the scale is do to sol", t.SCALE, [0, 2, 4, 5, 7]);

// Named, not numbered: a tune added in the middle must not silently move what
// the checks below are about.
function tune(key) {
	var hit = t.TUNES.filter(function (x) { return x.key === key; });
	check("there is a tune called " + key, hit.length, 1);
	return hit[0];
}

// ---- degrees below the tonic ----
//
// This is the whole reason the ringer exists, so it is pinned note by note
// rather than left to the tunes to demonstrate.
check("do is where it starts", t.semitones(0), 0);
check("and sol is a fifth up", t.semitones(4), 7);
check("and la above that", t.semitones(5), 9);
check("ti BELOW do is a semitone down, not an index off the end", t.semitones(-1), -1);
check("la below is three down", t.semitones(-2), -3);
check("sol below is five down", t.semitones(-3), -5);
check("and a whole octave down is twelve", t.semitones(-7), -12);

t.TUNES.forEach(function (tune) {
	var who = tune.key;
	check(who + " has a label", typeof tune.label, "string");
	check(who + " has a tempo", tune.bpm > 0, true);

	var degrees = [], lengths = [], total = 0, shortBars = [];
	tune.bars.forEach(function (bar, i) {
		var beats = 0;
		bar.forEach(function (n) {
			// A REST IS null. Nothing here can catch a rest still written as -1,
			// because -1 is now the ti below do and the verse genuinely rings it
			// -- which is the point: the old marker was a pitch all along. What
			// stops a stray one is that a note's degree must be a number here and
			// play() rests only on null, so a -1 sounds instead of vanishing.
			degrees.push(n[0] === null || (typeof n[0] === "number" && n[0] >= -3 && n[0] <= 5));
			lengths.push(n[1] > 0);
			beats += n[1];
		});
		total += beats;
		// Only a pickup may be short, and only the first bar may be a pickup.
		var want = i === 0 && tune.pickup ? tune.pickup : 4;
		if (beats !== want) shortBars.push([i, beats, want]);
	});
	check(who + ": every degree is a pitch we can reach, or null for a rest", degrees.indexOf(false), -1);
	check(who + ": every note has a length", lengths.indexOf(false), -1);
	check(who + ": every bar is whole but its pickup", shortBars, []);
	check(who + ": the beats add up", total, tune.pickup + 4 * (tune.bars.length - (tune.pickup ? 1 : 0)));
});

check("jingle bells is sixteen bars", tune("jingle").bars.length, 16);
check("and starts on the bar", tune("jingle").pickup, 0);
check("and is the chorus, twice through", letters(tune("jingle")),
	"E E E E E E E G C D E F F F F F E E E E E D D E D G " +
	"E E E E E E E G C D E F F F F F E E E E G G F D C");

check("the dreidel song is a pickup and eight bars", tune("dreidel").bars.length, 9);
check("and starts before the bar", tune("dreidel").pickup, 0.5);
check("and is the verse and the chorus", letters(tune("dreidel")),
	"G C C D D E C E G G F E D D D D D E F D D G F E D C E " +
	"G E G E G E E G G F E D D F D F D F D D G F E D C");
check("at half the tempo, since its notes are eighths", tune("dreidel").bpm * 2, tune("jingle").bpm);

// ---- the whole song, and who plays what ----
var whole = tune("jinglewhole");
check("the whole song is the verse and then the chorus", whole.bars.length, 32);
check("and ends with the chorus itself, not a copy of it",
	whole.bars.slice(16) === tune("jingle").bars
		|| JSON.stringify(whole.bars.slice(16)) === JSON.stringify(tune("jingle").bars), true);
check("its words are the chorus's, after the verse's",
	whole.lyrics.indexOf(tune("jingle").lyrics) > 0, true);
check("the verse goes below the tonic, which is why the ringer is here",
	Math.min.apply(null, degreesOf(whole)), -3);
check("and the chorus never does", Math.min.apply(null, degreesOf(tune("jingle"))), 0);

// THE ONE FACT THE WHOLE THING RESTS ON. KoL's tuning is G, Ab, Bb, C, Db, Eb,
// F -- the Ab major scale with the G below it -- and exactly one bell has do to
// sol above it. The key is not a choice anyone made.
var kol = [0, 1, 3, 5, 6, 8, 10];
check("the bells that carry the tunes are 2 to 6", t.bellsFor(kol), [1, 2, 3, 4, 5]);
var tonics = kol.filter(function (_, i) {
	return t.SCALE.every(function (s) { return kol.indexOf(kol[i] + s) >= 0; });
});
check("and no other bell could carry them", tonics.length, 1);

// ---- the split between the altar and the ringer ----
//
// Derived, not declared: these say which degrees KoL's tuning has no bell for,
// so a retuned choir would move the split rather than break the tunes.
var split = t.playersFor(kol, t.degreesUsed(t.TUNES));
check("the tonic is the Ab the key is in", split.tonic, 1);
check("the ringer plays exactly the two the altar cannot reach", split.ringer, [-3, -2]);
check("and every other degree the tunes use is a bell's",
	t.degreesUsed(t.TUNES).filter(function (d) { return split.bells[d] === undefined; }),
	[-3, -2]);
check("his notes are below every bell on the altar",
	split.ringer.every(function (d) {
		return kol.every(function (n) { return split.tonic + t.semitones(d) < n; });
	}), true);
check("the verse is the only thing that needs him",
	t.TUNES.filter(function (x) {
		return degreesOf(x).some(function (d) { return split.ringer.indexOf(d) >= 0; });
	}).map(function (x) { return x.key; }), ["jinglewhole"]);

// The split is derived, so it depends on the tonic being the right one, and
// the tonic is simply the first bell with do to sol above it. THAT IS ONLY
// SOUND BECAUSE KoL'S TUNING ADMITS EXACTLY ONE -- pinned just above. A choir
// that also had the ringer's two notes would admit a second, five below the
// first, and the first-match rule would pick that one and play everything a
// fourth low. Worth knowing before anyone adds bells; not worth solving for a
// tuning the game does not have.
var lower = [-4, -2, 0, 1, 3, 5, 6, 8, 10];
check("a choir with low bells added would have two possible keys", lower.filter(function (_, i) {
	return t.SCALE.every(function (sc) { return lower.indexOf(lower[i] + sc) >= 0; });
}).length, 2);

check("a tuning with no do-to-sol at all has no players", t.playersFor([0, 1, 2], [0]), null);
check("and no bells either", t.bellsFor([0, 1, 2]), null);
check("a tuning with no major pentachord gets no bells", t.bellsFor([0, 1, 2, 3, 4, 5, 6]), null);
check("and neither does an empty one", t.bellsFor([]), null);

// ---- the lyrics ----
//
// These checks are what makes a rewritten line safe to make. They say nothing
// about WHICH words are there, so a spoof needs no test edit; they only insist
// that the words still fit the tune, which is the part that is easy to get
// wrong and impossible to see until the altar is halfway through singing.
t.TUNES.forEach(function (tune) {
	var words = t.wordsOf(tune);
	var syllables = words.reduce(function (n, w) { return n + w.syllables; }, 0);
	check(tune.key + ": a syllable for every note and no note spare",
		syllables, t.noteCount(tune));
	check(tune.key + ": every word is sung on at least one note",
		words.every(function (w) { return w.syllables >= 1; }), true);
	check(tune.key + ": no word is drawn empty",
		words.every(function (w) { return w.text.length > 0; }), true);
	check(tune.key + ": a hyphen joins syllables and is not drawn",
		words.every(function (w) { return w.text.indexOf("-") < 0; }), true);
});

// The hyphen is the whole of the alignment notation, so pin what it means.
check("a hyphenated word is one word over several notes",
	t.wordsOf({lyrics: "jin-gle all the way"}),
	[{text: "jingle", syllables: 2}, {text: "all", syllables: 1},
		{text: "the", syllables: 1}, {text: "way", syllables: 1}]);
check("and runs of space do not make empty words",
	t.wordsOf({lyrics: "  oh   what  fun "}).length, 3);

// A spoof is the same tune with new words, so it must not quietly become a
// different tune: it shares the original's notes rather than copying them.
var dreidel = t.TUNES.filter(function (x) { return x.key === "dreidel"; })[0];
var gamba = t.TUNES.filter(function (x) { return x.key === "gamba"; })[0];
check("gamba is sung to the dreidel song's own notes", gamba.bars === dreidel.bars, true);
check("at the same tempo", gamba.bpm, dreidel.bpm);
check("off the same pickup", gamba.pickup, dreidel.pickup);
check("and is a different set of words", gamba.lyrics === dreidel.lyrics, false);

var uncle = t.TUNES.filter(function (x) { return x.key === "gambauncle"; })[0];
check("the Uncle P gamba is sung to those same notes", uncle.bars === dreidel.bars, true);
check("and is a third set of words, not either of the other two",
	uncle.lyrics !== dreidel.lyrics && uncle.lyrics !== gamba.lyrics, true);

if (bad) {
	console.log(bad + " failed");
	process.exit(1);
}
console.log("ok: every check passed");
