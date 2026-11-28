import { getCollection, type CollectionEntry } from 'astro:content'
import { blogCategoryIds, blogCategoryLabels } from './blog-categories'

// Share the publication date across all routes in this build process.
const publicationDate = new Date().toISOString().slice(0, 10)

export function validateBlogSources(posts: CollectionEntry<'blog'>[]) {
    const slugs = new Map<string, string>()
    for (const post of posts) {
        const filename = post.id.split('/').at(-1) ?? ''
        if (
            !/^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(
                filename,
            ) ||
            filename.slice(0, 10) !== post.data.pubDate
        ) {
            throw new Error(
                `Invalid blog filename "${post.id}". Use YYYY-MM-DD-title.md with the publication date.`,
            )
        }
        const previous = slugs.get(post.data.slug)
        if (previous) {
            throw new Error(
                `Duplicate blog slug "${post.data.slug}" in "${previous}" and "${post.id}".`,
            )
        }
        slugs.set(post.data.slug, post.id)
    }
}

export async function getPublishedPosts(today = publicationDate) {
    const posts: CollectionEntry<'blog'>[] = await getCollection('blog')
    validateBlogSources(posts)
    return posts
        .filter(({ data }) => !data.draft && data.pubDate <= today)
        .sort((a, b) => {
            if (a.data.pubDate !== b.data.pubDate) {
                return a.data.pubDate > b.data.pubDate ? -1 : 1
            }
            if (a.data.slug === b.data.slug) return 0
            return a.data.slug < b.data.slug ? -1 : 1
        })
}

export function blogPostPath(slug: string) {
    return `/blog/${slug}/`
}

export function blogCategoryPath(category: string) {
    return `/blog/category/${category}/`
}

export function blogTagPath(tag: string) {
    return `/blog/tags/${tag}/`
}

export function getBlogCategories(posts: CollectionEntry<'blog'>[]) {
    return blogCategoryIds
        .map((id) => ({
            id,
            label: blogCategoryLabels[id],
            count: posts.filter(({ data }) => data.category === id).length,
        }))
        .filter(({ count }) => count > 0)
}

export function getBlogTags(posts: CollectionEntry<'blog'>[]) {
    const counts = new Map<string, number>()
    for (const { data } of posts) {
        for (const tag of data.tags) {
            counts.set(tag, (counts.get(tag) ?? 0) + 1)
        }
    }
    return Array.from(counts, ([id, count]) => ({ id, count })).sort((a, b) =>
        a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
    )
}

export function formatBlogDate(date: string) {
    return new Intl.DateTimeFormat('en', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`))
}
