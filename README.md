# Hells for the Holiday

A relay override for Kingdom of Loathing's **Hell's Bell Choir** that adds a
row of buttons under the altar, one a holiday tune, and rings the tune on the
bells.

It costs nothing. All of the choir's sound is made in the browser, so a button
spends no turn, posts nothing, and works while the bells are stuck.

```
notes: short   bells: swing

          [ Jingle Bells (chorus)              ]
          [ Jingle Bells (Feat. Uncle Crimbo)  ]
          [ Dreidel, Dreidel, Dreidel          ]
          [ Gamba, Gamba, Gamba                ]
          [ Gamba, Gamba, Gamba (Uncle P Remix)]
```

This adds the buttons and nothing else: it does not read, name or change the
arrangement, and it never submits one.

## What it needs

[Ezandora's Choice-Override](https://github.com/Ezandora/Choice-Override), which
is what runs a `relay/choice.<number>.ash` at all. It is named in
`dependencies.txt`, and KoLmafia installs a project's dependencies as part of
checking it out, so you do not have to fetch it yourself &mdash; unless you have
turned `gitInstallDependencies` off, in which case install it the same way as
this.

Only one override can exist per choice number, since Choice-Override finds it by
filename, so this replaces any other `relay/choice.1643.ash` you have installed.

## Installing

In KoLmafia's gCLI:

```
git checkout ivanlei/HellsForTheHoliday
```

That is the whole command. `git checkout` wraps `https://github.com/` and `.git`
around any argument with no `:` in it, so the short form *is* the full URL, and
it clones the default branch one commit deep. What reaches your KoLmafia folder
is the four files in `relay/` and nothing else: the tests, the fixture and this
file stay in `git/` and are never copied out.

**Do not add a branch name.** `git checkout ivanlei/HellsForTheHoliday main` is
accepted, and it is a trap. KoLmafia appends the branch to the project's folder
name, so what you get is a *second* project &mdash;
`ivanlei-HellsForTheHoliday-main` beside `ivanlei-HellsForTheHoliday` &mdash;
and the two then claim the same four relay files. KoLmafia prints a `Conflict:`
line for each and settles it by the `gitConflictPriority` preference, which is
empty unless you have set it; with no winner it syncs both, so what you are
running is whichever went last. The short form already gets you `main`, since
that is the default branch.

A checkout is a copy, not a subscription: it stays at the commit it cloned until
you ask for a newer one. That is the usual reason the page on screen is not the
page described here.

```
git update ivanlei-HellsForTheHoliday
```

Any unambiguous substring works, so `git update hells` is the same command.
`git list` prints what you have installed, and `git delete <project>` removes
the checkout *and* the files it put in your relay folder.

### Working on it instead

`tools/dev-install.sh` copies `relay/*` into your KoLmafia folder directly, with
`tests/*.ash` into `scripts/` and the fixture into `data/` so the ASH test has a
real page to render, and prints a line per file saying whether it was added,
replaced, or already identical. Nothing needs restarting either way &mdash;
KoLmafia reads a relay script afresh on every request, so a copied file is live
on the next page load.

It writes the same paths a checkout does, and neither knows about the other. If
you have both, the thing to know is that `git update` copies out **only the
files that changed in the new commits**. It will not cleanly replace your
working copy; it replaces the files that happened to move and leaves yours in
place for the rest, which is how you end up running half of each. `git delete`
is the clean way back to a published copy.

## The tunes, and why these

The seven bells are G, A&#9837;, B&#9837;, C, D&#9837;, E&#9837; and F &mdash;
`HB.tuning` on the page says so, 196 Hz being G3. That is the A&#9837; major
scale with the G below it, and a tune needs five notes, do to sol. Exactly one
bell has those five above it, so the key is not a choice anyone made: the tunes
land on bells 2 to 6, and `relay/hhtune.js` works that out from `HB.tuning` at
load rather than naming bells, so a retune follows.

Jingle Bells comes two ways. `Jingle Bells (chorus)` is the chorus twice
through, which fits the bells exactly; `Jingle Bells (Feat. Uncle Crimbo)` is
the verse and then that chorus, and takes about 38 seconds rather than 19. It
is named for the ringer, since the verse is the only thing on the page that
needs him. The two share
one copy of the chorus's bars, so they cannot drift apart.

The verse is the reason the ringer below exists. It spans a major ninth and uses
nine scale degrees where the choir has seven, wanting sol and la below the tonic
&mdash; E&#9837;3 and F3 &mdash; when the lowest bell is G3. It is also the only
thing here that uses bells 1 and 7 at all, which sit out the whole chorus.

The dreidel song fits whole, verse and chorus, inside those same five bells. The
only thing left off is the third ending of its repeat, which climbs to the
octave above do and so is out of reach. Its notes are eighths rather than
quarters, so it is written at half the tempo and comes out at the same note
rate.

Both melodies are long out of copyright in the US &mdash; Jingle Bells was
published in 1857 and the dreidel song's tune in 1927. The verse is read bar for
bar from Paul Hardy's setting of Pierpont's original, and agrees with the chorus
that was already here where the two overlap.

A degree is a signed step from the tonic, so 0 is do, 4 is sol, and -1, -2 and
-3 are the ti, la and sol below it. **A rest is `null`, not a number.** It used
to be `-1`, which was fine while nothing went below do and became a silent bug
the moment the verse did: a rest and the ti below the tonic were the same value,
and a player that rested on anything negative would have dropped a third of the
verse without a word.

A tune is written in scale degrees and beats, never in bell numbers, and a tune
whose degrees the tuning cannot carry draws no button at all. The page writes
one button a tune and the script matches them up by name, which `check.py`
checks both ways: a button for a tune no script plays is as much a bug as a tune
no button reaches.

## The dancer

The Uncle P Remix brings a second figure on, KoL's own shop penguin
(`/images/otherimages/town/shoppeng.gif`), who hops on every note the song
sounds. He stands where the ringer stands and at the same size, which is why
the box is a shared `.hhfigure` class rather than a second copy of the same
numbers: the two never appear together, and sharing the rule is what stops one
drifting away from the other.

**What differs between the two figures is where the feet are, and nothing
else.** The ringer's ink stops at y=93 of his 100, so 7% of his box is blank
and is taken off the bottom; the penguin's runs to y=98, so only 2% is. Swap
those and one of them floats above the altar's base or sinks into it.

He is the same kind of picture as the ringer -- a 60&times;100 gif with no
alpha, 3977 of its 6000 pixels opaque white -- so he takes the same filter
chain, `#hhcut` included. Anything else put beside the altar probably will too.

**Which tune a dancer belongs to is said in the markup**, as a `data-tune` on
the element, and the player looks for a `.hhdancer` matching the tune it is
about to play. Another figure for another song is markup and nothing else.
That is deliberately the opposite of how the ringer is chosen: *his* part is
worked out from `HB.tuning`, because which notes no bell can reach is a fact
about the choir, and a retune moves it on its own. A dancer plays nothing, so
there is nothing to work out and the fact is simply stated.

One trap that the suite now pins: the dancer's `data-tune` sits up by the
altar, well before the buttons, so a test asking where `data-tune="gambauncle"`
first appears finds *him*, not his button. The button-order check matches on
`class="hhplay" data-tune=...` for that reason.

The hop is two keyframes, one mirrored, alternated per note so it leans one way
and then the other and reads as a dance rather than a twitch. At this song's
100bpm the shortest note is half a beat, 0.3s, so the hop has to finish inside
that: 0.26s leaves it a little room. It pivots at the feet.

**What moves is not what is filtered**, and that separation is the only reason
the `.hhhopper` wrapper exists. With the hop on the image itself, every frame of
it re-ran the whole chain &mdash; a blur, a contrast and an SVG colour matrix
over a 204&times;340 box &mdash; and the repaint that caused reached the altar,
which showed as the altar flickering while the penguin danced. Filtered once,
with the wrapper sliding the finished result around, a frame costs nothing.

The general rule, since both figures carry that chain: **never animate an
element that has `filter` on it.** Put a wrapper around it and animate that.

## Tammy, and dancers in the plural

Tammy stands on the **right** of the altar and dances to **every** song. She is
declared the same way the penguin is, with a `data-tune` &mdash; hers is `*`,
meaning every tune. So a figure for one song and a figure for all songs are the
same kind of statement, and `dancing` is a list rather than a single element:
the Uncle P Remix has both of them out at once, and they lean opposite ways
because the hop alternates by the dancer's index as well as the note.

**She does not fit the others' box.** Her gif is 100&times;100 where theirs are
60&times;100, so sharing their 204&times;340 would stretch her. She gets her own
square, drawn at 280 and anchored to the right edge of her box.

That size is what makes her readable: **43% of her picture is white margin**
(her ink runs x=26..82 of 100), so a picture scaled to fit the margin would
leave a figure half the height of the penguin. Drawn at 280 she reaches back
over the altar's right edge by 88px &mdash; all of it transparent once `#hhcut`
has run, but **a transparent pixel still catches a click**, and KoL's seventh
bell is under it. Hence `pointer-events: none` on every figure. It is
decoration; it should never have been able to eat a click.

### The two edges are not alike

A figure pushed off the **left** edge sits at a negative coordinate and no
browser scrolls there. One pushed off the **right** gives the frame a
horizontal scrollbar. Tammy is the first thing on the right, so arithmetic that
was slack while the page was one-sided is now binding, and the zoom steps need a
fourth: `0.28 &times; 212px` of offset wants a 60px margin, which a page under
619px wide has not got. With the 0.2 step every width down to 586 clears. Below
that nothing helps &mdash; KoL's own altar is 500px wide and the margins have
run out.

### Measuring any of this in a preview pane

**The pane does not run CSS transitions**, and a transitioned property reads at
its *start* value for ever &mdash; so every measurement of a figure's resting
position came back 20px out, showing the entrance offset rather than where it
settles. Overriding `transform` with `!important` does not help: the transition
is still notionally running and reports its frozen value. Kill the `transition`
itself and the computed value jumps to the target. Viewport emulation also
silently reverts, so **check the width a measurement reports** against the one
you asked for before believing the numbers under it.

## The shower

When a song reaches its end, twenty pieces of the choir's own loot &mdash; the
hell pick, the six hell gems and the hell scepter &mdash; fall down the page.
**Only at a song's own end.** A stop is someone asking for quiet, and answering
that with a shower of loot is not quiet.

**All eight are greyscale line art**, measured: every pixel R=G=B, around 560 of
each 900 opaque white, none transparent. That is the only reason `#hhcut` serves
them unchanged, and it is the thing to check before adding a ninth. The filter
flattens colour to black on its way to turning brightness into alpha, so a
*coloured* item would rain down as a black silhouette.

The same separation the penguin needed applies here with twenty elements rather
than one: **the fall is on a wrapper and the filter on the picture.** There is
no blur in this chain, unlike the figures' &mdash; theirs is there to hide a
3.4&times; upscale, and loot is drawn near its own size.

Every drop is made at once, each with its own `animation-delay`, so there is one
element per drop and **one** timeout to sweep them all. Sweeping on a timer
rather than listening for `animationend` is deliberate: a page the browser is
not painting runs no animations, so `animationend` may never arrive and the
drops would pile up for ever.

The spread is bounded on purpose. `left` runs 5% to 86%, against a drift of at
most 36px and a drop at most 42px wide, because `left` is the drop's own left
edge: let it run the full width and a drop reaches the edge of the page and gets
sliced in half by the overflow on the way down.

The seeds are declared in the markup rather than built in `hhtune.js`, which
also **is** the preload: a `display: none` image is still fetched, so by the time
the first song ends the browser already has all eight.

## Stop

A tune is scheduled whole the moment you press play: every note on the audio
clock, every bell swing and every word on a timer. That is what makes playing
cheap, and it is also why stopping is not a flag &mdash; there is no loop to
break out of, so `stop()` has to undo a few hundred already-booked things. It
keeps two lists for exactly that, `voices` and `pending`, and a tune that adds
anything scheduled needs to go on one of them or it will outlive the stop.

The sound is cut by ramping the master gain to zero over 40ms and *then*
stopping the oscillators behind it. Either half alone is wrong: muting leaves
the tune running under the silence, and stopping a sounding oscillator outright
clicks.

The bells drop onto the table. `drop()` is `hushEnd()`'s sibling and differs in
the one way that is the point of the button &mdash; it does **not** put back
what was raised before the tune, so what Stop leaves behind is a silent altar.
A stuck bell is left alone, the same rule `hush()` follows.

**There is no Stop button of its own.** The playing tune's own button becomes
it: it turns hollow, its label is swapped for "Stop", and every other button
goes dead, so the only button that can be pressed on the strip is the one that
started the tune. `busy(yes, active)` does the whole of that, and called with no
active at all -- which is how the end of a tune calls it -- it puts every label
back.

That is why the labels are captured into `labels` when the buttons are wired
rather than read off the markup later: by the time a tune ends, the playing
button's own text says "Stop".

## The ringer, and the two notes the altar lacks

The verse needs two pitches below every bell, so a figure stands to the left of
the altar and plays them: E&#9837;3 and F3, on two bells of his own, one hanging
from each hand. His bells are the altar's own bell art at the altar's own size.
He is on the left because the altar's bells run low to high left to right and
his are lower than all of them, so pitch reads one way across the whole picture.

He is not a special case in the player. `playersFor` asks, for each degree any
tune uses, whether `HB.tuning` has a bell at that offset from the tonic; the
ones it does not are his. **No pitch is named anywhere**, so a retuned choir
would move the split on its own, and a choir that grew the two low bells would
leave him with nothing to do. He takes the same partials, decay and twiddles as
the altar, so he sounds like part of the choir rather than something beside it.

He comes in as the tune starts needing him and leaves once his last note has
finished ringing &mdash; in the verse that is bar 13 of 32, so he walks off at
about 16 seconds and the song carries on without him for another 22.

**Every number in his CSS comes off the picture.** It is 60&times;100 with the
ink from y=4 to y=93; his hands are at y=61 and his feet at y=93. Drawn 340 tall
he is 204 wide, the 7% of blank below his feet is taken off the bottom so he
stands on the altar's base instead of floating, and his hands land 109px up &mdash;
which is where the bells hang from, a bell's length below. He has to be that big
for the bells to reach his hands at all: they sit at only a third of his height,
because the beard takes the torso and the legs are tiny.

Drawn 3.4 times its own size, the gif's sixteen levels of grey show as grain and
stair-stepped edges, so he carries `filter: blur(0.9px) contrast(2.2)`: blurring
under half a source pixel rounds the steps and takes the grain with them, and
the contrast puts the edges back. More contrast than that thickens his eyebrows
into blobs. There is no better source to use instead &mdash; a KoL custom avatar
is 60&times;100 and that is all of it.

**His picture has no transparency**, and that is the one thing to know before
touching how he is drawn. KoL's own art here is PNG with an alpha channel, so
the altar and the bells sit on whatever is behind them; the custom avatar is a
GIF with none at all &mdash; 4582 of its 6000 pixels are opaque white &mdash; so
drawn plainly he is a white rectangle with a drawing on it.

The fix is to take the white *out of the picture*, with the `#hhcut` SVG filter
at the end of his filter chain. It turns brightness into transparency: the alpha
of each pixel becomes its own alpha minus its luminance, with the colour flat
black, so white goes to nothing, ink stays, and the greys between land at the
partial alpha antialiasing wanted anyway.

Two traps in that filter, both of which were walked into:

- **The alpha column must be 1 and the offset 0.** Written the obvious way
  instead &mdash; offset 1, alpha "one minus luminance" &mdash; every part of the
  filter region the source left empty has luminance 0 and so comes out fully
  opaque, and he gets a black rectangle around him instead of a white one.
- **`color-interpolation-filters="sRGB"`.** An SVG filter defaults to linearRGB,
  which shifts every grey.

`mix-blend-mode: multiply` was tried first and is the wrong shape of fix: it
hides the white against the backdrop rather than removing it, so it only works
when the backdrop is what you guessed. On the real client it was worse than
nothing.

**That bug could not be screenshotted**, which is the most useful thing in this
section. A white box was on screen and absent from every capture of it &mdash;
the signature of a compositing artifact, where the live compositor shows a
layer's opaque backing and any re-render blends it away. `WKWebView.takeSnapshot`
re-renders, so a snapshot tool is blind to it *by construction*, and so is a
Chromium preview pane. If something looks wrong on the page and keeps
photographing fine, stop trying to capture it and change the thing that makes a
separate layer.

He wants 212px to the left of the altar's 500, which a page narrower than about
924 has not got, so below that he is zoomed down in steps rather than cut off by
the margin, and below 540 KoL's own zoom on `#hb` shrinks him again along with
it. **He is never slid over the altar to save room**: the gif has no
transparency, so he is an opaque white rectangle with a drawing on it, and
anything he overlaps he blanks out, bell 1 included.

His picture is a KoL custom avatar, served from KoL's own image host like every
other image on the page, never from the wiki, and is a placeholder: one `src` in
`relay/holiday.ash`. It is a single still frame &mdash; no graphic control
blocks, no loop block &mdash; so there is nothing to time its loading around.
The bells come after him in the markup because he holds them in front of
himself, which is what later siblings paint like; they swing on KoL's own
`hbring` animation.

One thing to know before adding bells to the choir: the tonic is found as the
first bell with do to sol above it, which is sound only because KoL's tuning
admits exactly one such bell. A choir that also had the ringer's two notes would
admit a second, five below, and everything would play a fourth low. The tests
pin both halves of that.

## How it plays

The player is its own Web Audio voice rather than a run of clicks on KoL's
bells: a click on a raised bell makes no sound, a click on a resting one moves
what `Lock in` would submit, and when the bells are stuck a click makes no sound
at all.

It takes the tuning, partials, decay and twiddles from the page's own `HB`, so
it sounds like the choir and follows the eighteen altar knobs. It mixes above
the choir's own chord, which goes on chiming underneath. KoL's mute silences it,
and the bells still move.

## The lyrics, and how to change them

The words scroll under the altar while a tune plays, black, with the word being
sung in red and sitting over the middle of the altar. The window is empty the
rest of the time, and keeps its height so the page does not jump when a tune
starts.

Each tune in `relay/hhtune.js` carries its words as one string:

```js
lyrics: 'Jin-gle bells, jin-gle bells, jin-gle all the way! '
    + 'Oh what fun it is to ride in a one-horse o-pen sleigh, hey! '
```

**One syllable per note, in the order the notes are played.** A rest takes
none. Spaces separate words and a hyphen joins the syllables inside one, so
`jin-gle` is a single word sung over two notes: it scrolls as "jingle" and is
red for both of them. Punctuation rides along with its word and is drawn.

So rewriting a line means keeping the count: Jingle Bells is 51 notes and the
dreidel song 52. You do not have to count them by hand -- `tests/hhtune.test.js`
checks every tune and says which one is off and by how much:

```
FAIL jingle: a syllable for every note and no note spare
  got  50
  want 51
```

`.github/check.py` runs that test, so a miscounted rewrite is caught before it
ever reaches the altar. Nothing in the tests says *which* words are there, so a
spoofed line needs no test edit -- only an honest syllable count. A line whose
count does not fit is not drawn at all, rather than drawn drifting further out
of time with every word.

**A spoof shares its tune.** "Gamba, Gamba, Gamba" is the dreidel song note for
note with different words, so it takes `DREIDEL_BARS` rather than a copy of it:
the two cannot drift apart, and a correction to the notes reaches both.
`tests/hhtune.test.js` pins that it is the same array, the same tempo and the
same pickup, and that the words differ. "Gamba, Gamba, Gamba (Uncle P Remix)" is
a second set of words on those same notes, which is what the hoisted array was
for. Adding another spoof is one more entry in `TUNES` with the same `bars:`
and a button for it in `relay/holiday.ash` -- `check.py` fails if a button names
a tune that does not exist, or a tune has no button.

**Write the words to the melody, not to the page.** Every tune is checked for a
syllable per note and no note spare, so a line that scans in your head and not
in the song fails the suite by name and says how far out it is. The dreidel
melody wants 7, 6, 7, 6 syllables a line, twice over, for 52 in all; the
hyphen is the whole of the notation, and `A-bue-la's` is three of them.

**The buttons are KoL's own shape**, taken from the game's `styles.css` rather
than from a screenshot: a square 2px black box in bold, pressed by the
background going darker. Only the colours are ours, red with white text.
`appearance: none` is the load-bearing line and needs both spellings &mdash;
without it Safari draws the platform's rounded pill and ignores most of the
rest, which is a hairline lozenge among the game's chunky squares. A border
alone loses to the native shape.

The buttons are ordered so each song sits above its own spoofs and longer
forms: the two Jingle Bells together, then the dreidel song with the two gambas
under it. That order is in `relay/holiday.ash` and pinned in
`tests/holiday.test.ash`; it is deliberately NOT the order `TUNES` is written
in, so do not "fix" one to match the other.

How it moves: the strip of words is what slides, not the words. Each word gets
one transform, written as a CSS transition whose delay is the time the word
sits still under the middle and whose duration is the glide that lands the next
word there exactly as it is sung. `HOLD` at the top of the file is the split
between the two. There is no frame loop.

## The two settings, and the five preferences

Beside the buttons are two settings, each a word you click to swap:

- **notes** &mdash; `short` keeps about a third of the choir's 3.5 s tail, so
  that at a note every 0.3 s the melody is legible rather than ten overlapping
  rings; `full` lets each note ring out as the choir's own do.
- **bells** &mdash; `swing` rocks a bell where it stands; `lift` raises it for
  the note the way the altar does and puts it back after. A lifted bell is never
  lowered if it is genuinely raised.

Both are KoLmafia preferences, so they survive a reload and rollover, and both
can be set from the gCLI instead of the page. So can whether either setting is
drawn at all, and whether the buttons are there:

| preference | words | what it does |
|---|---|---|
| `hellsHolidayButtons` | `true` / `false` | draw the buttons at all |
| `hellsHolidayNotes` | `short` / `full` | how long a note rings |
| `hellsHolidayMotion` | `swing` / `lift` | how a bell moves |
| `hellsHolidayShowNotes` | `true` / `false` | draw the notes setting |
| `hellsHolidayShowMotion` | `true` / `false` | draw the bells setting |

Unset means the first word in each row, so a fresh install draws everything and
plays short notes on bells that swing where they stand. Turn a setting off once
you have chosen, and the choice still applies.

A click on a setting writes it through `relay/hhtune_do.ash`, which wants the
session hash and accepts those two names and those four words and nothing else:
an endpoint that took a preference name would let any page open in the relay
write any preference KoLmafia has.

## One CSS detail worth knowing

KoL's own rule is `.hbbell.up.ring img { animation: hbring ... }` &mdash; the
ring animation applies only to a bell that is also **raised**. A resting bell
handed KoL's `ring` class does not move at all. So the page adds its own
`hhswing` class, which is the same animation with no raised bell required, and
takes it off on a timer rather than on `animationend`: a raised bell KoL has
already rung computes that same animation, so adding a class there starts
nothing and no end would ever arrive.

## Tests

```
python3 .github/check.py        # also runs the node suite
node tests/hhtune.test.js       # the tunes themselves
```

and, in KoLmafia's gCLI after `tools/dev-install.sh`:

```
call holiday.test.ash           # the rendered row, against a copy of the real page
```

`check.py` checks the ASH for imports it does not ship, symbols nothing defines,
and names ASH reserves; that every `.js` the ASH names is a file we ship and
every `.js` we ship is named; that every endpoint a script fetches exists; that
the buttons and the tunes agree both ways; and that the node suites pass.

## Privacy

Nothing in this repository names a player, a clan or an account. `testdata/`
holds one captured choice page with its session hash zeroed, kept so the ASH
test has something real to render against.
