
import nodemailer from 'nodemailer'

const user = process.env.SMTP_USER
const password = process.env.SMTP_PASSWORD

if (!user || !password) {
  throw new Error('Gmail SMTP credentials are not configured')
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 465),
  secure: true,
  auth: {
    user,
    pass: password.replace(/\s/g, ''),
  },
})

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) {
  return transporter.sendMail({
    from: `Awy's Corner <${user}>`,
    to,
    subject,
    html,
  })
}
