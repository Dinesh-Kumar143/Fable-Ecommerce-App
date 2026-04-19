import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowLeft, Mail, Lock, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/api';
import Logo from '../components/Logo';

type Step = 'email' | 'otp' | 'reset';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('email');

  // Step 1
  const [email, setEmail] = useState('');
  // Step 2
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [resetToken, setResetToken] = useState('');
  // Step 3
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ── Step 1: send OTP ────────────────────────────────────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) { setError('Please enter your email'); return; }
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // ── OTP input handling ──────────────────────────────────────────────────────
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      otpRefs.current[5]?.focus();
    }
  };

  // ── Step 2: verify OTP ──────────────────────────────────────────────────────
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const code = otp.join('');
    if (code.length < 6) { setError('Please enter the full 6-digit code'); return; }
    setLoading(true);
    try {
      const data = await authApi.verifyOtp(email, code);
      setResetToken(data.resetToken);
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: reset password ──────────────────────────────────────────────────
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) { setError('Passwords do not match'); return; }
    if (newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await authApi.resetPassword(resetToken, newPassword);
      setSuccess('Password reset successfully!');
      setTimeout(() => navigate('/auth'), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  const stepIndex = { email: 0, otp: 1, reset: 2 }[step];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary-container relative overflow-hidden flex-col justify-between p-16">
        <Logo size="lg" variant="light" />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-150 h-150 rounded-full border border-white/5" />
          <div className="absolute w-105 h-105 rounded-full border border-white/8" />
          <div className="absolute w-60 h-60 rounded-full border border-white/10" />
          <div className="absolute w-25 h-25 rounded-full bg-on-tertiary-container/20" />
        </div>
        <div className="relative z-10 space-y-6">
          <p className="text-5xl font-headline font-extrabold tracking-tighter text-white leading-tight">
            Forgot your<br />
            <span className="text-on-tertiary-container">password?</span>
          </p>
          <p className="text-white/50 text-sm font-medium leading-relaxed max-w-xs">
            No worries — enter your email and we'll send you a one-time code to get back in.
          </p>
          <div className="flex items-center gap-2 text-[10px] text-white/30 uppercase tracking-widest font-bold">
            <Shield className="w-3 h-3" />
            Secured & encrypted
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-12">
            <Logo size="md" />
          </div>

          {/* Step indicators */}
          <div className="flex items-center gap-2 mb-10">
            {['Email', 'Verify', 'Reset'].map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-colors ${
                  i < stepIndex ? 'bg-on-tertiary-container text-white' :
                  i === stepIndex ? 'bg-primary text-on-primary' :
                  'bg-surface-container-high text-on-surface-variant'
                }`}>
                  {i < stepIndex ? '✓' : i + 1}
                </div>
                <span className={`text-xs font-semibold ${i === stepIndex ? 'text-primary' : 'text-on-surface-variant'}`}>
                  {label}
                </span>
                {i < 2 && <div className="w-8 h-px bg-outline-variant/40 mx-1" />}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* ── Step 1: Email ── */}
            {step === 'email' && (
              <motion.div key="email" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                <div className="mb-8">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-tertiary-container mb-3">Step 1</p>
                  <h1 className="text-3xl font-headline font-extrabold tracking-tighter text-primary mb-2">Enter your email</h1>
                  <p className="text-on-surface-variant text-sm">We'll send a 6-digit code to your inbox.</p>
                </div>
                <form onSubmit={handleSendOtp} className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/40" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="hello@fable.com"
                        autoComplete="email"
                        className="w-full bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none pl-10 pr-4 py-3.5 rounded-xl text-sm transition-colors"
                      />
                    </div>
                  </div>
                  {error && <p className="text-error text-xs font-semibold bg-error-container/30 px-4 py-3 rounded-xl">{error}</p>}
                  <button type="submit" disabled={loading} className="w-full bg-primary text-on-primary font-headline font-extrabold py-4 rounded-xl text-sm tracking-widest uppercase hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-3">
                    {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Send Code</span><ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
                <div className="mt-8 text-center">
                  <Link to="/auth" className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-colors font-semibold">
                    <ArrowLeft className="w-4 h-4" /> Back to Sign In
                  </Link>
                </div>
              </motion.div>
            )}

            {/* ── Step 2: OTP ── */}
            {step === 'otp' && (
              <motion.div key="otp" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                <div className="mb-8">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-tertiary-container mb-3">Step 2</p>
                  <h1 className="text-3xl font-headline font-extrabold tracking-tighter text-primary mb-2">Check your inbox</h1>
                  <p className="text-on-surface-variant text-sm">
                    We sent a 6-digit code to <span className="font-semibold text-primary">{email}</span>. It expires in 10 minutes.
                  </p>
                </div>
                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-4">Enter Code</label>
                    <div className="flex gap-3 justify-between" onPaste={handleOtpPaste}>
                      {otp.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => { otpRefs.current[i] = el; }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          className="w-12 h-14 text-center text-xl font-black bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none rounded-xl transition-colors"
                        />
                      ))}
                    </div>
                  </div>
                  {error && <p className="text-error text-xs font-semibold bg-error-container/30 px-4 py-3 rounded-xl">{error}</p>}
                  <button type="submit" disabled={loading} className="w-full bg-primary text-on-primary font-headline font-extrabold py-4 rounded-xl text-sm tracking-widest uppercase hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-3">
                    {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Verify Code</span><ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
                <div className="mt-6 text-center space-y-3">
                  <button onClick={() => { setOtp(['','','','','','']); setError(''); handleSendOtp({ preventDefault: () => {} } as React.FormEvent); }} className="text-sm text-on-tertiary-container font-semibold hover:underline">
                    Resend code
                  </button>
                  <div>
                    <button onClick={() => { setStep('email'); setError(''); }} className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-colors font-semibold">
                      <ArrowLeft className="w-4 h-4" /> Change email
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 3: New password ── */}
            {step === 'reset' && (
              <motion.div key="reset" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                <div className="mb-8">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-tertiary-container mb-3">Step 3</p>
                  <h1 className="text-3xl font-headline font-extrabold tracking-tighter text-primary mb-2">Set new password</h1>
                  <p className="text-on-surface-variant text-sm">Choose a strong password for your account.</p>
                </div>
                <form onSubmit={handleResetPassword} className="space-y-5">
                  {[
                    { label: 'New Password', value: newPassword, onChange: setNewPassword, autoComplete: 'new-password' },
                    { label: 'Confirm Password', value: confirmPassword, onChange: setConfirmPassword, autoComplete: 'new-password' },
                  ].map(({ label, value, onChange, autoComplete }) => (
                    <div key={label}>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1.5">{label}</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/40" />
                        <input
                          type="password"
                          value={value}
                          onChange={(e) => onChange(e.target.value)}
                          placeholder="••••••••"
                          autoComplete={autoComplete}
                          className="w-full bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none pl-10 pr-4 py-3.5 rounded-xl text-sm transition-colors"
                        />
                      </div>
                    </div>
                  ))}
                  {error && <p className="text-error text-xs font-semibold bg-error-container/30 px-4 py-3 rounded-xl">{error}</p>}
                  {success && <p className="text-on-tertiary-container text-xs font-semibold bg-on-tertiary-container/10 px-4 py-3 rounded-xl">{success}</p>}
                  <button type="submit" disabled={loading || !!success} className="w-full bg-primary text-on-primary font-headline font-extrabold py-4 rounded-xl text-sm tracking-widest uppercase hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-3">
                    {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : success ? '✓ Redirecting...' : <><span>Reset Password</span><ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
