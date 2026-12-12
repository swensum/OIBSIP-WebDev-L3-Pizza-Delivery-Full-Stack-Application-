// Friendly message from any failed API call.
export function apiMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err.response) return 'Cannot reach the server. Please check your connection.'
  return err.response.data?.message || fallback
}

// Field errors from the server (validation), e.g. { email: 'Enter a valid email address' }
export const apiDetails = (err) => err.response?.data?.details