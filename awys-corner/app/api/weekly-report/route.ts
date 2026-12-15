
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/mailer'

export async function GET(req: Request) {
  const auth = req.headers.get('authorization')

  if (
    !process.env.CRON_SECRET ||
    auth !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const db = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_KEY!,
    { auth: { persistSession: false } }
  )

  const since = new Date(Date.now() - 7 * 86400000).toISOString()

  const [
    views, likes, comments, subs,
    totalViews, totalLikes, totalComments, totalSubs
  ] = await Promise.all([
    db.from('article_views').select('*', { count: 'exact', head: true }).gte('created_at', since),
    db.from('article_likes').select('*', { count: 'exact', head: true }).gte('created_at', since),
    db.from('article_comments').select('*', { count: 'exact', head: true }).gte('created_at', since),
    db.from('subscribers').select('*', { count: 'exact', head: true }).gte('created_at', since),
    db.from('article_views').select('*', { count: 'exact', head: true }),
    db.from('article_likes').select('*', { count: 'exact', head: true }),
    db.from('article_comments').select('*', { count: 'exact', head: true }),
    db.from('subscribers').select('*', { count: 'exact', head: true }),
  ])

  const all = [
    views, likes, comments, subs,
    totalViews, totalLikes, totalComments, totalSubs
  ]

  if (all.some(x => x.error)) {
    return NextResponse.json(
      { error: 'Analytics query failed' },
      { status: 500 }
    )
  }

  const weekly = [
    views.count || 0,
    likes.count || 0,
    comments.count || 0,
    subs.count || 0,
  ]

  const total = [
    totalViews.count || 0,
    totalLikes.count || 0,
    totalComments.count || 0,
    totalSubs.count || 0,
  ]

  const email = process.env.ADMIN_EMAIL

  if (!email) {
    return NextResponse.json(
      { error: 'ADMIN_EMAIL is not configured' },
      { status: 500 }
    )
  }

  const rows = (labels: string[], values: number[]) =>
    labels.map((label, i) =>
      `<tr>
        <td style="padding:12px;border-bottom:1px solid #eee">${label}</td>
        <td style="padding:12px;text-align:right;border-bottom:1px solid #eee"><b>${values[i].toLocaleString()}</b></td>
      </tr>`
    ).join('')

  try {
    await sendEmail({
      to: email,
      subject: 'Your weekly Awy’s Corner report',
      html: `
        <div style="font-family:Georgia,serif;color:#35251d;max-width:600px;margin:auto;padding:28px">
          <p style="letter-spacing:3px;font:11px Arial;text-transform:uppercase">Awy’s Corner · Weekly report</p>
          <h1>Your little corner, this week.</h1>
          <h2>Activity in the last 7 days</h2>
          <table style="width:100%;border-collapse:collapse">
            ${rows(['Views','Likes','Comments','New subscribers'], weekly)}
          </table>
          <h2 style="margin-top:30px">All-time totals</h2>
          <table style="width:100%;border-collapse:collapse">
            ${rows(['Views','Likes','Comments','Subscribers'], total)}
          </table>
          <p style="margin-top:28px;color:#806b5a;font-size:13px">
            Keep writing. The words are finding their people.
          </p>
        </div>
      `,
    })

    return NextResponse.json({ sent: true, weekly, total })
  } catch (error) {
    console.error('Weekly report email failed:', error)

    return NextResponse.json(
      { error: 'Could not send weekly report email' },
      { status: 500 }
    )
  }
}
