# Developers

## Publish a blog article

Create a Markdown file in `src/content/blog/`. Name it
`YYYY-MM-DD-short-title.md`, using the publication date and lowercase words
separated by hyphens. Start by copying the draft example in that folder.

For unfinished working files, use a name ending in `.local.md`, such as
`YYYY-MM-DD-short-title.local.md`. These files are excluded from the blog
collection before parsing or validation, including in subdirectories and
during local development. They can contain incomplete frontmatter without
blocking a build and cannot appear in public listings or article routes.
Remove `.local` from the filename when the article is ready for validation.
Regular `.md` files with `draft: true` are validated but remain unpublished.

Fill in the title, a short description, a slug, a publication date, and a
category. The slug is the last part of the article's address, such as
`/blog/your-article/`. Keep it the same when you change the title or filename.
Each article in the collection needs its own slug, including regular drafts.

Choose one category from `start-learning`, `understanding-yini`, `engineering`,
or `project-updates`. You can add tags using lowercase words separated by
hyphens. Use each tag once. The author defaults to `YINI Project`.

Published articles appear on their category page and on each of their tag
pages. Readers can use the category links above the blog list or open
`/blog/tags/` to find a topic. Only categories and tags with published
articles get their own pages. Drafts and future articles do not affect the
links or counts.

Set `featured: true` to highlight an article on the blog index. If several
published articles have this flag, the newest one is shown. Articles with
the same date are ordered by slug. The featured article also stays in the
regular list. Set the flag to false to remove it from consideration.

The additional draft, `2026-11-28-draft-browsing-the-yini-blog.md`, shows one
category and two tags. You can copy its metadata when writing another article,
then change its slug and dates and keep `draft: true` while working. Set
`featured: true` only when you want the published article to be considered for
the featured slot.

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

## Homepage and landing-page articles

The homepage shows up to three published articles from all categories,
ordered by publication date, newest first, then slug for same-day ties.
Updating an article's `updatedDate` does not move it to the top. Each card
shows its publication date, category, title, description, and article link.

The "What is YINI and Why?" page shows up to two relevant articles before
"Next steps". Maintain their slugs in the desired reading order in
`exploreArticleSlugs` in `src/lib/blog-highlights.ts`. Missing, draft, and
future-dated articles are omitted without substituting unrelated posts.
Either section is hidden when its selection is empty.

Both sections include their articles in the generated HTML, so the links
work without JavaScript. The shared React component also refreshes its
selection from `/blog/highlights.json` when it mounts. Failed requests keep
the initial articles. The JSON contains article summaries only, using the
same publication rules and selections as the pages.

The pages and JSON feed are generated at build time. New articles, scheduled
publication, and changes to either selection require a build and deployment;
the mount refresh reads the latest deployed feed.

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
