# Morning News: how each edition is made

The page at `news/index.html` reads `news/data/index.json` (a list of edition dates) and shows the newest `news/data/YYYY-MM-DD.json`. Each morning's job is to write one new data file and add its date to the index. Don't change `index.html` unless asked.

## Reader
One person living in the Madison/Verona, Wisconsin area. They care most about AI, then local news. They're reading on a phone first thing in the morning. They want what's important and new, not everything. They like the full paragraph and "why it matters" on every story, so keep the edition short by choosing fewer stories, not by writing less about each one.

## Two tiers: main edition and "More today"
- **Main edition** (`sections[].stories`): 12–15 stories in total, the ones most worth reading today. Never more than 15.
- **More today** (top-level `more` array): 8–12 stories that almost made the cut. They get the same full treatment (summary, why, sources) and a `section` field with the section id. The page shows these collapsed at the bottom, headline only until tapped.
- Every story goes in one tier or the other, never both. `top` ids must be main-edition stories.

## No sports
Don't include sports of any kind, in either tier: no pro, college or high school games, scores, teams, athletes, trades or coaching news, and no sporting events in the events list. The only exception is when a sports story is really a major non-sports story, such as a stadium tax vote, and even then lean toward leaving it out.

## Sections, in this order (ids in brackets)
Rough guide for the main edition. These are maximums, not targets. A section can have no main stories on a quiet day (empty `stories` array) and appear only in More today, or not at all.
1. AI [`ai`]: 4–5 main. Model releases, big company moves, research that matters, policy and regulation, notable tools, safety. Skip minor product tweaks, and combine related items into one story.
2. Madison & Verona [`local`]: 1–3 main, plus an `events` list of 3–4 non-sports things happening in the next 7 days (Isthmus picks, Verona Press, city sites).
3. Wisconsin [`wi`]: 1–2.
4. Affects you [`you`]: 0–2. Deadlines, tax or price changes, recalls, benefits or policy changes that touch an ordinary Wisconsin resident. No stock market or general business news.
5. US [`us`]: 1–2.
6. World [`world`]: 1–2.
7. Tech [`tech`]: 0–1 (non-AI or general tech).
8. Cybersecurity [`cyber`]: 0–1, especially breaches or scams an ordinary person might be caught in and patches worth installing.
9. Health [`health`]: 0–1.
10. Climate & weather [`weather`]: 0–1. Always flag weather coming to southern Wisconsin in the next few days if it's notable.
11. Movies, TV & books [`screen`]: 0–1.
12. Good news & oddities [`good`]: 1, light.

No gaming news unless a huge release crosses into general tech news.

## Labels
- `new`: first time in this edition series.
- `update`: covered in a previous edition and something changed. Include `changed` (one sentence saying what's different since last time).
- `ongoing`: a continuing story with no big change, kept because it still matters. Use sparingly. Don't repeat the same ongoing story more than 3 days in a row unless it changes.
Before writing, read the last 3 editions in `news/data/` to decide the labels and avoid repeating stories.

## Writing
- `headline`: plain and specific, under ~90 characters.
- `summary`: 2–3 sentences in your own words. Facts with numbers and dates. Never copy sentences from sources.
- `why`: one sentence on why it matters to this reader.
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
      {"id": "ai-short-slug", "status": "new|update|ongoing", "headline": "", "summary": "", "changed": "(update only)", "why": "", "sources": [{"name": "", "url": "https://..."}]}
    ]},
    {"id": "local", "name": "Madison & Verona", "stories": [], "events": [{"when": "Mon Dec 21, 7 pm", "what": "", "where": "", "url": "https://..."}]}
  ],
  "more": [
    {"section": "tech", "id": "tech-short-slug", "status": "new", "headline": "", "summary": "", "why": "", "sources": [{"name": "", "url": "https://..."}]}
  ]
}
```
Section names: AI, Madison & Verona, Wisconsin, Affects you, US, World, Tech, Cybersecurity, Health, Climate & weather, "Movies, TV & books", Good news & oddities.

## Archive
Add the new date to the front of `editions` in `index.json`. Keep the 30 most recent dates in the index and delete data files older than that.

## Check before publishing
Run `python3 -c "import json;json.load(open('news/data/DATE.json'))"`. Make sure every id in `top` exists and every story has a status, headline, summary and at least one source. Count the stories (12–15 main, 8–12 in `more`, no id in both), check every `more` story has a valid `section` id, and check that nothing is about sports.
