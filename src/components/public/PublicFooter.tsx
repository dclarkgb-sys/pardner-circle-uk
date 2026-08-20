import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { ShieldCheck, Mail, Phone, Lock } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-white border-t border-slate-800 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Col 1 & 2: Brand */}
          <div className="lg:col-span-2 space-y-4">
            <Logo variant="horizontal" size="sm" theme="dark" showTagline={true} />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Empowering trusted community rotating savings (Pardner, Susu, Committee, Tontine) across the UK with digital transparency, automated reminders, and instant verifiable receipts.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs text-slate-300">
              <a href="tel:07303022024" className="flex items-center gap-1.5 hover:text-amber-400 transition">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>07303 022024</span>
              </a>
              <span>•</span>
              <a href="mailto:admin@pardnercircleuk.com" className="flex items-center gap-1.5 hover:text-amber-400 transition">
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>admin@pardnercircleuk.com</span>
              </a>
            </div>
          </div>

          {/* Col 3: Product */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Platform</span>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/how-it-works" className="hover:text-white transition">How It Works</Link></li>
              <li><Link to="/explore" className="hover:text-white transition">Explore Circles</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition">Membership & Pricing</Link></li>
              <li><Link to="/register" className="hover:text-white transition">Create Free Circle</Link></li>
            </ul>
          </div>

          {/* Col 4: Trust & Company */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Trust & Safety</span>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/trust" className="hover:text-white transition">Trust & Transparency</Link></li>
              <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition">FAQs & Help</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact Support</Link></li>
            </ul>
          </div>

          {/* Col 5: Governance & Legal */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Governance</span>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/regulatory-notice" className="hover:text-white transition">Regulatory Notice</Link></li>
              <li><Link to="/terms" className="hover:text-white transition">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        {/* Regulatory & Non-Custodial Disclaimer */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 leading-relaxed space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-300">
            <Lock className="w-3.5 h-3.5" />
            <span>UK Community Savings & Non-Custodial Notice</span>
          </div>
          <p>
            Pardner Circle UK provides digital bookkeeping, rotation scheduling, and receipt vault services for private community savings groups. We are not a bank, deposit-taking institution, or investment intermediary. Funds are managed directly by group members under peer-to-peer community agreements.
          </p>
        </div>

        {/* Copyright */}
        <div className="pt-6 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} Pardner Circle UK. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <Link to="/privacy" className="hover:underline">Privacy</Link>
            <Link to="/terms" className="hover:underline">Terms</Link>
            <Link to="/regulatory-notice" className="hover:underline">UK Governance</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
