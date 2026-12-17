import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import Topbar from '../components/Topbar.jsx'
import CartDrawer from '../components/CartDrawer.jsx'
import { useOrderUpdates } from '../lib/useOrderUpdates.js'
export default function DashboardLayout() {
  useOrderUpdates()
  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 p-4 pb-24 md:p-6 md:pb-6">
          <Outlet />
        </main>
      </div>
      <CartDrawer />
    </div>
  )
}