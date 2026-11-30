import type { CollectionEntry } from 'astro:content'
import { blogPostPath, formatBlogDate, getPublishedPosts } from './blog'
import { blogCategoryLabels } from './blog-categories'
import type { BlogHighlights, BlogPostSummary } from './blog-highlight-types'

// Keep this list in the order readers should explore the articles.
const exploreArticleSlugs = [
    'from-mini-to-yini-how-a-configuration-format-took-shape',
    'getting-started-with-yini-a-modern-human-friendly-config-format',
]

function summarizePost({ data }: CollectionEntry<'blog'>): BlogPostSummary {
    return {
        title: data.title,
        description: data.description,
        pubDate: data.pubDate,
        dateLabel: formatBlogDate(data.pubDate),
        category:
            blogCategoryLabels[
                data.category as keyof typeof blogCategoryLabels
            ],
        href: blogPostPath(data.slug),
    }
}

export async function getBlogHighlights(): Promise<BlogHighlights> {
    const posts = await getPublishedPosts()
    const explore = exploreArticleSlugs.flatMap((slug) => {
        const post = posts.find(({ data }) => data.slug === slug)
        return post ? [summarizePost(post)] : []
    })

    return {
        latest: posts.slice(0, 3).map(summarizePost),
        explore: explore.slice(0, 2),
    }
}
