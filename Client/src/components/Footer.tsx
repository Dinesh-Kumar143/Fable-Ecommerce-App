import Logo from './Logo';
import { Share2, Mail, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full rounded-t-[2rem] mt-20 bg-slate-900 dark:bg-slate-950 text-slate-50">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 px-6 sm:px-12 py-14 md:py-20 w-full">
        <div className="space-y-8">
          <a href="#"><Logo size="sm" variant="light" /></a>
          <p className="text-slate-400 font-body text-sm leading-relaxed max-w-xs">
            Your daily ritual for beauty, lifestyle, and everything in between.
          </p>
          <div className="flex gap-4">
            <a
              className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-on-tertiary-container transition-colors"
              href="#"
            >
              <Share2 className="w-4 h-4" />
            </a>
            <a
              className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-on-tertiary-container transition-colors"
              href="#"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
        <div>
          <h4 className="font-headline font-bold text-xs uppercase tracking-[0.2em] text-white mb-8">Navigation</h4>
          <ul className="space-y-4">
            <li>
              <a className="font-headline uppercase tracking-[0.05em] text-xs font-semibold text-slate-400 hover:text-white transition-colors" href="#">
                Newsletter
              </a>
            </li>
            <li>
              <a className="font-headline uppercase tracking-[0.05em] text-xs font-semibold text-slate-400 hover:text-white transition-colors" href="#">
                Journal
              </a>
            </li>
            <li>
              <a className="font-headline uppercase tracking-[0.05em] text-xs font-semibold text-slate-400 hover:text-white transition-colors" href="#">
                Shipping
              </a>
            </li>
            <li>
              <a className="font-headline uppercase tracking-[0.05em] text-xs font-semibold text-slate-400 hover:text-white transition-colors" href="#">
                Terms
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-headline font-bold text-xs uppercase tracking-[0.2em] text-white mb-8">Social</h4>
          <ul className="space-y-4">
            <li>
              <a className="font-headline uppercase tracking-[0.05em] text-xs font-semibold text-slate-400 hover:text-white transition-colors" href="#">
                Instagram
              </a>
            </li>
            <li>
              <a className="font-headline uppercase tracking-[0.05em] text-xs font-semibold text-slate-400 hover:text-white transition-colors" href="#">
                Pinterest
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-headline font-bold text-xs uppercase tracking-[0.2em] text-white mb-8">Newsletter</h4>
          <div className="space-y-4">
            <p className="text-xs text-slate-400">Join the inner circle for early archive access.</p>
            <div className="relative group">
              <input
                className="w-full bg-slate-800 border-none px-4 py-3 text-[10px] tracking-widest font-bold focus:ring-1 focus:ring-on-tertiary-container transition-all"
                placeholder="EMAIL ADDRESS"
                type="email"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 text-white hover:text-on-tertiary-container transition-colors">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="px-6 sm:px-12 py-8 border-t border-slate-800 text-center">
        <span className="font-headline uppercase tracking-[0.05em] text-[10px] font-semibold text-slate-500">
          © 2024 FABLE. ALL RIGHTS RESERVED.
        </span>
      </div>
    </footer>
  );
}
