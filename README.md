# tuti

My small personal home on the internet: <https://tofunmi.ca>. Built with [Astro](https://astro.build) as a static site, with no client-side JavaScript.

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
npm run preview  # serves dist/
```

Every push to `master` deploys to GitHub Pages through [.github/workflows/deploy.yml](.github/workflows/deploy.yml).

## Add a note

Add a Markdown file to [src/content/notes/](src/content/notes/). The file name becomes the URL, so `first-snow.md` is served at `/notes/first-snow/`.

```md
---
title: first snow
date: 2026-12-20
summary: one line that shows under the title on the home page.
---

the note itself, in markdown.
```

All three fields are required; the build fails if one is missing. Notes show newest first on the home page, and in the RSS feed at `/feed.xml`.

## Update "lately"

Edit [src/data/lately.json](src/data/lately.json):

- `updated` is the small label beside the heading, e.g. `"january 2027"`.
- `items` is the list, in order. Each item has a `label` and a line of `text`. Label colours repeat every four items.
- To link words in a line, add `links`. Each link's `text` must appear in the item's `text`. Capitals don't have to match; the page shows them as the line has them:

```json
{
  "label": "reading",
  "text": "tranquility by tuesday and everything but money.",
  "links": [{ "text": "tranquility by tuesday", "href": "https://example.com/book" }]
}
```

## Update "elsewhere"

Edit [src/data/elsewhere.json](src/data/elsewhere.json). Each link has a `label` and an `href`, shown in order. Underline colours repeat every four links.

## Copyright

The code is free to reuse. The writing in `src/content/` and `src/data/` is mine, so please ask first.
