export const blogCategoryIds = [
    'start-learning',
    'understanding-yini',
    'engineering',
    'project-updates',
] as const

export const blogCategoryLabels: Record<
    (typeof blogCategoryIds)[number],
    string
> = {
    'start-learning': 'Start Learning YINI',
    'understanding-yini': 'Understanding YINI',
    engineering: 'Engineering & Internals',
    'project-updates': 'Project Updates',
}
