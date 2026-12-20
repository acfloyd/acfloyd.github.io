# Morning News: how each edition is made

The page at `news/index.html` reads `news/data/index.json` (a list of edition dates) and shows the newest `news/data/YYYY-MM-DD.json`. Each morning's job is to write one new data file and add its date to the index. Don't change `index.html` unless asked.

## Reader
One person living in the Madison/Verona, Wisconsin area. They care most about AI, then local news. They're reading on a phone first thing in the morning. They want what's important and new, not everything.

## Sections, in this order (ids in brackets)
1. AI [`ai`]: 8–10 stories. Model releases, big company moves, research that matters, policy and regulation, notable tools, safety. Skip minor product tweaks.
2. Madison & Verona [`local`]: 2–4 stories, plus an `events` list of 4–6 things happening in the next 7 days (Isthmus picks, Verona Press, city sites).
3. Wisconsin [`wi`]: 2–3.
4. Affects you [`you`]: 1–3. Deadlines, tax or price changes, recalls, benefits or policy changes that touch an ordinary Wisconsin resident. No stock market or general business news.
5. US [`us`]: 2–4.
6. World [`world`]: 2–4.
7. Tech [`tech`]: 2–3 (non-AI or general tech).
8. Cybersecurity [`cyber`]: 1–3, especially breaches or scams an ordinary person might be caught in and patches worth installing.
9. Health [`health`]: 1–2.
10. Climate & weather [`weather`]: 1–2. Always flag weather coming to southern Wisconsin in the next few days.
11. Movies, TV & books [`screen`]: 1–2.
12. Good news & oddities [`good`]: 1–2, light.

Skip a section's stories when there's nothing worth reporting (use an empty `stories` array) rather than padding. No gaming news unless a huge release crosses into general tech news.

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
  ]
}
```
Section names: AI, Madison & Verona, Wisconsin, Affects you, US, World, Tech, Cybersecurity, Health, Climate & weather, "Movies, TV & books", Good news & oddities.

## Archive
Add the new date to the front of `editions` in `index.json`. Keep the 30 most recent dates in the index and delete data files older than that.

## Check before publishing
Run `python3 -c "import json;json.load(open('news/data/DATE.json'))"`. Make sure every id in `top` exists and every story has a status, headline, summary and at least one source.
