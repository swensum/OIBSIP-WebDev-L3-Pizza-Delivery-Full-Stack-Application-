import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        © {new Date().getFullYear()} Forno · Fresh from the oven, tracked to your door.
      </footer>
    </div>
  )
}
