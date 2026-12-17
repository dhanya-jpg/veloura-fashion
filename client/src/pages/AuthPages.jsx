import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Sparkles, Lock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiFetch } from '../utils/api.js';

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-[82vh] grid lg:grid-cols-12">
      {/* Left Editorial Campaign Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#0D0D10] text-white p-10 flex-col justify-between overflow-hidden">
        <img
          src="/images/luxe-bag.jpg"
          alt="VÉLOURA Atelier"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D10] via-[#0D0D10]/55 to-[#0D0D10]/70" />

        <div className="relative z-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#C8A96A]">
            <Sparkles className="w-3.5 h-3.5" /> VÉLOURA Atelier
          </span>
          <h2 className="editorial-title text-4xl font-semibold leading-tight">
            Where Architectural Luxury Meets Timeless Craft.
          </h2>
        </div>

        <div className="relative z-10 rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 p-5 text-xs text-white/85 space-y-1.5">
          <p className="font-bold text-[#C8A96A] uppercase tracking-wider text-[11px]">Insider Benefits</p>
          <p>• Instant sync across Bag, Wishlist &amp; Live Order Tracking</p>
          <p>• Earn Insider Rewards points on every curation</p>
          <p>• Early access to private seasonal drops &amp; handloom releases</p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md surface-card rounded-3xl p-7 sm:p-9 shadow-atelier space-y-6">
          <div className="space-y-1.5">
            <h1 className="editorial-title text-3xl sm:text-4xl font-semibold">{title}</h1>
            <p className="text-xs opacity-70">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function SignInPage() {
  const { signIn } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await signIn({ email, password });
      notify(`Welcome back, ${user.full_name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@veloura.in');
    setPassword('Veloura@2026');
  };

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in to access your saved wishlist, bag, and real-time order tracking."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider opacity-75">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@veloura.in"
            className="w-full px-4 py-3 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider opacity-75">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-[#C8A96A] hover:underline">
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-3 pr-11 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
              aria-label="Toggle password visibility"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {error && <p className="text-xs text-[#E24E3B] font-medium">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
        >
          {submitting ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="p-3.5 rounded-2xl surface-muted flex items-center justify-between gap-2 text-xs">
        <div>
          <p className="font-bold">Try Instant Demo Member</p>
          <p className="opacity-65 text-[11px]">demo@veloura.in • Pre-loaded orders &amp; points</p>
        </div>
        <button
          type="button"
          onClick={fillDemo}
          className="px-3 py-1.5 rounded-lg border border-[#C8A96A] text-[#C8A96A] font-bold hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
        >
          Auto-Fill
        </button>
      </div>

      <p className="text-xs text-center opacity-75">
        New to VÉLOURA?{' '}
        <Link to="/signup" className="font-bold text-[#C8A96A] hover:underline">
          Create an Account
        </Link>
      </p>
    </AuthShell>
  );
}

export function SignUpPage() {
  const { signUp } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [stylePreference, setStylePreference] = useState('Architectural Luxury');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = password.length >= 10 ? 3 : password.length >= 6 ? 2 : password.length > 0 ? 1 : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signUp({ fullName, email, phone, password, stylePreference });
      notify('Account created! 250 Insider Points added.');
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Join VÉLOURA Insider for 250 welcome points and early runway drop access."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase tracking-wider opacity-75">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ananya Sharma"
            className="w-full px-4 py-2.5 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider opacity-75">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ananya@domain.com"
              className="w-full px-4 py-2.5 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider opacity-75">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98..."
              className="w-full px-4 py-2.5 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold uppercase tracking-wider opacity-75">Style Preference</label>
          <select
            value={stylePreference}
            onChange={(e) => setStylePreference(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
          >
            <option>Architectural Luxury</option>
            <option>Kinetic Streetwear</option>
            <option>Artisan &amp; Handloom</option>
            <option>Modern Minimalist</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider opacity-75">Password</label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-4 py-2.5 pr-11 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60"
              aria-label="Toggle password"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {[1, 2, 3].map((lvl) => (
              <div
                key={lvl}
                className={`h-1 rounded-full ${
                  strength >= lvl
                    ? strength === 3
                      ? 'bg-emerald-500'
                      : strength === 2
                      ? 'bg-[#C8A96A]'
                      : 'bg-[#E24E3B]'
                    : 'bg-black/10 dark:bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {error && <p className="text-xs text-[#E24E3B] font-medium">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
        >
          {submitting ? 'Creating Account...' : 'Create Account'} <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-xs text-center opacity-75">
        Already a member?{' '}
        <Link to="/signin" className="font-bold text-[#C8A96A] hover:underline">
          Sign In
        </Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [verified, setVerified] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(verified ? { email, newPassword } : { email })
      });
      setMessage(data.message);
      if (data.accountFound) setVerified(true);
      if (verified) setDone(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthShell title="Reset Password" subtitle="Verify your registered email to restore account access.">
      {done ? (
        <div className="space-y-4 py-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          <p className="text-sm font-semibold">{message}</p>
          <Link
            to="/signin"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D0D10] text-white text-xs font-bold uppercase tracking-widest"
          >
            Proceed to Sign In <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider opacity-75">Registered Email</label>
            <input
              type="email"
              required
              disabled={verified}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@veloura.in"
              className="w-full px-4 py-3 rounded-xl surface-muted text-sm"
            />
          </div>

          {verified && (
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider opacity-75">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-3 rounded-xl surface-muted text-sm"
              />
            </div>
          )}

          {message && <p className="text-xs text-emerald-600 dark:text-emerald-400">{message}</p>}
          {error && <p className="text-xs text-[#E24E3B]">{error}</p>}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> {verified ? 'Update Password' : 'Verify Email'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
