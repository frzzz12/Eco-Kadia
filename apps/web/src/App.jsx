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
import Profil from './pages/Profil';
import Lapor from './pages/Lapor';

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
          <Route path="/lapor" element={<ProtectedRoute><Lapor /></ProtectedRoute>} />
          <Route path="/profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
