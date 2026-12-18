import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Sparkles, Lock, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiFetch } from '../utils/api.js';

function GoogleGlyph() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.84z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.27V6.62H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.01-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.26 6.62l4.01 3.11c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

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
          <p className="font-bold text-[#C8A96A] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified Member Benefits
          </p>
          <p>• Permanent encrypted account backed by Firebase &amp; Firestore</p>
          <p>• Instant sync across Shopping Bag, Wishlist &amp; Order Tracking</p>
          <p>• Earn Insider Rewards points on every ₹3,000–₹10,000 curation</p>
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
  const { signIn, signInWithGoogle, firebaseEnabled } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await signIn({ email: email.trim(), password });
      notify(`Welcome back, ${user.full_name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const user = await signInWithGoogle();
      notify(`Signed in with Google as ${user.full_name.split(' ')[0]}`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      title="Sign In"
      subtitle="Authenticate securely to access your permanent wishlist, bag, and orders."
    >
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={googleLoading}
        className="w-full py-3 px-4 rounded-xl border border-black/15 dark:border-white/15 surface-muted text-xs font-bold flex items-center justify-center gap-2.5 hover:border-[#C8A96A] transition-colors"
      >
        <GoogleGlyph />
        <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
      </button>

      {!firebaseEnabled && (
        <p className="text-[11px] opacity-65 text-center leading-relaxed">
          Google Sign-In activates once <code className="font-mono">VITE_FIREBASE_*</code> keys are added in <code className="font-mono">client/.env</code>.
        </p>
      )}

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-black/10 dark:border-white/10" />
        <span className="flex-shrink mx-3 text-[10px] uppercase tracking-widest opacity-55">Or sign in with email</span>
        <div className="flex-grow border-t border-black/10 dark:border-white/10" />
      </div>

      <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider opacity-75">Email Address</label>
          <input
            type="email"
            name="veloura_login_email"
            autoComplete="off"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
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
              name="veloura_login_secret"
              autoComplete="new-password"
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

        {error && <p className="text-xs text-[#E24E3B] font-medium leading-relaxed">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
        >
          {submitting ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-xs text-center opacity-75">
        New to VÉLOURA?{' '}
        <Link to="/signup" className="font-bold text-[#C8A96A] hover:underline">
          Create a Permanent Account
        </Link>
      </p>
    </AuthShell>
  );
}

export function SignUpPage() {
  const { signUp, signInWithGoogle } = useAuth();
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
  const [googleLoading, setGoogleLoading] = useState(false);

  const strength = password.length >= 10 ? 3 : password.length >= 6 ? 2 : password.length > 0 ? 1 : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signUp({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim(), password, stylePreference });
      notify('Permanent account created! 250 Insider Points added.');
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const user = await signInWithGoogle();
      notify(`Welcome, ${user.full_name.split(' ')[0]}!`);
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Register permanently for Firebase-backed order history, wishlist sync, and Insider rewards."
    >
      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={googleLoading}
        className="w-full py-3 px-4 rounded-xl border border-black/15 dark:border-white/15 surface-muted text-xs font-bold flex items-center justify-center gap-2.5 hover:border-[#C8A96A] transition-colors"
      >
        <GoogleGlyph />
        <span>{googleLoading ? 'Connecting to Google...' : 'Sign Up with Google'}</span>
      </button>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-black/10 dark:border-white/10" />
        <span className="flex-shrink mx-3 text-[10px] uppercase tracking-widest opacity-55">Or register with email</span>
        <div className="flex-grow border-t border-black/10 dark:border-white/10" />
      </div>

      <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase tracking-wider opacity-75">Full Name</label>
          <input
            type="text"
            name="veloura_signup_name"
            autoComplete="off"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-4 py-2.5 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider opacity-75">Email</label>
            <input
              type="email"
              name="veloura_signup_email"
              autoComplete="off"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full px-4 py-2.5 rounded-xl surface-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider opacity-75">Phone</label>
            <input
              type="tel"
              name="veloura_signup_phone"
              autoComplete="off"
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
              name="veloura_signup_secret"
              autoComplete="new-password"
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

        {error && <p className="text-xs text-[#E24E3B] font-medium leading-relaxed">{error}</p>}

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
  const { sendPasswordReset, firebaseEnabled } = useAuth();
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
      if (firebaseEnabled) {
        const data = await sendPasswordReset(email.trim());
        setMessage(data.message);
        setDone(true);
        return;
      }

      const data = await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(verified ? { email: email.trim(), newPassword } : { email: email.trim() })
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
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider opacity-75">Registered Email</label>
            <input
              type="email"
              required
              autoComplete="off"
              disabled={verified}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full px-4 py-3 rounded-xl surface-muted text-sm"
            />
          </div>

          {verified && (
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider opacity-75">New Password</label>
              <input
                type="password"
                autoComplete="new-password"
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
