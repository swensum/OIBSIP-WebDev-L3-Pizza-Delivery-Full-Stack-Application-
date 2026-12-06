import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingBag, X } from 'lucide-react'
import { useCartStore } from '../store/cartStore.js'
import CartItemRow from './CartItemRow.jsx'
import PriceBreakdown from './PriceBreakdown.jsx'

export default function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen)
  const closeCart = useCartStore((s) => s.closeCart)
  const items = useCartStore((s) => s.items)
  const navigate = useNavigate()

  // Esc closes the drawer
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => e.key === 'Escape' && closeCart()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, closeCart])

  const goCheckout = () => {
    closeCart()
    navigate('/app/checkout')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCart}
        />
      )}

      {isOpen && (
        <motion.aside
          key="panel"
          role="dialog"
          aria-modal="true"
          aria-label="Your cart"
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-surface shadow-2xl"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'tween', duration: 0.25 }}
        >
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-2xl font-bold">Your cart</h2>
            <button
              onClick={closeCart}
              aria-label="Close cart"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-ink"
            >
              <X size={18} />
            </button>
          </header>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <ShoppingBag size={40} className="text-muted" aria-hidden />
              <p className="mt-3 font-semibold">Your cart is empty</p>
              <p className="text-sm text-muted">Add a pizza from the menu to get started.</p>
              <button
                onClick={closeCart}
                className="mt-5 rounded-full bg-tomato px-5 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
              >
                Browse pizzas
              </button>
            </div>
          ) : (
            <>
              <ul className="flex-1 space-y-3 overflow-y-auto p-5">
                {items.map((item) => (
                  <CartItemRow key={item.key} item={item} />
                ))}
              </ul>

              <footer className="border-t border-line p-5">
                <PriceBreakdown />
                <button
                  onClick={goCheckout}
                  className="mt-4 h-12 w-full rounded-full bg-tomato font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-[1.02] active:scale-95"
                >
                  Go to checkout
                </button>
              </footer>
            </>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}