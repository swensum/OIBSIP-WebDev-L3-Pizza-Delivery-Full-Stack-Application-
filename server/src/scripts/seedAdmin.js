import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'

if (!env.admin.email || !env.admin.password) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first')
  process.exit(1)
}

await connectDB()

const email = env.admin.email.trim().toLowerCase()
let admin = await User.findOne({ email })

if (admin) {
  admin.name = env.admin.name
  admin.password = env.admin.password // re-hashed on save
  admin.role = 'admin'
  admin.isVerified = true
  await admin.save()
  console.log(`Admin updated: ${email}`)
} else {
  await User.create({ name: env.admin.name, email, password: env.admin.password, role: 'admin', isVerified: true })
  console.log(`Admin created: ${email}`)
}

await mongoose.connection.close()