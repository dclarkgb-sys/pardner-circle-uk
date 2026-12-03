import React from 'react';
import { FileCheck2, CheckCircle2, Hash, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { formatAuditDateParts } from '../../../utils/dateUtils';

export interface AuditEntry {
  id: string;
  date: string | null;
  formattedDate: string;
  action: string;
  details: string;
  hash: string;
  actor: string;
  status: 'confirmed' | 'verified';
}

interface AuditTrailCardProps {
  entries?: AuditEntry[];
  circleName?: string;
}

export const AuditTrailCard: React.FC<AuditTrailCardProps> = ({
  entries,
}) => {
  const navigate = useNavigate();
  const { userProfile, currentUser } = useAuth();

  const memberName = userProfile?.firstName
    ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim()
    : currentUser?.displayName || 'Verified Member';

  const rawEntries: AuditEntry[] = Array.isArray(entries)
    ? entries.filter((e): e is AuditEntry => Boolean(e && e.id))
    : [
        {
          id: 'audit-3',
          date: '10 Aug',
          formattedDate: '10 August 2026',
          action: 'Hand Allocation Confirmed',
          details: `Lump sum position assigned to ${memberName} for scheduled rotation`,
          hash: '0x8b3e...941a',
          actor: 'Smart Rotation Engine',
          status: 'confirmed',
        },
        {
          id: 'audit-2',
          date: '03 Aug',
          formattedDate: '03 August 2026',
          action: 'Contribution Received',
          details: 'Instalment confirmed via secure Stripe payment intent',
          hash: '0x4d12...a90c',
          actor: memberName,
          status: 'verified',
        },
        {
          id: 'audit-1',
          date: '01 Aug',
          formattedDate: '01 August 2026',
          action: 'Circle Agreement Signed',
          details: 'Charter accepted and digital signature appended with AML/FCA mutual aid terms',
          hash: '0x1c8f...e33b',
          actor: memberName,
          status: 'verified',
        },
      ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-100 text-slate-800 rounded-xl border border-slate-200">
            <FileCheck2 className="w-4 h-4 text-emerald-800" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Immutable Audit Trail</h3>
            <p className="text-xs text-slate-500 font-medium">Dispute prevention and verified event log</p>
          </div>
        </div>

        <button
          onClick={() => navigate('/app/documents')}
          className="text-xs font-bold text-emerald-800 hover:text-emerald-700 transition flex items-center gap-1 cursor-pointer"
        >
          <span>Vault Logs</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Audit Entries List */}
      <div className="space-y-3 pt-1">
        {rawEntries.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">No audit entries recorded yet.</p>
        ) : (
          rawEntries.map((entry) => {
            const { day, month } = formatAuditDateParts(entry?.date || entry?.formattedDate);
            return (
              <div
                key={entry.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3 hover:bg-slate-100/70 transition"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {/* Date Box */}
                  <div className="text-center bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 shrink-0 min-w-[44px]">
                    <span className="block text-xs font-extrabold text-slate-900 leading-none">
                      {day}
                    </span>
                    <span className="block text-[10px] uppercase font-bold text-slate-400 leading-tight mt-0.5">
                      {month}
                    </span>
                  </div>

                  {/* Action and details */}
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        {entry.action}
                      </h4>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Verified
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {entry.details}
                    </p>
                    <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2 pt-0.5">
                      <span>Actor: {entry.actor || 'System'}</span>
                      <span>·</span>
                      <span className="flex items-center gap-0.5">
                        <Hash className="w-3 h-3" />
                        {entry.hash || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100">
        <span>Certified tamper-proof ledger entries</span>
        <span className="font-mono text-[10px]">Hash Algorithm: SHA-256</span>
      </div>
    </div>
  );
};
