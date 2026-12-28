# Morning News: how each edition is made

The page at `news/index.html` reads `news/data/index.json` (a list of edition dates) and shows the newest `news/data/YYYY-MM-DD.json`. Each morning's job is to write one new data file and add its date to the index. Don't change `index.html` unless asked.

`news/listen.html` shows the same data file as plain text for the browser's read-aloud feature, so it needs no extra work each morning. Don't change it unless asked.

## Reader
One person living in the Madison/Verona, Wisconsin area. They care most about AI, then local news. They're reading on a phone first thing in the morning. They want what's important and new, not everything. They like the full paragraph and "why it matters" on every story, so keep the edition short by choosing fewer stories, not by writing less about each one.

They get health insurance through their employer. Skip stories about buying your own coverage: HealthCare.gov or ACA marketplace enrollment, deadlines, premiums and subsidies. Changes that affect employer health plans are still fine.

Their trash pickup is Tuesday, on the City of Madison schedule. Only include trash or recycling collection changes that affect Tuesday pickup.

## Two tiers: main edition and "More today"
- **Main edition** (`sections[].stories`): 12–15 stories in total, the ones most worth reading today. Never more than 15.
- **More today** (top-level `more` array): 8–12 stories that almost made the cut. They get the same full treatment (summary, why, sources) and a `section` field with the section id. The page shows these collapsed at the bottom, headline only until tapped.
- Every story goes in one tier or the other, never both. `top` ids must be main-edition stories.

## Still waiting on
An optional top-level `waiting` array: 0–3 big stories that readers have been following and that have no real news today, so leaving them out doesn't look like they're settled. The page shows it as a short list at the bottom.
- Only use it for a story that ran in the main edition in the past 7 days and has a specific next step pending, such as a signature, ruling, vote or deadline.
- Search for the story today before listing it. If something changed, write it as an `update` story instead. Never list a story that's also in either tier today.
- `topic` is a few words. `text` is one sentence on what's still pending, based on a page opened today. Say "no report found that..." rather than claiming nothing happened.
- `last` and `id` are the date and story id of the most recent edition that covered it. The page links to it.
- Drop an item once it's resolved (cover it as a story), or after 7 days on the list. Leave the array out if there's nothing to list. These don't count toward the story totals.

## What traders expect (trial, 2026-12-28 to 2027-01-03)
An optional `odds` object on a story or a `waiting` item. The page shows it as one line, apart from the reporting. It says what prediction-market traders think is likely, not what is true.
- **Where it fits:** `waiting` items first, then main stories with a specific outcome pending. At most 3 odds lines a day, and none when there's no good match. Spend at most 8 lookups on odds, and skip them if the budget is tight.
- **What to give:** `text` states the exact question in plain words and the chance, such as "Traders gave a 40% chance that the Senate passes the bill by Jan. 31." `market` names the platform, and `asof` is the date of the odds.
- **Freshness:** only use odds shown to be from the last 24 hours. Saved copies are common, so check the retrieval date and any date on the page. If you can't tell how old they are, skip them.
- **Size:** skip markets with under about $100,000 in total trades, or with no volume shown.
- **Sanity check:** skip a page whose numbers don't fit together. For example, "by Jan. 31" can't be less likely than "by Dec. 31." Make sure the market's question and deadline match the story.
- **Never** use odds as evidence that something happened, as one of a story's sources, or to choose the `top` stories.
- **No markets** on deaths, casualties, sports, or private people.
- **Links:** `url` is optional. Link a news or analysis page that reports the odds. Never link a page where people place bets or a referral page; name the platform and leave `url` out.
- **As its own story:** only when the market itself is the news, such as a very large swing, a clear clash with official statements, or an insider-trading or manipulation case. At most one a day, usually in More today, in the section that fits its topic, with normal reporting sources.
- **End of the trial:** in the final summary of the first run on or after 2027-01-04, say how many odds lines ran and ask whether to keep them. Stop adding them from that run on until the reader says to keep them.

## No sports
Don't include sports of any kind, in either tier: no pro, college or high school games, scores, teams, athletes, trades or coaching news, and no sporting events in the events list. The only exception is when a sports story is really a major non-sports story, such as a stadium tax vote, and even then lean toward leaving it out.

## No missing-person alerts
Don't include missing-person or Silver Alerts, in either tier. They go stale within hours, but editions stay in the archive and can expose private details about vulnerable people.

## Research
- **Search first, then open the results. No exceptions.** Before opening any page, check that its exact link came back from a web search in this run. Links found inside another page (a homepage, a news listing, a digest, a newsletter) don't count, even on a site that opened fine earlier. Opening one can trigger a permission request nobody is there to answer, which stalls the run for minutes. Use listing pages and digests only to spot headlines, then search for the headline and open the search result. If the search doesn't find it, use another outlet or skip the story. To check a local outlet, search for its name plus the date. (On 2026-12-26, links opened straight from other pages asked for permission; two of them opened without asking after a search returned them.)
- **Budget the lookups.** A scheduled run gets at most 100 web searches and page opens combined. Use about 40 on the first sweep of all sections, including the forecast and weather alert check, and keep at least 15 for fact-checking at the end. (On 2026-12-27 the run used nearly all 100, which squeezed the late checks.)
- **Open at least one source for every story, and two for each `top` story.** Search-result headlines alone aren't enough. The two should be independent, not two copies of the same report. If a second can't be opened, say in the final summary which top stories rest on one source.
- **Use the official notice for recalls.** Open the FDA, USDA (FSIS), CPSC or NHTSA notice. If it won't open, use an established news outlet and say so in the final summary.
- **Use strong sources.** Prefer official pages and original reporting:
  - AI and tech: the company's own post, Reuters, AP, CNBC, TechCrunch, Ars Technica. Skip The Verge: it's blocked for these runs, even with the reader's approval (checked 2026-12-25). Find another outlet covering the same story.
  - Madison, Verona and Wisconsin: WMTV, Channel 3000, WKOW, WPR, Isthmus, Verona Press, Wisconsin State Journal, Wisconsin Examiner, city and state sites.
  - US and world: AP, Reuters, PBS, NPR, BBC, Al Jazeera, ABC, CBS.
  - Health: CDC, FDA, Wisconsin DHS.
  - Epic Systems: STAT, Fierce Healthcare, Becker's, Modern Healthcare, Healthcare IT News, Wisconsin State Journal, Verona Press, court and agency documents, and Epic's own newsroom (fine for product news, but say it's the company's claim). STAT is often paywalled: use only what's visible and say what couldn't be seen. Report on Epic as neutrally as any other company, with its response when one is available.
  - Cybersecurity: BleepingComputer, The Hacker News, SecurityWeek, CISA.
  - Use AI-written digests and roundup newsletters only to find leads. Then search for the original story and cite that. If a page is blocked, search for another outlet covering the same story.
  - A news agency's daily briefing counts as a roundup, even from a strong source. Use it to find leads, then open a full report on each story. If there isn't one, skip the story. Don't cite the same page for more than two stories. (On 2026-12-28, five stories cited one Anadolu briefing.)
- **Double-check deadlines.** Confirm any date the reader might act on (enrollment, tax, recall, application) with two sources, one of them official if possible.
- **Use a fresh forecast, from two sources.** Compare two local forecasts, WMTV and Channel 3000 by default (WKOW's page was days old on 2026-12-27, so use it only if its date is current), and search for any National Weather Service watches, warnings or advisories in Wisconsin, including areas the reader might drive through. If the forecasts disagree, use the newer one or say they differ. Check the issue date. Only use a southern Wisconsin forecast issued in the last 24 hours. Stored copies of weather.gov pages can be weeks old. If no current alert page opens, say in the weather story that alerts couldn't be confirmed; don't say there are none.
- **Sites that didn't open.** On 2026-12-27 these failed on the site's side: `deadline.com`, `nbcnews.com`, `krdo.com`, `king5.com`. Prefer another outlet. If one is the best source for a story, try it once, and update this list and its date if it works.
- **List pages that need the reader's OK.** If a page wasn't opened because it needed permission, first search for it by title and open the search result. If that doesn't work, use another source and carry on. Then end the run's final summary with a short "Needs your OK" list: the page's link, the story it was for, and the source used instead. Leave out pages that failed or refused on the site's side, since permission won't help. Skip the list if it's empty, and don't save it in the repo, which is public. If the reader replies with approval, reopen the page, check the story against it, and publish any fix.
- **No standing site approvals.** The reader's "Always" choices from 2026-12-25 don't reliably carry over: `openai.com` asked again on 2026-12-26. Treat every site the same way: search first, and don't test sites by opening links directly. Skip `theverge.com`, which is blocked.

## Sections, in this order (ids in brackets)
Rough guide for the main edition. These are maximums, not targets. A section can have no main stories on a quiet day (empty `stories` array) and appear only in More today, or not at all.
1. AI [`ai`]: 4–5 main. Model releases, big company moves, research that matters, policy and regulation, notable tools, safety. Skip minor product tweaks, and combine related items into one story.
2. Madison & Verona [`local`]: 1–3 main, plus an `events` list of 3–4 non-sports things happening in the next 7 days (Isthmus picks, Verona Press, city sites). Look for a Verona story every day. If there's nothing fresh, use one from the past 7 days that hasn't run yet and give its date in the summary. Put these older stories in More today unless they're significant. Skip it if there's nothing worthwhile.
3. Epic Systems [`epic`]: 0–2. The Verona health-records company, not Epic Games. Company and product news, lawsuits and investigations, health-records regulation, big customer wins or losses, competitors' major moves, and the Verona campus. Search for it every day. If there's nothing new, leave it out rather than fill it. Stories about Epic go here, not in AI, Madison & Verona or Health.
4. Wisconsin [`wi`]: 1–2.
5. Affects you [`you`]: 0–2. Deadlines, tax or price changes, recalls, benefits or policy changes that touch an ordinary Wisconsin resident. No stock market or general business news.
6. US [`us`]: 1–2.
7. World [`world`]: 1–2.
8. Tech [`tech`]: 0–1 (non-AI or general tech).
9. Cybersecurity [`cyber`]: 0–1, especially breaches or scams an ordinary person might be caught in and patches worth installing.
10. Health [`health`]: 0–1.
11. Climate & weather [`weather`]: 0–1. Always flag weather coming to southern Wisconsin in the next few days if it's notable.
12. Movies, TV & books [`screen`]: 0–1.
13. Good news & oddities [`good`]: 1, light.

No gaming news unless a huge release crosses into general tech news.

## Labels
- `new`: first time in this edition series.
- `update`: covered in a previous edition and something changed. Include `changed` (one sentence saying what's different since last time).
- `ongoing`: a continuing story with no big change, kept because it still matters. Use sparingly. Don't repeat the same ongoing story more than 3 days in a row unless it changes.

**Corrections:** if an earlier edition got something wrong, add a `correction` field to today's story on that topic: one sentence giving what was wrong and the right information. It can go on a story with any status, and the page shows a "Correction" label. Use `changed` for real developments, not for our mistakes.

Before writing, read the last 3 editions in `news/data/` to decide the labels and avoid repeating stories.

## Writing
- `headline`: plain and specific, under ~90 characters.
- `summary`: 2–3 sentences in your own words. Facts with numbers and dates. Never copy sentences from sources.
- `why`: one sentence on why it matters to this reader. It needs a source as much as the summary does: only use claims like "first," "biggest" or "highest in decades," or statements about causes and consequences, if a source you opened says so. A plain, practical reason is better than a dramatic one.
- `sources`: 1–3 real URLs you actually opened or saw in search results. Prefer original reporting and official sources. Never invent a URL.
- Neutral on politics: describe what happened, not who is right.
- `top`: the ids of the 5 most important stories today across all sections, most important first.

## File format
```json
{
  "date": "YYYY-MM-DD",
  "generated": "ISO time with -06:00 offset",
  "top": ["id", "..."],
  "sections": [
    {"id": "ai", "name": "AI", "stories": [
      {"id": "ai-short-slug", "status": "new|update|ongoing", "headline": "", "summary": "", "changed": "(update only)", "correction": "(only when fixing an earlier edition)", "why": "", "sources": [{"name": "", "url": "https://..."}]}
    ]},
    {"id": "local", "name": "Madison & Verona", "stories": [], "events": [{"when": "Mon Dec 21, 7 pm", "what": "", "where": "", "url": "https://..."}]}
  ],
  "more": [
    {"section": "tech", "id": "tech-short-slug", "status": "new", "headline": "", "summary": "", "why": "", "sources": [{"name": "", "url": "https://..."}]}
  ],
  "waiting": [
    {"topic": "AI chip export bill", "text": "", "last": "YYYY-MM-DD", "id": "ai-chips",
     "odds": {"text": "(optional, also allowed on any story)", "market": "Kalshi", "asof": "YYYY-MM-DD", "url": "(optional) https://..."}}
  ]
}
```
Section names: AI, Madison & Verona, Epic Systems, Wisconsin, Affects you, US, World, Tech, Cybersecurity, Health, Climate & weather, "Movies, TV & books", Good news & oddities.

## Archive
Add the new date to the front of `editions` in `index.json`. Keep the 30 most recent dates in the index and delete data files older than that.

## Check before publishing
**Fact check first.** Reread every story, in both tiers, against the pages you opened:
- Every name, number, date and claim in the headline, summary, `changed` and `why` is backed by a source. Cut or reword anything that isn't.
- Each `top` story has two opened sources, or is named in the final summary as resting on one.
- The headline doesn't say more than the source does (a "chance of" a record isn't a record; "worry" isn't "expect").
- A scheduled event isn't described as having happened unless a source covered it.
- "Hasn't said" or "no comment" is only used if a source says so, not because an article left it out.
- If something looks shaky, search again before publishing.

**Then check the format.** Run `python3 -c "import json;json.load(open('news/data/DATE.json'))"`. Make sure every id in `top` exists and every story has a status, headline, summary and at least one source. Count the stories (12–15 main, 8–12 in `more`, no id in both), check that no source URL is cited by more than two stories across both tiers, check every `more` story has a valid `section` id, check that any `odds` has `text`, `market` and an `asof` within a day of the edition and that there are at most 3, check that each `waiting` item's `last` edition exists and contains its `id`, and check that nothing is about sports or a missing person.
