
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createHmac } from 'node:crypto'
import { sendEmail } from '@/lib/mailer'

function unsubscribeToken(email: string) {
  return createHmac(
    'sha256',
    process.env.UNSUBSCRIBE_SECRET || process.env.CRON_SECRET || ''
  )
    .update(email.toLowerCase())
    .digest('hex')
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[char] || char)
  )
}

export async function POST(request: Request) {
  const secret = process.env.SANITY_WEBHOOK_SECRET

  if (
    !secret ||
    request.headers.get('x-awy-webhook-secret') !== secret
  ) {
    return NextResponse.json(
      { error: 'Unauthorised webhook' },
      { status: 401 }
    )
  }

  const body = await request.json()

  if (
    body._type !== 'post' ||
    !body.slug?.current ||
    body._id?.startsWith('drafts.')
  ) {
    return NextResponse.json({ message: 'Ignored' })
  }

  const db = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_KEY!,
    { auth: { persistSession: false } }
  )

  const postId = String(body._id || body.slug.current)

  const { error: dedupeError } = await db
    .from('publication_notifications')
    .insert({ post_id: postId })
    if (dedupeError) {
      console.error('Publication notification registration failed:', dedupeError)
    }

  if (dedupeError) {
    if (dedupeError.code === '23505') {
      return NextResponse.json({
        message: 'This publication notification was already processed.',
      })
    }

    return NextResponse.json(
      { error: 'Could not register notification event' },
      { status: 500 }
    )
  }

  const { data: subscribers, error } = await db
    .from('subscribers')
    .select('email')
    .is('unsubscribed_at', null)

  if (error) {
    await db
      .from('publication_notifications')
      .delete()
      .eq('post_id', postId)

    return NextResponse.json(
      { error: 'Could not retrieve subscribers' },
      { status: 500 }
    )
  }

  const emails = (subscribers || [])
    .map(s => s.email)
    .filter(Boolean)

  if (!emails.length) {
    return NextResponse.json({
      message: 'No active subscribers to notify',
    })
  }

  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://awyscorner.com'

  const articleUrl =
    `${base}/writings/${body.slug.current}`

  const title = escapeHtml(
    String(body.title || 'A new writing')
  )

  const intro = escapeHtml(
    String(
      body.excerpt ||
      'A new piece has found its way to Awy’s Corner.'
    )
  )

  let sent = 0
  let failed = 0

  // Send one at a time to avoid overwhelming Gmail SMTP.
  for (const email of emails) {
    const token = unsubscribeToken(email)

    const unsubscribeUrl =
      `${base}/api/unsubscribe?email=${encodeURIComponent(email)}&token=${token}`

    try {
      await sendEmail({
        to: email,
        subject: `New on Awy’s Corner: ${String(body.title || 'A new writing')}`,
        html: `
          <div style="font-family:Georgia,serif;color:#35251d;max-width:600px;margin:auto;padding:32px">
            <p style="letter-spacing:3px;text-transform:uppercase;font-size:11px">
              A note from Awy
            </p>
            <h1>${title}</h1>
            <p>${intro}</p>
            <p>
              <a href="${articleUrl}" style="display:inline-block;background:#35251d;color:#f5efe6;padding:13px 22px;border-radius:30px;text-decoration:none">
                Read the new writing
              </a>
            </p>
            <p style="font-size:12px;color:#806b5a">
              Thank you for being here. · Awy’s Corner
            </p>
            <p style="font-size:11px;color:#806b5a">
              <a href="${unsubscribeUrl}">Unsubscribe</a>
            </p>
          </div>
        `,
      })

      sent++
    } catch (emailError) {
      console.error(`Failed to email subscriber ${email}:`, emailError)
      failed++
    }
  }

  if (failed) {
    await db
      .from('publication_notifications')
      .delete()
      .eq('post_id', postId)
  }

  return NextResponse.json(
    { sent, failed },
    { status: failed ? 502 : 200 }
  )
}
