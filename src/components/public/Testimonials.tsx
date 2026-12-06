import React from 'react';
import { ShieldCheck, FileCheck2, BellRing, Users, Lock, Sparkles, CheckCircle2 } from 'lucide-react';

interface GovernancePillar {
  id: string;
  title: string;
  badge: string;
  description: string;
  highlights: string[];
  icon: 'shield' | 'bell' | 'receipt' | 'users';
}

export const Testimonials: React.FC = () => {
  const pillars: GovernancePillar[] = [
    {
      id: 'non-custodial',
      title: 'Non-Custodial Record-Keeping',
      badge: 'UK Architecture',
      description:
        'Pardner Circle UK is software for organising community circles. We never hold pool funds or operate as a bank—members contribute directly while every record stays transparent.',
      highlights: ['Zero pool fund custody', 'Immutable contribution history'],
      icon: 'shield',
    },
    {
      id: 'reminders',
      title: 'Automated Payment Reminders',
      badge: '48-Hour Alerts',
      description:
        'Every member receives clear, scheduled email reminders ahead of contribution due dates and upcoming Hand rotations so nothing is missed.',
      highlights: ['Scheduled due-date notices', 'Rotation hand countdowns'],
      icon: 'bell',
    },
    {
      id: 'receipts',
      title: 'Audit-Ready Digital Receipts',
      badge: 'Document Vault',
      description:
        'Confirmed contributions automatically generate downloadable PDF receipts and signed circle agreements stored securely for every participant.',
      highlights: ['Timestamped PDF receipts', 'Signed member charters'],
      icon: 'receipt',
    },
    {
      id: 'transparency',
      title: 'Clear Rotation Governance',
      badge: 'Member Trust',
      description:
        'Circle organisers and members share a single source of truth for rotation order, payment status, and completion milestones from round one to final hand.',
      highlights: ['Fixed rotation schedules', 'Role-based circle oversight'],
      icon: 'users',
    },
  ];

  const renderIcon = (icon: GovernancePillar['icon']) => {
    switch (icon) {
      case 'shield':
        return <Lock className="w-5 h-5 text-emerald-400" />;
      case 'bell':
        return <BellRing className="w-5 h-5 text-amber-400" />;
      case 'receipt':
        return <FileCheck2 className="w-5 h-5 text-emerald-400" />;
      case 'users':
        return <Users className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <section className="py-16 bg-white text-slate-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-3.5 py-1 rounded-full border border-amber-200 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Platform Safeguards
          </span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">
            Built Around Transparency &amp; Accountability
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Designed to preserve traditional UK community savings circles with verifiable digital records, clear rotation schedules, and strict member protections.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {pillars.map((pillar) => (
            <div
              key={pillar.id}
              className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-lg flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
                      {renderIcon(pillar.icon)}
                    </div>
                    <h3 className="font-serif font-bold text-lg text-white">{pillar.title}</h3>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/15 text-emerald-300 rounded-full text-[11px] font-bold border border-emerald-500/30 whitespace-nowrap">
                    {pillar.badge}
                  </span>
                </div>

                <p className="text-slate-300 text-sm leading-relaxed">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                {pillar.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-800/70"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center gap-2.5 text-xs text-slate-600 text-center">
          <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0" />
          <span>
            Independent member-verified ledgers — every participant sees the same live circle records.
          </span>
        </div>
      </div>
    </section>
  );
};
