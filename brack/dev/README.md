# Bells of Brack test scripts

The game doesn't use this. Run it after changing `../index.html`, before committing:

    node screens.js [folder for pictures] [git ref, default HEAD]

It checks that an island already under way plays on the same as at that ref, that its saves load and play on, and plays the village, the walking, the bell's wave, the relic pop-up, turning the tide and time away at phone size. If you change the rules on purpose, the first check is expected to fail.

Tam's walk and the bell's wave are only for looks: `moveTam` and `peal`.

`node village.js` checks that every wish can be met at once and every favor can be done. `node sim.js` plays whole campaigns, for balance.
