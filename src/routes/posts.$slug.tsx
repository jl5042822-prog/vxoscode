import { createFileRoute } from '@tanstack/react-router'
import { marked } from 'marked'

import { allPosts } from 'content-collections'

import OptimizedImage from '@/components/optimized-image'

export const Route = createFileRoute('/posts/$slug')({
  loader: async ({ params }) => {
    const post = allPosts.find((post) => post.slug === params.slug)
    if (!post) {
      throw new Error('Post not found')
    }
    return post
  },
  head: ({ loaderData }) => ({
    links: loaderData?.image
      ? [
          {
            rel: 'preload',
            as: 'image',
            href: `/.netlify/images?url=${encodeURIComponent(`/${loaderData.image}`)}&w=800&fm=avif&q=80`,
          },
        ]
      : [],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const post = Route.useLoaderData()

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">{post.title}</h1>
      <p className="text-sm text-gray-500 mb-4">{post.date}</p>
      <p className="mb-8 text-gray-600">{post.summary}</p>
      {post.image && (
        <OptimizedImage
          src={`/${post.image}`}
          alt={post.title}
          priority
          className="rounded-md mb-6 w-full h-auto"
        />
      )}
      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: marked(post.content) }}
      />
    </div>
  )
}
