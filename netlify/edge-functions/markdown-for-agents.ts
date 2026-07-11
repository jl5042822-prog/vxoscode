// netlify/edge-functions/markdown-for-agents.ts
//
// Serves Markdown instead of HTML to AI agents / LLM crawlers, cutting the
// token cost of reading a page by roughly 80% versus parsing raw HTML.
//
// Test the Markdown response:
//   curl -H "Accept: text/markdown" https://your-site.netlify.app/posts/some-slug
//
// Scope: registered in netlify.toml against the blog's content routes
// ("/", "/posts/*", "/category/*"). To add or remove paths, edit the
// [[edge_functions]] entries with function = "markdown-for-agents" in
// netlify.toml — utility/API routes and static assets should stay excluded.
//
// Test locally with `netlify dev` and send the same curl command at
// http://localhost:8888/...
import type { Config, Context } from '@netlify/edge-functions'
import TurndownService from 'https://esm.sh/turndown@7.2.0'

export default async (req: Request, context: Context) => {
  const accept = req.headers.get('accept') ?? ''
  if (!accept.includes('text/markdown')) {
    return
  }

  const response = await context.next()

  try {
    const html = await response.text()

    const turndown = new TurndownService({ headingStyle: 'atx' })
    turndown.remove(['script', 'style', 'nav', 'footer', 'header', 'aside'])

    const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)
    const content = bodyMatch ? bodyMatch[1] : html

    const markdown = turndown.turndown(content)
    const tokenEstimate = Math.ceil(markdown.length / 4)

    return new Response(markdown, {
      status: response.status,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'X-Markdown-Tokens': String(tokenEstimate),
        'Content-Signal': 'ai-train=yes, search=yes, ai-input=yes',
      },
    })
  } catch {
    return response
  }
}

export const config: Config = {
  path: ['/', '/posts/*', '/category/*'],
}
