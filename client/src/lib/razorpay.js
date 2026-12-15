let loading

// Loads Razorpay's checkout script once. Resolves true when ready.
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true)
  loading ??= new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => {
      loading = null // allow another try
      resolve(false)
    }
    document.body.appendChild(script)
  })
  return loading
}