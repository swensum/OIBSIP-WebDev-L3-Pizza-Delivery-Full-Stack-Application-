import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import AuthLayout from './layouts/AuthLayout.jsx'
import Landing from './pages/Landing.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Builder from './pages/Builder.jsx'
import Checkout from './pages/Checkout.jsx'
import Orders from './pages/Orders.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'
import VerifyEmail from './pages/auth/VerifyEmail.jsx'
import VerifyLink from './pages/auth/VerifyLink.jsx'
import ForgotPassword from './pages/auth/ForgotPassword.jsx'
import ResetPassword from './pages/auth/ResetPassword.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import Profile from './pages/Profile.jsx'
import { GuestOnly, RequireAuth } from './components/RouteGuards.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import AdminMenu from './pages/admin/AdminMenu.jsx'
import Inventory from './pages/admin/Inventory.jsx'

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
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Route>
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/verify-email/:token" element={<VerifyLink />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
      </Route>

      {/* Customer app: needs a signed-in user */}
      <Route element={<RequireAuth role="user" />}>
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="build" element={<Builder />} />
          <Route path="orders" element={<Orders />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Admin area: needs a signed-in admin */}
      <Route element={<RequireAuth role="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="inventory" replace />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="menu" element={<AdminMenu />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}