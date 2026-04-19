import { useEffect, useState } from 'react';
import { userApi } from '../../api/api';
import type { UserWithStats } from '../../api/api';
import { ShieldCheck, ShieldOff } from 'lucide-react';

export default function AdminAddAdmin() {
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  const fetch = () => {
    setLoading(true);
    userApi.getAllWithStats()
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const handleToggle = async (id: string, currentRole: 'user' | 'admin') => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    setUpdating(id);
    try {
      await userApi.updateRole(id, newRole);
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, role: newRole } : u));
      setToast(`User ${newRole === 'admin' ? 'promoted to admin' : 'demoted to user'}`);
      setTimeout(() => setToast(''), 3000);
    } finally {
      setUpdating(null);
    }
  };

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const admins = filtered.filter((u) => u.role === 'admin');
  const regularUsers = filtered.filter((u) => u.role === 'user');

  return (
    <div className="p-4 md:p-8 max-w-3xl">
      <div className="mb-8">
        <h2 className="text-2xl font-headline font-extrabold tracking-tight">Manage Admins</h2>
        <p className="text-on-surface-variant text-sm mt-1">
          Promote users to admin or revoke admin access. Only admins can perform this action.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="mb-6 px-4 py-3 bg-on-tertiary-container/10 text-on-tertiary-container text-sm font-semibold rounded-xl border border-on-tertiary-container/20">
          {toast}
        </div>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search users..."
        className="w-full mb-8 bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none px-4 py-3 rounded-xl text-sm"
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 bg-surface-container-high rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Current admins */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-4">
              Current Admins ({admins.length})
            </h3>
            <div className="space-y-2">
              {admins.map((u) => (
                <div key={u.id} className="flex items-center justify-between p-4 bg-primary/5 border border-primary/10 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary text-sm font-bold">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{u.name}</p>
                      <p className="text-xs text-on-surface-variant">{u.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggle(u.id, 'admin')}
                    disabled={updating === u.id}
                    className="flex items-center gap-2 px-4 py-2 bg-error/10 text-error text-xs font-bold rounded-lg hover:bg-error/20 transition-colors disabled:opacity-50"
                  >
                    {updating === u.id
                      ? <span className="w-3 h-3 border border-error/30 border-t-error rounded-full animate-spin" />
                      : <ShieldOff className="w-3.5 h-3.5" />
                    }
                    Revoke Admin
                  </button>
                </div>
              ))}
              {admins.length === 0 && <p className="text-sm text-on-surface-variant py-2">No admins found.</p>}
            </div>
          </div>

          {/* Regular users */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-4">
              Users ({regularUsers.length})
            </h3>
            <div className="space-y-2">
              {regularUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between p-4 bg-surface-container-lowest border border-outline-variant/10 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-on-tertiary-container flex items-center justify-center text-white text-sm font-bold">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{u.name}</p>
                      <p className="text-xs text-on-surface-variant">{u.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggle(u.id, 'user')}
                    disabled={updating === u.id}
                    className="flex items-center gap-2 px-4 py-2 bg-on-tertiary-container text-white text-xs font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {updating === u.id
                      ? <span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                      : <ShieldCheck className="w-3.5 h-3.5" />
                    }
                    Make Admin
                  </button>
                </div>
              ))}
              {regularUsers.length === 0 && <p className="text-sm text-on-surface-variant py-2">No regular users found.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
