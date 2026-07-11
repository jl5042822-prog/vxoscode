# AGENTS.md

This document provides an overview of the project structure for developers and AI agents working on this codebase.

## Project Overview

A blog built with TanStack Start, deployed on Netlify. Posts are authored as Markdown with frontmatter and rendered
through Content Collections.

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Content | Content Collections (type-safe markdown) |
| Language | TypeScript 5.9 |
| Deployment | Netlify |

## Directory Structure

```
├── content/posts/               # Markdown blog posts (frontmatter: title, summary, categories, image, date)
├── content-collections.ts       # Zod schema + transform for posts (derives slug from title)
├── netlify/edge-functions/
│   └── markdown-for-agents.ts   # Serves Markdown instead of HTML when Accept: text/markdown is requested
├── netlify.toml                 # Build config, cache-control headers, dev server settings
├── public/                      # Static assets (favicon, placeholder image)
├── src/
│   ├── components/
│   │   ├── blog-posts.tsx       # Post list/card display
│   │   ├── optimized-image.tsx  # Netlify Image CDN wrapper (responsive srcset, lazy/priority loading)
│   │   └── ui/card.tsx
│   ├── routes/
│   │   ├── __root.tsx           # Root HTML shell/layout
│   │   ├── index.tsx            # Home route: full post list
│   │   ├── category.$category.tsx  # Posts filtered by category
│   │   └── posts.$slug.tsx      # Single post detail
│   ├── router.tsx
│   └── styles.css
└── tsconfig.json
```

## Key Concepts

### File-Based Routing (TanStack Router)

Routes are defined by files in `src/routes/`:
- `__root.tsx` - Root layout wrapping all pages
- `index.tsx` - Route for `/`
- `posts.$slug.tsx` - Route for `/posts/:slug`
- `category.$category.tsx` - Route for `/category/:category`

### Content Collections

Markdown files in `content/posts/` are type-safe blog posts:
- Frontmatter validated against the Zod schema in `content-collections.ts`
- Imported as a typed array: `import { allPosts } from 'content-collections'`
- Each post has: `title`, `summary`, `categories[]`, `slug`, `image`, `date`, `content`

### Images (Netlify Image CDN)

`src/components/optimized-image.tsx` rewrites image `src` to `/.netlify/images?url=...&w=...&fm=avif&q=80`,
generates a `srcset` at 400/800/1200px, and sets explicit `width`/`height` to avoid layout shift. Pass
`priority` for the largest-contentful-paint image on a page (first post image, post hero) — it renders
`fetchPriority="high"` with no `loading` attribute; all other images lazy-load.

### Caching

`netlify.toml` sets long-lived immutable `Cache-Control` on static assets (`/assets/*`, `*.css`, `*.js`,
`*.png`, favicon) and a `Netlify-CDN-Cache-Control: stale-while-revalidate` policy on all pages so the CDN can
serve slightly-stale HTML while revalidating in the background. `Netlify-CDN-Cache-Control` only affects the
Netlify CDN layer — it is stripped before reaching the browser.

### Markdown-for-agents edge function

`netlify/edge-functions/markdown-for-agents.ts` checks for `Accept: text/markdown` on requests to `/`,
`/posts/*`, and `/category/*` (configured via the function's own `config.path`, not `netlify.toml`). When
present, it fetches the rendered HTML, strips non-content elements, converts to Markdown with Turndown, and
returns it with an estimated token count in `X-Markdown-Tokens`. Any other request, or any error during
conversion, falls through to the normal HTML response.

## Configuration Files

| File | Purpose |
|------|---------|
| `vite.config.ts` | Vite plugins: TanStack Start, Netlify, Tailwind, Content Collections |
| `tsconfig.json` | TypeScript config with `@/*` path alias for `src/*` |
| `netlify.toml` | Build command, output directory, dev server settings, cache headers |
| `content-collections.ts` | Zod schema for post frontmatter |
| `styles.css` | Tailwind import + base element styles |

## Development Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
```

## Conventions

### Naming
- Components: PascalCase
- Utilities/hooks: camelCase
- Routes: kebab-case files

### Styling
- Tailwind CSS utility classes throughout

### TypeScript
- Import paths use the `@/` alias for `src/*`
- Zod for runtime validation of content frontmatter
- Type-only imports with the `type` keyword
