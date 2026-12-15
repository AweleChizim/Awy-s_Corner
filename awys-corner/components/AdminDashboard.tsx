'use client'
import { useEffect, useState } from 'react'

type Stats = {
  week: { views: number; likes: number; comments: number; subscribers: number }
  total: { views: number; likes: number; comments: number; subscribers: number }
  recent: any[]
  errors: string[]
}

export default function AdminDashboard() {
  const [password, setPassword] = useState('')
  const [logged, setLogged] = useState(false)
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const r = await fetch('/api/admin/stats')
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setStats(d)
      setLogged(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(async r => {
        if (!r.ok) return
        const d = await r.json()
        setStats(d)
        setLogged(true)
      })
      .catch(() => {})
  }, [])

  async function login(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const r = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setPassword('')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign in.')
      setLoading(false)
    }
  }

  async function moderate(id: string, visible: boolean) {
    const r = await fetch('/api/admin/comments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_visible: visible })
    })
    if (r.ok) await load()
    else setError('Could not update comment.')
  }

  async function remove(id: string) {
    if (!confirm('Permanently delete this comment?')) return
    const r = await fetch('/api/admin/comments', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
    if (r.ok) await load()
    else setError('Could not delete comment.')
  }

  async function logout() {
    await fetch('/api/admin/session', { method: 'DELETE' })
    setLogged(false)
    setStats(null)
  }

  if (!logged) {
    return (
      <div className="paper-card mx-auto mt-16 max-w-md rounded-3xl p-8">
        <p className="eyebrow">Private area</p>
        <h1 className="display-title mt-3 text-4xl">
          Welcome back, Awele.
        </h1>
        <p className="mt-3 text-sm text-awy-espresso/65">
          This space is for you alone. Sign in to view your publication dashboard.
        </p>
        <form onSubmit={login} className="mt-7 space-y-4">
          <input
            className="field"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Admin password"
          />
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Checking…' : 'Enter dashboard'}
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-800">
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="site-shell py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your private space</p>
          <h1 className="display-title mt-2 text-5xl">The corner office.</h1>
          <p className="mt-3 text-sm text-awy-espresso/65">
            A snapshot of how your writing is finding its readers.
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/studio" className="btn-outline">
            Write an article ↗
          </a>
          <button onClick={logout} className="btn-outline">
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-5 text-sm text-red-800">{error}</p>
      )}

      {stats?.errors?.length ? (
        <p className="mt-5 text-sm text-red-800">
          Some analytics tables could not be read. Apply the supplied Supabase migration and check your environment variables.
        </p>
      ) : null}

      <section className="mt-10">
        <p className="eyebrow mb-4">The last 7 days</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Views', stats?.week.views],
            ['Likes', stats?.week.likes],
            ['Comments', stats?.week.comments],
            ['New subscribers', stats?.week.subscribers]
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="paper-card rounded-2xl p-6"
            >
              <p className="eyebrow">{label}</p>
              <p className="mt-3 font-tanpearl text-4xl">
                {value ?? '—'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <p className="eyebrow mb-4">All-time totals</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Views', stats?.total.views],
            ['Likes', stats?.total.likes],
            ['Comments', stats?.total.comments],
            ['Subscribers', stats?.total.subscribers]
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="rounded-2xl border border-awy-espresso/15 p-5"
            >
              <p className="text-sm text-awy-espresso/60">{label}</p>
              <p className="mt-2 font-tanpearl text-3xl">
                {value ?? '—'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="eyebrow">Community</p>
            <h2 className="mt-2 font-tanpearl text-3xl">
              Recent comments
            </h2>
          </div>
          <button onClick={load} className="btn-outline">
            Refresh
          </button>
        </div>
        <div className="space-y-3">
          {stats?.recent.map(c => (
            <article key={c.id} className="paper-card rounded-xl p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {c.author || 'Reader'}{' '}
                    <span className="font-normal text-awy-espresso/50">
                      · {c.article_slug}
                    </span>
                  </p>
                  <p className="mt-2 text-sm leading-6">{c.body}</p>
                  <p className="mt-2 eyebrow">
                    {new Date(c.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => moderate(c.id, !c.is_visible)}
                    className="btn-outline"
                  >
                    {c.is_visible ? 'Hide' : 'Show'}
                  </button>
                  <button
                    onClick={() => remove(c.id)}
                    className="btn-outline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
          {!stats?.recent.length && (
            <p className="text-sm text-awy-espresso/60">
              No comments have arrived yet.
            </p>
          )}
        </div>
      </section>

      <p className="mt-12 text-xs text-awy-espresso/55">
        Article content and publishing are managed in Sanity Studio. The dashboard reports reader engagement and moderation activity.
      </p>
    </div>
  )
}
