import type { APIRoute } from 'astro'
import { getBlogHighlights } from '../../lib/blog-highlights'

export const GET: APIRoute = async () => {
    return new Response(JSON.stringify(await getBlogHighlights()), {
        headers: { 'Content-Type': 'application/json' },
    })
}
