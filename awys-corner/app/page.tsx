import Link from 'next/link'
import { client } from '@/sanity/lib/client'

type Post = {
  _id: string
  title: string
  slug: { current: string }
  imageUrl?: string
  publishedAt?: string
  excerpt?: string
}

export const revalidate = 60

export default async function Home() {
  const posts: Post[] = await client.fetch(`*[_type == "post" && defined(slug.current)] | order(publishedAt desc)[0...4]{_id,title,slug,publishedAt,"imageUrl":mainImage.asset->url,"excerpt":coalesce(excerpt,pt::text(body)[0...190])}`)
  const featured = posts[0]

  return (
    <>
      <section className="site-shell grid min-h-[570px] items-center gap-12 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
        <div className="max-w-xl">
          <p className="eyebrow mb-7">
            A quiet corner on the internet · Est. with love
          </p>
          <h1 className="display-title text-6xl sm:text-7xl lg:text-[5.7rem]">
            Words we <em className="font-seasons font-normal">cannot</em> speak.
          </h1>
          <p className="mt-7 max-w-md text-lg leading-8 text-awy-espresso/75 sm:text-xl">
            A little space for thoughts, feelings, and stories that deserve a page of their own.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/writings" className="btn-primary">
              Step inside <span aria-hidden>↗</span>
            </Link>
            <Link href="/about" className="btn-outline">
              Meet Awele
            </Link>
          </div>
          <p className="mt-12 font-tanpearl text-xl text-awy-mocha">
            Honest. Gentle. Real.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[510px]">
          <div className="absolute -right-3 -top-3 h-full w-full rotate-3 rounded-[230px_230px_18px_18px] border border-awy-caramel/40" />
          <div className="relative overflow-hidden rounded-[230px_230px_18px_18px] bg-awy-sand p-3 shadow-[0_28px_70px_rgba(53,37,29,.12)]">
            <img
              src="/reading.jpg"
              alt="Picture of someone reading a book in a cozy corner"
              className="h-[420px] w-full rounded-[220px_220px_12px_12px] object-cover opacity-80 sm:h-[510px]"
            />
            <div className="absolute inset-x-8 bottom-8 rounded-xl bg-awy-light/90 px-6 py-5 text-center backdrop-blur">
              <p className="eyebrow">A note from Awele</p>
              <p className="mt-2 font-tanpearl text-2xl sm:text-3xl">
                Come as you are.
                <br />
                Stay for a while.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-awy-espresso/10 bg-[#eee4d7]">
        <div className="site-shell flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center">
          <p className="font-tanpearl text-xl">
            Pull up a chair. There's room for your thoughts.
          </p>
          <Link href="/subscribe" className="eyebrow soft-link">
            Get the occasional letter ↗
          </Link>
        </div>
      </section>

      <section className="site-shell py-20 sm:py-24">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3">Fresh from the journal</p>
            <h2 className="display-title text-4xl sm:text-5xl">
              The latest writings
            </h2>
          </div>
          <Link
            href="/writings"
            className="hidden border-b border-awy-espresso/40 pb-1 text-sm sm:block"
          >
            All writings ↗
          </Link>
        </div>

        {!posts.length ? (
          <div className="paper-card rounded-2xl p-10 text-center">
            <p className="font-tanpearl text-2xl">The pages are waiting.</p>
            <p className="mt-2 text-awy-espresso/65">
              New writings will find their way here soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((post, i) => (
              <Link
                key={post._id}
                href={`/writings/${post.slug.current}`}
                className={`group ${
                  i === 0 ? 'sm:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <article className="h-full">
                  <div className="paper-card overflow-hidden rounded-2xl">
                    <div className="aspect-[4/3] overflow-hidden bg-awy-sand">
                      {post.imageUrl ? (
                        <img
                          src={post.imageUrl}
                          alt=""
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-tanpearl text-3xl text-awy-mocha/60">
                          Awy's Corner
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <p className="eyebrow">
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString(
                              'en',
                              { month: 'long', year: 'numeric' }
                            )
                          : 'From the journal'}
                      </p>
                      <h3 className="mt-3 font-tanpearl text-2xl leading-snug group-hover:text-awy-caramel">
                        {post.title}
                      </h3>
                      <p className="mt-4 text-sm text-awy-espresso/65">
                        Read the story <span aria-hidden>↗</span>
                      </p>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="site-shell pb-8">
        <div className="relative overflow-hidden rounded-[28px] bg-awy-espresso px-7 py-12 text-center text-awy-light sm:px-12 sm:py-16">
          <p className="eyebrow !text-awy-sand">A little note, now and then</p>
          <h2 className="display-title mx-auto mt-4 max-w-2xl text-4xl sm:text-5xl">
            Good words are better when they find their way to you.
          </h2>
          <p className="mx-auto mt-5 max-w-lg leading-7 text-awy-light/75">
            Subscribe for a gentle email whenever something new is published. No noise, just new writing.
          </p>
          <Link
            href="/subscribe"
            className="mt-8 inline-flex rounded-full bg-awy-light px-7 py-3 font-tanpearl text-lg text-awy-espresso transition hover:bg-white"
          >
            Stay in the loop ↗
          </Link>
        </div>
      </section>
    </>
  )
}
