import React from 'react';
import { Users, Shield, Lock, Heart, CheckCircle2 } from 'lucide-react';
import { Logo } from './Logo';

interface Props {
  setActiveTab: (tab: string) => void;
}

export const Footer: React.FC<Props> = ({ setActiveTab }) => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-12 pb-8 border-t border-slate-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-3">
            <button onClick={() => setActiveTab('home')} className="text-left group">
              <Logo variant="horizontal" size="md" theme="dark" showTagline={true} />
            </button>
            <p className="text-slate-400 leading-relaxed text-xs">
              Traditional savings circles made simple. Empowering UK trusted communities, families, and friends to track rotating savings with confidence and transparency.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
              <Shield className="w-4 h-4 text-amber-400" /> FCA Compliant Software Standard
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-3 font-serif">Platform</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActiveTab('how_it_works')} className="hover:text-amber-400 transition">
                  How Rotating Savings Work
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('pricing')} className="hover:text-amber-400 transition">
                  Free Community Plan
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('faqs')} className="hover:text-amber-400 transition">
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('about')} className="hover:text-amber-400 transition">
                  Our Community Heritage
                </button>
              </li>
            </ul>
          </div>

          {/* Security & Features */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-3 font-serif">Key Software Features</h4>
            <ul className="space-y-2 text-slate-400">
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Auto-Generated Rotation Schedules</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Automated 48-Hour SMS/Email Reminders</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Instant Contribution Payment Receipts</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Audit-Ready CSV & Statement Reports</li>
            </ul>
          </div>

          {/* Legal Non-Banking Disclaimer */}
          <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-3 text-[11px]">
            <h4 className="font-semibold text-amber-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Regulatory Legal Notice
            </h4>
            <p className="text-slate-300 leading-relaxed text-[10.5px]">
              Pardner Circle UK is a non‑custodial community savings platform. We do not hold or safeguard customer funds. All contributions and payouts are processed securely through regulated third‑party payment providers (e.g., Stripe) and transferred directly between circle members or organisers. Pardner Circle UK is not a bank, e‑money institution, or investment service, and does not offer loans, credit, or financial returns. Our software provides transparent tracking, automated schedules, digital receipts, and compliance‑ready records for UK rotating savings circles.
            </p>

            <div className="pt-2.5 border-t border-slate-800/80 space-y-0.5 text-[11px]">
              <p className="font-bold text-amber-300">Platform Owner & Compliance Contact</p>
              <p><a href="mailto:admin@pardnercircleuk.com" className="text-slate-200 hover:text-amber-400 transition font-mono">admin@pardnercircleuk.com</a></p>
              <p><a href="tel:07303022024" className="text-slate-200 hover:text-amber-400 transition font-mono">07303 022024</a></p>
            </div>
          </div>

        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between text-slate-400 text-[11px] gap-4">
          <p>© {new Date().getFullYear()} Pardner Circle UK. All rights reserved.</p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button onClick={() => setActiveTab('faqs')} className="hover:text-slate-200">Terms of Service</button>
            <span>•</span>
            <button onClick={() => setActiveTab('faqs')} className="hover:text-slate-200">Privacy Policy</button>
            <span>•</span>
            <button onClick={() => setActiveTab('contact')} className="hover:text-amber-400 font-semibold text-slate-200">Support Desk</button>
          </div>

          <div className="text-center md:text-right text-[11px] text-slate-400">
            <span className="font-semibold text-amber-300 block">Platform Owner & Compliance Contact</span>
            <span className="font-mono text-slate-300">admin@pardnercircleuk.com</span>
            <span className="mx-1.5">•</span>
            <span className="font-mono text-slate-300">07303 022024</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
