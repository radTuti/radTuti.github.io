# Updating the site

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
npm run preview  # serves dist/
npm run images   # redraws public/apple-touch-icon.png and public/og.png; needs Chrome
```

Every push to `main` deploys to GitHub Pages through [.github/workflows/deploy.yml](../.github/workflows/deploy.yml).

## Update the site info

Edit [src/data/site.json](../src/data/site.json). It holds the name, the home page `title`, the hero `heading`, `pronouns` and `intro`, the search `description`, the `location`, the `footer` line and the land `acknowledgement` shown in the footer. `intro` and `acknowledgement` can each be one line, or a list of lines that show on separate lines. Every field is required; the build fails and names the field if one is missing or empty.

The OG image shows `heading` and `intro`, so run `npm run images` after changing either.

## Add a note

Add a Markdown file to [src/content/notes/](../src/content/notes/). The file name becomes the URL, so `first-snow.md` is served at `/notes/first-snow/`.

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

Edit [src/data/lately.json](../src/data/lately.json):

- `updated` is the small label beside the heading, e.g. `"january 2027"`.
- `items` is the list, in order. Each item has a `label` and a line of `text`. Label colours repeat every four items.
- To link words in a line, add `links`. Each link's `text` must appear in the item's `text`. Capitals don't have to match; the page shows them as the line has them. Each `href` must start with `http://` or `https://`; the build fails and names the item if one is wrong or its text is missing:

```json
{
  "label": "reading",
  "text": "tranquility by tuesday and everything but money.",
  "links": [{ "text": "tranquility by tuesday", "href": "https://example.com/book" }]
}
```

## Update "elsewhere"

Edit [src/data/elsewhere.json](../src/data/elsewhere.json). Each link has a `label` and an `href`, shown in order. Underline colours repeat every four links.
