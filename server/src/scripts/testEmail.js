import { sendPasswordResetEmail, sendVerificationEmail } from '../services/email.js'

const which = process.argv[2] || 'verify'
const user = { name: 'Sumit', email: 'test@example.com' }

if (which === 'reset') {
  await sendPasswordResetEmail(user, 'sample-reset-token-456')
  console.log('Reset email sent')
} else {
  await sendVerificationEmail(user, 'sample-verify-token-123')
  console.log('Verification email sent')
}