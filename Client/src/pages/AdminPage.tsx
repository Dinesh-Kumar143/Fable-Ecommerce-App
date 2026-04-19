import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminProducts from '../components/admin/AdminProducts.tsx';
import AdminProductForm from '../components/admin/AdminProductForm.tsx';
import AdminOrders from '../components/admin/AdminOrders.tsx';
import AdminCustomers from '../components/admin/AdminCustomers.tsx';
import AdminAddAdmin from '../components/admin/AdminAddAdmin.tsx';
import EditProfileModal from '../components/dashboard/EditProfileModal';
import type { Product } from '../types';
import { LayoutGrid, ShoppingBag, Plus, LogOut, Users, ShieldCheck, Menu, X, Pencil } from 'lucide-react';
import Logo from '../components/Logo';

type Tab = 'products' | 'orders' | 'add' | 'customers' | 'admins';

export default function AdminPage() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('products');
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate('/auth'); return; }
    if (user.role !== 'admin') navigate('/');
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  const handleEdit = (product: Product) => {
    setEditProduct(product);
    setTab('add');
    setSidebarOpen(false);
  };

  const handleFormDone = () => {
    setEditProduct(null);
    setTab('products');
  };

  const NAV: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: 'products',  label: 'Products',      icon: LayoutGrid },
    { key: 'add',       label: editProduct ? 'Edit Product' : 'Add Product', icon: Plus },
    { key: 'orders',    label: 'Orders',        icon: ShoppingBag },
    { key: 'customers', label: 'Customers',     icon: Users },
    { key: 'admins',    label: 'Manage Admins', icon: ShieldCheck },
  ];

  const handleTabChange = (key: Tab) => {
    if (key !== 'add') setEditProduct(null);
    setTab(key);
    setSidebarOpen(false);
  };

  const SidebarContent = () => (
    <>
      <div className="px-6 py-6 border-b border-white/10 flex items-center justify-between">
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest font-bold mb-2">Admin Panel</p>
          <Logo size="sm" variant="light" />
        </div>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/50 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => handleTabChange(key)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
              tab === key ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white hover:bg-white/10'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </button>
        ))}
      </nav>
      <div className="px-3 py-5 border-t border-white/10">
        <div className="flex items-center justify-between px-4 mb-3">
          <div className="min-w-0">
            <p className="text-white font-semibold text-sm truncate">{user.name}</p>
            <p className="text-white/40 text-xs truncate">{user.email}</p>
          </div>
          <button
            onClick={() => setEditProfileOpen(true)}
            className="shrink-0 ml-2 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
            title="Edit profile"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>
        <button
          onClick={async () => { await logout(); navigate('/auth'); }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white/50 hover:text-white hover:bg-white/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — desktop: static, mobile: drawer */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 shrink-0 bg-primary-container flex flex-col h-screen
        transition-transform duration-300 lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <SidebarContent />
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto min-w-0">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center gap-4 px-4 py-4 border-b border-outline-variant/10 bg-background sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-surface-container-high transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-headline font-bold text-sm">
            {NAV.find(n => n.key === tab)?.label}
          </span>
        </div>

        {tab === 'products'  && <AdminProducts onEdit={handleEdit} />}
        {tab === 'add'       && <AdminProductForm product={editProduct} onDone={handleFormDone} />}
        {tab === 'orders'    && <AdminOrders />}
        {tab === 'customers' && <AdminCustomers />}
        {tab === 'admins'    && <AdminAddAdmin />}
      </main>

      <EditProfileModal open={editProfileOpen} onClose={() => setEditProfileOpen(false)} />
    </div>
  );
}
