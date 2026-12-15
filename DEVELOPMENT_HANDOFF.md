# Fatally Terrible Lifestyle — Tactical Expansion

## Design intent
A comedic tactical roguelite: the player is Gary's internal crew, not Gary. Preserve the body-board, ATP routing, cell movement, pause-and-plan combat and ten-day birthday campaign. Prioritize mastery, satisfying feedback, meaningful builds and replayability over adding content indiscriminately.

## Implemented on gary-tactical-expansion
- Four active cell abilities and simulation-time cooldowns.
- Five starting Gary variants; Midlife Crisis unlocks after a win.
- One specialization choice per organ at level 3+.
- Eight randomized passive rewards, chosen after nights 3, 6, 9.
- Perfect guard bonuses, escalating encounter frequency, critical auto-pause.
- Persistent run checkpoints during crisis/night, lifetime record, three achievements.
- Basic synthesized cues, mute, larger mobile touch targets.
- Updated offline cache.

## Claude handoff
Review this branch first. Do not overwrite main or remove the new mechanics. Work on a separate branch or commit to this expansion branch after checking its current head. Prioritize:
1. Real browser smoke test from menu to day 1, active abilities, night shop, reward choice, resume, victory/death. Test Safari mobile portrait and desktop.
2. Check state serialization and restoration, cooldowns, reward gating, starting variant ATP, and all perk effects. Test service worker upgrades.
3. Make the mobile tactical HUD cleaner: contextual power controls, prominent pause, readable incoming threat countdowns, no clipped content or tiny targets. Maintain desktop usability and keyboard controls.
4. Improve animation, sound design, responsive layout, event transitions, and feedback. Preserve original character art and humor.
5. Report bugs and balance findings before large mechanical changes.

## Outstanding roadmap (not implemented)
- Second specialization tier at level 5, more distinct organ trees, cell combos, new cell classes.
- Full tutorial, multi-phase boss, mid-campaign boss, event chains, alternate starts.
- Seeded daily challenges, richer obituary and memorial, more unlocks, persistent event-screen saves.
- Refactor single-file source into modules after runtime tests; use a reproducible test harness.
- Full sound/music and visual pass, contextual mobile controls.

## Validation
Inline JavaScript parsed successfully. No end-to-end browser or device playtest has been performed by ChatGPT. Treat this as a development build, not a verified release.
