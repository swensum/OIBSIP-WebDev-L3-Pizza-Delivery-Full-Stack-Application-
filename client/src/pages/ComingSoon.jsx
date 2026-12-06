import { Link } from 'react-router-dom'

// Placeholder for routes built in later phases of the plan.
export default function ComingSoon({ title, phase }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      <p className="mt-3 text-muted">This screen is built in {phase}.</p>
      <Link to="/" className="mt-6 text-gold underline-offset-4 hover:underline">
        Back to home
      </Link>
    </div>
  )
}
