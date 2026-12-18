import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

let transporter
function getTransporter() {
    if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
        throw new Error('Email is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS in server/.env')
    }
    transporter ??= nodemailer.createTransport({
        host: env.smtp.host,
        port: env.smtp.port,
        auth: { user: env.smtp.user, pass: env.smtp.pass },
    })
    return transporter
}

const escapeHtml = (s = '') =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function sendEmail({ to, subject, html, text }) {
    const mail = { from: env.smtp.from, to, subject, html, text }

    for (let attempt = 1; ; attempt++) {
        try {
            return await getTransporter().sendMail(mail)
        } catch (err) {
            // Mailtrap free plan: "Too many emails per second". Wait a little longer each time, up to 3 tries.
            const rateLimited = err.responseCode === 550 && /too many emails/i.test(err.response || '')
            if (!rateLimited || attempt >= 3) throw err
            await wait(attempt * 3000)
        }
    }
}


// Shared look for every email
function layout({ heading, intro, buttonLabel, url, footnote, content = '' }) {
    return `
  <div style="background:#fff8ee;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#2a211a">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #ecdcc2;border-radius:16px;padding:32px">
      <p style="margin:0 0 20px;font-size:24px;font-weight:bold;color:#e63b2e">🔥 Forno</p>
      <h1 style="margin:0 0 12px;font-size:22px">${heading}</h1>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#5c4d3f">${intro}</p>
      ${content}
      
      
      <p style="margin:0 0 24px">
        <a href="${url}" style="display:inline-block;background:#e63b2e;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:999px">${buttonLabel}</a>
      </p>
      <p style="margin:0 0 8px;font-size:13px;color:#7a6a58">Button not working? Copy this link into your browser:</p>
      <p style="margin:0 0 20px;font-size:13px;word-break:break-all"><a href="${url}" style="color:#b9770e">${url}</a></p>
      <p style="margin:0;font-size:12px;color:#7a6a58">${footnote}</p>
    </div>
  </div>`
}

export function sendVerificationEmail(user, token) {
    const url = `${env.clientUrl}/verify-email/${token}`
    return sendEmail({
        to: user.email,
        subject: 'Verify your Forno account',
        text: `Hi ${user.name}, verify your account here (valid for 24 hours): ${url}`,
        html: layout({
            heading: `Welcome, ${escapeHtml(user.name)}!`,
            intro: 'Thanks for signing up. Please confirm your email address to start ordering pizza.',
            buttonLabel: 'Verify my email',
            url,
            footnote: 'This link is valid for 24 hours. If you did not create an account, you can ignore this email.',
        }),
    })
}

const TYPE_LABEL = { base: 'Pizza base', sauce: 'Sauce', cheese: 'Cheese', veggie: 'Vegetable' }

export function sendLowStockEmail(to, items) {
  const url = `${env.clientUrl}/admin`

  const rows = items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #ecdcc2">
          <strong>${escapeHtml(i.name)}</strong><br>
          <span style="font-size:12px;color:#7a6a58">${TYPE_LABEL[i.type] || i.type}</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #ecdcc2;text-align:center;color:#e63b2e;font-weight:bold">${i.stock}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #ecdcc2;text-align:center">${i.threshold}</td>
      </tr>`,
    )
    .join('')

  const table = `
    <table style="width:100%;border-collapse:collapse;margin:0 0 24px;font-size:14px">
      <tr style="background:#fdf0dc;text-align:left">
        <th style="padding:10px 12px">Item</th>
        <th style="padding:10px 12px;text-align:center">In stock</th>
        <th style="padding:10px 12px;text-align:center">Minimum</th>
      </tr>
      ${rows}
    </table>`

  const plain = items.map((i) => `- ${i.name} (${TYPE_LABEL[i.type] || i.type}): ${i.stock} left, minimum ${i.threshold}`).join('\n')

  return sendEmail({
    to,
    subject: `Low stock alert: ${items.length} item${items.length === 1 ? ' needs' : 's need'} restocking`,
    text: `These items are below their minimum stock:\n${plain}\n\nOpen the admin dashboard: ${url}`,
    html: layout({
      heading: 'Low stock alert',
      intro: `${items.length === 1 ? 'One item has' : `${items.length} items have`} fallen below the minimum stock level. Please restock soon so customers can keep ordering.`,
      content: table,
      buttonLabel: 'Open admin dashboard',
      url,
      footnote: 'You get this email when stock drops below the minimum set for an item. Each item is reported once, then again only after a restock and a new drop (or after the repeat period).',
    }),
  })
}
export function sendPasswordResetEmail(user, token) {
    const url = `${env.clientUrl}/reset-password/${token}`
    return sendEmail({
        to: user.email,
        subject: 'Reset your Forno password',
        text: `Hi ${user.name}, reset your password here (valid for 1 hour): ${url}`,
        html: layout({
            heading: 'Reset your password',
            intro: `Hi ${escapeHtml(user.name)}, we got a request to reset your password. Click the button to choose a new one.`,
            buttonLabel: 'Reset password',
            url,
            footnote: 'This link is valid for 1 hour. If you did not ask for this, you can ignore this email and your password will stay the same.',
        }),
    })
}