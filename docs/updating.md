# Updating the site

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
npm run preview  # serves dist/
npm run images   # redraws public/apple-touch-icon.png, public/logo-email.png and public/og.png; needs Chrome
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
tags: [coming back, outside]
cover: /images/covers/fog.svg
---

the note itself, in markdown.
```

`title`, `date` and `summary` are required; the build fails if one is missing. `tags` is optional. Each tag shows beside the date with a coloured dot and links to a page of every note with that tag, at `/tags/<tag>/` (`coming back` is served at `/tags/coming-back/`). A tag keeps the same colour everywhere. Search engines skip a tag's page, and the sitemap leaves it out, until the tag has three notes. The build fails if a note lists a tag twice, or if two tags would share a page, such as `coming back` and `coming-back`.

`cover` is optional too: the path of an image in [public/](../public/), shown faintly behind the right side of the note's row wherever notes are listed, and across the top of the note's own page. It never changes the row's size or moves the text. `coverAlt` describes the image; leave it out when the cover is only decoration. A cover can move. For readers who have reduced motion on, the page asks for the same file with `#still` on the end, so an animated SVG must stop its animation when `#still` is its target, as [fog.svg](../public/images/covers/fog.svg) does. The build fails if the cover is missing, or if a moving SVG has no `#still:target` rule. An animated GIF or WebP can't stop, so don't use one.

In the note itself:

- A divider (`---` with a blank line above it) shows as a small dashed line with a loop, in the seven colours.
- A quote (`>`) shows as a large, indented italic line. A second paragraph in the quote shows small underneath.
- A numbered list shows "one" to "ten" as labels, then numerals from 11. Lists inside a list keep normal numerals.
- Quotes and numbered items share their inner styles: **bold** words are gold, and a `###` heading sits above smaller details. Indent the details of a numbered item on the next line:

```md
1. ### a heading
   the details.
1. an item without one.
```

Notes show newest first on the home page, and in the RSS feed at `/feed.xml`.

## Update "about"

Edit [src/data/about.json](../src/data/about.json):

- `intro` is the line under the heading.
- `cards` is the list, in order. Each card has a `label` and a line of `text`. Cards show two to a row, one on phones. Top rule colours repeat every four cards, so each row pairs a warm colour with a cool one.

Every field is required; the build fails and names the field if one is missing or empty.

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

Edit [src/data/elsewhere.json](../src/data/elsewhere.json). Each link has a `label` and an `href`, shown in order. Underline colours repeat every four links. A `mailto:` link shows like the others but is left out of the profile links the page gives search engines. Each `href` must start with `http://`, `https://` or `mailto:`; the build fails and names the link if one is wrong or a label is missing.

## Change the seven colours

Edit the list in [src/band.ts](../src/band.ts), then run `npm run images`. Keep it at seven: the mark and the divider are drawn with one stroke per colour. Some text shades in [src/styles](../src/styles) are set by hand, so check those too. The cloud on the home page, [cloud.svg](../public/images/cloud.svg), is a drawing with its own copies.
