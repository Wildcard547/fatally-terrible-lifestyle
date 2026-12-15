# Fatally Terrible Lifestyle: development handoff

Branch: `gary-tactical-expansion`. Do not merge into `main` yet.

## Design intent
A comedic tactical roguelite: the player is Gary's internal crew, not Gary. Preserve the body-board, ATP routing, cell movement, pause-and-plan combat and ten-day birthday campaign. Prioritize mastery, satisfying feedback, meaningful builds and replayability over adding content indiscriminately.

## Mechanics on this branch (ChatGPT, unchanged by the Claude pass)
- Four active cell abilities with simulation-time cooldowns.
- Five starting Garys. Midlife Crisis unlocks after a win.
- One specialization per organ at level 3+.
- Eight passive bonuses, one chosen after nights 3, 6 and 9.
- Perfect guards, escalating encounter frequency, critical pause.
- Run checkpoints during crisis and night, lifetime record, three achievements.

## Claude pass: what changed

### The rules did not change, and there is a test for it
`tests/balance.js` plays 900 seeded runs (3 bot skill levels x 5 Garys x 60 runs). The results are byte-identical before and after this pass: digest `6fcdd072b32bec70` at 60 runs per setup.

### Bugs fixed
| Bug | Fix |
|---|---|
| How to play had no way back. Its only button started a Classic run and deleted the saved one | Back button, and starting over a save now asks first |
| Critical pause did nothing at 2x and 3x | Works at every speed and says why it paused. **The one behavior change. Matt confirmed it: critical pause must work at every speed, so don't limit it to 1x again** |
| "No valid target" never appeared, because the selected-cell tip covered it | Separate message area. The skill button also shows why it can't be used |
| The +10 wings bonus was paid but never shown | Listed in the outcome |
| Threat buttons were rebuilt every second, so a tap during a tick was lost | Threat cards and cell chips keep the same element for life |
| Titanium Kneecaps and Immune System Grudge were offered when that organ was already at max level | Filtered out of the offer |
| Sound was started from `pointerdown`, which iOS doesn't accept as a tap | Started from `pointerup`, `click` or `keydown` |
| Ability text froze on screen when used while paused | Effects age in real time |
| A damaged or older save could crash the title screen | Saves are validated, records get defaults |
| Bottom power buttons were cut off at 375x667, and Gary was 120px tall | New layout (below) |
| The offline copy could be older than the last version played online | The service worker stores each page it fetches. Cache is now `gary-v4` |

### Interface
- Phone layout rebuilt around Gary. The board is 260px tall at 375x667 (was 120px).
- Power is eight columns with + and - always visible, so any change is one tap. Columns show germ counts and threat countdowns.
- One action row: Go/Pause, Cell skill, Surge, Patch.
- Threat cards count down next to Gary's head and show the damage the hit would do now. Cards and targets turn gold when a perfect guard is set up.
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
node tests/smoke.js        # 137 checks, about a minute (OLD_REF=origin/main adds the upgrade check)
node tests/balance.js 60   # win rates and the digest
```
`smoke.js` covers real taps from menu to day 2, every choice in every event, abilities, variants, bonuses, specializations, save and resume, endings, keyboard, 12 screen sizes, sound levels, offline play and the upgrade from an older version. Without `OLD_REF` it runs one check fewer. `V=1` lists every check.

If you change a rule on purpose, the digest will change. Record the new one here.

### Not tested
- **Real Safari or a real iPhone.** Safari's engine wasn't available, so phone tests used Chromium at iPhone sizes. Check on a device: sound starting on first tap, notch and home-bar spacing, and installing to the Home Screen.
- **How the sound mix feels.** Levels were measured for silence and clipping, but nobody has listened to it.
- **Human difficulty.** The win rates below come from bots.

### Known limits
- At 320px wide (first iPhone SE), power buttons are 32px wide. At 360px and up they are at least 37px.
- Players on the current `main` release may need two or three loads to see a new version, because its old service worker serves the cached copy first.

## Balance findings for ChatGPT
Bot win rates over 60 seeded runs each. Passive never acts. Basic moves power and shops. Good also moves cells and uses Devour and Execution, but not Surge, Patch, Seal or Regeneration.

| Gary | Passive | Basic | Good |
|---|---|---|---|
| Classic | 0% | 50% | 92% |
| Gym Bro | 0% | 68% | 88% |
| Corporate | 0% | 95% | 100% |
| Foodie | 0% | 80% | 95% |
| Midlife Crisis | 0% | 65% | 95% |

1. **Corporate Gary is too strong.** He starts with a level 4 brain, which unlocks nine brain-gated event choices from day 1. Suggest Brain +1, or a real cost.
2. **Midlife Crisis isn't a challenge.** It's the unlockable hard mode, yet it does at least as well as Classic. +2 ATP outweighs 9 vitality. Suggest +1 ATP, or a lower maximum vitality.
3. **Germs cause nearly every loss.** Once the bot acts, 100 of 103 losses are infection and 3 are brain failure. Toxins and oxygen almost never kill, so the liver and lungs rarely force hard decisions.
4. **Lungs Overdrive is an automatic pick.** It is free on night 1 and lets one bar hold oxygen steady (1.65 x 1.6 = 2.64 per second against a 2.4 drain). That is a permanent free ATP. Suggest unlocking specializations at level 4, or scaling Overdrive per organ.
5. **Perfect guard still costs health.** The organ and vitality both take damage. The name suggests a full block. Consider no vitality loss, or rename it.
6. **Encounters can be re-rolled.** Quitting on the route screen and resuming returns to the shop and picks two new routes. Saving the event screen (already on the roadmap) fixes it.
7. **Good days are very safe.** Gym, salad and nap skip the crisis entirely, so they're close to a free win when offered.

## Roadmap (not implemented)
- Second specialization tier at level 5, more distinct organ trees, cell combos, new cell classes.
- Full tutorial, multi-phase boss, mid-campaign boss, event chains, alternate starts.
- Seeded daily challenges (the simulation already runs from a seeded `Math.random`), richer obituary and memorial, more unlocks, saves on event screens.
- Split the single file into modules. The tests above make this safer now.
- Music.

Suggested next step: balance items 1, 2 and 4, then event-screen saves.
