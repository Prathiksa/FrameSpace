import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-[#c7cbb0]/30 border-t-[#c7cbb0] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && user.role !== 'ADMIN') {
    return (
      <main className="page-shell flex flex-col items-center justify-center text-center">
        <span className="section-kicker">ACCESS RESTRICTED</span>
        <h1 className="text-4xl font-medium mt-3 mb-3">Administrator access only</h1>
        <p className="text-neutral-400 max-w-md">
          Your account does not have permission to view the moderation dashboard.
        </p>
      </main>
    );
  }

  return <>{children}</>;
}
