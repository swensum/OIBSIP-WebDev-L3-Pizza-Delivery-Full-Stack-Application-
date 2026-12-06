import { useMemo } from 'react'
import { computeTotals, TAX_PERCENT, useCartStore } from '../store/cartStore.js'

function Row({ label, value, strong }) {
  return (
    <div className={`flex justify-between ${strong ? 'text-lg font-bold' : 'text-sm text-muted'}`}>
      <span>{label}</span>
      <span className={strong ? '' : 'text-ink'}>{value}</span>
    </div>
  )
}

export default function PriceBreakdown() {
  const items = useCartStore((s) => s.items)
  const mode = useCartStore((s) => s.mode)
  const t = useMemo(() => computeTotals(items, mode), [items, mode])

  return (
    <div className="space-y-2">
      <Row label="Subtotal" value={`₹${t.subtotal}`} />
      <Row label={`Tax (${TAX_PERCENT}%)`} value={`₹${t.tax}`} />
      <Row label={mode === 'delivery' ? 'Delivery fee' : 'Pickup'} value={t.delivery ? `₹${t.delivery}` : 'Free'} />
      {t.discount > 0 && <Row label="Discount" value={`−₹${t.discount}`} />}
      <div className="my-3 border-t border-dashed border-line" />
      <Row label="Total" value={`₹${t.total}`} strong />
    </div>
  )
}