import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import SubmitPage from './pages/SubmitPage';
import AboutPage from './pages/AboutPage';
import ConfessionDetailPage from './pages/ConfessionDetailPage';
import LegalPage from './pages/LegalPage';
import AdminLoginPage from './admin/AdminLoginPage';
import AdminLayout from './admin/AdminLayout';
import AdminOverview from './admin/AdminOverview';
import AdminPending from './admin/AdminPending';
import AdminPublished from './admin/AdminPublished';
import AdminReports from './admin/AdminReports';
import AdminComments from './admin/AdminComments';
import AdminAnalytics from './admin/AdminAnalytics';

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/submit" element={<SubmitPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/confessions/:id" element={<ConfessionDetailPage />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
        </Route>

        {/* Admin Auth & Protected Dashboard */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="pending" element={<AdminPending />} />
            <Route path="published" element={<AdminPublished />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="comments" element={<AdminComments />} />
            <Route path="analytics" element={<AdminAnalytics />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
