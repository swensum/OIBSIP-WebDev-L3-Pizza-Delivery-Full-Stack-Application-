import cron from 'node-cron'
import { env } from '../config/env.js'
import Ingredient from '../models/Ingredient.js'
import Setting from '../models/Setting.js'
import User from '../models/User.js'
import { sendLowStockEmail } from '../services/email.js'

let running = false // never let two runs overlap

async function getRecipients() {
  const settings = await Setting.get()
  if (settings.alertEmail) return [settings.alertEmail]
  const admins = await User.find({ role: 'admin' }).select('email')
  return admins.map((a) => a.email)
}

// Finds low items we have not reported recently and emails one digest to the admin.
export async function checkLowStock() {
  if (running) return { alerted: 0, skipped: true }
  running = true

  try {
    // 1. Items that were restocked can alert again the next time they drop
    await Ingredient.updateMany(
      { lastAlertAt: { $ne: null }, $expr: { $gte: ['$stock', '$threshold'] } },
      { $unset: { lastAlertAt: 1 } },
    )

    // 2. Low items that have not been reported in the repeat period
    const cutoff = new Date(Date.now() - env.jobs.lowStockRepeatHours * 60 * 60 * 1000)
    const low = await Ingredient.find({
      isActive: true,
      $expr: { $lt: ['$stock', '$threshold'] },
      $or: [{ lastAlertAt: null }, { lastAlertAt: { $lt: cutoff } }],
    }).sort({ type: 1, name: 1 })

    if (low.length === 0) return { alerted: 0 }

    const recipients = await getRecipients()
    if (recipients.length === 0) {
      console.warn('[low-stock] items are low, but there is no admin email to notify')
      return { alerted: 0 }
    }

    await sendLowStockEmail(recipients, low)

    // Only after the email really went out, so a failure is retried on the next run
    await Ingredient.updateMany({ _id: { $in: low.map((i) => i._id) } }, { $set: { lastAlertAt: new Date() } })

    return { alerted: low.length, to: recipients }
  } finally {
    running = false
  }
}

export function startLowStockJob() {
  const expression = env.jobs.lowStockCron
  if (!cron.validate(expression)) {
    console.error(`[low-stock] invalid LOW_STOCK_CRON "${expression}". The job was not started.`)
    return
  }

  cron.schedule(expression, async () => {
    try {
      const result = await checkLowStock()
      if (result.alerted) {
        console.log(`[low-stock] emailed ${result.to.join(', ')} about ${result.alerted} item(s)`)
      }
    } catch (err) {
      console.error('[low-stock] job failed:', err.message)
    }
  })

  console.log(`Low-stock job scheduled: ${expression}`)
}