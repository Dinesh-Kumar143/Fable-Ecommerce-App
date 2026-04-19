import { useState, useEffect } from 'react';
import { productApi } from '../../api/api';
import type { Product } from '../../types';
import { Plus, X } from 'lucide-react';

interface Props {
  product: Product | null;
  onDone: () => void;
}

const EMPTY: Partial<Product> = {
  title: '', description: '', category: '', brand: '', sku: '',
  price: 0, discountPercentage: 0, stock: 0,
  availabilityStatus: 'In Stock',
  thumbnail: '', images: [],
  warrantyInformation: '', shippingInformation: '', returnPolicy: '',
  minimumOrderQuantity: 1, tags: [],
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none transition-colors px-4 py-3 rounded-xl text-sm font-medium";

export default function AdminProductForm({ product, onDone }: Props) {
  const [form, setForm] = useState<Partial<Product>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [imageInput, setImageInput] = useState('');

  useEffect(() => {
    setForm(product ? { ...product } : { ...EMPTY });
    setError('');
  }, [product]);

  const set = (field: keyof Product, value: unknown) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const effectivePrice = (form.price ?? 0) * (1 - (form.discountPercentage ?? 0) / 100);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !form.tags?.includes(t)) set('tags', [...(form.tags ?? []), t]);
    setTagInput('');
  };

  const removeTag = (t: string) => set('tags', form.tags?.filter((x) => x !== t));

  const addImage = () => {
    const url = imageInput.trim();
    if (url && !form.images?.includes(url)) set('images', [...(form.images ?? []), url]);
    setImageInput('');
  };

  const removeImage = (url: string) => set('images', form.images?.filter((x) => x !== url));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form };
      // Set thumbnail to first image if not set
      if (!payload.thumbnail && payload.images?.[0]) payload.thumbnail = payload.images[0];
      if (product) {
        await productApi.update(product._id, payload);
      } else {
        await productApi.create(payload);
      }
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h2 className="text-2xl font-headline font-extrabold tracking-tight">
          {product ? 'Edit Product' : 'Add New Product'}
        </h2>
        <p className="text-on-surface-variant text-sm mt-1">
          {product ? `Editing: ${product.title}` : 'Fill in the details below'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Field label="Title *">
              <input required className={inputCls} value={form.title ?? ''} onChange={(e) => set('title', e.target.value)} placeholder="Product name" />
            </Field>
          </div>
          <Field label="Category *">
            <input required className={inputCls} value={form.category ?? ''} onChange={(e) => set('category', e.target.value)} placeholder="e.g. beauty" />
          </Field>
          <Field label="Brand">
            <input className={inputCls} value={form.brand ?? ''} onChange={(e) => set('brand', e.target.value)} placeholder="Brand name" />
          </Field>
          <Field label="SKU">
            <input className={inputCls} value={form.sku ?? ''} onChange={(e) => set('sku', e.target.value)} placeholder="SKU-001" />
          </Field>
          <Field label="Availability">
            <select className={inputCls} value={form.availabilityStatus ?? 'In Stock'} onChange={(e) => set('availabilityStatus', e.target.value as Product['availabilityStatus'])}>
              <option>In Stock</option>
              <option>Low Stock</option>
              <option>Out of Stock</option>
            </select>
          </Field>
        </div>

        <Field label="Description">
          <textarea className={`${inputCls} resize-none`} rows={3} value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} placeholder="Product description..." />
        </Field>

        {/* Pricing */}
        <div className="bg-surface-container-low/50 rounded-2xl p-5 space-y-4">
          <h3 className="font-headline font-bold text-sm uppercase tracking-widest">Pricing</h3>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Base Price ($) *">
              <input required type="number" min="0" step="0.01" className={inputCls} value={form.price ?? 0} onChange={(e) => set('price', parseFloat(e.target.value) || 0)} />
            </Field>
            <Field label="Discount (%)">
              <input type="number" min="0" max="100" step="0.1" className={inputCls} value={form.discountPercentage ?? 0} onChange={(e) => set('discountPercentage', parseFloat(e.target.value) || 0)} />
            </Field>
            <Field label="Effective Price">
              <div className={`${inputCls} bg-surface-container-highest/50 text-on-tertiary-container font-bold`}>
                ${effectivePrice.toFixed(2)}
              </div>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Stock Quantity">
              <input type="number" min="0" className={inputCls} value={form.stock ?? 0} onChange={(e) => set('stock', parseInt(e.target.value) || 0)} />
            </Field>
            <Field label="Min. Order Qty">
              <input type="number" min="1" className={inputCls} value={form.minimumOrderQuantity ?? 1} onChange={(e) => set('minimumOrderQuantity', parseInt(e.target.value) || 1)} />
            </Field>
          </div>
        </div>

        {/* Images */}
        <div className="space-y-3">
          <h3 className="font-headline font-bold text-sm uppercase tracking-widest">Images</h3>
          <Field label="Thumbnail URL">
            <input className={inputCls} value={form.thumbnail ?? ''} onChange={(e) => set('thumbnail', e.target.value)} placeholder="https://..." />
          </Field>
          <Field label="Additional Images">
            <div className="flex gap-2">
              <input className={`${inputCls} flex-1`} value={imageInput} onChange={(e) => setImageInput(e.target.value)} placeholder="https://..." onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addImage())} />
              <button type="button" onClick={addImage} className="px-4 py-3 bg-on-tertiary-container text-white rounded-xl text-sm font-bold hover:opacity-90 transition-opacity">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {(form.images?.length ?? 0) > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.images?.map((url) => (
                  <div key={url} className="relative group w-16 h-16 rounded-lg overflow-hidden bg-surface-container-high">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeImage(url)} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Field>
        </div>

        {/* Tags */}
        <div className="space-y-3">
          <h3 className="font-headline font-bold text-sm uppercase tracking-widest">Tags</h3>
          <div className="flex gap-2">
            <input className={`${inputCls} flex-1`} value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="Add tag..." onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} />
            <button type="button" onClick={addTag} className="px-4 py-3 bg-surface-container-high rounded-xl text-sm font-bold hover:bg-surface-container-highest transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {(form.tags?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.tags?.map((t) => (
                <span key={t} className="flex items-center gap-1.5 bg-surface-container-high px-3 py-1.5 rounded-full text-xs font-semibold">
                  {t}
                  <button type="button" onClick={() => removeTag(t)}><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Policies */}
        <div className="grid grid-cols-1 gap-4">
          <Field label="Warranty Information">
            <input className={inputCls} value={form.warrantyInformation ?? ''} onChange={(e) => set('warrantyInformation', e.target.value)} placeholder="e.g. 1 year warranty" />
          </Field>
          <Field label="Shipping Information">
            <input className={inputCls} value={form.shippingInformation ?? ''} onChange={(e) => set('shippingInformation', e.target.value)} placeholder="e.g. Ships in 3-5 business days" />
          </Field>
          <Field label="Return Policy">
            <input className={inputCls} value={form.returnPolicy ?? ''} onChange={(e) => set('returnPolicy', e.target.value)} placeholder="e.g. 30 days return policy" />
          </Field>
        </div>

        {error && <p className="text-error text-sm font-semibold bg-error-container/40 px-4 py-3 rounded-xl">{error}</p>}

        <div className="flex gap-4 pt-2">
          <button type="submit" disabled={saving} className="px-8 py-3.5 bg-primary text-on-primary font-headline font-bold rounded-xl hover:opacity-90 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
            {product ? 'Save Changes' : 'Create Product'}
          </button>
          <button type="button" onClick={onDone} className="px-8 py-3.5 bg-surface-container-high text-on-surface font-bold rounded-xl hover:bg-surface-container-highest transition-colors">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
