import { useEffect, useState } from 'react'
import type {
    BlogHighlightVariant,
    BlogPostSummary,
} from '../../lib/blog-highlight-types'

interface Props {
    variant: BlogHighlightVariant
    initialPosts: BlogPostSummary[]
}

function isPostSummary(value: unknown): value is BlogPostSummary {
    if (typeof value !== 'object' || value === null) return false

    const post = value as Record<string, unknown>
    return (
        typeof post.title === 'string' &&
        post.title.trim().length > 0 &&
        typeof post.description === 'string' &&
        post.description.trim().length > 0 &&
        typeof post.pubDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(post.pubDate) &&
        typeof post.dateLabel === 'string' &&
        post.dateLabel.trim().length > 0 &&
        typeof post.category === 'string' &&
        post.category.trim().length > 0 &&
        typeof post.href === 'string' &&
        /^\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(post.href)
    )
}

export default function BlogPostHighlights({ variant, initialPosts }: Props) {
    const [posts, setPosts] = useState(initialPosts)
    const isLatest = variant === 'latest'
    const headingId = `blog-${variant}-heading`

    useEffect(() => {
        const controller = new AbortController()

        async function refreshPosts() {
            try {
                const response = await fetch('/blog/highlights.json', {
                    signal: controller.signal,
                    cache: 'no-cache',
                })
                if (!response.ok) return

                const data: unknown = await response.json()
                if (typeof data !== 'object' || data === null) return

                const selection = (data as Record<string, unknown>)[variant]
                if (
                    !Array.isArray(selection) ||
                    !selection.every(isPostSummary) ||
                    controller.signal.aborted
                ) {
                    return
                }

                setPosts(selection.slice(0, variant === 'latest' ? 3 : 2))
            } catch {
                // Keep the prerendered articles when the feed is unavailable.
            }
        }

        void refreshPosts()
        return () => controller.abort()
    }, [variant])

    if (posts.length === 0) return null

    return (
        <section aria-labelledby={headingId} className="my-12">
            <h2 id={headingId}>
                {isLatest
                    ? 'Latest from the YINI Blog'
                    : '📖 Explore YINI further'}
            </h2>
            <p>
                {isLatest
                    ? 'Project updates, development insights, articles, and more from the YINI ecosystem.'
                    : 'Interested in the ideas, history, and development behind YINI?'}
            </p>
            <ul
                className={
                    isLatest
                        ? 'not-prose my-6 grid list-none gap-6 p-0 lg:grid-cols-3'
                        : 'not-prose my-6 list-none space-y-6 p-0'
                }
            >
                {posts.map((post) => (
                    <li
                        key={post.href}
                        className={
                            isLatest
                                ? 'flex min-w-0 flex-col rounded-lg border border-slate-200 p-5 dark:border-slate-700'
                                : 'min-w-0'
                        }
                    >
                        <p className="m-0 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            <time dateTime={post.pubDate}>
                                {post.dateLabel}
                            </time>
                            {' · '}
                            {post.category}
                        </p>
                        <h3 className="mt-2 mb-3 text-lg leading-snug font-semibold wrap-break-word">
                            <a href={post.href}>{post.title}</a>
                        </h3>
                        <p className="mt-0 mb-4 text-base leading-relaxed">
                            {post.description}
                        </p>
                        {isLatest && (
                            <a
                                href={post.href}
                                className="mt-auto text-sm font-medium"
                            >
                                Read article <span aria-hidden="true">→</span>
                                <span className="sr-only">: {post.title}</span>
                            </a>
                        )}
                    </li>
                ))}
            </ul>
            <p>
                <a href="/blog/">
                    View all blog posts <span aria-hidden="true">→</span>
                </a>
            </p>
        </section>
    )
}
