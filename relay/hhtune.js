// Plays a tune on the bells, in the page's own voice: the tuning, partials and
// decay come from HB, and the bells that sound get KoL's own ring animation.
// Nothing on the page is changed and nothing is posted.
//
// The two settings beside the buttons live in KoLmafia preferences. The page
// hands them over as attributes and this sends a change back to hhtune_do.ash.

(function () {
	// do, re, mi, fa, sol, in semitones. Both tunes below stay inside it, and
	// bellsFor will not find bells for one that does not.
	var SCALE = [0, 2, 4, 5, 7];

	// A tune is bars of [degree, beats], a degree indexing SCALE and -1 a rest,
	// with beats counted in quarters and bpm in quarters a minute. `pickup` is
	// the beats in the first bar when a tune starts before the bar does; 0 means
	// every bar is whole.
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
		[[4, 0.5], [4, 0.5], [3, 0.5], [2, 0.5], [1, 1], [-1, 0.5], [1, 0.5]],
		[[1, 0.5], [1, 0.5], [1, 0.5], [2, 0.5], [3, 0.5], [1, 1], [1, 0.5]],
		[[4, 0.5], [3, 0.5], [2, 0.5], [1, 0.5], [0, 1], [2, 1]],
		[[4, 0.5], [2, 0.5], [4, 0.5], [2, 0.5], [4, 0.5], [2, 1], [2, 0.5]],
		[[4, 0.5], [4, 0.5], [3, 0.5], [2, 0.5], [1, 1], [-1, 0.5], [1, 0.5]],
		[[3, 0.5], [1, 0.5], [3, 0.5], [1, 0.5], [3, 0.5], [1, 1], [1, 0.5]],
		[[4, 0.5], [3, 0.5], [2, 0.5], [1, 0.5], [0, 1], [-1, 1]]
	];
	var DREIDEL_BPM = 100, DREIDEL_PICKUP = 0.5;

	var TUNES = [
		{
			key: 'jingle',
			label: 'Jingle Bells',
			bpm: 200,
			pickup: 0,
			lyrics: 'Jin-gle bells, jin-gle bells, jin-gle all the way! '
				+ 'Oh what fun it is to ride in a one-horse o-pen sleigh, hey! '
				+ 'Jin-gle bells, jin-gle bells, jin-gle all the way! '
				+ 'Oh what fun it is to ride in a one-horse o-pen sleigh!',
			bars: [
				[[2, 1], [2, 1], [2, 2]],
				[[2, 1], [2, 1], [2, 2]],
				[[2, 1], [4, 1], [0, 1.5], [1, 0.5]],
				[[2, 3], [-1, 1]],
				[[3, 1], [3, 1], [3, 1.5], [3, 0.5]],
				[[3, 1], [2, 1], [2, 1], [2, 0.5], [2, 0.5]],
				[[2, 1], [1, 1], [1, 1], [2, 1]],
				[[1, 2], [4, 2]],
				[[2, 1], [2, 1], [2, 2]],
				[[2, 1], [2, 1], [2, 2]],
				[[2, 1], [4, 1], [0, 1.5], [1, 0.5]],
				[[2, 3], [-1, 1]],
				[[3, 1], [3, 1], [3, 1.5], [3, 0.5]],
				[[3, 1], [2, 1], [2, 1], [2, 0.5], [2, 0.5]],
				[[4, 1], [4, 1], [3, 1], [1, 1]],
				[[0, 3], [-1, 1]]
			]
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
				+ 'and when a-buel-la\'s rea-dy, oh gam-ba I will play! '
				+ 'Oh gam-ba, gam-ba, gam-ba, I pissed my meat a-way, '
				+ 'oh gam-ba, gam-ba, gam-ba, oh gam-ba I will play!',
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

	// The bells that carry do to sol, as indexes into HB.tuning.notes, or null
	// if no bell in this tuning has the five above it.
	function bellsFor(notes) {
		for (var t = 0; t < notes.length; t++) {
			var map = [], ok = true;
			for (var d = 0; d < SCALE.length; d++) {
				var at = notes.indexOf(notes[t] + SCALE[d]);
				if (at < 0) { ok = false; break; }
				map.push(at);
			}
			if (ok) return map;
		}
		return null;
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
			for (k = 0; k < tune.bars[b].length; k++) if (tune.bars[b][k][0] >= 0) n++;
		}
		return n;
	}

	if (typeof module !== 'undefined' && module.exports) {
		module.exports = {SCALE: SCALE, TUNES: TUNES, bellsFor: bellsFor,
			wordsOf: wordsOf, noteCount: noteCount};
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
		if (!map) return;

		// A button whose tune this file does not have is taken off the page
		// rather than left there doing nothing.
		var btns = [], found = false;
		[].forEach.call(box.querySelectorAll('.hhplay'), function (el) {
			var want = el.getAttribute('data-tune'), tune = null;
			for (var i = 0; i < TUNES.length; i++) if (TUNES[i].key === want) tune = TUNES[i];
			if (!tune) { el.parentNode.removeChild(el); return; }
			found = true;
			btns.push(el);
			el.onclick = function (e) { e.preventDefault(); play(tune); };
		});
		if (!found) return;

		var ctx = null, master = null, out = null, playing = false;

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

		// KoL's strike(), shortened and raised by the constants above.
		function strike(i, at, c, keep) {
			var f = c.pitch * Math.pow(2, (c.notes[i] + c.shift) / 12);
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

		function busy(yes) {
			playing = yes;
			for (var i = 0; i < btns.length; i++) btns[i].disabled = yes;
		}

		function play(tune) {
			open();
			if (!ctx || playing) return;
			master.gain.value = muted() ? 0 : 1;
			hush();
			var keep = setting('notes') === 'full' ? 1 : SHORT;
			var c = HB.apply(HB.configure({up: []}), twiddles());
			var beat = 60 / tune.bpm, t0 = ctx.currentTime + LEAD, at = 0, when = [];
			for (var b = 0; b < tune.bars.length; b++) {
				for (var n = 0; n < tune.bars[b].length; n++) {
					var deg = tune.bars[b][n][0];
					if (deg >= 0) {
						strike(map[deg], t0 + at * beat, c, keep);
						setTimeout(swing.bind(null, map[deg]), 1000 * (LEAD + at * beat));
						when.push(at * beat);
					}
					at += tune.bars[b][n][1];
				}
			}
			lyrics(tune, when);
			busy(true);
			// SWING, not TAIL: the last note's bell is still mid-swing TAIL after
			// the tune ends, and hushEnd takes the swing classes off.
			setTimeout(function () { hushEnd(); lyricsEnd(); busy(false); },
				1000 * (LEAD + at * beat) + Math.max(TAIL, SWING));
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
