# Developers

## Publish a blog article

Create a Markdown file in `src/content/blog/`. Name it
`YYYY-MM-DD-short-title.md`, using the publication date and lowercase words
separated by hyphens. Start by copying the draft example in that folder.

Fill in the title, a short description, a slug, a publication date, and a
category. The slug is the last part of the article's address, such as
`/blog/your-article/`. Keep it the same when you change the title or filename.
Each article needs its own slug, including drafts.

Choose one category from `start-learning`, `understanding-yini`, `engineering`,
or `project-updates`. You can add tags using lowercase words separated by
hyphens. Use each tag once. The author defaults to `YINI Project`.

Write dates in quotes, such as `pubDate: '2026-11-28'`. The filename date must
match `pubDate`. For a significant edit, add `updatedDate` with that date.
It must be on or after the original publication date.

Keep `draft: true` while writing. You can read the article in your editor's
Markdown preview. To see it in the website, make a temporary copy with a unique
slug, set `draft: false`, and use today's UTC date in its filename and
`pubDate`. Remove `updatedDate` from this copy. Run `npm run dev` and open its
blog address. Remove the temporary copy before committing your changes.

When ready, set `draft: false` on the real article and check its date. Run
`npm run lint`, `npm run typecheck`, and `npm run build`. Use `npm run preview`
to check the finished page locally. The build reports invalid metadata,
filenames, and duplicate slugs.

Drafts and articles dated after today in UTC are excluded from the blog,
article pages, and sitemap. A future date needs a new build and deployment on
or after that day. Commit the article and deploy through the usual website
workflow, then check its public address.

## Astro Troubleshooting

### Clear Astro’s cache & restart dev

```bash
npx astro clean
npm run build
npm run dev
```

---

**^YINI ≡**  
> A simple, structured, and human-friendly configuration format.  

[yini-lang.org](https://yini-lang.org) · [YINI Project on GitHub](https://github.com/YINI-lang)  
