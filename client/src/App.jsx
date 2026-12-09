import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import Landing from './pages/Landing.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Checkout from './pages/Checkout.jsx'
import Builder from './pages/Builder.jsx'
import Orders from './pages/Orders.jsx'
import AuthLayout from './layouts/AuthLayout.jsx'
import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'
import VerifyEmail from './pages/auth/VerifyEmail.jsx'
import ForgotPassword from './pages/auth/ForgotPassword.jsx'
import ResetPassword from './pages/auth/ResetPassword.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
       
        <Route path="/menu" element={<Navigate to="/app" replace />} />
        <Route path="/build" element={<Navigate to="/app/build" replace />} />
        <Route path="/orders" element={<Navigate to="/app/orders" replace />} />
      </Route>
{/* Auth screens: split layout, no navbar */}
<Route element={<AuthLayout />}>
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/verify-email" element={<VerifyEmail />} />
  <Route path="/forgot-password" element={<ForgotPassword />} />
  <Route path="/reset-password/:token" element={<ResetPassword />} />
  <Route path="/admin/login" element={<AdminLogin />} />
</Route>
      {/* Logged-in app: sidebar + top bar. Login protection is added in Phase 2. */}
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="checkout" element={<Checkout />} />
       <Route path="build" element={<Builder />} />
        <Route path="orders" element={<Orders />} />
        <Route path="profile" element={<ComingSoon title="Profile" phase="Phase 2" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}