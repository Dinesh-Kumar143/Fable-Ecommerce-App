import { useState } from 'react';
import { Shield } from 'lucide-react';
import { motion } from 'motion/react';
import FormInput from '../ui/FormInput';
import PaymentMethod from './PaymentMethod';
import type { ShippingAddress } from '../../types';

interface CheckoutFormProps {
  onSubmit: (address: ShippingAddress, paymentMethod: string) => void;
}

export default function CheckoutForm({ onSubmit }: CheckoutFormProps) {
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple'>('card');
  const [address, setAddress] = useState<ShippingAddress>({
    email: '', firstName: '', lastName: '', address: '', city: '', postalCode: '',
  });

  const handleChange = (field: keyof ShippingAddress) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(address, paymentMethod);
  };

  return (
    <aside className="lg:col-span-5">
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
          {/* Step 1: Shipping */}
          <div className="space-y-6">
            <h3 className="font-headline font-extrabold text-xl tracking-tight text-primary">SHIPPING DETAILS</h3>
            <div className="grid grid-cols-2 gap-4">
              <FormInput colSpan label="Email Address" type="email" placeholder="hello@fable.com" value={address.email} onChange={handleChange('email')} />
              <FormInput label="First Name" placeholder="Julian" type="text" value={address.firstName} onChange={handleChange('firstName')} />
              <FormInput label="Last Name" placeholder="Voss" type="text" value={address.lastName} onChange={handleChange('lastName')} />
              <FormInput colSpan label="Address" placeholder="124 Minimalist Avenue" type="text" value={address.address} onChange={handleChange('address')} />
              <FormInput label="City" placeholder="Berlin" type="text" value={address.city} onChange={handleChange('city')} />
              <FormInput label="Postal Code" placeholder="10115" type="text" value={address.postalCode} onChange={handleChange('postalCode')} />
            </div>
          </div>

          {/* Step 2: Payment */}
          <PaymentMethod selected={paymentMethod} onSelect={(m) => { setPaymentMethod(m); setStep(2); }} />

          {/* CTA */}
          <div className="space-y-4">
            <button
              type="submit"
              onClick={() => setStep(3)}
              className="w-full bg-on-tertiary-container text-white font-headline font-extrabold py-5 rounded-xl text-lg tracking-tight hover:shadow-xl hover:shadow-on-tertiary-container/20 transition-all active:scale-[0.98]"
            >
              COMPLETE PURCHASE
            </button>
            <div className="flex items-center justify-center gap-2 text-[10px] text-center text-on-surface-variant uppercase tracking-widest font-medium opacity-50 px-4">
              <Shield className="w-3 h-3" />
              By clicking above, you agree to our terms of service and curated shipping protocols.
            </div>
          </div>
        </form>
      </motion.div>
    </aside>
  );
}
