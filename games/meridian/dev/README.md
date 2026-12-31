# Meridian Wilds test scripts

The game doesn't use these. Run them after changing `../index.html`, before committing:

    node checks.js HEAD       # rules, with simulated players, and saves made by the last commit
    node screens.js           # plays it in a phone-sized Chrome and saves screenshots

`bots.js` holds the simulated players: one taps at random, one is fairly careful. Both are simpler than a person.
