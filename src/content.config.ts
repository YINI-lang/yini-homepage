import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { blogCategoryIds } from './lib/blog-categories'

const identifier = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const reservedSlugs = new Set(['category', 'tags', 'archive', 'page'])

const blog = defineCollection({
    loader: glob({
        base: './src/content/blog',
        // Exclude local working drafts before parsing, including in dev mode.
        pattern: '**/!(*.local).md',
        generateId: ({ entry }) => entry,
    }),
    schema: z
        .object({
            title: z.string().trim().min(1),
            description: z.string().trim().min(1),
            slug: identifier.refine((slug) => !reservedSlugs.has(slug), {
                message: 'This slug is reserved for blog navigation.',
            }),
            pubDate: z.iso.date(),
            updatedDate: z.iso.date().optional(),
            author: z.string().trim().min(1).default('YINI Project'),
            category: z.enum(blogCategoryIds),
            tags: z
                .array(identifier)
                .default([])
                .refine((tags) => new Set(tags).size === tags.length, {
                    message: 'Tags must be unique within a post.',
                }),
            featured: z.boolean().default(false),
            draft: z.boolean().default(false),
        })
        .refine(
            (data) => !data.updatedDate || data.updatedDate >= data.pubDate,
            {
                path: ['updatedDate'],
                message:
                    'The updated date must not precede the publication date.',
            },
        ),
})

export const collections = { blog }
