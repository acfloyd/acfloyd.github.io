# Slow Lane test scripts

The game doesn't use these. Run them after changing `../index.html`, before committing:

    node checks.js            # rules. Add a git ref, such as HEAD, to compare with an older version
    node screens.js           # plays it in a phone-sized Chrome and saves screenshots
    node sim.js               # simulated players, after changing prices or timing

Reference, Dec 29, 2026: a player who is always there and never picks badly fills the book in about 10 hours, with a new pairing about every 3 minutes. Playing 20 minutes of every hour takes about 21 hours. Pairing at random doesn't finish in 200 hours.
