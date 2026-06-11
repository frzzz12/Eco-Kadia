import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Klasifikasi from './pages/Klasifikasi';
import Setoran from './pages/Setoran';
import Peta from './pages/Peta';
import Riwayat from './pages/Riwayat';
import Reward from './pages/Reward';
import Marketplace from './pages/Marketplace';
import Forum from './pages/Forum';
import Leaderboard from './pages/Leaderboard';
import Edukasi from './pages/Edukasi';
import EdukasiDetail from './pages/EdukasiDetail';
import Profil from './pages/Profil';
import Lapor from './pages/Lapor';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminRewards from './pages/admin/AdminRewards';
import AdminReports from './pages/admin/AdminReports';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminLocations from './pages/admin/AdminLocations';
import AdminDeposits from './pages/admin/AdminDeposits';
import AdminMarketplace from './pages/admin/AdminMarketplace';
import AdminArticles from './pages/admin/AdminArticles';
import AdminCategories from './pages/admin/AdminCategories';

import PetugasDashboard from './pages/petugas/PetugasDashboard';
import MitraDashboard from './pages/mitra/MitraDashboard';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/klasifikasi" element={<ProtectedRoute><Klasifikasi /></ProtectedRoute>} />
          <Route path="/setoran" element={<ProtectedRoute><Setoran /></ProtectedRoute>} />
          <Route path="/peta" element={<ProtectedRoute><Peta /></ProtectedRoute>} />
          <Route path="/riwayat" element={<ProtectedRoute><Riwayat /></ProtectedRoute>} />
          <Route path="/reward" element={<ProtectedRoute><Reward /></ProtectedRoute>} />
          <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
          <Route path="/forum" element={<ProtectedRoute><Forum /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
          <Route path="/edukasi" element={<ProtectedRoute><Edukasi /></ProtectedRoute>} />
          <Route path="/edukasi/:id" element={<ProtectedRoute><EdukasiDetail /></ProtectedRoute>} />
          <Route path="/lapor" element={<ProtectedRoute><Lapor /></ProtectedRoute>} />
          <Route path="/profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute requireAdmin={true}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/deposits" element={<ProtectedRoute requireAdmin={true}><AdminDeposits /></ProtectedRoute>} />
          <Route path="/admin/marketplace" element={<ProtectedRoute requireAdmin={true}><AdminMarketplace /></ProtectedRoute>} />
          <Route path="/admin/rewards" element={<ProtectedRoute requireAdmin={true}><AdminRewards /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute requireAdmin={true}><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/complaints" element={<ProtectedRoute requireAdmin={true}><AdminComplaints /></ProtectedRoute>} />
          <Route path="/admin/articles" element={<ProtectedRoute requireAdmin={true}><AdminArticles /></ProtectedRoute>} />
          <Route path="/admin/categories" element={<ProtectedRoute requireAdmin={true}><AdminCategories /></ProtectedRoute>} />
          <Route path="/admin/locations" element={<ProtectedRoute requireAdmin={true}><AdminLocations /></ProtectedRoute>} />

          {/* Role-Specific Dashboards */}
          <Route path="/petugas" element={<ProtectedRoute allowedRoles={['petugas']}><PetugasDashboard /></ProtectedRoute>} />
          <Route path="/mitra" element={<ProtectedRoute allowedRoles={['mitra']}><MitraDashboard /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
