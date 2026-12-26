// Checks the row of buttons against a copy of the real choice page.
// tools/dev-install.sh puts that page in KoLmafia's data folder.

import "relay/holiday.ash";

int hh_failures = 0;

// Set when preferences cannot be made to stick; see where it is set for why.
boolean hh_skipped = false;

void check(boolean ok, string what) {
	if (ok) {
		print("  ok   " + what);
	} else {
		print("  FAIL " + what, "red");
		hh_failures = hh_failures + 1;
	}
}

// split_string takes a regex, so a needle here must have no metacharacters.
int occurrences(string haystack, string needle) {
	return count(haystack.split_string(needle)) - 1;
}

void main() {
	string page = file_to_buffer("holiday_fixture.html").to_string();
	check(page.length() > 1000, "the fixture loaded");
	check(page.contains_text('id="hbvalue"'), "and it is a page with bells on it");

	// THE SETTINGS ARE PUT WHERE THIS TEST WANTS THEM AND HANDED BACK AFTERWARDS.
	// A test that rendered whatever happened to be set would pass or fail by
	// what somebody last chose in the gCLI.
	string wasOn = get_property(HH_ON);
	string wasNotes = get_property(HH_NOTES);
	string wasMotion = get_property(HH_MOTION);
	string wasShowNotes = get_property(HH_SHOW_NOTES);
	string wasShowMotion = get_property(HH_SHOW_MOTION);
	try {
		// Nothing set, which is how it arrives.
		set_property(HH_ON, "");
		set_property(HH_NOTES, "");
		set_property(HH_MOTION, "");
		set_property(HH_SHOW_NOTES, "");
		set_property(HH_SHOW_MOTION, "");
		string done = page.hhDecorate();
		check(done.length() > page.length(), "the page grew");
		check(done.contains_text("Merry Crimbo Ya Dirty Adventurer!"), "the greeting is in");
		check(!done.contains_text('id="hbsave"'), "KoL's Lock in button is gone");
		check(done.contains_text('id="hbvalue"'),
			"but the hidden input it shared a form with stays: KoL writes to it unguarded");
		check(done.contains_text("Silence the Bells"), "and Silence the Bells is left alone");
		check(occurrences(done, 'class="hbbell"') == 7, "all seven bells are still buttons");
		check(done.contains_text('<div id="hhlyric"><div id="hhwords"></div></div>'),
			"the lyric window is there, and empty until a tune plays");
		check(done.index_of('id="hb"') < done.index_of('id="hhlyric"'),
			"below the altar");
		check(done.index_of('id="hhlyric"') < done.index_of('id="hbvalue"'),
			"and above KoL's forms, so it sits right under it");
		check(done.index_of('id="hhlyric"') < done.index_of('id="hhtune"'),
			"with the buttons below it");
		// THE RINGER. He plays the two notes that are below every bell on the
		// altar, which is the only reason the Jingle Bells verse can be played
		// at all.
		check(done.contains_text('<div id="hhringer" class="hhfigure">'), "the ringer is on the page");
		check(done.index_of('id="hb"') < done.index_of('id="hhringer"')
				&& done.index_of('id="hhringer"') < done.index_of('class="hbbell"'),
			"inside the altar's own box, before its bells: KoL's zoom takes him with it");
		// The class is in the stylesheet, naturally; what matters is that the div
		// is not wearing it.
		check(done.contains_text('<div id="hhringer" class="hhfigure"><img'), "and invisible until a tune needs him");
		check(done.contains_text(".hhfigure.hhhere { opacity: 1;"),
			"which is the class hhtune.js adds to walk him on");
		check(occurrences(done, 'class="hhbell') == 2, "he carries two bells, one a note");
		check(done.index_of('class="hhbell hhlow"') < done.index_of('class="hhbell hhhigh"'),
			"the lower on the left, so pitch runs one way across him and the altar");
		check(done.contains_text('src="/images/otherimages/customavatars/666.gif"'),
			"his picture is KoL's own, served from KoL");
		check(done.contains_text('width="204" height="340"'),
			"drawn large enough that the bells reach his hands");
		// He holds them in front of himself, which is what later siblings do.
		check(done.index_of('class="hhfig"') < done.index_of('class="hhbell'),
			"and the bells come after him, so they paint over him rather than behind");
		// Covers every figure on the page, not just the ringer: both pictures are
		// named off KoL's own image host, which is where the wiki says they live.
		check(!done.contains_text("wiki.kingdomofloathing.com"), "nothing is fetched from the wiki");
		check(occurrences(done, "hellsbell1.png") == 3,
			"his bells are the altar's own art: bell 1 on the altar, and his two");
		check(done.contains_text(".hhfigure { pointer-events: none;"
				+ " position: absolute; left: -212px;"),
			"he stands outside the altar, to its left, below all seven bells in pitch");
		check(done.contains_text("#hhringer .hhbell img { display: block; width: 34px; height: 77px;"),
			"his bells are the altar's own size, not scaled down");
		check(done.contains_text("#hhringer .hhbell { position: absolute; bottom: 32px; }"),
			"and hang from his hands at 109, a bell's length below them");
		check(done.contains_text("@media (max-width: 924px) { .hhfigure { zoom: 0.58; } }"),
			"a page too narrow for him shrinks him rather than cutting him off");
		// The cut has to come LAST in the chain: it reads brightness, so it must
		// run after the contrast that sets the brightness.
		check(done.contains_text('<filter id="hhcut"'),
			"his white is turned into transparency rather than matched to the page");
		check(done.contains_text('color-interpolation-filters="sRGB"'),
			"in sRGB, not the linearRGB an svg filter would otherwise default to");
		// Offset 1 with a zero alpha column draws a black box around him: empty
		// space has luminance 0, so one-minus-luminance makes it opaque.
		check(done.contains_text("-0.2126 -0.7152 -0.0722 1 0"),
			"the cut carries the source alpha through rather than using an offset");
		// The dancer: a second figure, standing in the same place at the same
		// size, which is why the box is a shared class rather than copied.
		check(done.contains_text('<div id="hhdancer" class="hhfigure hhdancer" data-tune="gambauncle">'),
			"a dancer, who says in the markup which tune he belongs to");
		check(done.contains_text('src="/images/otherimages/town/shoppeng.gif"'),
			"drawn from KoL's own image host, not hotlinked off the wiki");
		// His ink runs to y=98 of 100 against the ringer's y=93, so less of his
		// box is blank below the feet. Swap these and one of them floats.
		check(done.contains_text("#hhringer .hhfig { bottom: -24px; }")
				&& done.contains_text("#hhdancer .hhfig { bottom: -7px; }"),
			"each stands on the altar's base, by its own picture's feet");
		check(done.contains_text(".hhdancer .hhhopper.hhhopa { animation: hhhopa 0.26s ease-out; }")
				&& done.contains_text(".hhdancer .hhhopper.hhhopb { animation: hhhopb 0.26s ease-out; }"),
			"and hops two ways, so it reads as a dance and not a twitch");
		// By class, not by the penguin's id: there is more than one dancer now.
		check(!done.contains_text("#hhdancer .hhhopper"),
			"the hop belongs to any dancer, not to one of them");

		// Tammy, who dances to every song, on the other side of the altar.
		check(done.contains_text('<div id="hhtammy" class="hhfigure hhdancer hhright" data-tune="*">'),
			"Tammy is a dancer like the penguin, and * is every tune");
		check(done.contains_text('src="/images/adventureimages/tammy.gif"'),
			"off KoL's own image host");
		check(done.contains_text(".hhfigure.hhright { left: auto; right: -212px; }"),
			"on the right, mirroring the left margin exactly");
		check(done.contains_text(".hhfigure.hhright:not(.hhhere) { transform: translateX(20px); }"),
			"and she arrives from her own side, not out from behind the altar");
		// A step the one-sided page never needed: a figure off the LEFT edge
		// sits at a negative coordinate and no browser scrolls there, but one
		// off the RIGHT gives the frame a horizontal scrollbar. 0.28 x 212px
		// wants a 60px margin, which a page under 619 has not got.
		check(done.contains_text("@media (max-width: 640px) { .hhfigure { zoom: 0.2; } }"),
			"and shrinks once more, so the right-hand side cannot push the page wide");
		// 100x100 where the others are 60x100: her own square, or she stretches.
		check(done.contains_text("#hhtammy .hhfig { left: auto; right: 0; bottom: -31px;")
				&& done.contains_text("width: 280px; height: 280px; }"),
			"drawn square at her own size, standing on the altar's base");
		check(done.contains_text('<img class="hhfig" width="280" height="280"'),
			"and the markup says the same size as the CSS");
		// She is 43% white margin, so drawing her big enough to read reaches
		// back over the altar. That is only safe because no figure takes a
		// click: KoL's seventh bell is under her transparent left-hand side.
		check(done.contains_text(".hhfigure { pointer-events: none;"),
			"no figure can eat a click meant for the altar");
		// THE HOP IS NOT ON THE FILTERED ELEMENT. It was, and every frame re-ran
		// a blur, a contrast and an SVG colour matrix over a 204x340 box, which
		// repainted enough of the altar to make it flicker while he danced.
		check(done.contains_text('<span class="hhhopper">'), "a wrapper to do the moving");
		check(!done.contains_text(".hhfig.hhhop"),
			"the picture itself never animates: filtering it once is the point");
		check(done.index_of('class="hhhopper"') < done.index_of('alt="a little dancer"'),
			"and it wraps the picture rather than sitting beside it");
		// 100bpm, and the shortest note in this song is half a beat: 0.3s. A hop
		// longer than that is still in the air when the next note lands.
		check(done.contains_text("transform-origin: 50% 100%;"),
			"pivoting at the feet, which is where a hop pivots");

		// The shower of loot at the end of a song.
		check(done.contains_text('<div id="hhshower" aria-hidden="true">'),
			"a shower, which the screen reader is spared");
		check(occurrences(done, 'class="hhseed"') == 8, "eight pieces of loot");
		// One variable, not two: $strings[...] is a map KEYED by the string, so
		// a second name here binds to the map's value and every check reads
		// "true is named off ...". It failed loudly; a quieter one would not.
		foreach name in $strings[hellpick, hellgem1, hellgem2, hellgem3,
				hellgem4, hellgem5, hellgem6, hellscepter] {
			check(done.contains_text('src="/images/itemimages/' + name + '.gif"'),
				name + " is named off KoL's own image host");
		}
		// They are declared in the markup, not built in hhtune.js, so that the
		// browser has fetched them before the first song ends: a display: none
		// image is still fetched, which makes declaring them the preload.
		check(done.contains_text("#hhshower .hhseed { display: none; }"),
			"and none of them is seen until one falls");
		// Fixed to the viewport, since it falls the height of the page, and
		// deaf to the mouse so a drop crossing the Leave link cannot eat it.
		check(done.contains_text("#hhshower { position: fixed;")
				&& done.contains_text("pointer-events: none;")
				&& done.contains_text("overflow: hidden;"),
			"it covers the page without catching a click or growing it");
		// Same separation the penguin needed, and for the same reason: twenty
		// filtered elements re-filtering every frame is what makes a page
		// flicker. No blur here, unlike the figures: theirs hides an upscale.
		check(done.contains_text("#hhshower .hhloot { display: block;"
				+ " filter: contrast(2.2) url(#hhcut); }"),
			"the filter is on the picture");
		check(done.contains_text("#hhshower .hhdrop { position: absolute;")
				&& done.contains_text("animation-name: hhfall;"),
			"and the falling is on the wrapper around it");
		check(!done.contains_text(".hhloot { position: absolute"),
			"so nothing both falls and is filtered");
		check(done.contains_text("filter: blur(0.9px) contrast(2.2) url(#hhcut);"),
			"and drawn over three times its size, the gif's grain is smoothed out");
		// His picture is an opaque white rectangle, so anything he covers he
		// blanks. He is only ever beside the altar, never over it.
		check(!done.contains_text(".hhfigure { left: -90px"),
			"he is never slid over the altar to save room: he would blank it out");
		// A blend mode here cost more than it bought: see the comment in hhStyle.
		check(!done.contains_text("mix-blend-mode"),
			"no blend mode on the ringer: it showed a white box a screenshot could not see");

		check(!done.contains_text("corrupted cenobites"), "and KoL's own line is out");
		check(occurrences(done, "Merry Crimbo Ya Dirty Adventurer!") == 1, "once, not twice");
		check(done.contains_text('<button type="button" class="hhplay" data-tune="jingle">Jingle Bells (chorus)</button>'),
			"a button for Jingle Bells, naming its tune and not a submit");
		check(done.contains_text('<button type="button" class="hhplay" data-tune="dreidel">Dreidel, Dreidel, Dreidel</button>'),
			"and one for the dreidel song");
		check(done.contains_text('<button type="button" class="hhplay" data-tune="gamba">Gamba, Gamba, Gamba</button>'),
			"and one for the gamba spoof");
		check(done.contains_text('<button type="button" class="hhplay" data-tune="jinglewhole">Jingle Bells (Feat. Uncle Crimbo)</button>'),
			"and one for the whole song, verse and all");
		check(done.contains_text('<button type="button" class="hhplay" data-tune="gambauncle">Gamba, Gamba, Gamba (Uncle P Remix)</button>'),
			"and one for the second gamba spoof");
		check(occurrences(done, 'class="hhplay"') == 5, "five buttons, no more");
		// There is no stop button of its own: the playing tune's own button turns
		// into it, so the page is served with the five it already has and the
		// word Stop appears only once a tune is running.
		check(!done.contains_text('class="hhstop"'), "no separate stop button");
		check(!done.contains_text(">Stop<"), "and no Stop on the page until one is playing");
		check(done.contains_text("#hhtune .hhplay.hhstopping { background: #fff;"),
			"the playing button turns hollow while it is the stop button");
		check(done.contains_text('<p id="hhtune" hidden data-notes="short" data-motion="swing">'),
			"the row is hidden until the script can play, and carries both settings");
		check(occurrences(done, 'class="hhopt"') == 2, "both settings are drawn");
		check(done.index_of('class="hhset"') < done.index_of('class="hhplay"'),
			"the settings sit above the buttons");
		// Each song above its own spoofs and longer forms. The BUTTON is what is
		// compared, not the bare data-tune: the dancer carries one too, and his
		// sits up by the altar, well before any of these.
		check(done.index_of('class="hhplay" data-tune="jingle"') < done.index_of('class="hhplay" data-tune="jinglewhole"')
				&& done.index_of('class="hhplay" data-tune="jinglewhole"') < done.index_of('class="hhplay" data-tune="dreidel"')
				&& done.index_of('class="hhplay" data-tune="dreidel"') < done.index_of('class="hhplay" data-tune="gamba"')
				&& done.index_of('class="hhplay" data-tune="gamba"') < done.index_of('class="hhplay" data-tune="gambauncle"'),
			"and one button above the next, each song above its own spoofs and longer forms");
		check(done.index_of('data-tune="gambauncle"') < done.index_of('class="hhplay"'),
			"the dancer's own data-tune comes first, which is why the check above is specific");
		check(done.contains_text("#hhtune .hhplay { display: block;"),
			"which is what stacks them");
		check(done.contains_text('data-what="notes" data-one="short" data-two="full"'),
			"the notes setting says what it swaps between");
		check(done.contains_text('data-what="motion" data-one="swing" data-two="lift"'),
			"and so does the bells setting");
		check(done.contains_text('<script defer src="/' + HH_TUNE_FILE + '?v='),
			"the tune script is named and deferred");
		check(!done.contains_text(HH_TUNE_FILE + "?v=0\""),
			"its version is the file's length, so KoLmafia found the file");
		check(done.contains_text(".hbbell.hhswing img"),
			"a resting bell can swing, which KoL's own rule does not reach");
		check(done.contains_text("#hhtune .hhplay {"), "the buttons are ours, not KoL's grey");
		// appearance:none in BOTH spellings is what keeps Safari from drawing its
		// own rounded pill and ignoring the rest; a border alone loses to it.
		check(done.contains_text("-webkit-appearance: none; appearance: none;"),
			"square like KoL's own, not the platform's pill");
		check(done.contains_text("border: 2px solid #000;")
				&& done.contains_text("border-radius: 0; -webkit-border-radius: 0;"),
			"a 2px black box with no rounding, which is KoL's own button shape");
		check(done.contains_text("background: #a02626; color: #fff;"),
			"in our red with white text rather than KoL's white with black");

		// WHERE THE ROW GOES. Below KoL's own three buttons, and above nothing
		// else, since this page adds nothing else.
		check(done.index_of("Silence the Bells") < done.index_of("hhtune"),
			"and below Silence the Bells");
		check(done.index_of('id="hb"') < done.index_of("hhtune"),
			"and below the bells themselves");

		// EVERYTHING BELOW NEEDS A PREFERENCE TO STICK, WHICH WANTS A CHARACTER.
		// Run headless with nobody logged in -- which is how the ash is compiled
		// and this file is run without touching a live client -- and set_property
		// goes nowhere, so say so once rather than fail eleven checks about the
		// harness. The unset case above still runs, since unset is the default.
		set_property(HH_NOTES, "full");
		if (get_property(HH_NOTES) != "full") {
			print("  --   nobody is logged in, so preferences do not stick here:"
				+ " the settings checks want the gCLI", "olive");
			hh_skipped = true;
		}

		// Both chosen, and one of them not to be shown again.
		set_property(HH_MOTION, "lift");
		set_property(HH_SHOW_NOTES, "false");
		done = page.hhDecorate();
		if (!hh_skipped) {
			check(done.contains_text('data-notes="full" data-motion="lift"'), "both choices come back");
			check(occurrences(done, 'class="hhopt"') == 1, "a setting turned off is not drawn");
			check(!done.contains_text('data-what="notes"'), "and it is the notes that went");
			check(done.contains_text("<b>lift</b>"), "the one left says where it stands");
			check(occurrences(done, 'class="hhplay"') == 5, "the buttons stay either way");

			set_property(HH_ON, "false");
			done = page.hhDecorate();
			check(!done.contains_text('class="hhplay"'), "the buttons can be turned off");

			check(!done.contains_text("Play Jingle Bells"), "and nothing is left saying so");
			check(!done.contains_text("Dreidel"), "neither of them");
			check(!done.contains_text(HH_TUNE_FILE), "and then nothing loads the script");
			check(done.contains_text("Merry Crimbo Ya Dirty Adventurer!"),
				"but the greeting stays: it does not depend on the buttons");
			check(!done.contains_text('id="hbsave"'),
				"and Lock in stays gone, for the same reason");
			check(!done.contains_text('id="hhlyric"'),
				"but the lyric window goes with the buttons: nothing would fill it");
			check(!done.contains_text('id="hhringer"'),
				"and so does the ringer: no button means no tune for him to play");
		}

		// WHAT THE BROWSER MAY WRITE. The endpoint hands its two fields straight
		// here, so this is the whole of what stands between a page open in the
		// relay and every preference KoLmafia has.
		check(!hhSet("notes", "loud"), "a word we do not draw is refused");
		check(!hhSet("chord", "full"), "and so is a setting we do not own");
		check(hhSet("notes", "short"), "a word we do draw is taken");
		if (!hh_skipped) {
			check(get_property(HH_NOTES) == "short", "and it is what gets written");
		}
	} finally {
		set_property(HH_ON, wasOn);
		set_property(HH_NOTES, wasNotes);
		set_property(HH_MOTION, wasMotion);
		set_property(HH_SHOW_NOTES, wasShowNotes);
		set_property(HH_SHOW_MOTION, wasShowMotion);
	}

	// A page that is not the choir at all.
	check("<html><body>nothing here</body></html>".hhDecorate()
		== "<html><body>nothing here</body></html>", "a page without bells is left alone");

	if (hh_failures == 0) {
		print("hells for the holiday: all checks passed"
			+ (hh_skipped ? ", bar the settings, which want the gCLI" : ""), "green");
	} else {
		print("hells for the holiday: " + hh_failures + " failed", "red");
	}
}
