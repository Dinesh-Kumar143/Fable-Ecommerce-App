import { Apple, CreditCard } from 'lucide-react';
import FormInput from '../ui/FormInput';

interface PaymentMethodProps {
  selected: 'card' | 'apple';
  onSelect: (method: 'card' | 'apple') => void;
}

export default function PaymentMethod({ selected, onSelect }: PaymentMethodProps) {
  return (
    <div className="space-y-6">
      <h3 className="font-headline font-extrabold text-xl tracking-tight text-primary">PAYMENT METHOD</h3>
      <div className="grid grid-cols-1 gap-4">
        <label
          onClick={() => onSelect('card')}
          className={`flex items-center justify-between p-5 bg-surface-container-lowest rounded-xl border-2 cursor-pointer transition-all ${
            selected === 'card' ? 'border-on-tertiary-container' : 'border-transparent hover:border-outline-variant/30'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-6 bg-primary rounded flex items-center justify-center text-[10px] font-black text-white italic tracking-tighter">
              VISA
            </div>
            <span className="font-headline font-bold text-sm tracking-tight">Credit or Debit Card</span>
          </div>
          <div className={`w-5 h-5 rounded-full border-4 transition-colors ${selected === 'card' ? 'border-on-tertiary-container bg-on-tertiary-container' : 'border-outline-variant'}`} />
        </label>

        <label
          onClick={() => onSelect('apple')}
          className={`flex items-center justify-between p-5 bg-surface-container-lowest rounded-xl border-2 cursor-pointer transition-all ${
            selected === 'apple' ? 'border-on-tertiary-container' : 'border-transparent hover:border-outline-variant/30'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-6 bg-on-background rounded flex items-center justify-center">
              <Apple className="w-4 h-4 text-white" />
            </div>
            <span className="font-headline font-bold text-sm tracking-tight text-on-surface-variant">Apple Pay</span>
          </div>
          <div className={`w-5 h-5 rounded-full border-4 transition-colors ${selected === 'apple' ? 'border-on-tertiary-container bg-on-tertiary-container' : 'border-outline-variant'}`} />
        </label>
      </div>

      {selected === 'card' && (
        <div className="space-y-4 pt-2">
          <FormInput label="Card Number" placeholder="**** **** **** 1234" type="text" icon={<CreditCard className="w-5 h-5" />} />
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Expiry" placeholder="MM / YY" type="text" />
            <FormInput label="CVV" placeholder="***" type="text" />
          </div>
        </div>
      )}
    </div>
  );
}
