import Link from 'next/link'

export default function About() {
  return (
    <section className="site-shell grid max-w-5xl items-center gap-12 py-16 sm:py-24 md:grid-cols-[.8fr_1.2fr]">
      <div className="paper-card relative mx-auto w-full max-w-sm rounded-[220px_220px_18px_18px] p-3">
        <img
        src="/profile.jpg"
        alt="Awele"
        className="h-[420px] w-full rounded-[220px_220px_12px_12px] object-cover object-center sm:h-[510px]"
        />
        <div className="absolute inset-x-8 bottom-8 bg-awy-light/90 p-5 text-center">
          <p className="eyebrow">The person behind the pages</p>
          <p className="mt-2 font-tanpearl text-3xl">Awele ✨</p>
        </div>
      </div>

      <div>
        <p className="eyebrow mb-4">A little introduction</p>
        <h1 className="display-title text-5xl sm:text-6xl">Hey there.</h1>

        <div className="mt-7 space-y-5 text-lg leading-8 text-awy-espresso/80">
          <p>My name is Awele, and I am a writer.</p>
          <p>
            I designed this website to share my work and create a space for me
            to put my thoughts on pages. I really hope these writings make you{' '}
            <em>FEEL</em>.
          </p>
          <p>
            Welcome to Awy's Corner! Here's to words we can't speak.
          </p>
          <p className="font-tanpearl text-2xl text-awy-mocha">
            Honest. Gentle. Real.
          </p>
          <p>
            If you like my work and would love to see more of it, feel free to
            subscribe — it's free; I promise. Hope you come back soon ✨
          </p>
        </div>

        <Link href="/subscribe" className="btn-primary mt-8">
          Stay a little longer ↗
        </Link>
      </div>
    </section>
  )
}
