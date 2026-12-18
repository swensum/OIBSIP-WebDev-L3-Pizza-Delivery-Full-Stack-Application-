import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import { checkLowStock } from '../jobs/lowStockJob.js'

await connectDB()
const result = await checkLowStock()
console.log(result.alerted ? `Email sent to ${result.to.join(', ')} about ${result.alerted} item(s)` : 'Nothing new to report')
await mongoose.connection.close()