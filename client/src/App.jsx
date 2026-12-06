import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import Landing from './pages/Landing.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Checkout from './pages/Checkout.jsx'
export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<ComingSoon title="Sign in" phase="Phase 2 (Auth)" />} />
        <Route path="/register" element={<ComingSoon title="Create account" phase="Phase 2 (Auth)" />} />
        <Route path="/menu" element={<Navigate to="/app" replace />} />
        <Route path="/build" element={<Navigate to="/app/build" replace />} />
        <Route path="/orders" element={<Navigate to="/app/orders" replace />} />
      </Route>

      {/* Logged-in app: sidebar + top bar. Login protection is added in Phase 2. */}
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="build" element={<ComingSoon title="Build your own pizza" phase="Phase 3" />} />
        <Route path="orders" element={<ComingSoon title="My orders" phase="Phase 4 and 5" />} />
        <Route path="profile" element={<ComingSoon title="Profile" phase="Phase 2" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}