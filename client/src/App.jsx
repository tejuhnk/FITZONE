import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import MarketingLayout from './layouts/MarketingLayout.jsx';
import CheckoutLayout from './layouts/CheckoutLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import AdminRoute from './components/routing/AdminRoute.jsx';
import GuestOnlyRoute from './components/routing/GuestOnlyRoute.jsx';
import HomePage from './pages/public/HomePage.jsx';
import PlansPage from './pages/public/PlansPage.jsx';
import NotFoundPage from './pages/public/NotFoundPage.jsx';
import PlaceholderPage from './pages/public/PlaceholderPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import CheckoutPage from './pages/checkout/CheckoutPage.jsx';
import MemberOverviewPage from './pages/member/MemberOverviewPage.jsx';
import MemberMembershipPage from './pages/member/MemberMembershipPage.jsx';
import MemberPaymentsPage from './pages/member/MemberPaymentsPage.jsx';
import MemberProfilePage from './pages/member/MemberProfilePage.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import AdminUsersPage from './pages/admin/AdminUsersPage.jsx';
import AdminMembershipsPage from './pages/admin/AdminMembershipsPage.jsx';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage.jsx';
import AdminPlansPage from './pages/admin/AdminPlansPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<GuestOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<CheckoutLayout />}>
              <Route path="/checkout/:planId" element={<CheckoutPage />} />
            </Route>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<MemberOverviewPage />} />
              <Route path="/dashboard/membership" element={<MemberMembershipPage />} />
              <Route path="/dashboard/payments" element={<MemberPaymentsPage />} />
              <Route path="/dashboard/profile" element={<MemberProfilePage />} />
            </Route>
          </Route>

          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/plans" element={<AdminPlansPage />} />
              <Route path="/admin/memberships" element={<AdminMembershipsPage />} />
              <Route path="/admin/payments" element={<AdminPaymentsPage />} />
            </Route>
          </Route>

          <Route element={<MarketingLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/plans" element={<PlansPage />} />

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
