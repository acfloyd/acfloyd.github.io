# Slow Lane test scripts

The game doesn't use these. Run them after changing `../index.html`, before committing:

    node checks.js            # rules. Add a git ref, such as HEAD, to compare with an older version
    node ../../slowwater/dev/swim.js ..   # watches the turtles swim for 15 pretend minutes
    node screens.js           # plays it in a phone-sized Chrome and saves screenshots
    node sim.js               # simulated players, after changing prices or timing

Reference, Dec 29, 2026: a player who is always there and never picks badly fills the book in about 10 hours, with a new pairing about every 3 minutes. Playing 20 minutes of every hour takes about 21 hours. Pairing at random doesn't finish in 200 hours.

Since 0.3 there are two kinds of pond (see the top of the rules): the first ones, `v` 1, and the bigger ones, `v` '2'. `checks.js` plays both, and `screens.js` opens a finished first pond made by the version before 0.3 (set `PREV` to use another commit).

Reference for the bigger ponds, Dec 30, 2026 (`node sim.js 5 allday`, `node sim.js 4 relaxed`): on and off all day, 30 to 53 hours on the clock, about 13 to 15 of them playing, with up to 37 bought eggs. Two and a quarter hours a day, about nine days. `OLD=1` plays the first kind: about 12 hours on and off all day.
