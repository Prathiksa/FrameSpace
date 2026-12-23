import { useState } from 'react';
import {
  Camera,
  ChevronDown,
  LogOut,
  Menu,
  Shield,
  Upload,
  UserRound,
  X,
  FolderHeart,
  Trophy,
  Compass,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#111210]/90 backdrop-blur-md">
      <div className="h-[74px] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
        <Link to="/" className="brand shrink-0">
          <span className="brand-mark">
            <Camera size={16} />
          </span>
          <span>
            framespace<span className="brand-dot">.</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-[13px] text-[#a6a69d]">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'text-[#f3f0e8] font-medium' : 'hover:text-[#f3f0e8] transition')}
          >
            Home
          </NavLink>
          <NavLink
            to="/explore"
            className={({ isActive }) => (isActive ? 'text-[#f3f0e8] font-medium' : 'hover:text-[#f3f0e8] transition')}
          >
            Explore
          </NavLink>
          <NavLink
            to="/challenges"
            className={({ isActive }) => (isActive ? 'text-[#f3f0e8] font-medium' : 'hover:text-[#f3f0e8] transition')}
          >
            Challenges
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                isActive
                  ? 'text-[#c7cbb0] font-medium flex items-center gap-1.5'
                  : 'hover:text-[#c7cbb0] transition flex items-center gap-1.5'
              }
            >
              <Shield size={14} /> Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#c7cbb0] text-[#151611] text-[13px] font-semibold hover:bg-[#e1e3d2] transition"
              >
                <Upload size={14} /> Upload
              </Link>
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-white/15 hover:border-white/30 transition bg-[#171815]"
                  aria-label="Account menu"
                >
                  <Avatar src={user.avatar} name={user.fullName || user.username} size="sm" />
                  <span className="text-[13px] text-[#eeeae2] max-w-[110px] truncate">
                    {user.username}
                  </span>
                  <ChevronDown size={14} className="text-neutral-400" />
                </button>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 rounded-xl border border-white/15 bg-[#181916] shadow-2xl py-1.5 z-20 text-sm">
                      <div className="px-4 py-2.5 border-b border-white/10">
                        <p className="text-[#eeeae2] font-medium truncate">{user.fullName || user.username}</p>
                        <p className="text-xs text-neutral-400 truncate">@{user.username}</p>
                      </div>
                      <Link
                        to={`/profile/${user.username}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-neutral-200 hover:bg-white/5 transition"
                      >
                        <UserRound size={15} /> My Profile
                      </Link>
                      <Link
                        to="/collections"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-neutral-200 hover:bg-white/5 transition"
                      >
                        <FolderHeart size={15} /> My Collections
                      </Link>
                      <Link
                        to="/challenges"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-neutral-200 hover:bg-white/5 transition"
                      >
                        <Trophy size={15} /> Challenges
                      </Link>
                      {user.role === 'ADMIN' && (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-[#c7cbb0] hover:bg-white/5 transition"
                        >
                          <Shield size={15} /> Admin Dashboard
                        </Link>
                      )}
                      <div className="border-t border-white/10 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-red-300 hover:bg-red-500/10 transition text-left"
                      >
                        <LogOut size={15} /> Log out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-[13px] text-[#c5c3ba] hover:text-white px-3 py-2 transition"
              >
                <UserRound size={15} /> Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#c7cbb0] text-[#151611] text-[13px] font-semibold hover:bg-[#e1e3d2] transition"
              >
                Join FrameSpace
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden p-2 text-[#eeeae2]"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#141512] px-5 py-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 py-2.5 text-sm text-[#eeeae2]"
          >
            Home
          </Link>
          <Link
            to="/explore"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 py-2.5 text-sm text-[#eeeae2]"
          >
            <Compass size={16} /> Explore
          </Link>
          <Link
            to="/challenges"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 py-2.5 text-sm text-[#eeeae2]"
          >
            <Trophy size={16} /> Challenges
          </Link>
          {user ? (
            <>
              <Link
                to="/upload"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 py-2.5 text-sm text-[#c7cbb0] font-medium"
              >
                <Upload size={16} /> Upload Photograph
              </Link>
              <Link
                to={`/profile/${user.username}`}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 py-2.5 text-sm text-[#eeeae2]"
              >
                <UserRound size={16} /> Profile (@{user.username})
              </Link>
              <Link
                to="/collections"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 py-2.5 text-sm text-[#eeeae2]"
              >
                <FolderHeart size={16} /> Collections
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 py-2.5 text-sm text-[#c7cbb0]"
                >
                  <Shield size={16} /> Admin Dashboard
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 py-2.5 text-sm text-red-300 text-left border-t border-white/10 mt-2 pt-3"
              >
                <LogOut size={16} /> Log out
              </button>
            </>
          ) : (
            <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-full border border-white/20 text-sm text-[#eeeae2]"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-full bg-[#c7cbb0] text-[#151611] text-sm font-semibold"
              >
                Join FrameSpace
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
