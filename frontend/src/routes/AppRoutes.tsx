import { Route, Routes } from 'react-router-dom'
import AdminDashboardPage from '../pages/AdminDashboardPage'
import AdminUsersPage from '../pages/AdminUsersPage'
import AdminLoansPage from '../pages/AdminLoansPage'
import AdminTransactionsPage from '../pages/AdminTransactionsPage'
import AdminSupportPage from '../pages/AdminSupportPage'
import AdminCardsPage from '../pages/AdminCardsPage'
import AboutPage from '../pages/AboutPage'
import CreditCardPage from '../pages/CreditCardPage'
import DashboardPage from '../pages/DashboardPage'
import HelpPage from '../pages/HelpPage'
import LandingPage from '../pages/LandingPage'
import LoginPage from '../pages/LoginPage'
import NotificationsPage from '../pages/NotificationsPage'
import NotFoundPage from '../pages/NotFoundPage'
import OTPVerificationPage from '../pages/OTPVerificationPage'
import ProfilePage from '../pages/ProfilePage'
import RegisterPage from '../pages/RegisterPage'
import SecurityPage from '../pages/SecurityPage'
import TransactionHistoryPage from '../pages/TransactionHistoryPage'
import LoanPage from '../pages/LoanPage'
import TwoFactorPage from '../pages/TwoFactorPage'
import ProtectedRoute from '../layouts/ProtectedRoute'
import AdminRoute from '../layouts/AdminRoute'

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/otp" element={<OTPVerificationPage />} />
      <Route path="/2fa" element={<TwoFactorPage />} />

      {/* Customer protected routes */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/transactions" element={<ProtectedRoute><TransactionHistoryPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/loan" element={<ProtectedRoute><LoanPage /></ProtectedRoute>} />
      <Route path="/cards" element={<ProtectedRoute><CreditCardPage /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
      <Route path="/help" element={<ProtectedRoute><HelpPage /></ProtectedRoute>} />
      <Route path="/security" element={<ProtectedRoute><SecurityPage /></ProtectedRoute>} />
      <Route path="/about" element={<ProtectedRoute><AboutPage /></ProtectedRoute>} />

      {/* Admin protected routes */}
      <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
      <Route path="/admin/cards" element={<AdminRoute><AdminCardsPage /></AdminRoute>} />
      <Route path="/admin/loans" element={<AdminRoute><AdminLoansPage /></AdminRoute>} />
      <Route path="/admin/transactions" element={<AdminRoute><AdminTransactionsPage /></AdminRoute>} />
      <Route path="/admin/support" element={<AdminRoute><AdminSupportPage /></AdminRoute>} />
      <Route path="/admin/settings" element={<AdminRoute><SecurityPage /></AdminRoute>} />
      <Route path="/admin/security" element={<AdminRoute><SecurityPage /></AdminRoute>} />

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRoutes
