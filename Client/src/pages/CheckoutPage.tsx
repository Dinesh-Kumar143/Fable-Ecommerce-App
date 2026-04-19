import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Minus, Plus, Trash2, Shield, CreditCard, Apple, LogIn, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../api/api';
import type { ShippingAddress } from '../types';
import FormInput from '../components/ui/FormInput';

// ── Guest wall shown instead of the payment form ─────────────────────────────
function GuestWall() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-10 rounded-2xl border border-outline-variant/10 shadow-2xl shadow-on-surface/5 flex flex-col items-center text-center gap-6"
    >
      <div className="w-16 h-16 rounded-full bg-on-tertiary-container/10 flex items-center justify-center">
        <LogIn className="w-7 h-7 text-on-tertiary-container" />
      </div>
      <div>
        <h3 className="font-headline font-extrabold text-xl tracking-tight text-primary mb-2">
          Sign in to complete your order
        </h3>
        <p className="text-on-surface-variant text-sm leading-relaxed">
          Your cart is saved. Sign in or create an account to proceed with payment.
        </p>
      </div>
      <div className="flex flex-col w-full gap-3">
        <Link
          to="/auth?redirect=/checkout"
          className="w-full py-4 bg-primary text-on-primary font-headline font-extrabold rounded-xl text-sm tracking-widest uppercase hover:opacity-90 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          Sign In / Create Account
        </Link>
        <Link
          to="/"
          className="w-full py-3 bg-surface-container-high text-on-surface font-bold rounded-xl text-sm hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Continue Shopping
        </Link>
      </div>
      <p className="text-[10px] text-on-surface-variant/50 uppercase tracking-widest font-medium flex items-center gap-1.5">
        <Shield className="w-3 h-3" />
        Your cart items will be waiting for you
      </p>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, updateQty, removeItem, count } = useCart();

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple'>('card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [address, setAddress] = useState<ShippingAddress>({
    email: user?.email ?? '',
    firstName: '', lastName: '', address: '', city: '', postalCode: '',
  });

  const handleChange = (field: keyof ShippingAddress) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress((prev) => ({ ...prev, [field]: e.target.value }));

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = 25;
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const total = subtotal + shipping + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length || !user) return;
    setSubmitting(true);
    setError('');
    try {
      await orderApi.create({
        items: items.map((i) => ({
          product: typeof i.product === 'string' ? i.product : i.product._id,
          qty: i.qty,
          variant: i.variant,
        })),
        shippingAddress: address,
        paymentMethod,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-6 md:px-12 py-12 lg:py-20">
      <header className="mb-16">
        <h1 className="font-headline font-black text-4xl lg:text-6xl tracking-tighter text-primary mb-2">
          YOUR CHECKOUT
        </h1>
        <p className="text-on-surface-variant font-medium tracking-wide uppercase text-xs opacity-60">
          Finalizing your curated selection
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* ── Left: Cart (always visible) ── */}
        <section className="lg:col-span-7 space-y-8">
          <h2 className="font-headline font-bold text-xl tracking-tight">YOUR SELECTION ({count})</h2>

          {items.length === 0 ? (
            <div className="text-center py-16 text-on-surface-variant">
              <p className="font-medium mb-4">Your cart is empty.</p>
              <button
                onClick={() => navigate('/')}
                className="text-on-tertiary-container font-bold text-sm hover:underline"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <AnimatePresence>
              <div className="space-y-4">
                {items.map((item) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-surface-container-lowest p-5 rounded-xl flex gap-5 items-center"
                  >
                    <div className="w-24 h-28 shrink-0 bg-surface-container-low rounded-lg overflow-hidden">
                      <img alt={item.title} className="w-full h-full object-cover" src={item.thumbnail} />
                    </div>
                    <div className="grow flex flex-col justify-between py-1">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h3 className="font-headline font-bold text-base text-primary tracking-tight leading-tight">
                            {item.title}
                          </h3>
                          {item.variant && (
                            <p className="text-on-surface-variant text-xs mt-0.5 uppercase tracking-tighter font-medium">
                              {item.variant}
                            </p>
                          )}
                        </div>
                        <span className="font-headline font-extrabold text-base shrink-0">
                          ${(item.price * item.qty).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-3 bg-surface-container-high rounded-full px-4 py-1.5">
                          <button
                            onClick={() => updateQty(item._id, Math.max(1, item.qty - 1))}
                            className="hover:text-on-tertiary-container transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold font-headline w-4 text-center">
                            {String(item.qty).padStart(2, '0')}
                          </span>
                          <button
                            onClick={() => updateQty(item._id, item.qty + 1)}
                            className="hover:text-on-tertiary-container transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item._id)}
                          className="text-error p-2 rounded-full hover:bg-error/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}

          {/* Totals */}
          {items.length > 0 && (
            <div className="pt-8 border-t-4 border-surface-container-high space-y-4">
              {[
                { label: 'Subtotal', value: subtotal },
                { label: 'Shipping (Curated Express)', value: shipping },
                { label: 'Estimated Taxes', value: tax },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center text-on-surface-variant">
                  <span className="font-medium">{label}</span>
                  <span className="font-headline font-bold text-primary">${value.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-4 text-2xl">
                <span className="font-headline font-black tracking-tighter">TOTAL</span>
                <span className="font-headline font-black tracking-tighter">${total.toFixed(2)}</span>
              </div>
            </div>
          )}
        </section>

        {/* ── Right: Payment form OR guest wall ── */}
        <aside className="lg:col-span-5">
          {!user ? (
            <GuestWall />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-8 lg:p-10 rounded-2xl border border-outline-variant/10 shadow-2xl shadow-on-surface/5"
            >
              {/* Step progress */}
              <div className="flex gap-4 mb-10">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`flex-1 h-1 rounded-full transition-colors ${s <= step ? 'bg-on-tertiary-container' : 'bg-on-tertiary-container/30'}`}
                  />
                ))}
              </div>

              <form className="space-y-10" onSubmit={handleSubmit}>
                {/* Shipping */}
                <div className="space-y-6">
                  <h3 className="font-headline font-extrabold text-xl tracking-tight text-primary">SHIPPING DETAILS</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FormInput colSpan label="Email Address" type="email" placeholder="hello@fable.com" value={address.email} onChange={handleChange('email')} />
                    <FormInput label="First Name" placeholder="Julian" value={address.firstName} onChange={handleChange('firstName')} />
                    <FormInput label="Last Name" placeholder="Voss" value={address.lastName} onChange={handleChange('lastName')} />
                    <FormInput colSpan label="Address" placeholder="124 Minimalist Avenue" value={address.address} onChange={handleChange('address')} />
                    <FormInput label="City" placeholder="Berlin" value={address.city} onChange={handleChange('city')} />
                    <FormInput label="Postal Code" placeholder="10115" value={address.postalCode} onChange={handleChange('postalCode')} />
                  </div>
                </div>

                {/* Payment */}
                <div className="space-y-6">
                  <h3 className="font-headline font-extrabold text-xl tracking-tight text-primary">PAYMENT METHOD</h3>
                  <div className="space-y-3">
                    {(['card', 'apple'] as const).map((m) => (
                      <label
                        key={m}
                        onClick={() => { setPaymentMethod(m); setStep(2); }}
                        className={`flex items-center justify-between p-5 bg-surface-container-lowest rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === m ? 'border-on-tertiary-container' : 'border-transparent hover:border-outline-variant/30'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-6 bg-primary rounded flex items-center justify-center">
                            {m === 'card' ? <CreditCard className="w-4 h-4 text-white" /> : <Apple className="w-4 h-4 text-white" />}
                          </div>
                          <span className="font-headline font-bold text-sm">
                            {m === 'card' ? 'Credit / Debit Card' : 'Apple Pay'}
                          </span>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-4 transition-colors ${paymentMethod === m ? 'border-on-tertiary-container bg-on-tertiary-container' : 'border-outline-variant'}`} />
                      </label>
                    ))}
                  </div>
                  {paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <FormInput colSpan label="Card Number" placeholder="**** **** **** 1234" icon={<CreditCard className="w-5 h-5" />} />
                      <div className="grid grid-cols-2 gap-4">
                        <FormInput label="Expiry" placeholder="MM / YY" />
                        <FormInput label="CVV" placeholder="***" />
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <p className="text-error text-xs font-semibold bg-error-container/40 px-4 py-3 rounded-lg">{error}</p>
                )}

                <div className="space-y-4">
                  <button
                    type="submit"
                    disabled={submitting || !items.length}
                    onClick={() => setStep(3)}
                    className="w-full bg-on-tertiary-container text-white font-headline font-extrabold py-5 rounded-xl text-lg tracking-tight hover:shadow-xl hover:shadow-on-tertiary-container/20 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3"
                  >
                    {submitting
                      ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : 'COMPLETE PURCHASE'
                    }
                  </button>
                  <div className="flex items-center justify-center gap-2 text-[10px] text-on-surface-variant uppercase tracking-widest font-medium opacity-50">
                    <Shield className="w-3 h-3" />
                    Secured & encrypted checkout
                  </div>
                </div>
              </form>
            </motion.div>
          )}
        </aside>
      </div>
    </main>
  );
}
