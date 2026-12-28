# Saltwhistle Bay test scripts

The game doesn't use these. Run them after changing `../index.html`, before publishing:

    node checks.js                                  # rules; add a git ref to load saves made by that version
    NODE_PATH=$(npm root -g) node screens.js        # plays it in a phone-sized Chrome and saves screenshots

After a change to prices, timing or chances, also run the simulated players (a few seconds):

    node sim.js

Reference, Dec 28, 2026, median of 21 bays: careful fills the catalog in 1.5 hours and buys everything in 2.9. Random play takes 2.8 and 4.4 hours. Looking in every 3 hours fills the catalog in about 3 days. These players are nearly perfect and never pause, so real people take longer.

If the rules for pairs, releasing or requests change, update the players in `sim.js` to match.
