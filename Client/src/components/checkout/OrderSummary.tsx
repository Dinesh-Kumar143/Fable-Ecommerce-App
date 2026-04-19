import type { CartItem } from "../../types";
import CartItemComponent from "./CartItem";

interface OrderSummaryProps {
  items: CartItem[];
  onQtyChange: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}

export default function OrderSummary({
  items,
  onQtyChange,
  onRemove,
}: OrderSummaryProps) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = 25;
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const total = subtotal + shipping + tax;

  return (
    <section className="lg:col-span-7 space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-headline font-bold text-xl tracking-tight">
          YOUR SELECTION ({items.length})
        </h2>
        <button className="text-on-tertiary-container font-semibold text-xs uppercase tracking-widest hover:opacity-70 transition-opacity">
          Edit Cart
        </button>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <CartItemComponent
            key={item._id}
            item={item}
            onQtyChange={onQtyChange}
            onRemove={onRemove}
          />
        ))}
      </div>

      <div className="pt-8 border-t-4 border-surface-container-high space-y-4">
        <div className="flex justify-between items-center text-on-surface-variant">
          <span className="font-medium">Subtotal</span>
          <span className="font-headline font-bold text-primary">
            ${subtotal.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between items-center text-on-surface-variant">
          <span className="font-medium">Shipping (Curated Express)</span>
          <span className="font-headline font-bold text-primary">
            ${shipping.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between items-center text-on-surface-variant">
          <span className="font-medium">Estimated Taxes</span>
          <span className="font-headline font-bold text-primary">
            ${tax.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between items-center pt-4 text-2xl">
          <span className="font-headline font-black tracking-tighter">
            TOTAL
          </span>
          <span className="font-headline font-black tracking-tighter">
            ${total.toFixed(2)}
          </span>
        </div>
      </div>
    </section>
  );
}
