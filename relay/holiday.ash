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
		// KoL's own shape, taken from the game's styles.css rather than from a
		// screenshot of it: a square 2px black box in bold, with the press shown
		// by the background going darker.
		//
		//     input.button { border: 2px black solid; font-weight: bold;
		//                    background: #FFFFFF; color: #000000;
		//                    -webkit-appearance: none; -webkit-border-radius: 0; }
		//     input.button:active { background-color: #ccc; }
		//
		// APPEARANCE: NONE IS THE LOAD-BEARING LINE, in both spellings. Without
		// it Safari draws the platform's own rounded pill and ignores most of the
		// rest, which is a hairline lozenge sitting among the game's chunky
		// squares and reads as something that does not belong to the page. A
		// border on its own loses to the native shape.
		//
		// Only the colours are ours: red with white text, so these read as the
		// page's own controls rather than as KoL's grey ones.
		+ '#hhtune .hhplay { display: block; margin: 0 auto 6px; font: inherit;'
		+ ' font-weight: bold; padding: 2px 9px; cursor: pointer;'
		+ ' background: #a02626; color: #fff; -webkit-text-fill-color: #fff;'
		+ ' border: 2px solid #000; border-radius: 0; -webkit-border-radius: 0;'
		+ ' -webkit-appearance: none; appearance: none; }'
		+ '#hhtune .hhplay:active { background: #7a1c1c; }'
		+ '#hhtune .hhplay:disabled { opacity: 0.55; cursor: default; }'
		// The playing tune's own button IS the stop button, so it turns hollow
		// for as long as its tune runs: the one button still live on a strip of
		// dead ones, reading as the opposite of the filled ones around it rather
		// than as another thing to start. hhtune.js swaps the label with it.
		// The text fill goes with the colour: on a button, as on a link, a fill
		// is what actually paints the glyphs wherever one is set.
		+ '#hhtune .hhplay.hhstopping { background: #fff; color: #7a2222;'
		+ ' -webkit-text-fill-color: #7a2222; }'
		// KoL animates .hbbell.up.ring, so a resting bell handed its own ring
		// class does not move at all. This is the same animation with no raised
		// bell required, which is what a bell that rings only for a note wants.
		+ '#hb .hbbell.hhswing img { animation: hbring 0.8s ease-in-out; }'
		// The ringer stands OUTSIDE the altar's 500px, to its left, inside #hb so
		// that KoL's own zoom on a narrow page shrinks him along with it. He is
		// always drawn and always invisible until a tune needs him: display: none
		// would cancel the transition that walks him on.
		//
		// EVERY NUMBER HERE COMES OFF THE PICTURE, which is 60x100 with the ink
		// from y=4 to y=93: his hands are at y=61 and his feet at y=93. Drawn
		// 340 tall he is 204 wide; the 7% of blank below his feet is taken off
		// the bottom so he stands on the altar's base rather than floating; and
		// his hands land 109px up, which is where the bells hang from. Change
		// the height and the rest of these follow from those fractions.
		// NO mix-blend-mode HERE, and no other property that forces him onto his
		// own accelerated layer beyond the fade below. His picture is an opaque
		// white rectangle -- a GIF with no alpha, unlike KoL's PNGs -- and
		// multiply was tried to drop that white. It made things worse on the
		// real client: a white box appeared that was NOT in any screenshot of
		// it. That is the signature of a compositing artifact, the live
		// compositor showing a layer's opaque backing where a re-render blends
		// it away, and it means a snapshot cannot see the bug. On a white page
		// the white needs no dropping anyway.
		//
		// The box is .hhfigure and is SHARED, because there is more than one
		// figure now and they stand in the same place at the same size. They
		// never appear together -- each belongs to a different tune -- so one
		// box serves both, and sharing it is what stops the second one drifting
		// away from the first.
		// pointer-events: none because a figure is decoration and must never
		// eat a click meant for the altar. Tammy makes this load-bearing: her
		// gif is 43% white margin, so to draw her at a readable size her image
		// has to reach back OVER the altar's right edge. That part of her is
		// transparent once #hhcut has run, but a transparent pixel still
		// catches a click, and KoL's seventh bell is under it.
		+ '.hhfigure { pointer-events: none;'
		+ ' position: absolute; left: -212px; bottom: 0; width: 204px;'
		+ ' height: 340px; opacity: 0; transform: translateX(-20px);'
		+ ' transition: opacity 0.45s ease, transform 0.45s ease; }'
		+ '.hhfigure.hhhere { opacity: 1; transform: translateX(0); }'
		// Drawn 3.4 times its own size, the gif's sixteen levels of grey show up
		// as grain and stair-stepped edges. Blurring under half a source pixel
		// and pulling the contrast back out rounds the steps and takes the grain
		// with them, without the thickening that more contrast than this gives
		// his eyebrows. There is no better source: a KoL custom avatar is 60x100
		// and that is all of it.
		// Both pictures are 60x100 gifs with no alpha, so both take the same
		// chain.
		+ '.hhfigure .hhfig { position: absolute; left: 0; display: block;'
		+ ' width: 204px; height: 340px;'
		+ ' filter: blur(0.9px) contrast(2.2) url(#hhcut); }'
		// WHAT DIFFERS BETWEEN THEM IS WHERE THE FEET ARE, and nothing else.
		// The ringer's ink stops at y=93 of 100, so 7% of his box is blank and
		// comes off the bottom; the dancer's runs to y=98, so only 2% does.
		// Get this wrong and one of them floats or sinks into the altar's base.
		+ '#hhringer .hhfig { bottom: -24px; }'
		+ '#hhdancer .hhfig { bottom: -7px; }'
		// The right-hand side of the altar, mirroring the left exactly: the
		// page centres the altar, so both margins are the same width.
		+ '.hhfigure.hhright { left: auto; right: -212px; }'
		// She slides in from her own side. Without this she would come in from
		// the left, i.e. out from behind the altar, which the left-hand figures
		// never do.
		+ '.hhfigure.hhright:not(.hhhere) { transform: translateX(20px); }'
		// Tammy is the odd one out: 100x100 where the others are 60x100, so
		// she cannot share their box without being stretched. Her own square
		// is drawn at 280 and anchored to the box's right edge, which puts her
		// ink from 5px right of the altar to 162px into a 212px margin -- her
		// own size, mirroring the ringer, with nothing hanging off the page.
		// Her ink stops at y=89 of 100, so 11% of 280 comes off the bottom.
		+ '#hhtammy .hhfig { left: auto; right: 0; bottom: -31px;'
		+ ' width: 280px; height: 280px; }'
		// The bells hang from his hands, at the altar's own full size, and the
		// lower of the two is in the hand nearer us, so pitch still runs left to
		// right across the ringer and the altar together. 32px up is his hand
		// (109) less the bell (77): a bell hangs BELOW the hand holding it.
		+ '#hhringer .hhbell { position: absolute; bottom: 32px; }'
		+ '#hhringer .hhbell img { display: block; width: 34px; height: 77px;'
		+ ' transform-origin: 50% 10%; }'
		+ '#hhringer .hhbell.hhlow { left: 37px; }'
		+ '#hhringer .hhbell.hhhigh { left: 146px; }'
		+ '#hhringer .hhbell.hhswing img { animation: hbring 0.8s ease-in-out; }'
		// He wants 212px to the left of the altar's 500, which a page narrower
		// than about 924 has not got, so he shrinks rather than running off the
		// edge -- zoom, because it scales his offset and his bells along with
		// him. Each step is the largest that still clears the altar at the width
		// below it. Below 540 KoL's own zoom on #hb takes over and shrinks him
		// again along with it.
		//
		// HE MUST NEVER BE SLID OVER THE ALTAR to save room. The gif has no
		// transparency -- it is an opaque white rectangle with a drawing on it --
		// so anything he overlaps he blanks out, bell 1 included.
		+ '@media (max-width: 924px) { .hhfigure { zoom: 0.58; } }'
		+ '@media (max-width: 754px) { .hhfigure { zoom: 0.4; } }'
		+ '@media (max-width: 678px) { .hhfigure { zoom: 0.28; } }'
		// A FOURTH STEP THAT THE ONE-SIDED PAGE NEVER NEEDED. The two overflows
		// are not alike: a figure pushed off the LEFT edge sits at a negative
		// coordinate and no browser scrolls there, while one pushed off the
		// RIGHT gives the frame a horizontal scrollbar. Tammy is the first
		// thing on the right, so the arithmetic that was slack before is now
		// binding -- 0.28 x 212px of offset needs a margin of 60px, which a
		// page narrower than 619 does not have. Below 585 nothing helps: KoL's
		// own altar is 500px wide and the margins have run out.
		+ '@media (max-width: 640px) { .hhfigure { zoom: 0.2; } }'
		// The dance: a hop on every note the tune sounds, leaning one way and
		// then the other so it reads as dancing rather than as a twitch. At this
		// song's 100bpm the shortest note is 0.3s, so the hop has to be done
		// inside that or the next one starts while this one is still in the air
		// -- 0.26s leaves it a little room. The two keyframes are the same hop
		// mirrored; hhtune.js alternates them.
		+ '@keyframes hhhopa { 0% { transform: translateY(0) rotate(0deg); }'
		+ ' 40% { transform: translateY(-18px) rotate(-7deg); }'
		+ ' 100% { transform: translateY(0) rotate(0deg); } }'
		+ '@keyframes hhhopb { 0% { transform: translateY(0) rotate(0deg); }'
		+ ' 40% { transform: translateY(-18px) rotate(7deg); }'
		+ ' 100% { transform: translateY(0) rotate(0deg); } }'
		// WHAT MOVES IS NOT WHAT IS FILTERED, and that separation is the whole
		// reason this wrapper exists. With the hop on the image itself, every
		// frame of it re-ran that filter chain -- a blur, a contrast and an SVG
		// colour matrix over a 204x340 box -- and the repaint that caused took
		// the altar with it, which showed up as the altar flickering while the
		// penguin danced. The image is filtered once and the wrapper slides the
		// finished result around, which costs nothing per frame.
		+ '.hhdancer .hhhopper { position: absolute; left: 0; top: 0;'
		+ ' width: 204px; height: 340px; transform-origin: 50% 100%; }'
		+ '.hhdancer .hhhopper.hhhopa { animation: hhhopa 0.26s ease-out; }'
		+ '.hhdancer .hhhopper.hhhopb { animation: hhhopb 0.26s ease-out; }'
		// The shower that falls when a song finishes. Fixed to the viewport
		// rather than to the altar, because it falls the height of the page.
		// pointer-events: none so a drop crossing the Leave link cannot eat the
		// click, and overflow: hidden so one drifting sideways cannot widen the
		// page and give the frame a scrollbar.
		+ '#hhshower { position: fixed; left: 0; top: 0; width: 100%;'
		+ ' height: 100%; overflow: hidden; pointer-events: none; z-index: 9000; }'
		// The seeds are never seen. They sit in the markup so that the page
		// names its own pictures (the same reason the dancer does) and so that
		// the browser has them before the first song ends -- a display: none
		// image is still fetched, so declaring them IS the preload.
		+ '#hhshower .hhseed { display: none; }'
		+ '#hhshower .hhdrop { position: absolute; top: -48px;'
		+ ' animation-name: hhfall; animation-timing-function: linear;'
		+ ' animation-fill-mode: forwards; }'
		// THE FALL IS ON THE WRAPPER AND THE FILTER ON THE PICTURE, for exactly
		// the reason the penguin hops a wrapper: a filter re-run every frame,
		// here on twenty of them at once, is what makes the rest of the page
		// flicker. No blur in this chain, unlike the figures': theirs exists to
		// hide a 3.4x upscale, and these are drawn near their own size.
		+ '#hhshower .hhloot { display: block; filter: contrast(2.2) url(#hhcut); }'
		+ '@keyframes hhfall { from { transform: translate(0, 0) rotate(0deg); }'
		+ ' to { transform: translate(var(--hhdrift, 0px), calc(100vh + 96px))'
		+ ' rotate(var(--hhspin, 360deg)); } }'
		+ '</style>';
}

// A button for one tune. The key is the script's, and a button naming a tune
// the script does not have is taken off the page rather than left doing
// nothing; the checker makes sure the two sides agree before that can happen.
string hhButton(string key, string label) {
	return '<button type="button" class="hhplay" data-tune="' + key + '">' + label + '</button>';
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
	// Each song sits above its own spoofs and longer forms: the two Jingle
	// Bells together, then the dreidel song with the two gambas under it.
	out.append(hhButton("jingle", "Jingle Bells (chorus)"));
	out.append(hhButton("jinglewhole", "Jingle Bells (Feat. Uncle Crimbo)"));
	out.append(hhButton("dreidel", "Dreidel, Dreidel, Dreidel"));
	out.append(hhButton("gamba", "Gamba, Gamba, Gamba"));
	out.append(hhButton("gambauncle", "Gamba, Gamba, Gamba (Uncle P Remix)"));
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
// His picture is a KoL custom avatar, served from KoL's own image host like
// every other image on this page, never fetched from the wiki. It is a single
// still frame -- no graphic control blocks, no loop block -- so there is
// nothing to time its loading around; it is a plain src.
//
// The bells come AFTER him in the markup, because he holds them in front of
// himself: later siblings paint on top, so this is the stacking order and no
// z-index is needed to get it.
string hhRinger(string page) {
	if (!hhFlag(HH_ON)) return page;
	int hb = page.index_of('<div id="hb"');
	if (hb < 0) return page;
	int at = page.index_of(">", hb);
	if (at < 0) return page;
	at = at + 1;
	string bell = '<img src="/images/otherimages/hellsbell1.png" alt="" />';
// The loot that falls when a song ends. These are the Hell's Bell Choir's own
// rewards, so they are the right things to rain on it.
//
// ALL EIGHT ARE GREYSCALE LINE ART -- every pixel measured R=G=B, around 560 of
// each 900 being opaque white and none transparent -- which is the only reason
// #hhcut serves them unchanged. That filter flattens colour to black on its way
// to turning brightness into alpha, so a coloured item would come out a black
// silhouette. Anything added here wants checking for that first.
//
// They are declared rather than built in hhtune.js for the same reason the
// dancer is: the page owns its own pictures, and the ASH tests can see them.
string hhShower() {
	string[int] loot = {
		0: "hellpick", 1: "hellgem1", 2: "hellgem2", 3: "hellgem3",
		4: "hellgem4", 5: "hellgem5", 6: "hellgem6", 7: "hellscepter"
	};
	buffer out;
	out.append('<div id="hhshower" aria-hidden="true">');
	foreach i, name in loot {
		out.append('<img class="hhseed" alt="" src="/images/itemimages/'
			+ name + '.gif" />');
	}
	out.append('</div>');
	return out.to_string();
}

	// THE WHITE HAS TO COME OUT OF THE PICTURE, not be hidden against what is
	// behind it. His gif carries no alpha channel at all -- 4582 of its 6000
	// pixels are opaque white -- where KoL's own PNGs here do, which is why the
	// altar sits on the page and he does not. Blending him against the backdrop
	// was tried first and was the wrong shape of fix: it only works when the
	// backdrop is what you guessed, and on the real client it showed a white box
	// that no screenshot could capture.
	//
	// So: turn his brightness into transparency. The matrix takes the luminance
	// of each pixel and SUBTRACTS it from the alpha the pixel already had, with
	// the colour flat black: opaque white goes to alpha 0, opaque ink stays at
	// 1, and every grey between lands at the partial alpha that antialiasing
	// wanted in the first place.
	//
	// The alpha column is 1 and the offset 0, and that is the whole trick. Write
	// it the obvious way instead -- offset 1, so alpha is one minus luminance --
	// and everything the source left EMPTY has luminance 0 and comes out alpha
	// 1, i.e. opaque black: the blur's bleed and the rest of the filter region
	// turn into a black rectangle around him. Carrying the source alpha through
	// keeps empty space empty.
	//
	// sRGB rather than the linearRGB an SVG filter defaults to, so the greys
	// come out where the eye expects rather than gamma-shifted.
	string cut = '<svg width="0" height="0" style="position:absolute">'
		+ '<filter id="hhcut" color-interpolation-filters="sRGB">'
		+ '<feColorMatrix type="matrix" values="'
		+ '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 1 0" />'
		+ '</filter></svg>';
	// WHICH TUNE A DANCER BELONGS TO IS SAID HERE, in the markup, not in
	// hhtune.js: the player looks for a .hhdancer whose data-tune matches the
	// tune it is about to play, so another figure for another song is this
	// markup and nothing else. The ringer is not one of these -- which notes
	// are his is worked out from the tuning, not declared.
	//
	// Same picture shape as the ringer, same 60x100 gif with no alpha, so the
	// same filter chain takes his white out too.
	return page.substring(0, at)
		+ cut
		+ '<div id="hhringer" class="hhfigure">'
		+ '<img class="hhfig" width="204" height="340" alt="a little ringer"'
		+ ' src="/images/otherimages/customavatars/666.gif" />'
		+ '<span class="hhbell hhlow">' + bell + '</span>'
		+ '<span class="hhbell hhhigh">' + bell + '</span>'
		+ '</div>'
		+ '<div id="hhdancer" class="hhfigure hhdancer" data-tune="gambauncle">'
		+ '<span class="hhhopper">'
		+ '<img class="hhfig" width="204" height="340" alt="a little dancer"'
		+ ' src="/images/otherimages/town/shoppeng.gif" />'
		+ '</span>'
		+ '</div>'
		// data-tune="*" rather than one tune's key: Tammy dances to all of
		// them. The player reads the attribute either way, so a figure for one
		// song and a figure for every song are the same kind of declaration.
		+ '<div id="hhtammy" class="hhfigure hhdancer hhright" data-tune="*">'
		+ '<span class="hhhopper">'
		+ '<img class="hhfig" width="280" height="280" alt="a little dancer"'
		+ ' src="/images/adventureimages/tammy.gif" />'
		+ '</span>'
		+ '</div>'
		+ hhShower()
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
