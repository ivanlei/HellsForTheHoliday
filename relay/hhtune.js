// Plays a tune on the bells, in the page's own voice: the tuning, partials and
// decay come from HB, and the bells that sound get KoL's own ring animation.
// Nothing on the page is changed and nothing is posted.
//
// The two settings beside the buttons live in KoLmafia preferences. The page
// hands them over as attributes and this sends a change back to hhtune_do.ash.

(function () {
	// do, re, mi, fa, sol, in semitones: the five a tune needs a bell for before
	// it can be played at all, which is what fixes the key.
	var SCALE = [0, 2, 4, 5, 7];

	// A tune is bars of [degree, beats], with beats counted in quarters and bpm
	// in quarters a minute. `pickup` is the beats in the first bar when a tune
	// starts before the bar does; 0 means every bar is whole.
	//
	// A degree is a signed scale step from the tonic, so 0 is do and 4 is sol,
	// and -1, -2, -3 are the ti, la and sol BELOW it -- the Jingle Bells verse
	// needs all three. A REST IS null, NOT -1: a rest written as a number would
	// collide with those, and collide silently, since a player that treats any
	// negative as a rest would simply not sound them.

	// A degree in semitones, below the tonic as well as above. Math.floor on a
	// negative takes the octave down, so -1 is the ti a semitone below do and
	// -3 the sol a fifth below, rather than anything off the end of the array.
	var MAJOR = [0, 2, 4, 5, 7, 9, 11];
	function semitones(d) {
		var oct = Math.floor(d / 7);
		return MAJOR[d - oct * 7] + 12 * oct;
	}
	//
	// Jingle Bells (1857) and the dreidel song's tune (1927) are both out of
	// copyright in the US. Only the notes are here; no words are.
	// ---- the lyrics ----
	//
	// One syllable per note, in the order the notes are played; a rest takes
	// none. Spaces separate words and a hyphen joins the syllables inside one,
	// so "jin-gle" is a single word sung over two notes: it scrolls as "jingle"
	// and is red for both of them.
	//
	// The count has to come out exactly. tests/hhtune.test.js fails when it does
	// not, so a rewritten line is caught by check.py rather than by watching the
	// altar and wondering. Both of these tunes are out of copyright; a spoofed
	// line is yours to write.
	// The dreidel song's notes, held apart from the words because more than one
	// tune is sung to them. A spoof changes the words and nothing else, so it
	// takes this array rather than a copy that could drift from it.
	var DREIDEL_BARS = [
		[[4, 0.5]],
		[[0, 0.5], [0, 0.5], [1, 0.5], [1, 0.5], [2, 0.5], [0, 1], [2, 0.5]],
		[[4, 0.5], [4, 0.5], [3, 0.5], [2, 0.5], [1, 1], [null, 0.5], [1, 0.5]],
		[[1, 0.5], [1, 0.5], [1, 0.5], [2, 0.5], [3, 0.5], [1, 1], [1, 0.5]],
		[[4, 0.5], [3, 0.5], [2, 0.5], [1, 0.5], [0, 1], [2, 1]],
		[[4, 0.5], [2, 0.5], [4, 0.5], [2, 0.5], [4, 0.5], [2, 1], [2, 0.5]],
		[[4, 0.5], [4, 0.5], [3, 0.5], [2, 0.5], [1, 1], [null, 0.5], [1, 0.5]],
		[[3, 0.5], [1, 0.5], [3, 0.5], [1, 0.5], [3, 0.5], [1, 1], [1, 0.5]],
		[[4, 0.5], [3, 0.5], [2, 0.5], [1, 0.5], [0, 1], [null, 1]]
	];
	var DREIDEL_BPM = 100, DREIDEL_PICKUP = 0.5;

	// Jingle Bells, held apart from its tunes because two of them use it: the
	// chorus alone, and the whole song. The verse is from Paul Hardy's setting
	// of Pierpont's 1857 original, read bar for bar; the chorus was already
	// here, and the two agree where they overlap.
	//
	// THE VERSE IS WHY THE RINGER EXISTS. It reaches down to degrees -2 and -3,
	// the la and sol below the tonic, which are F3 and E flat 3 here and below
	// every bell on the altar. It is also the only thing that uses bells 1 and
	// 7, which sit out the whole chorus.
	var JINGLE_VERSE_BARS = [
		[[-3, 1], [2, 1], [1, 1], [0, 1]],
		[[-3, 3], [-3, 0.5], [-3, 0.5]],
		[[-3, 1], [2, 1], [1, 1], [0, 1]],
		[[-2, 4]],
		[[-2, 1], [3, 1], [2, 1], [1, 1]],
		[[-1, 3], [null, 0.5], [-1, 0.5]],
		[[4, 1], [4, 1], [3, 1], [1, 1]],
		[[2, 3], [null, 0.5], [-3, 0.5]],
		[[-3, 1], [2, 1], [1, 1], [0, 1]],
		[[-3, 3], [null, 0.5], [-3, 0.5]],
		[[-3, 1], [2, 1], [1, 1], [0, 1]],
		[[-2, 3], [null, 0.5], [-2, 0.5]],
		[[-2, 1], [3, 1], [2, 1], [1, 1]],
		[[4, 1], [4, 1], [4, 1], [4, 1]],
		[[5, 1], [4, 1], [3, 1], [1, 1]],
		[[0, 2], [4, 2]]
	];
	var JINGLE_CHORUS_BARS = [
		[[2, 1], [2, 1], [2, 2]],
		[[2, 1], [2, 1], [2, 2]],
		[[2, 1], [4, 1], [0, 1.5], [1, 0.5]],
		[[2, 3], [null, 1]],
		[[3, 1], [3, 1], [3, 1.5], [3, 0.5]],
		[[3, 1], [2, 1], [2, 1], [2, 0.5], [2, 0.5]],
		[[2, 1], [1, 1], [1, 1], [2, 1]],
		[[1, 2], [4, 2]],
		[[2, 1], [2, 1], [2, 2]],
		[[2, 1], [2, 1], [2, 2]],
		[[2, 1], [4, 1], [0, 1.5], [1, 0.5]],
		[[2, 3], [null, 1]],
		[[3, 1], [3, 1], [3, 1.5], [3, 0.5]],
		[[3, 1], [2, 1], [2, 1], [2, 0.5], [2, 0.5]],
		[[4, 1], [4, 1], [3, 1], [1, 1]],
		[[0, 3], [null, 1]]
	];
	// The verse's phrases take 5, 7, 5, 6, 6, 6, 9 and 6 syllables.
	var JINGLE_VERSE_LYRICS = 'Dash-ing through the snow, in a one-horse o-pen sleigh, '
		+ 'o\'er the fields we go, laugh-ing all the way, hey! '
		+ 'oh, bells on bob-tail ring, and mak-ing spir-its bright, '
		+ 'oh what fun it is to ride and sing a sleigh-ing song to-night! ';
	var JINGLE_CHORUS_LYRICS = 'Jin-gle bells, jin-gle bells, jin-gle all the way! '
		+ 'Oh what fun it is to ride in a one-horse o-pen sleigh, hey! '
		+ 'Jin-gle bells, jin-gle bells, jin-gle all the way! '
		+ 'Oh what fun it is to ride in a one-horse o-pen sleigh!';

	var TUNES = [
		{
			key: 'jingle',
			label: 'Jingle Bells (chorus)',
			bpm: 200,
			pickup: 0,
			lyrics: JINGLE_CHORUS_LYRICS,
			bars: JINGLE_CHORUS_BARS
		},
		{
			// The whole song. It shares both halves with the chorus-only tune
			// rather than repeating them, so the two cannot drift.
			key: 'jinglewhole',
			label: 'Jingle Bells (Feat. Uncle Crimbo)',
			bpm: 200,
			pickup: 0,
			lyrics: JINGLE_VERSE_LYRICS + JINGLE_CHORUS_LYRICS,
			bars: JINGLE_VERSE_BARS.concat(JINGLE_CHORUS_BARS)
		},
		{
			// Eighth notes throughout, so 100 quarters a minute is the same note
			// rate as Jingle Bells' 200. The repeat's third ending is left off:
			// it climbs to the octave above do, which no bell has.
			key: 'dreidel',
			label: 'Dreidel, Dreidel, Dreidel',
			bpm: DREIDEL_BPM,
			pickup: DREIDEL_PICKUP,
			lyrics: 'I have a lit-tle drei-del, I made it out of clay, '
				+ 'and when it\'s dry and rea-dy, then drei-del I shall play! '
				+ 'Oh drei-del, drei-del, drei-del, I made it out of clay, '
				+ 'oh drei-del, drei-del, drei-del, then drei-del I shall play!',
			bars: DREIDEL_BARS
		},
		{
			key: 'gamba',
			label: 'Gamba, Gamba, Gamba',
			bpm: DREIDEL_BPM,
			pickup: DREIDEL_PICKUP,
			lyrics: 'I had a lit-tle bud-get, I pissed my meat a-way, '
				+ 'un-til A-bue-la\'s rea-dy, oh gam-ba I will play! '
				+ 'Oh gam-ba, gam-ba, gam-ba, I pissed my meat a-way, '
				+ 'oh gam-ba, gam-ba, gam-ba, oh gam-ba I will play!',
			bars: DREIDEL_BARS
		},
		{
			// A second spoof on the same notes. Two of them now share
			// DREIDEL_BARS, which is the point of hoisting it: the melody is
			// written once and a spoof is words only.
			key: 'gambauncle',
			label: 'Gamba, Gamba, Gamba (Uncle P Remix)',
			bpm: DREIDEL_BPM,
			pickup: DREIDEL_PICKUP,
			lyrics: 'Un-cle P\'s a crim-i-nal, he took my meat a-way, '
				+ 'and un-til A-bue-la\'s free, then Un-cle P I\'ll pay. '
				+ 'Oh gam-ba, gam-ba, gam-ba, I buy an axe or three, '
				+ 'oh gam-ba, gam-ba, gam-ba, un-til A-bue-la\'s free!',
			bars: DREIDEL_BARS
		}
	];

	var SHORT = 0.35;	// how much of the choir's decay a short note keeps
	var LOUD = 1.6;		// the melody's level against the choir's own chord
	var LEAD = 0.12;	// seconds before the first note
	// How much of a word's turn it spends sitting still under the middle of the
	// altar before it glides on; the rest of the gap is the glide, which lands
	// the next word on the middle exactly as it is sung.
	var HOLD = 0.4;
	var SWING = 820;	// ms, a shade longer than KoL's ring animation
	var TAIL = 400;		// ms after the last note before the buttons come back
	var DROPS = 20;		// pieces of loot in one shower

	// The bell the key sits on: the one with do to sol all above it. KoL's
	// tuning admits exactly one, which is why the tunes are in A flat.
	function tonicFor(notes) {
		for (var t = 0; t < notes.length; t++) {
			var ok = true;
			for (var d = 0; d < SCALE.length; d++) {
				if (notes.indexOf(notes[t] + SCALE[d]) < 0) { ok = false; break; }
			}
			if (ok) return t;
		}
		return -1;
	}

	// The bells that carry do to sol, as indexes into HB.tuning.notes, or null
	// if no bell in this tuning has the five above it.
	function bellsFor(notes) {
		var t = tonicFor(notes);
		if (t < 0) return null;
		var map = [];
		for (var d = 0; d < SCALE.length; d++) map.push(notes.indexOf(notes[t] + SCALE[d]));
		return map;
	}

	// Who sounds each degree a tune asks for. A degree the tuning has a bell at
	// is that bell's; one it has no bell at is the ringer's, and he gets them in
	// pitch order so his lowest bell is his leftmost.
	//
	// NOTHING HERE NAMES A PITCH. The split falls out of HB.tuning, so a retuned
	// choir moves it on its own and the verse still plays.
	function playersFor(notes, degrees) {
		var t = tonicFor(notes);
		if (t < 0) return null;
		var out = {tonic: notes[t], bells: {}, ringer: []}, i;
		for (i = 0; i < degrees.length; i++) {
			var at = notes.indexOf(notes[t] + semitones(degrees[i]));
			if (at >= 0) out.bells[degrees[i]] = at;
			else out.ringer.push(degrees[i]);
		}
		out.ringer.sort(function (a, b) { return a - b; });
		return out;
	}

	// Every degree the tunes use, lowest first.
	function degreesUsed(tunes) {
		var seen = {}, out = [], i, b, k;
		for (i = 0; i < tunes.length; i++) {
			for (b = 0; b < tunes[i].bars.length; b++) {
				for (k = 0; k < tunes[i].bars[b].length; k++) {
					var d = tunes[i].bars[b][k][0];
					if (d !== null && !seen[d]) { seen[d] = true; out.push(d); }
				}
			}
		}
		return out.sort(function (a, b2) { return a - b2; });
	}

	// "jin-gle" -> one word, two notes. The hyphens are the alignment and are
	// not drawn.
	function wordsOf(tune) {
		var out = [], raw = tune.lyrics.split(/\s+/), i;
		for (i = 0; i < raw.length; i++) {
			if (!raw[i]) continue;
			out.push({text: raw[i].split('-').join(''), syllables: raw[i].split('-').length});
		}
		return out;
	}

	function noteCount(tune) {
		var n = 0, b, k;
		for (b = 0; b < tune.bars.length; b++) {
			for (k = 0; k < tune.bars[b].length; k++) if (tune.bars[b][k][0] !== null) n++;
		}
		return n;
	}

	if (typeof module !== 'undefined' && module.exports) {
		module.exports = {SCALE: SCALE, TUNES: TUNES, bellsFor: bellsFor,
			wordsOf: wordsOf, noteCount: noteCount, semitones: semitones,
			playersFor: playersFor, degreesUsed: degreesUsed};
		return;
	}

	function start() {
		var root = document.getElementById('hb');
		var box = document.getElementById('hhtune');
		if (!root || !box || !window.HB || !HB.tuning || !HB.twiddles) return;
		var bells = root.querySelectorAll('.hbbell');
		var field = document.getElementById('hbvalue');
		var stuck = root.getAttribute('data-stuck') === '1';
		var map = bellsFor(HB.tuning.notes);
		var players = playersFor(HB.tuning.notes, degreesUsed(TUNES));
		if (!map) return;

		// A button whose tune this file does not have is taken off the page
		// rather than left there doing nothing.
		// A button plays its tune, and WHILE that tune runs it is the stop
		// button: the other buttons go dead, so the only one that can be pressed
		// is the one that started it. Its own label is kept to be put back.
		var btns = [], labels = [], found = false;
		[].forEach.call(box.querySelectorAll('.hhplay'), function (el) {
			var want = el.getAttribute('data-tune'), tune = null;
			for (var i = 0; i < TUNES.length; i++) if (TUNES[i].key === want) tune = TUNES[i];
			if (!tune) { el.parentNode.removeChild(el); return; }
			found = true;
			btns.push(el);
			labels.push(el.textContent);
			el.onclick = function (e) { e.preventDefault(); if (playing) stop(); else play(tune); };
		});
		if (!found) return;

		function indexOf(tune) {
			for (var i = 0; i < btns.length; i++) {
				if (btns[i].getAttribute('data-tune') === tune.key) return i;
			}
			return -1;
		}

		var ctx = null, master = null, out = null, playing = false;

		// A tune schedules its whole length up front -- every oscillator on the
		// audio clock, every bell swing and word on a timer -- which is what
		// makes it cheap, and what makes stopping it mean undoing a few hundred
		// things rather than setting a flag. Both lists exist for that.
		var voices = [], pending = [];
		function later(fn, ms) { pending.push(setTimeout(fn, ms)); }
		function clearPending() {
			for (var i = 0; i < pending.length; i++) clearTimeout(pending[i]);
			pending = [];
		}

		function setting(what) { return box.getAttribute('data-' + what); }

		// The twiddles KoL keeps in the browser, every name defaulted: HB.apply
		// reads each one, and an absent name makes every frequency NaN.
		function twiddles() {
			var t = {}, k;
			for (k in HB.twiddles) t[HB.twiddles[k].name] = 0;
			try {
				var saved = JSON.parse(localStorage.getItem('hellsbells_twiddles') || '{}');
				for (k in saved) if (k in t && typeof saved[k] === 'number') t[k] = saved[k];
			} catch (e) {}
			return t;
		}

		function muted() {
			try { return localStorage.getItem('hellsbells_mute') === '1'; } catch (e) { return false; }
		}

		function open() {
			if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
			var AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return;
			ctx = new AC();
			// Safari hands back a suspended context even from a click.
			if (ctx.state === 'suspended') ctx.resume();
			master = ctx.createGain();
			master.connect(ctx.destination);
			// The melody is mixed above the choir's own chord, so the two together
			// can ask for more than the output has.
			var comp = ctx.createDynamicsCompressor();
			comp.connect(master);
			out = ctx.createGain();
			out.connect(comp);
		}

		// KoL's strike(), shortened and raised by the constants above. It takes a
		// pitch in semitones off c.pitch rather than a bell, because the ringer's
		// two notes are on no bell -- and because for a bell the two are the same
		// number by construction: playersFor only calls a degree a bell's when the
		// tuning has one at exactly that offset.
		function strike(semi, at, c, keep) {
			var f = c.pitch * Math.pow(2, (semi + c.shift) / 12);
			var bell = ctx.createGain();
			bell.gain.value = c.volume * LOUD;
			bell.connect(out);
			for (var p = 0; p < c.partials.length; p++) {
				var pr = c.partials[p], o = ctx.createOscillator(), g = ctx.createGain();
				var end = at + c.decay * keep * pr[2];
				o.type = c.wave;
				o.frequency.value = f * Math.pow(pr[0], 1 + c.clang);
				g.gain.setValueAtTime(0.0001, at);
				g.gain.exponentialRampToValueAtTime(pr[1], at + 0.004);
				g.gain.exponentialRampToValueAtTime(0.0001, end);
				o.connect(g);
				g.connect(bell);
				o.start(at);
				o.stop(end + 0.05);
				voices.push(o);
			}
		}

		function raised(i) {
			var v = field ? parseInt(field.value, 10) || 0 : 0;
			return (v & (64 >> i)) !== 0;
		}

		// KoL animates .hbbell.up.ring, so a resting bell handed `ring` does not
		// move. hhswing is the same animation with no raised bell required, and
		// it comes off on a timer rather than on animationend: a raised bell that
		// KoL has already rung computes that same animation, so adding the class
		// there starts nothing and no end would ever arrive.
		//
		// Lifting is KoL's own .up, borrowed for the length of the note and given
		// back, and never taken off a bell that is genuinely raised.
		var off = [];
		function flash(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
		function swing(i) {
			var el = bells[i], lift = setting('motion') === 'lift' && !raised(i);
			if (lift) el.classList.add('up');
			flash(el, lift || raised(i) ? 'ring' : 'hhswing');
			clearTimeout(off[i]);
			off[i] = setTimeout(function () {
				el.classList.remove('hhswing');
				if (!raised(i)) { el.classList.remove('up'); el.classList.remove('ring'); }
			}, SWING);
		}

		// ---- the ringer ----
		//
		// The figure beside the altar, who plays the notes that are below every
		// bell on it. He is drawn to the LEFT because the altar's bells run low to
		// high left to right and his two are lower than all of them, so the
		// picture reads in pitch order from one end to the other.
		//
		// He is on the page from the start and invisible; .hhhere brings him in.
		// He is not hidden with the hidden attribute, because display: none would
		// cancel the transition that walks him on.
		var ringer = document.getElementById('hhringer');
		var ringerBells = ringer ? ringer.querySelectorAll('.hhbell') : [];
		var roff = [], rshow = [];

		// His own ring, the same borrowed animation the altar's bells get. His
		// bells are ours, so there is no raised/resting case to think about.
		function ringerSwing(k) {
			if (!ringerBells[k]) return;
			flash(ringerBells[k], 'hhswing');
			clearTimeout(roff[k]);
			roff[k] = setTimeout(function () {
				ringerBells[k].classList.remove('hhswing');
			}, SWING);
		}

		// He arrives when the tune starts needing him and leaves once his last
		// note has finished swinging -- in the verse that is bar 13 of 16, so he
		// walks off while the song carries on without him.
		function ringerShow(times) {
			if (!ringer || !times.length) return;
			ringer.classList.add('hhhere');
			rshow.push(setTimeout(function () { ringer.classList.remove('hhhere'); },
				1000 * times[times.length - 1] + SWING + 600));
		}

		function ringerEnd() {
			for (var i = 0; i < rshow.length; i++) clearTimeout(rshow[i]);
			rshow = [];
			if (!ringer) return;
			ringer.classList.remove('hhhere');
			for (var k = 0; k < ringerBells.length; k++) {
				clearTimeout(roff[k]);
				ringerBells[k].classList.remove('hhswing');
			}
		}

		// ---- the dancer ----
		//
		// A figure who belongs to one tune and hops on every note of it. Which
		// tune is HIS is said in the markup, by the data-tune on the element,
		// not here: another dancer for another song is markup and nothing else.
		//
		// That is the opposite of how the ringer is chosen, and deliberately so.
		// The ringer is worked out -- he plays whatever degrees no bell in
		// HB.tuning can reach, so a retuned choir moves his part on its own.
		// A dancer plays nothing. There is nothing to work out, so the fact of
		// who dances to what is just stated.
		// A LIST, not one dancer: Tammy dances to every tune and the penguin to
		// his own, so the Uncle P Remix has both of them out at once.
		var dancers = root.querySelectorAll('.hhdancer');
		var dancing = [], hops = 0;

		function danceStart(tune) {
			dancing = [];
			hops = 0;
			for (var i = 0; i < dancers.length; i++) {
				var mine = dancers[i].getAttribute('data-tune');
				// '*' is every tune. One key is that tune alone.
				if (mine === '*' || mine === tune.key) dancing.push(dancers[i]);
			}
			for (var j = 0; j < dancing.length; j++) dancing[j].classList.add('hhhere');
		}

		// The two keyframes are one hop mirrored, so alternating them leans him
		// one way and then the other. flash() is no use here: it puts the SAME
		// class back, and the point is to swap which one is on. Both come off
		// first, then the reflow, then the other one goes on -- without the
		// reflow the browser coalesces the removal and the addition and the
		// animation never restarts.
		//
		// THE WRAPPER HOPS, NOT THE IMAGE. The image carries the filter chain
		// that takes its white out, and animating the filtered element re-ran
		// that whole chain every frame, which repainted enough of the altar to
		// make it flicker. Moving the finished picture costs nothing.
		function hop() {
			for (var i = 0; i < dancing.length; i++) {
				var el = dancing[i].querySelector('.hhhopper');
				if (!el) continue;
				el.classList.remove('hhhopa');
				el.classList.remove('hhhopb');
				void el.offsetWidth;
				// + i, so two dancers out together lean opposite ways rather
				// than moving as one.
				el.classList.add(((hops + i) % 2) ? 'hhhopb' : 'hhhopa');
			}
			hops++;
		}

		// The shower, when a song reaches its end. Every drop is made at once,
		// each with its own animation-delay, so there are no timers to lose
		// track of: one element per drop and ONE timeout to sweep them. Timing
		// them out rather than listening for animationend is deliberate -- a
		// page the browser is not painting runs no animations, so animationend
		// may simply never arrive and the drops would pile up for ever.
		var shower = root.querySelector('#hhshower');
		var seeds = [], showerTimer = null;
		if (shower) {
			[].forEach.call(shower.querySelectorAll('.hhseed'), function (im) {
				seeds.push(im.getAttribute('src'));
			});
		}

		function between(a, b) { return a + Math.random() * (b - a); }

		function showerClear() {
			if (showerTimer) { clearTimeout(showerTimer); showerTimer = null; }
			if (!shower) return;
			var drops = shower.querySelectorAll('.hhdrop');
			for (var i = 0; i < drops.length; i++) {
				drops[i].parentNode.removeChild(drops[i]);
			}
		}

		function rain() {
			if (!shower || !seeds.length) return;
			showerClear();
			var longest = 0;
			for (var i = 0; i < DROPS; i++) {
				var delay = between(0, 1.3), dur = between(1.9, 3.3);
				if (delay + dur > longest) longest = delay + dur;
				var wrap = document.createElement('span');
				wrap.className = 'hhdrop';
				// 5 to 86 rather than 0 to 100, against a drift of at most 36px
				// and a drop at most 42px wide: left is the drop's own left
				// edge, so a wider span lets one reach the edge of the page
				// and be sliced in half by the overflow on the way down. On a
				// 900px page the rightmost lands at 774 + 42 + 36 = 852.
				wrap.style.left = between(5, 86).toFixed(2) + '%';
				wrap.style.animationDelay = delay.toFixed(2) + 's';
				wrap.style.animationDuration = dur.toFixed(2) + 's';
				wrap.style.setProperty('--hhdrift', Math.round(between(-36, 36)) + 'px');
				wrap.style.setProperty('--hhspin', Math.round(between(-540, 540)) + 'deg');
				var size = Math.round(between(26, 42));
				var img = document.createElement('img');
				img.className = 'hhloot';
				img.alt = '';
				img.width = size;
				img.height = size;
				img.src = seeds[Math.floor(Math.random() * seeds.length)];
				wrap.appendChild(img);
				shower.appendChild(wrap);
			}
			showerTimer = setTimeout(showerClear, (longest + 0.4) * 1000);
		}

		function danceEnd() {
			for (var i = 0; i < dancing.length; i++) {
				var el = dancing[i].querySelector('.hhhopper');
				if (el) { el.classList.remove('hhhopa'); el.classList.remove('hhhopb'); }
				dancing[i].classList.remove('hhhere');
			}
			dancing = [];
		}

		// KoL's choir strikes its own chord every second and a half, from page
		// load, and every raised bell swings with it whether or not there is any
		// sound. Under a melody that is noise, so the bells come down first.
		//
		// They come down through KoL's own click handler, which strikes a bell
		// only as it rises: going down is silent. A stuck bell -- the ordinary
		// case in a run -- only shudders when clicked, so there the choir is left
		// alone rather than rattled at, and the chord plays under the tune.
		var hushed = [];
		function hush() {
			hushed = [];
			if (stuck) return;
			for (var i = 0; i < bells.length; i++) {
				if (raised(i)) { hushed.push(i); bells[i].click(); }
			}
		}
		function hushEnd() {
			// Every borrowed class comes off before the bells go back up, so what
			// is raised at the end is what KoL's own value says rather than
			// whatever a swing timer was still holding.
			for (var i = 0; i < bells.length; i++) {
				clearTimeout(off[i]);
				bells[i].classList.remove('hhswing');
				if (!raised(i)) { bells[i].classList.remove('up'); bells[i].classList.remove('ring'); }
			}
			for (var k = 0; k < hushed.length; k++) {
				if (!raised(hushed[k])) bells[hushed[k]].click();
			}
			hushed = [];
		}

		// The lyrics scroll under the altar, the word being sung red and over the
		// middle of it. The strip of words is what moves, not the words: one
		// transform per word, with the hold written as the transition's delay, so
		// the browser does the animating and there is no frame loop here.
		var lyricOff = [];
		function lyricsEnd() {
			for (var i = 0; i < lyricOff.length; i++) clearTimeout(lyricOff[i]);
			lyricOff = [];
			var strip = document.getElementById('hhwords');
			if (!strip) return;
			strip.style.transition = 'none';
			strip.style.transform = 'translateX(0)';
			strip.innerHTML = '';
		}

		function lyrics(tune, when) {
			var win = document.getElementById('hhlyric'), strip = document.getElementById('hhwords');
			if (!win || !strip || !tune.lyrics) return;
			var words = wordsOf(tune), i, total = 0;
			for (i = 0; i < words.length; i++) total += words[i].syllables;
			// A line that does not fit the tune is not drawn at all, rather than
			// drawn drifting further out of time with every word.
			if (total !== when.length) return;

			// The window is the altar's own rendered width, so its middle is the
			// altar's middle whatever KoL's zoom is doing at this page width.
			win.style.width = Math.round(root.getBoundingClientRect().width) + 'px';

			var spans = [];
			strip.innerHTML = '';
			for (i = 0; i < words.length; i++) {
				if (i) strip.appendChild(document.createTextNode(' '));
				var sp = document.createElement('span');
				sp.appendChild(document.createTextNode(words[i].text));
				strip.appendChild(sp);
				spans.push(sp);
			}

			// Each word's turn starts on its first note.
			var starts = [], k = 0;
			for (i = 0; i < words.length; i++) { starts.push(when[k]); k += words[i].syllables; }

			var mid = win.clientWidth / 2;
			function middle(i) {
				return Math.round(mid - (spans[i].offsetLeft + spans[i].offsetWidth / 2));
			}
			function step(i) {
				for (var j = 0; j < spans.length; j++) spans[j].className = j === i ? 'hhnow' : '';
				if (i + 1 >= spans.length) return;
				var gap = 1000 * (starts[i + 1] - starts[i]);
				strip.style.transition = 'transform ' + Math.round(gap * (1 - HOLD))
					+ 'ms linear ' + Math.round(gap * HOLD) + 'ms';
				strip.style.transform = 'translateX(' + middle(i + 1) + 'px)';
			}

			strip.style.transition = 'none';
			strip.style.transform = 'translateX(' + middle(0) + 'px)';
			for (i = 0; i < words.length; i++) {
				lyricOff.push(setTimeout(step.bind(null, i), 1000 * (LEAD + starts[i])));
			}
		}

		// active is the button whose tune is running; it stays live and becomes
		// Stop, and every other button goes dead. Called with no active at all
		// when the tune ends, which puts every label back.
		function busy(yes, active) {
			playing = yes;
			for (var i = 0; i < btns.length; i++) {
				var mine = yes && i === active;
				btns[i].disabled = yes && !mine;
				btns[i].textContent = mine ? 'Stop' : labels[i];
				if (mine) btns[i].classList.add('hhstopping');
				else btns[i].classList.remove('hhstopping');
			}
		}

		// Cut the sound where it stands. The oscillators are all scheduled on the
		// audio clock, so taking the master gain to zero alone would only mute a
		// tune that kept running; stopping them alone would click, since each one
		// is mid-note at a real volume. So: ramp the master down over 40ms, stop
		// everything behind that, and put the gain back for the next tune.
		function silence() {
			if (!ctx) return;
			var now = ctx.currentTime;
			master.gain.cancelScheduledValues(now);
			master.gain.setValueAtTime(master.gain.value, now);
			master.gain.linearRampToValueAtTime(0, now + 0.04);
			var dead = voices;
			voices = [];
			setTimeout(function () {
				for (var i = 0; i < dead.length; i++) { try { dead[i].stop(); } catch (e) {} }
				master.gain.value = muted() ? 0 : 1;
			}, 60);
		}

		// Everything on the altar comes down. This is hushEnd's sibling and
		// differs from it in one way that is the whole point of the button: it
		// does NOT put back what was raised before the tune started. Stop means
		// the bells drop onto the table, so what is left is a silent altar.
		function drop() {
			for (var i = 0; i < bells.length; i++) {
				clearTimeout(off[i]);
				bells[i].classList.remove('hhswing');
				if (!raised(i)) { bells[i].classList.remove('up'); bells[i].classList.remove('ring'); }
			}
			// Anything KoL itself still holds raised comes down through its own
			// click handler, which is silent on the way down -- only a rise
			// strikes. A stuck bell cannot move and only shudders when clicked,
			// so it is left alone, the same rule hush() follows.
			if (!stuck) {
				for (var j = 0; j < bells.length; j++) {
					if (raised(j)) { bells[j].click(); bells[j].classList.remove('ring'); }
				}
			}
			hushed = [];
		}

		function stop() {
			if (!playing) return;
			clearPending();
			silence();
			drop();
			lyricsEnd();
			ringerEnd();
			danceEnd();
			busy(false);
		}

		function play(tune) {
			open();
			if (!ctx || playing) return;
			// A shower from the last song is still falling if they start the
			// next one quickly. Clear it rather than let the two overlap.
			showerClear();
			master.gain.value = muted() ? 0 : 1;
			clearPending();
			voices = [];
			hush();
			var keep = setting('notes') === 'full' ? 1 : SHORT;
			var c = HB.apply(HB.configure({up: []}), twiddles());
			var beat = 60 / tune.bpm, t0 = ctx.currentTime + LEAD, at = 0, when = [];
			// when: every note, for the words. mine: the ringer's alone, for when
			// he comes and goes.
			var mine = [];
			for (var b = 0; b < tune.bars.length; b++) {
				for (var n = 0; n < tune.bars[b].length; n++) {
					var deg = tune.bars[b][n][0];
					if (deg !== null) {
						var bell = players.bells[deg];
						strike(players.tonic + semitones(deg), t0 + at * beat, c, keep);
						if (bell === undefined) {
							later(ringerSwing.bind(null, players.ringer.indexOf(deg)),
								1000 * (LEAD + at * beat));
							mine.push(LEAD + at * beat);
						} else {
							later(swing.bind(null, bell), 1000 * (LEAD + at * beat));
						}
						later(hop, 1000 * (LEAD + at * beat));
						when.push(at * beat);
					}
					at += tune.bars[b][n][1];
				}
			}
			lyrics(tune, when);
			ringerShow(mine);
			danceStart(tune);
			busy(true, indexOf(tune));
			// SWING, not TAIL: the last note's bell is still mid-swing TAIL after
			// the tune ends, and hushEnd takes the swing classes off.
			later(function () {
				hushEnd(); lyricsEnd(); ringerEnd(); danceEnd(); busy(false);
				voices = [];
				// Only here, at a song's own end. A stop is someone asking for
				// quiet, and answering it with a shower of loot is not that.
				rain();
			}, 1000 * (LEAD + at * beat) + Math.max(TAIL, SWING));
		}

		// KoL writes the hash into every form on the page; hhtune_do.ash wants it
		// so that another page open in the relay cannot set these.
		function pwd() {
			var f = document.querySelector('input[name="pwd"]');
			return f ? f.value : '';
		}

		function remember(what, value) {
			var hash = pwd();
			if (!hash) return;
			var r = new XMLHttpRequest();
			r.open('GET', '/hhtune_do.ash?pwd=' + encodeURIComponent(hash)
				+ '&what=' + encodeURIComponent(what) + '&value=' + encodeURIComponent(value), true);
			r.send();
		}

		[].forEach.call(box.querySelectorAll('.hhopt'), function (el) {
			el.onclick = function (e) {
				e.preventDefault();
				var what = el.getAttribute('data-what');
				var one = el.getAttribute('data-one'), two = el.getAttribute('data-two');
				var now = setting(what) === two ? one : two;
				box.setAttribute('data-' + what, now);
				el.getElementsByTagName('b')[0].innerHTML = now;
				remember(what, now);
			};
		});

		box.removeAttribute('hidden');
	}

	// The tag is deferred, but the page's own script defines HB inline further
	// down, so a browser that runs this early waits for the document instead.
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start);
	} else {
		start();
	}
})();
