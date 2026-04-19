import { useEffect, useState } from 'react';
import { userApi } from '../../api/api';
import type { UserWithStats } from '../../api/api';
import { Crown, ShoppingBag, TrendingUp } from 'lucide-react';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<UserWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    userApi.getAllWithStats()
      .then(setCustomers)
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = customers.reduce((s, c) => s + c.totalRevenue, 0);
  const totalOrders = customers.reduce((s, c) => s + c.orderCount, 0);

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-headline font-extrabold tracking-tight">Customers</h2>
          <p className="text-on-surface-variant text-sm mt-1">{customers.length} registered customers</p>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full sm:w-72 bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none px-4 py-2.5 rounded-xl text-sm"
        />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Customers', value: customers.length, icon: Crown, color: 'text-on-tertiary-container' },
          { label: 'Total Orders', value: totalOrders, icon: ShoppingBag, color: 'text-secondary' },
          { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-green-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10">
            <div className="flex items-center gap-3 mb-2">
              <Icon className={`w-5 h-5 ${color}`} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{label}</span>
            </div>
            <p className="text-2xl font-headline font-extrabold tracking-tight">{value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 bg-surface-container-high rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-outline-variant/10 text-left">
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Customer</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Role</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Membership</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Orders</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Revenue</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-on-tertiary-container flex items-center justify-center text-white text-sm font-bold shrink-0">
                            {c.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-primary">{c.name}</p>
                            <p className="text-xs text-on-surface-variant">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${c.role === 'admin' ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
                          {c.role}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${c.membership === 'pro' ? 'bg-on-tertiary-container/10 text-on-tertiary-container' : 'bg-surface-container-high text-on-surface-variant'}`}>
                          {c.membership}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="w-3.5 h-3.5 text-on-surface-variant" />
                          <span className="font-bold text-sm">{c.orderCount}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-bold text-sm text-green-600">${c.totalRevenue.toFixed(2)}</span>
                      </td>
                      <td className="px-4 py-4 text-sm text-on-surface-variant">
                        {new Date((c as unknown as { createdAt: string }).createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-on-surface-variant font-medium">No customers found.</div>
            )}
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((c) => (
              <div key={c.id} className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-on-tertiary-container flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-primary truncate">{c.name}</p>
                    <p className="text-xs text-on-surface-variant truncate">{c.email}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase shrink-0 ${c.role === 'admin' ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
                    {c.role}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                  <span className="flex items-center gap-1"><ShoppingBag className="w-3 h-3" /> {c.orderCount} orders</span>
                  <span className="font-bold text-green-600">${c.totalRevenue.toFixed(2)}</span>
                  <span>{new Date((c as unknown as { createdAt: string }).createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-12 text-on-surface-variant font-medium">No customers found.</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
