import { Flame } from 'lucide-react'

export default function FullPageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
      <Flame className="animate-pulse text-tomato" size={40} aria-hidden />
    </div>
  )
}