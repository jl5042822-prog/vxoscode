# Blog

A blog built with TanStack Start and deployed on Netlify. Posts are authored as Markdown and rendered through
Content Collections.

## Tech stack

- [TanStack Start](https://tanstack.com/start) + TanStack Router
- React 19, Vite 7
- Tailwind CSS 4
- Content Collections for type-safe Markdown posts
- Netlify (hosting, Image CDN, Edge Functions)

## Features

- Post list, category filtering, and per-post pages driven by Markdown frontmatter
- Responsive images served through Netlify's Image CDN (`/.netlify/images`) with `srcset`, lazy loading, and
  `fetchPriority="high"` on the largest-contentful-paint image
- Long-lived caching for static assets and stale-while-revalidate caching for HTML, configured in `netlify.toml`
- A Netlify Edge Function that serves Markdown instead of HTML when a client sends `Accept: text/markdown`,
  cutting the token cost of reading a page for AI agents and crawlers

## Running locally

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:3000`.

To exercise Netlify-specific features (Image CDN, Edge Functions, cache headers) locally, use the Netlify CLI
instead:

```bash
netlify dev
```

Test the Markdown response for AI agents:

```bash
curl -H "Accept: text/markdown" http://localhost:8888/
```

## Adding a post

Add a Markdown file under `content/posts/` with frontmatter matching the schema in `content-collections.ts`
(`title`, `summary`, `categories`, `image`, `date`), then write the post body below the frontmatter.
