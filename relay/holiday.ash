// The Hell's Bell Choir's seven bells are a real scale, and all of the choir's
// sound is made in the browser. So a tune can be played on them for nothing: no
// turn is spent, nothing is posted, and it works while the bells are stuck.
//
// This file writes the row of buttons and the two settings beside them. The
// tunes themselves, and the player that rings them, are in hhtune.js.

string HH_TUNE_FILE = "hhtune.js";

// KoL's own line about cenobites, and what goes in its place. The sentence is
// matched whole rather than by the tags around it, so a page that does not
// carry it is handed back untouched rather than cut at a guessed offset.
string HH_KOL_LINE = "Adjust your Hell's Bell Choir to attract various corrupted cenobites and do other minor things.";
string HH_GREETING = "Merry Crimbo Ya Dirty Adventurer!";

// The settings. None begins with an underscore: they outlive rollover.
string HH_ON = "hellsHolidayButtons";
string HH_NOTES = "hellsHolidayNotes";
string HH_MOTION = "hellsHolidayMotion";
string HH_SHOW_NOTES = "hellsHolidayShowNotes";
string HH_SHOW_MOTION = "hellsHolidayShowMotion";

// A setting nobody has set yet, which is every setting the first time.
boolean hhFlag(string name) {
	string said = get_property(name);
	return said == "" || said == "true";
}

// One of two words, the first of them unless the second is set exactly.
string hhWord(string name, string first, string second) {
	return get_property(name) == second ? second : first;
}

// WHAT THE BROWSER MAY SET, AND NOTHING ELSE. An endpoint that took a
// preference name and a value would let any page open in the relay write any
// preference, so the names and the words are both listed here.
boolean hhSet(string what, string value) {
	if (what == "notes" && (value == "short" || value == "full")) {
		set_property(HH_NOTES, value);
		return true;
	}
	if (what == "motion" && (value == "swing" || value == "lift")) {
		set_property(HH_MOTION, value);
		return true;
	}
	return false;
}

string hhStyle() {
	return '<style>'
		+ '#hhtune { margin: 10px auto 14px; text-align: center; }'
		// The settings sit above the buttons, and one button above the next:
		// a block button with auto side margins is as wide as its own label and
		// still centred under the altar.
		// The lyric window is as wide as the altar, so its middle is the altar's
		// middle. hhtune.js sets the width from the altar's rendered size, since
		// KoL zooms the whole thing on a narrow page; this is the width before
		// a tune has played. The height is kept whether or not there are words
		// in it, so the page does not jump when a tune starts.
		+ '#hhlyric { width: 500px; margin: 2px auto 0; overflow: hidden;'
		+ ' height: 1.5em; line-height: 1.5em; }'
		+ '#hhwords { display: inline-block; white-space: nowrap; color: #000; }'
		+ '#hhwords .hhnow { color: #cc0000; }'
		+ '#hhtune .hhset { display: block; margin-bottom: 8px; }'
		+ '#hhtune .hhopt { font-size: 0.9em; }'
		+ '#hhtune .hhopt + .hhopt { margin-left: 14px; }'
		// KoL's own buttons on this page are grey; these are ours.
		+ '#hhtune .hhplay { display: block; margin: 0 auto 6px; font: inherit;'
		+ ' padding: 3px 12px; border: 1px solid #7a2222; border-radius: 5px;'
		+ ' background: #a02626; color: #fff; cursor: pointer; }'
		+ '#hhtune .hhplay:last-child { margin-bottom: 0; }'
		+ '#hhtune .hhplay:disabled { opacity: 0.55; cursor: default; }'
		// KoL animates .hbbell.up.ring, so a resting bell handed its own ring
		// class does not move at all. This is the same animation with no raised
		// bell required, which is what a bell that rings only for a note wants.
		+ '#hb .hbbell.hhswing img { animation: hbring 0.8s ease-in-out; }'
		// The ringer stands OUTSIDE the altar's 500px, to its left, inside #hb so
		// that KoL's own zoom on a narrow page shrinks him along with it. He is
		// always drawn and always invisible until a tune needs him: display: none
		// would cancel the transition that walks him on.
		+ '#hhringer { position: absolute; left: -92px; bottom: 0; width: 84px;'
		+ ' height: 200px; opacity: 0; transform: translateX(-20px);'
		+ ' transition: opacity 0.45s ease, transform 0.45s ease; }'
		+ '#hhringer.hhhere { opacity: 1; transform: translateX(0); }'
		+ '#hhringer .hhfig { position: absolute; left: 12px; bottom: 0; display: block; }'
		// His bells hang above him, the way the altar's hang above it, and the
		// lower of the two is on the left, so pitch still runs left to right
		// across the ringer and the altar together.
		+ '#hhringer .hhbell { position: absolute; bottom: 104px; }'
		+ '#hhringer .hhbell img { display: block; width: 17px; height: 39px;'
		+ ' transform-origin: 50% 10%; }'
		+ '#hhringer .hhbell.hhlow { left: 8px; }'
		+ '#hhringer .hhbell.hhhigh { left: 42px; }'
		+ '#hhringer .hhbell.hhswing img { animation: hbring 0.8s ease-in-out; }'
		+ '</style>';
}

// A button for one tune. The key is the script's, and a button naming a tune
// the script does not have is taken off the page rather than left doing
// nothing; the checker makes sure the two sides agree before that can happen.
string hhButton(string key, string label) {
	return '<button type="button" class="hhplay" data-tune="' + key + '">Play ' + label + '</button>';
}

// One of the two settings as a link that swaps it, for the script to bind.
string hhOption(string what, string label, string now, string first, string second) {
	return '<a href="#" class="hhopt" data-what="' + what + '" data-one="' + first
		+ '" data-two="' + second + '">' + label + ': <b>' + now + '</b></a>';
}

// A button a tune, the two settings beside them, and the script behind all of
// it. The row is hidden until the script has loaded and found the notes in
// KoL's tuning, so a script that never arrives leaves no dead buttons. The
// version is the file's length, so a changed script is not served from the
// cache. The settings are attributes rather than text the script would have to
// read back out of the links.
string hhBlock() {
	if (!hhFlag(HH_ON)) return "";
	string notes = hhWord(HH_NOTES, "short", "full");
	string motion = hhWord(HH_MOTION, "swing", "lift");
	buffer out;
	out.append(hhStyle());
	out.append('<p id="hhtune" hidden data-notes="' + notes + '" data-motion="' + motion + '">');
	if (hhFlag(HH_SHOW_NOTES) || hhFlag(HH_SHOW_MOTION)) {
		out.append('<span class="hhset">');
		if (hhFlag(HH_SHOW_NOTES)) {
			out.append(hhOption("notes", "notes", notes, "short", "full"));
		}
		if (hhFlag(HH_SHOW_MOTION)) {
			out.append(hhOption("motion", "bells", motion, "swing", "lift"));
		}
		out.append('</span>');
	}
	out.append(hhButton("jingle", "Jingle Bells"));
	out.append(hhButton("dreidel", "Dreidel, Dreidel, Dreidel"));
	out.append(hhButton("gamba", "Gamba, Gamba, Gamba"));
	out.append(hhButton("jinglewhole", "Jingle Bells (the whole song)"));
	out.append('</p>');
	out.append('<script defer src="/' + HH_TUNE_FILE + '?v=' + file_to_buffer(HH_TUNE_FILE).length() + '"></script>');
	return out.to_string();
}

// The lyric window goes directly under the altar: immediately before the first
// of KoL's forms, which is what follows the bells. It is left empty here and
// filled by hhtune.js when a tune plays.
string hhLyricWindow(string page) {
	if (!hhFlag(HH_ON)) return page;
	int hb = page.index_of('id="hb"');
	if (hb < 0) return page;
	int at = page.index_of('<form method="post" action="choice.php">', hb);
	if (at < 0) return page;
	return page.substring(0, at) + '<div id="hhlyric"><div id="hhwords"></div></div>'
		+ page.substring(at, page.length());
}

// The ringer goes inside #hb, right after its opening tag, so that he is
// positioned against the altar's own box and KoL's narrow-page zoom on #hb
// takes him with it. He adds no .hbbell, so KoL's own querySelectorAll over the
// bells does not see him and nothing it does changes.
//
// His gif's address is in data-src, not src: it animates once through and has
// no loop block, so hhtune.js sets src as he walks on and the frames play then
// rather than to nobody while he is invisible at page load. It is KoL's own
// image, served from KoL, not fetched from anywhere else.
string hhRinger(string page) {
	if (!hhFlag(HH_ON)) return page;
	int hb = page.index_of('<div id="hb"');
	if (hb < 0) return page;
	int at = page.index_of(">", hb);
	if (at < 0) return page;
	at = at + 1;
	string bell = '<img src="/images/otherimages/hellsbell1.png" alt="" />';
	return page.substring(0, at)
		+ '<div id="hhringer">'
		+ '<span class="hhbell hhlow">' + bell + '</span>'
		+ '<span class="hhbell hhhigh">' + bell + '</span>'
		+ '<img class="hhfig" width="60" height="100" alt="a little ringer"'
		+ ' data-src="/images/otherimages/customavatars/666.gif" />'
		+ '</div>'
		+ page.substring(at, page.length());
}

// KoL's own "Lock in ..." button comes off the page. A tune lowers the bells
// while it plays, which moves the value that button would submit, and it sits
// directly above the buttons you are about to press.
//
// Only the button goes. The hidden input it shares a form with stays, because
// KoL's render() writes to hbvalue every time a bell moves without checking
// that it is there -- where it does check for the button, so taking that one
// away breaks nothing. "Silence the Bells" is its own form and is left alone.
string hhDropLockIn(string page) {
	string open = '<button type="submit" class="button" id="hbsave">';
	int at = page.index_of(open);
	if (at < 0) return page;
	int end = page.index_of("</button>", at);
	if (end < 0) return page;
	return page.substring(0, at) + page.substring(end + 9, page.length());
}

// The greeting goes in, the Lock in button comes out, and the buttons go below KoL's own: after the centred
// section that ends with the sound link. A page with no bells on it is handed
// back untouched, since there is nothing on it to ring or to greet.
//
// The greeting does not depend on the buttons. Turning them off leaves the
// page saying Merry Crimbo with nothing to press, which is the point of having
// them as separate things.
string hhDecorate(string page) {
	if (!page.contains_text('id="hbvalue"')) return page;
	page = page.replace_string(HH_KOL_LINE, HH_GREETING).to_string();
	page = page.hhDropLockIn();
	page = page.hhLyricWindow();
	page = page.hhRinger();
	string block = hhBlock();
	if (block == "") return page;
	int sound = page.index_of('id="hbsound"');
	if (sound < 0) return page;
	int at = page.index_of("</center>", sound);
	if (at < 0) return page;
	at = at + 9;
	return page.substring(0, at) + block + page.substring(at, page.length());
}
