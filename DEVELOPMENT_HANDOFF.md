# Fatally Terrible Lifestyle: development handoff

Branch: `gary-tactical-expansion`. Do not merge into `main` yet.

## Design intent
A comedic tactical roguelite: the player is Gary's internal crew, not Gary. Preserve the body-board, ATP routing, cell movement, pause-and-plan combat and ten-day birthday campaign. Prioritize mastery, satisfying feedback, meaningful builds and replayability over adding content indiscriminately.

## Matt's first playtest (Dec 15, 2026): treat as design direction
> "The fun of this game is the give and take of repairing your regions over time."

He couldn't tell where germs were going, didn't know whether a red bar could be fixed, and felt bombarded too quickly for it to be fun. He found the signs too small and subtle.

**Cause:** cells take 2.7s to cross the body, but germs gave 3s of warning. A human-speed bot won 9% of Classic runs and met germs in time 32% of the time.

**Pacing changes (these do change the rules).** All of them live in `PACE` in `index.html`:

| | Before | Now |
|---|---|---|
| Warning before germs / hits | 3s / 3.5s | 6s / 6s |
| Time between threats, acts I / II / III | 1x / 0.93x / 0.85x | 1.4x / 1.2x / 1x |
| Most threats incoming at once | no limit | 2 / 2 / 3 |
| Gap between new threats | none | at least 2s |
| Cell repair speed | 1x | 2.5x |
| Time between germ splits | 1x | 1.3x |

**Readability changes**
- Second note from Matt: organ names and Gary were still too small, which caused mis-taps and left people unsure where to spend resources. Organ names were about 5px tall on an iPhone.
- **Organ cards** now sit beside Gary, two by his head and two by his legs on each side, each joined to its organ by a line. Each shows the name (13px or larger), the state, and what would help: `add power`, `send a cell`, `guarded`, `cell ready`. The whole card is a tap target. They replace the threat cards and the map labels. `organNeed()` holds the logic.
- With a cell selected, every calm card becomes a destination and shows the travel time.
- The view is cropped closer to Gary. Taps that just miss an organ go to the nearest one.
- Pop-up messages are limited to things you can't already see on the board. The rest go to the desktop event list: use `say()` for pop-ups, `log()` for the list.
- Germs walk their whole route into the body along a green trail. Hits fly in along a red arrow.
- The whole target organ lights up, with a large countdown on it that grows when Gary is drawn small.
- Each power column has a status word: `germ 4`, `hit 3`, `guard 2`, `2 germs`, `fixing`, `broken`, `hurt`.
- Damaged organs show broken bars and the repair time on their card.
- Four one-time tips pause the game: first germs, first hit, first invasion, first broken bar. They never cover Gary.
- A 1/2x speed setting.

**Please keep:** warnings must stay well above `travelTime()`, and any new threat type needs a visible route to its target. `smoke.js` checks the warning time.

## Second playtest: a first-time player (Dec 15, 2026)
A first-time player gave up during the first fight. There was too much at once, no explanation, and she "didn't know which direction to go in to win or improve her odds."

**Learning run.** First-time players see one Play button, which starts it. Everyone else can pick it with "Teach me one day at a time". It ends by itself on day 5.

| Day | Taught by doing | Unlocked that night |
|---|---|---|
| 1 | Sending a fighter, repairing, how you win. Can't be lost | Recruiting Macrophages and Platelets |
| 2 | Hits, moving power | Organ upgrades, ATP |
| 3 | Cell skill, Patch | First bonus, T-Cells, Stem Cells |
| 4 | Oxygen, toxins, Surge | Specializations |
| 5 | Full game | |

- **Lessons** are data in `LESSONS`: each step has its text, the one tap it allows (`want`), what to light up (`point`) and when it's finished (`done`). Other taps do nothing. Each lesson can be skipped, and leaving mid-lesson resumes on the same step.
- **Unlocks** are in `UNLOCK`, checked with `has('power')` and so on. A new mechanic needs an entry there and a lesson. `GUIDE_EVENTS` lists the events allowed each day, so nothing untaught turns up.
- **Next move:** after each lesson, the most useful tap pulses (`nextMove()`). Learning runs only.
- **Easier on learners:** germs bite cells at 55%, threats are further apart, only one comes at a time through day 2, and the game pauses when one appears. Dying on days 2 to 4 retries that day.
- **Normal runs use none of this.** Their digest is unchanged.

**Better advice in every run**
- Cards now say `send 2 cells` or `send 1 more`. Germs usually arrive in pairs and one cell loses to two, but the cards used to say `send a cell`.
- The death screen says what to try next time.

**Results:** bots that only follow the highlights, or play at human speed, reach day 5 every time with 4 or 5 cells. Playing on at human speed they win about 90% of runs, against 59% for a normal Classic run. Bots can't tell us whether the lessons are clear to a person, so watch a new player without helping.

## Third playtest: the muscles were hidden (Dec 15, 2026)
Matt played without knowing the muscles existed. The message box sat on Gary's legs and covered 94 to 100% of them, and any germs in them, on normal phones. Across 11 screen sizes the new check found 54 visibility problems. It now finds none.

- **Messages have their own row (`#msg`)** between Gary and the cells. `message()` picks one: danger, then what just happened, then the selection, then the latest event. **Never put text on top of Gary.**
- **Art:** shorter shorts so the whole leg muscle shows, and a spleen 40% larger. Both were edited in the original paths.
- **Cards** always count germs already inside (`2 in`), even when a hit is on its way. Before, the hit replaced the germs.
- **`ROLE`** says what each organ does in plain words. It appears when you pick an organ, in the night shop and in How to play.
- **`tests/visible.js`** checks every organ, its germs and all text on 11 screen sizes in six states (running, paused, organ picked, cell picked, message showing, alert showing). Run it after any layout or art change.

### Which organs matter
Classic Gary, human-speed bot, 200 runs each. One organ is never powered for the whole run. Baseline is 60%. Differences under about 10 points could be chance.

| Organ never powered | Wins | Threats across all 18 events (hits / germs) |
|---|---|---|
| Heart | 0% | 4 / 0 |
| Lungs | 7% | 5 / 10 |
| Brain | 31% | 12 / 1 |
| Liver | 35% | 0 / 0, but about 38 toxin doses |
| Skin | 36% | 22 / 11 |
| Muscles | 38% | 16 / 4 |
| Spleen | 42% | 0 / 0 |
| Gut | 52% | 7 / 18 |

**No organ should be cut.** Two need work:
- **Nothing ever attacks the spleen.** It only needs power, never defending. Suggest a later event that targets it.
- **Powering the gut barely matters,** though germs attack it most. Nutrients may be too slow to feel. Suggest faster digestion or a second benefit.

Other systems, added to the same bot (60% without them): skills 63%, Surge 64%, Patch 59%, all three 71%. Alone each is within chance, but together they help. **Patch is the weakest:** cells now repair 2.5x faster, so one instant bar is worth little. Suggest 2 bars, or also clearing one germ.

## Mechanics on this branch (ChatGPT; pacing since changed, see above)
- Four active cell abilities with simulation-time cooldowns.
- Five starting Garys. Midlife Crisis unlocks after a win.
- One specialization per organ at level 3+.
- Eight passive bonuses, one chosen after nights 3, 6 and 9.
- Perfect guards, escalating encounter frequency, critical pause.
- Run checkpoints during crisis and night, lifetime record, three achievements.

## Claude pass: what changed

### The first pass did not change the rules
`tests/balance.js` plays seeded runs and prints a digest. It was identical before and after the first pass (`6fcdd072b32bec70`, bots `passive,basic,good`, 60 runs). The pacing changes above then changed it on purpose. **Current digest: `7230be157e66a98c` from `node tests/balance.js 60`.**

### Bugs fixed
| Bug | Fix |
|---|---|
| How to play had no way back. Its only button started a Classic run and deleted the saved one | Back button, and starting over a save now asks first |
| Critical pause did nothing at 2x and 3x | Works at every speed and says why it paused. **Matt confirmed it: critical pause must work at every speed, so don't limit it to 1x again** |
| "No valid target" never appeared, because the selected-cell tip covered it | Separate message area. The skill button also shows why it can't be used |
| The +10 wings bonus was paid but never shown | Listed in the outcome |
| Threat buttons were rebuilt every second, so a tap during a tick was lost | Organ cards and cell chips keep the same element for life |
| Titanium Kneecaps and Immune System Grudge were offered when that organ was already at max level | Filtered out of the offer |
| Sound was started from `pointerdown`, which iOS doesn't accept as a tap | Started from `pointerup`, `click` or `keydown` |
| Ability text froze on screen when used while paused | Effects age in real time |
| A damaged or older save could crash the title screen | Saves are validated, records get defaults |
| Bottom power buttons were cut off at 375x667, and Gary was 120px tall | New layout (below) |
| The offline copy could be older than the last version played online | The service worker stores each page it fetches. Bump the cache name in `sw.js` with every release |

### Interface
- Phone layout rebuilt around Gary. The board is about 290px tall at 375x667 (was 120px).
- Power is eight columns with + and - always visible, so any change is one tap. Columns show one status word each.
- One action row: Go/Pause, Cell skill, Surge, Patch.
- Cards and targets turn gold when a perfect guard is set up.
- Reactor bar shows free ATP. Tapping + with none free explains what to do.
- Warnings for cardiac arrest, suffocation, toxins over 50% and brain failure.
- Night shop keeps the wallet and Wake button in view, and says why Wake is locked.
- Title screen shows Gary himself. Each variant wears an accessory, drawn over the original art.
- Menu: sound level, critical pause, vibration, help, save and quit. Records screen lists achievements.
- Desktop gets a build summary, event log and full keyboard control.

### Animation and sound
- A distinct effect for hits, germ kills, guards, dodges and each skill. Gary blinks and yells when hit, organs pulse when powered, moving cells show their path.
- Banners for crisis start, survival, death and victory. The next dialog waits for them.
- About 35 synthesized effects, plus a heartbeat that follows the heart's power and gets louder as vitality drops. No audio files, no music yet.
- Reduced-motion settings are respected.

### Code structure
Still one file. The `originalX` override layers are merged into single functions. Order in the script: data, storage/variants/bonuses, simulation, player actions, board, sprites, render, sound, dialogs and flow, input, loop.

**Keep this rule:** display and sound code must never call `Math.random()`. Use `hash()`. Otherwise seeded runs stop being comparable. `fx()` uses one random call, so adding or removing an `fx()` call in the simulation also changes the digest.

## Tests
```
npm i --no-save playwright && npx playwright install chromium
node tests/smoke.js        # 181 checks, about a minute (OLD_REF=origin/main adds the upgrade check)
node tests/visible.js      # is every organ, germ and label visible on every screen size
node tests/balance.js 60   # win rates and the digest (NEGLECT=gut or USE=skill,patch,surge to test one system)
```
`smoke.js` covers real taps from menu to day 2, every choice in every event, abilities, variants, bonuses, specializations, save and resume, the whole learning run, endings, keyboard, 12 screen sizes, sound levels, offline play and the upgrade from an older version. Without `OLD_REF` it runs one check fewer. `V=1` lists every check.

If you change a rule on purpose, the digest will change. Record the new one here.

### Not tested
- **Real Safari or a real iPhone.** Safari's engine wasn't available, so phone tests used Chromium at iPhone sizes. Check on a device: sound starting on first tap, notch and home-bar spacing, and installing to the Home Screen.
- **How the sound mix feels.** Levels were measured for silence and clipping, but nobody has listened to it.
- **Human difficulty.** The win rates below come from bots.

### Known limits
- At 320px wide (first iPhone SE) power buttons are 32px wide, and on that size of phone held sideways (667x331) they are 31px. At 360px and up in portrait they are at least 37px.
- Players on the current `main` release may need two or three loads to see a new version, because its old service worker serves the cached copy first.

## Balance findings for ChatGPT
Bot win rates with the new pacing, 100 seeded runs each. **Human** is the one to tune against: one action every 1.5s, 1s to notice a threat, never pauses. Basic and Good react several times a second. Passive never acts.

| Gary | Passive | Human, old pacing | Human, now | Basic | Good |
|---|---|---|---|---|---|
| Classic | 0% | 9% | 59% | 90% | 100% |
| Gym Bro | 0% | 11% | 58% | 94% | 100% |
| Corporate | 1% | 100% | 100% | 100% | 100% |
| Foodie | 0% | 26% | 91% | 97% | 100% |
| Midlife Crisis | 0% | 26% | 72% | 93% | 100% |

Fast, experienced players may now find it easy. If so, add difficulty through decisions (event chains, the multi-phase boss), not shorter warnings. Try values without editing the game: `PACE='{"repair":2}' node tests/balance.js 100 human`.

1. **Corporate Gary is too strong.** He starts with a level 4 brain, which unlocks nine brain-gated event choices from day 1. Suggest Brain +1, or a real cost.
2. **Midlife Crisis isn't a challenge.** It's the unlockable hard mode, yet it does at least as well as Classic. +2 ATP outweighs 9 vitality. Suggest +1 ATP, or a lower maximum vitality.
3. **Germs cause nearly every loss.** With the new pacing, every loss by a bot that acts is infection. Toxins and oxygen almost never kill, so the liver and lungs rarely force hard decisions.
4. **Lungs Overdrive is an automatic pick.** It is free on night 1 and lets one bar hold oxygen steady (1.65 x 1.6 = 2.64 per second against a 2.4 drain). That is a permanent free ATP. Suggest unlocking specializations at level 4, or scaling Overdrive per organ.
5. **Perfect guard still costs health.** The organ and vitality both take damage. The name suggests a full block. Consider no vitality loss, or rename it.
6. **Encounters can be re-rolled.** Quitting on the route screen and resuming returns to the shop and picks two new routes. Saving the event screen (already on the roadmap) fixes it.
7. **Good days are very safe.** Gym, salad and nap skip the crisis entirely, so they're close to a free win when offered.

## Roadmap (not implemented)
- Second specialization tier at level 5, more distinct organ trees, cell combos, new cell classes.
- Multi-phase boss, mid-campaign boss, event chains, alternate starts.
- Seeded daily challenges (the simulation already runs from a seeded `Math.random`), richer obituary and memorial, more unlocks, saves on event screens.
- Split the single file into modules. The tests above make this safer now.
- Music.

Suggested next step: a new player tries the learning run, then balance items 1, 2 and 4, then event-screen saves.
