# Meridian Wilds test scripts

The game doesn't use these. Run them after changing `../index.html`, before committing:

    node checks.js HEAD       # rules, with simulated players, and saves made by the last commit
    node screens.js           # plays it in a phone-sized Chrome and saves screenshots
    node fights.js [folder]   # fight animation: every attack, move and pose. Saves pictures if you name a folder
    node sim.js gear 100 bow 3   # balance: every weapon and spell pairing. Also muts, crew, first 300, campaign 40

Reference, Dec 31, 2026 (`sim.js`, a planner who never slips): first hunt won 48% with the Coil lance, 35% with the Arc cutter. Bosses fall around hunts 1, 4 and 6 (`campaign`). Each ground rewards different gear at Threat 3 with rank 8: Emberbrand at the Matron, Frost ward at the Furnace Bull. At the Bull, 0 to 100% by pairing: Tide lash with Frost ward 62 to 100%, the starting gear 72 to 82%, Emberbrand with Siphon 0 to 65%.

`bots.js` holds the simulated players: one taps at random, one is fairly careful. Both are simpler than a person.

Fight animation is only for looks and lives in `PLAY` (your moves), `FOE` (beast attacks) and `POSE` (wind-ups). A new beast or move needs an entry there; `fights.js` says which is missing. Moving parts are the groups marked `data-p` in the pictures.
