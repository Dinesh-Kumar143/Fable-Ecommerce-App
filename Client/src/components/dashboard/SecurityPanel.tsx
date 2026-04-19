import { Lock, CreditCard, MapPin, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

const SECURITY_ITEMS = [
  { icon: Lock, title: 'Two-Factor Auth', sub: 'Enabled via SMS' },
  { icon: CreditCard, title: 'Saved Methods', sub: 'Visa ending in 4242' },
  { icon: MapPin, title: 'Primary Address', sub: 'Shoreditch, London' },
];

export default function SecurityPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 }}
      className="lg:col-span-4 bg-primary-container text-white rounded-4xl p-8 shadow-xl shadow-on-surface/5 flex flex-col justify-between"
    >
      <div>
        <h2 className="text-2xl font-headline font-extrabold tracking-tight mb-8">Security & Access</h2>
        <div className="space-y-6">
          {SECURITY_ITEMS.map((item, i) => (
            <div key={i} className="flex items-center justify-between group cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">{item.title}</p>
                  <p className="text-xs text-on-primary-container">{item.sub}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-on-primary-container group-hover:text-white transition-colors" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-white/10">
        <p className="text-xs text-on-primary-container mb-4 uppercase tracking-widest font-bold">Privacy Settings</p>
        <div className="flex items-center justify-between">
          <span className="text-sm">Personalized Analytics</span>
          <div className="w-12 h-6 bg-on-tertiary-container rounded-full p-1 flex justify-end">
            <div className="w-4 h-4 bg-white rounded-full" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
