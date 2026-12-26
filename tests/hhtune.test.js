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
		bar.forEach(function (n) { if (n[0] >= 0) out.push(LETTER[n[0]]); });
	});
	return out.join(" ");
}

check("three tunes", t.TUNES.length, 3);
check("the scale is do to sol", t.SCALE, [0, 2, 4, 5, 7]);

t.TUNES.forEach(function (tune) {
	var who = tune.key;
	check(who + " has a label", typeof tune.label, "string");
	check(who + " has a tempo", tune.bpm > 0, true);

	var degrees = [], lengths = [], total = 0, shortBars = [];
	tune.bars.forEach(function (bar, i) {
		var beats = 0;
		bar.forEach(function (n) {
			degrees.push(n[0] >= -1 && n[0] < t.SCALE.length);
			lengths.push(n[1] > 0);
			beats += n[1];
		});
		total += beats;
		// Only a pickup may be short, and only the first bar may be a pickup.
		var want = i === 0 && tune.pickup ? tune.pickup : 4;
		if (beats !== want) shortBars.push([i, beats, want]);
	});
	check(who + ": every degree is in the scale or a rest", degrees.indexOf(false), -1);
	check(who + ": every note has a length", lengths.indexOf(false), -1);
	check(who + ": every bar is whole but its pickup", shortBars, []);
	check(who + ": the beats add up", total, tune.pickup + 4 * (tune.bars.length - (tune.pickup ? 1 : 0)));
});

check("jingle bells is sixteen bars", t.TUNES[0].bars.length, 16);
check("and starts on the bar", t.TUNES[0].pickup, 0);
check("and is the chorus, twice through", letters(t.TUNES[0]),
	"E E E E E E E G C D E F F F F F E E E E E D D E D G " +
	"E E E E E E E G C D E F F F F F E E E E G G F D C");

check("the dreidel song is a pickup and eight bars", t.TUNES[1].bars.length, 9);
check("and starts before the bar", t.TUNES[1].pickup, 0.5);
check("and is the verse and the chorus", letters(t.TUNES[1]),
	"G C C D D E C E G G F E D D D D D E F D D G F E D C E " +
	"G E G E G E E G G F E D D F D F D F D D G F E D C");
check("at half the tempo, since its notes are eighths", t.TUNES[1].bpm * 2, t.TUNES[0].bpm);

// THE ONE FACT THE WHOLE THING RESTS ON. KoL's tuning is G, Ab, Bb, C, Db, Eb,
// F -- the Ab major scale with the G below it -- and exactly one bell has do to
// sol above it. The key is not a choice anyone made.
var kol = [0, 1, 3, 5, 6, 8, 10];
check("the bells that carry the tunes are 2 to 6", t.bellsFor(kol), [1, 2, 3, 4, 5]);
var tonics = kol.filter(function (_, i) {
	return t.SCALE.every(function (s) { return kol.indexOf(kol[i] + s) >= 0; });
});
check("and no other bell could carry them", tonics.length, 1);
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

if (bad) {
	console.log(bad + " failed");
	process.exit(1);
}
console.log("ok: every check passed");
