import React, { useState } from 'react';
import { ShieldCheck, Check, Info, Lock, ChevronDown, ChevronUp, FileText } from 'lucide-react';

interface TrustPillar {
  id: string;
  label: string;
  description: string;
  reference: string;
}

const TRUST_PILLARS: TrustPillar[] = [
  {
    id: 'fca',
    label: 'FCA Guidance Acknowledged',
    description: 'Operating strictly under non-custodial mutual aid framework. Funds stay between members; platform does not hold deposits.',
    reference: 'FCA PS19/22 & Non-Custodial Mutual Aid Principles',
  },
  {
    id: 'gdpr',
    label: 'UK GDPR Compliant',
    description: 'Encrypted audit logs with immutable hash chain. Certified UK Data Protection Act 2018 compliance.',
    reference: 'ICO Registration & Data Protection Act 2018',
  },
  {
    id: 'identity',
    label: 'Identity Verified',
    description: 'Government photo ID and UK residency verified to prevent synthetic fraud and circle default.',
    reference: 'UK AML/KYC Level 2 Verified',
  },
  {
    id: 'bank',
    label: 'Bank Verified',
    description: 'Confirmation of Payee (CoP) name-match protocol ensuring member payout accounts match registered legal identities.',
    reference: 'Confirmation of Payee (CoP) Active',
  },
];

export const TrustBanner: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-sm overflow-hidden transition-all duration-200">
      {/* Top Banner Row */}
      <div className="p-3.5 sm:px-5 sm:py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white tracking-tight">Trust & Compliance Status</span>
            <span className="hidden sm:inline-block text-[11px] text-slate-400">· Non-Custodial Assurance</span>
          </div>
        </div>

        {/* 4 Trust Badges */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-4 text-xs font-semibold text-slate-200">
          {TRUST_PILLARS.map((pillar) => (
            <div key={pillar.id} className="flex items-center gap-1.5 text-[11px] sm:text-xs">
              <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/40 text-[10px]">
                ✓
              </span>
              <span className="text-slate-200 whitespace-nowrap">{pillar.label}</span>
            </div>
          ))}
        </div>

        {/* Expand / Details Toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[11px] font-medium text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer self-end md:self-auto"
          aria-expanded={expanded}
          aria-label="Toggle compliance details"
        >
          <span>{expanded ? 'Hide Details' : 'View Standards'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Expanded Accordion Details */}
      {expanded && (
        <div className="px-4 py-4 sm:px-6 bg-slate-950/70 border-t border-slate-800/80 animate-in fade-in duration-150">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {TRUST_PILLARS.map((pillar) => (
              <div key={pillar.id} className="space-y-1.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <Check className="w-3.5 h-3.5" />
                  <span>{pillar.label}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {pillar.description}
                </p>
                <span className="inline-block text-[10px] text-slate-400 font-mono">
                  {pillar.reference}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
