import { Navigate } from 'react-router-dom';
import { useSession } from '../lib/auth-client';

export default function ProtectedRoute({ children, requireAdmin = false, allowedRoles = [] }) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && session.user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(session.user.role)) {
    if (session.user.role === 'admin') return <Navigate to="/admin" replace />;
    if (session.user.role === 'petugas') return <Navigate to="/petugas" replace />;
    if (session.user.role === 'mitra') return <Navigate to="/mitra" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
