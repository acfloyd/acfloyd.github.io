# Slowwater test scripts

The game doesn't use these. Run them after changing `../index.html`, before committing:

    node checks.js        # rules: compares the working copy with the last commit
    node checks.js fa476b0  # the same, against version 1.1, so older ponds stay covered
    node swim.js          # watches the turtles swim for 15 pretend minutes
    python3 screens.py    # plays it in a phone-sized Chrome and saves screenshots

After a change to prices, timing or breeding, also run the simulated players (up to a minute or two):

    node sim.js careful,real,idle

Reference, Dec 28, 2026: careful finishes the book in about 5.3 hours and is halfway in about 1 hour. Bots play almost perfectly, so real people take longer.

If the rules for eggs, nests or selling change, update the bots in `sim.js` to match, or they'll give misleading times.
- Test turtles need ids from `S.id++`. Made-up numbers get reused by real hatchlings and cause false failures.
