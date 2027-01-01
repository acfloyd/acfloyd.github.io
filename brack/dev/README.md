# Bells of Brack test script

The game doesn't use this. Run it after changing `../index.html`, before committing:

    node screens.js [folder for pictures] [git ref, default HEAD]

It checks that the rules give the same results as at that ref on 12 islands, that its saves load and play on, and plays the walking, the bell's wave, the relic pop-up, turning the tide and time away at phone size. If you change the rules on purpose, the first check is expected to fail.

Tam's walk and the bell's wave are only for looks: `moveTam` and `peal`.
