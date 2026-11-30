export interface BlogPostSummary {
    title: string
    description: string
    pubDate: string
    dateLabel: string
    category: string
    href: string
}

export interface BlogHighlights {
    latest: BlogPostSummary[]
    explore: BlogPostSummary[]
}

export type BlogHighlightVariant = keyof BlogHighlights
