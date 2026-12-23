import { Routes, Route, Link } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import SiteLayout from './layouts/SiteLayout';
import AdminDashboard from './pages/AdminDashboard';
import Auth from './pages/Auth';
import ChallengeDetails from './pages/ChallengeDetails';
import Challenges from './pages/Challenges';
import CollectionDetails from './pages/CollectionDetails';
import Collections from './pages/Collections';
import Explore from './pages/Explore';
import Home from './pages/Home';
import PhotoDetails from './pages/PhotoDetails';
import Profile from './pages/Profile';
import Upload from './pages/Upload';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth />} />
          <Route path="/" element={<SiteLayout><Home /></SiteLayout>} />
          <Route path="/explore" element={<SiteLayout><Explore /></SiteLayout>} />
          <Route path="/photos/:id" element={<SiteLayout><PhotoDetails /></SiteLayout>} />
          <Route path="/profile/:username" element={<SiteLayout><Profile /></SiteLayout>} />
          <Route path="/challenges" element={<SiteLayout><Challenges /></SiteLayout>} />
          <Route path="/challenges/:id" element={<SiteLayout><ChallengeDetails /></SiteLayout>} />
          <Route path="/collections/:id" element={<SiteLayout><CollectionDetails /></SiteLayout>} />
          <Route
            path="/collections"
            element={
              <SiteLayout>
                <ProtectedRoute><Collections /></ProtectedRoute>
              </SiteLayout>
            }
          />
          <Route
            path="/upload"
            element={
              <SiteLayout>
                <ProtectedRoute><Upload /></ProtectedRoute>
              </SiteLayout>
            }
          />
          <Route
            path="/admin"
            element={
              <SiteLayout>
                <ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>
              </SiteLayout>
            }
          />
          <Route
            path="*"
            element={
              <SiteLayout>
                <main className="page-shell text-center space-y-4">
                  <span className="section-kicker">404</span>
                  <h1 className="text-4xl font-medium">Page not found</h1>
                  <Link to="/" className="button-outline">Back home</Link>
                </main>
              </SiteLayout>
            }
          />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
