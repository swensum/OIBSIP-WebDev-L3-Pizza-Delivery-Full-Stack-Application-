import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'

await connectDB()

const user = await User.create({ name: 'Test User', email: 'Test@Example.com', password: 'Pass1234' })
console.log('Created:', user.toJSON())

const found = await User.findOne({ email: 'test@example.com' }).select('+password')
console.log('Password stored as hash:', found.password.startsWith('$2'))
console.log('Correct password matches:', await found.comparePassword('Pass1234'))
console.log('Wrong password matches:', await found.comparePassword('nope'))

await User.deleteOne({ _id: user._id })
await mongoose.connection.close()