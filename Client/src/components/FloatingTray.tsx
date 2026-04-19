import { Compass, Sparkles, History, ShoppingCart, Home, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function FloatingTray() {
  const location = useLocation();
  const { count } = useCart();
  const isDashboard = location.pathname === '/dashboard';

  if (isDashboard) {
    return (
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-8 px-8 py-4 bg-surface-container-lowest/80 backdrop-blur-xl rounded-full shadow-2xl border border-outline-variant/10 z-50">
        <Link to="/" className="flex flex-col items-center gap-1 group">
          <Home className="w-5 h-5 text-on-surface-variant group-hover:text-primary transition-colors" />
          <span className="text-[9px] font-bold uppercase tracking-tighter text-on-surface-variant group-hover:text-primary">Home</span>
        </Link>
        <Link to="/" className="flex flex-col items-center gap-1 group">
          <Compass className="w-5 h-5 text-on-surface-variant group-hover:text-primary transition-colors" />
          <span className="text-[9px] font-bold uppercase tracking-tighter text-on-surface-variant group-hover:text-primary">Explore</span>
        </Link>
        <div className="h-6 w-[1px] bg-outline-variant/30"></div>
        <Link to="/dashboard" className="flex flex-col items-center gap-1 group">
          <User className="w-5 h-5 text-primary fill-primary" />
          <span className="text-[9px] font-bold uppercase tracking-tighter text-primary">Account</span>
        </Link>
        <Link to="/checkout" className="flex flex-col items-center gap-1 group">
          <ShoppingCart className="w-5 h-5 text-on-surface-variant group-hover:text-primary transition-colors" />
          <span className="text-[9px] font-bold uppercase tracking-tighter text-on-surface-variant group-hover:text-primary">Cart</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40">
      {/* <div className="bg-surface-container-lowest/80 backdrop-blur-lg px-8 py-3 rounded-full flex items-center gap-10 shadow-xl border border-outline-variant/10">
        <Link to="/" className="flex flex-col items-center gap-1 text-on-tertiary-container">
          <Compass className="w-5 h-5 fill-on-tertiary-container" />
          <span className="text-[9px] font-black tracking-widest uppercase">Shop</span>
        </Link>
        <button className="flex flex-col items-center gap-1 text-on-surface-variant hover:text-primary transition-colors">
          <Sparkles className="w-5 h-5" />
          <span className="text-[9px] font-black tracking-widest uppercase">AI Stylist</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-on-surface-variant hover:text-primary transition-colors">
          <History className="w-5 h-5" />
          <span className="text-[9px] font-black tracking-widest uppercase">Archive</span>
        </button>
        <div className="w-px h-6 bg-outline-variant/20"></div>
        <Link to="/checkout" className="flex flex-col items-center gap-1 text-on-surface-variant hover:text-primary transition-colors relative">
          <ShoppingCart className="w-5 h-5" />
          <span className="text-[9px] font-black tracking-widest uppercase">Cart</span>
          {count > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-on-tertiary-container text-white text-[8px] flex items-center justify-center rounded-full font-bold">
              {count > 9 ? '9+' : count}
            </span>
          )}
        </Link>
      </div> */}
    </div>
  );
}
