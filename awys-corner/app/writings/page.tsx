import { client } from '@/sanity/lib/client'
import Link from 'next/link'
export const revalidate = 60

export default async function Writings() {
  const posts = await client.fetch(`*[_type == "post" && defined(slug.current)] | order(publishedAt desc){_id,title,slug,publishedAt,"imageUrl":mainImage.asset->url,"excerpt":coalesce(excerpt,pt::text(body)[0...190])}`)

  return (
    <section className="site-shell py-16 sm:py-20">
      <header className="mx-auto mb-14 max-w-2xl text-center">
        <p className="eyebrow mb-4">The journal</p>
        <h1 className="display-title text-5xl sm:text-6xl">
          All my writings.
        </h1>
        <p className="mx-auto mt-5 max-w-lg leading-7 text-awy-espresso/70">
          Thoughts, stories and little pieces of life. Take your time; there's no rush here.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="paper-card rounded-2xl p-10 text-center">
          No articles just yet. Check back soon.
        </p>
      ) : (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post: any) => (
            <Link
              key={post._id}
              href={`/writings/${post.slug.current}`}
              className="group"
            >
              <article className="paper-card h-full overflow-hidden rounded-2xl">
                <div className="aspect-[4/3] overflow-hidden bg-awy-sand">
                  {post.imageUrl ? (
                    <img
                      src={post.imageUrl}
                      alt=""
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-tanpearl text-2xl">
                      Awy's Corner
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <p className="eyebrow">
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString('en', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })
                      : 'A note from Awy'}
                  </p>
                  <h2 className="mt-3 font-tanpearl text-2xl leading-snug group-hover:text-awy-caramel">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-awy-espresso/65">
                      {post.excerpt}
                    </p>
                  )}
                  <p className="mt-5 text-xs font-semibold uppercase tracking-widest">
                    Read article ↗
                  </p>
                </div>
              </article>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
