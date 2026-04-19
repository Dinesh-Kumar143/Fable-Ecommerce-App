import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, ArrowRight, Shield } from 'lucide-react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

type Mode = 'login' | 'register';

interface FieldProps {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void; 
  placeholder?: string;
  autoComplete?: string;
}

function AuthField({ label, type = 'text', value, onChange, placeholder, autoComplete }: FieldProps) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
        {label}
      </label>
      <div className="relative">
        <input
          type={isPassword && show ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container focus:ring-0 outline-none transition-colors px-4 py-3.5 rounded-xl text-sm font-medium placeholder:text-on-surface-variant/40"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant/50 hover:text-on-surface-variant transition-colors"
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggle = () => {
    setMode((m) => (m === 'login' ? 'register' : 'login'));
    setError('');
    setName(''); setEmail(''); setPassword(''); setConfirm('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      let loggedInUser;
      if (mode === 'login') {
        loggedInUser = await login(email, password);
      } else {
        loggedInUser = await register(name, email, password);
      }
      const redirect = searchParams.get('redirect');
      if (loggedInUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate(redirect ?? '/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary-container relative overflow-hidden flex-col justify-between p-16">
        <div>
          <Logo size="lg" variant="light" />
        </div>
        {/* decorative rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] rounded-full border border-white/5" />
          <div className="absolute w-[420px] h-[420px] rounded-full border border-white/8" />
          <div className="absolute w-[240px] h-[240px] rounded-full border border-white/10" />
          <div className="absolute w-[100px] h-[100px] rounded-full bg-on-tertiary-container/20" />
        </div>
        <div className="relative z-10 space-y-6">
          <p className="text-5xl font-headline font-extrabold tracking-tighter text-white leading-tight">
            Your Daily<br />
            <span className="text-on-tertiary-container">Ritual.</span>
          </p>
          <p className="text-white/50 text-sm font-medium leading-relaxed max-w-xs">
            Beauty, lifestyle, and everything you reach for every day — all in one place.
          </p>
          <div className="flex items-center gap-2 text-[10px] text-white/30 uppercase tracking-widest font-bold">
            <Shield className="w-3 h-3" />
            Secured & encrypted
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden mb-12">
            <Logo size="md" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              {/* Heading */}
              <div className="mb-10">
                <p className="text-[10px] font-bold uppercase tracking-widest text-on-tertiary-container mb-3">
                  {mode === 'login' ? 'Welcome back' : 'Create account'}
                </p>
                <h1 className="text-4xl font-headline font-extrabold tracking-tighter text-primary">
                  {mode === 'login' ? 'Sign In' : 'Join Fable'}
                </h1>
                <p className="text-on-surface-variant text-sm mt-2">
                  {mode === 'login'
                    ? 'Enter your credentials to access your account.'
                    : 'Start your daily ritual today.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {mode === 'register' && (
                  <AuthField
                    label="Full Name"
                    value={name}
                    onChange={setName}
                    placeholder="Julian Voss"
                    autoComplete="name"
                  />
                )}
                <AuthField
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="hello@fable.com"
                  autoComplete="email"
                />
                <AuthField
                  label="Password"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                {mode === 'register' && (
                  <AuthField
                    label="Confirm Password"
                    type="password"
                    value={confirm}
                    onChange={setConfirm}
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                )}

                {/* Error */}
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-error text-xs font-semibold bg-error-container/40 px-4 py-3 rounded-lg"
                  >
                    {error}
                  </motion.p>
                )}

                {/* Forgot password */}
                {mode === 'login' && (
                  <div className="text-right">
                    <Link to="/forgot-password" className="text-[11px] text-on-tertiary-container font-semibold hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 bg-primary text-on-primary font-headline font-extrabold py-4 rounded-xl text-sm tracking-widest uppercase hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      {mode === 'login' ? 'Sign In' : 'Create Account'}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-4 my-8">
                <div className="flex-1 h-px bg-outline-variant/30" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50">or</span>
                <div className="flex-1 h-px bg-outline-variant/30" />
              </div>

              {/* Toggle mode */}
              <p className="text-center text-sm text-on-surface-variant">
                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
                <button
                  type="button"
                  onClick={toggle}
                  className="text-on-tertiary-container font-bold hover:underline"
                >
                  {mode === 'login' ? 'Create one' : 'Sign in'}
                </button>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
