import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Mail, MapPin, Globe, Hash, Lock } from 'lucide-react';
import { userApi } from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import type { User as UserType } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface Field {
  label: string;
  key: string;
  icon: React.ElementType;
  type?: string;
  placeholder?: string;
}

const FIELDS: Field[] = [
  { label: 'Full Name',    key: 'name',               icon: User,   placeholder: 'Julian Voss' },
  { label: 'Email',        key: 'email',              icon: Mail,   type: 'email', placeholder: 'you@example.com' },
  { label: 'Street',       key: 'address.street',     icon: MapPin, placeholder: '12 Shoreditch High St' },
  { label: 'City',         key: 'address.city',       icon: MapPin, placeholder: 'London' },
  { label: 'Postal Code',  key: 'address.postalCode', icon: Hash,   placeholder: 'E1 6JE' },
  { label: 'Country',      key: 'address.country',    icon: Globe,  placeholder: 'United Kingdom' },
];

function get(obj: Record<string, unknown>, path: string): string {
  return (path.split('.').reduce<unknown>((acc, k) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : ''), obj) as string) ?? '';
}

function set(obj: Record<string, unknown>, path: string, value: string): Record<string, unknown> {
  const keys = path.split('.');
  const result = { ...obj };
  let cur = result as Record<string, unknown>;
  for (let i = 0; i < keys.length - 1; i++) {
    cur[keys[i]] = { ...(cur[keys[i]] as object ?? {}) };
    cur = cur[keys[i]] as Record<string, unknown>;
  }
  cur[keys[keys.length - 1]] = value;
  return result;
}

type Tab = 'profile' | 'password';

export default function EditProfileModal({ open, onClose }: Props) {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState<Tab>('profile');

  // Profile form
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  useEffect(() => {
    if (user) setForm(user as unknown as Record<string, unknown>);
    // reset on open
    if (open) {
      setTab('profile');
      setProfileError(''); setProfileSuccess(false);
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setPwError(''); setPwSuccess(false);
    }
  }, [user, open]);

  const handleChange = (key: string, value: string) => {
    setForm((prev) => set(prev, key, value));
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileLoading(true);
    try {
      const updated = await userApi.updateProfile({
        name: form.name as string,
        email: form.email as string,
        address: form.address as object,
      });
      setUser(updated as unknown as UserType);
      setProfileSuccess(true);
      setTimeout(() => { setProfileSuccess(false); onClose(); }, 1200);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    if (newPassword !== confirmPassword) { setPwError('Passwords do not match'); return; }
    if (newPassword.length < 6) { setPwError('Password must be at least 6 characters'); return; }
    setPwLoading(true);
    try {
      await userApi.changePassword(currentPassword, newPassword);
      setPwSuccess(true);
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setTimeout(() => { setPwSuccess(false); onClose(); }, 1200);
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-lg bg-background rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-outline-variant/10">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-on-tertiary-container mb-0.5">Account</p>
                <h2 className="text-xl font-headline font-extrabold tracking-tight">Settings</h2>
              </div>
              <button onClick={onClose} className="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container-highest transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 px-8 pt-5">
              {(['profile', 'password'] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                    tab === t ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {t === 'profile' ? 'Profile' : 'Password'}
                </button>
              ))}
            </div>

            {/* Profile tab */}
            {tab === 'profile' && (
              <>
                <form onSubmit={handleProfileSubmit} className="px-8 py-5 space-y-4 max-h-[55vh] overflow-y-auto">
                  {FIELDS.map(({ label, key, icon: Icon, type = 'text', placeholder }) => (
                    <div key={key}>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1.5">{label}</label>
                      <div className="relative">
                        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/40" />
                        <input
                          type={type}
                          value={get(form, key)}
                          onChange={(e) => handleChange(key, e.target.value)}
                          placeholder={placeholder}
                          className="w-full bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none pl-10 pr-4 py-3 rounded-xl text-sm transition-colors"
                        />
                      </div>
                    </div>
                  ))}
                  {profileError && <p className="text-error text-xs font-semibold bg-error-container/30 px-4 py-3 rounded-xl">{profileError}</p>}
                </form>
                <div className="px-8 py-5 border-t border-outline-variant/10 flex gap-3">
                  <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-outline-variant/30 text-sm font-bold text-on-surface-variant hover:bg-surface-container-high transition-colors">Cancel</button>
                  <button onClick={handleProfileSubmit} disabled={profileLoading || profileSuccess} className="flex-1 py-3 rounded-xl bg-primary text-on-primary text-sm font-bold hover:opacity-90 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                    {profileLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : profileSuccess ? '✓ Saved' : 'Save Changes'}
                  </button>
                </div>
              </>
            )}

            {/* Password tab */}
            {tab === 'password' && (
              <>
                <form onSubmit={handlePasswordSubmit} className="px-8 py-5 space-y-4">
                  {[
                    { label: 'Current Password', value: currentPassword, onChange: setCurrentPassword, placeholder: '••••••••' },
                    { label: 'New Password',      value: newPassword,     onChange: setNewPassword,     placeholder: '••••••••' },
                    { label: 'Confirm Password',  value: confirmPassword, onChange: setConfirmPassword, placeholder: '••••••••' },
                  ].map(({ label, value, onChange, placeholder }) => (
                    <div key={label}>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1.5">{label}</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/40" />
                        <input
                          type="password"
                          value={value}
                          onChange={(e) => onChange(e.target.value)}
                          placeholder={placeholder}
                          className="w-full bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none pl-10 pr-4 py-3 rounded-xl text-sm transition-colors"
                        />
                      </div>
                    </div>
                  ))}
                  {pwError && <p className="text-error text-xs font-semibold bg-error-container/30 px-4 py-3 rounded-xl">{pwError}</p>}
                </form>
                <div className="px-8 py-5 border-t border-outline-variant/10 flex gap-3">
                  <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-outline-variant/30 text-sm font-bold text-on-surface-variant hover:bg-surface-container-high transition-colors">Cancel</button>
                  <button onClick={handlePasswordSubmit} disabled={pwLoading || pwSuccess} className="flex-1 py-3 rounded-xl bg-primary text-on-primary text-sm font-bold hover:opacity-90 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                    {pwLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : pwSuccess ? '✓ Updated' : 'Change Password'}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
