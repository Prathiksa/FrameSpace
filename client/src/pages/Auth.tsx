import { useState } from 'react';
import { Camera, Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';

export default function Auth() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { toast } = useToast();
  const isRegister = location.pathname === '/register';
  const redirectTo = (location.state as { from?: string } | null)?.from || '/explore';

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      setSubmitting(true);
      try {
        const user = await register({
          username: username.trim(),
          email: email.trim(),
          fullName: fullName.trim() || undefined,
          password,
          confirmPassword,
        });
        toast(`Welcome to FrameSpace, ${user.username}!`);
        navigate(`/profile/${user.username}`, { replace: true });
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
    } else {
      setSubmitting(true);
      try {
        const user = await login(identifier.trim(), password);
        toast(`Welcome back, ${user.username}!`);
        navigate(redirectTo, { replace: true });
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#111210] text-[#eeeae2]">
      <div
        className="hidden lg:flex relative items-end p-14 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(0deg, #111210 0%, rgba(17,18,16,0.2) 100%), url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85')`,
        }}
      >
        <div className="max-w-lg">
          <span className="section-kicker">A Community Built Around Photography</span>
          <h1 className="text-6xl font-medium leading-[1.03] tracking-[-2.5px] mt-5 mb-4">
            Find your
            <br />
            <em className="font-serif-editorial italic text-[#c7cbb0]">perspective.</em>
          </h1>
          <p className="text-sm text-[#c3c3b8] leading-relaxed">
            Every photographer has a story. Share your best frames, build lasting collections, and connect with thoughtful eyes worldwide.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-12 lg:p-14">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Camera size={16} />
          </span>
          <span>
            framespace<span className="brand-dot">.</span>
          </span>
        </Link>

        <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto my-12 space-y-5">
          <div>
            <span className="section-kicker">
              {isRegister ? 'Join the Community' : 'Welcome Back'}
            </span>
            <h2 className="text-3xl font-medium tracking-[-1px] mt-2">
              {isRegister ? 'Create your account.' : 'Good to see you.'}
            </h2>
            <p className="text-sm text-[#9c9d93] mt-1.5">
              {isRegister
                ? 'Start sharing the way you see the world.'
                : 'Sign in with your email or username.'}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {isRegister ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
                  <span>Username *</span>
                  <input
                    required
                    minLength={3}
                    maxLength={30}
                    pattern="[a-zA-Z0-9_]+"
                    title="Letters, numbers, and underscores only"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="your_handle"
                    className="w-full rounded-lg bg-[#181915] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0]"
                  />
                </label>
                <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
                  <span>Full name</span>
                  <input
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg bg-[#181915] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0]"
                  />
                </label>
              </div>
              <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
                <span>Email address *</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg bg-[#181915] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0]"
                />
              </label>
            </>
          ) : (
            <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
              <span>Email or username *</span>
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or username"
                className="w-full rounded-lg bg-[#181915] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
          )}

          <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
            <span>Password *</span>
            <div className="relative">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? '8+ chars with upper, lower & number' : 'Enter your password'}
                className="w-full rounded-lg bg-[#181915] border border-white/15 px-3.5 py-3 pr-10 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {isRegister && (
            <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
              <span>Confirm password *</span>
              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-lg bg-[#181915] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
          )}

          <button type="submit" disabled={submitting} className="button w-full py-3.5">
            {submitting
              ? isRegister
                ? 'Creating account...'
                : 'Signing in...'
              : isRegister
                ? 'Create account'
                : 'Log in'}
          </button>

          <p className="text-center text-xs text-[#92938a]">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <Link
              to={isRegister ? '/login' : '/register'}
              className="text-[#c7cbb0] hover:underline font-medium"
            >
              {isRegister ? 'Log in' : 'Join FrameSpace'}
            </Link>
          </p>
        </form>

        <span className="text-[11px] text-[#6f7068] text-center">
          © 2026 FrameSpace. Made for visual storytellers.
        </span>
      </div>
    </main>
  );
}
