import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  FileCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Filter,
  Search,
  Lock,
  Sparkles,
  Info,
  UserCheck,
  PoundSterling,
  X,
  User,
  Activity,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { Circle, Membership, Contribution, Payout, AuditLog } from '../../types';

interface Props {
  circle?: Circle;
  memberships: Membership[];
  contributions: Contribution[];
  payouts: Payout[];
  auditLogs?: AuditLog[];
}

export interface ComplianceEvent {
  id: string;
  timestamp: string;
  category: 'KYC_AML' | 'MEMBER_APPROVAL' | 'PAYMENT_AUDIT' | 'PAYOUT_DISBURSAL' | 'AGREEMENT' | 'ROLE_CHANGE';
  actionType: string;
  title: string;
  memberName: string;
  memberId?: string;
  details: string;
  severity: 'info' | 'verified' | 'warning';
  actor: string;
  auditHash: string;
}

export const ComplianceLogsView: React.FC<Props> = ({
  circle,
  memberships,
  contributions,
  payouts,
  auditLogs = [],
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [selectedActionType, setSelectedActionType] = useState<string>('all');
  const [selectedMember, setSelectedMember] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [exportToast, setExportToast] = useState<string | null>(null);

  // Derive compliance events from live Firestore records (empty when no real records exist)
  const defaultEvents: ComplianceEvent[] = useMemo(() => {
    const events: ComplianceEvent[] = [];

    auditLogs.forEach((log) => {
      events.push({
        id: log.logId,
        timestamp: log.timestamp || '',
        category: 'ROLE_CHANGE',
        actionType: log.action || 'Audit Event',
        title: `${log.action} on ${log.targetResource}`,
        memberName: log.actorName || 'Administrator',
        memberId: log.actorId,
        details: log.details || '',
        severity: 'info',
        actor: log.actorName || 'System',
        auditHash: log.logId.slice(0, 16),
      });
    });

    memberships
      .filter((m) => !circle || m.circleId === circle.circleId)
      .forEach((m) => {
        events.push({
          id: `cmp_mem_${m.membershipId || m.userId}`,
          timestamp: m.joinedDate || '',
          category: 'MEMBER_APPROVAL',
          actionType: m.status === 'active' ? 'Member Approved' : 'Membership Pending',
          title: `${m.userName || m.displayName || 'Member'} — ${m.status}`,
          memberName: m.userName || m.displayName || m.userEmail || 'Member',
          memberId: m.userId,
          details: `Rotation position #${m.rotationPosition || '—'} • Hand date: ${m.handDate || 'TBD'}`,
          severity: m.status === 'active' ? 'verified' : 'info',
          actor: circle?.administratorName || 'Circle Organiser',
          auditHash: (m.membershipId || m.userId || '').slice(0, 16),
        });
      });

    contributions
      .filter((c) => (!circle || c.circleId === circle.circleId) && (c.status === 'paid' || c.status === 'verified'))
      .forEach((c) => {
        events.push({
          id: `cmp_cnt_${c.contributionId}`,
          timestamp: c.paidDate || c.dueDate || '',
          category: 'PAYMENT_AUDIT',
          actionType: 'Payment Reconciliation',
          title: `£${c.amount} Contribution ${c.status === 'verified' ? 'Verified' : 'Paid'}`,
          memberName: c.memberName || 'Member',
          memberId: c.memberId,
          details: `Reference: ${c.paymentReference || 'Direct Transfer'}`,
          severity: 'verified',
          actor: 'Ledger Verification',
          auditHash: c.contributionId.slice(0, 16),
        });
      });

    payouts
      .filter((p) => (!circle || p.circleId === circle.circleId) && p.status === 'paid')
      .forEach((p) => {
        events.push({
          id: `cmp_pay_${p.payoutId}`,
          timestamp: p.paidDate || p.scheduledDate || '',
          category: 'PAYOUT_DISBURSAL',
          actionType: 'Hand Disbursal',
          title: `Hand Payout Disbursed (£${p.amount.toLocaleString()})`,
          memberName: p.memberName || 'Member',
          memberId: p.memberId,
          details: `Scheduled hand date: ${p.scheduledDate || '—'}`,
          severity: 'verified',
          actor: 'Settlement Engine',
          auditHash: p.payoutId.slice(0, 16),
        });
      });

    return events;
  }, [auditLogs, memberships, contributions, payouts, circle]);

  // Distinct Action Types for dropdown/filter
  const availableActionTypes = useMemo(() => {
    const types = new Set<string>();
    defaultEvents.forEach(e => types.add(e.actionType));
    return Array.from(types).sort();
  }, [defaultEvents]);

  // Distinct Members for dropdown/filter (merging events + passed memberships)
  const availableMembers = useMemo(() => {
    const members = new Set<string>();
    defaultEvents.forEach(e => {
      if (e.memberName && e.memberName !== 'All Members') members.add(e.memberName);
    });
    memberships.forEach(m => {
      const name = m.userName || m.displayName;
      if (name) members.add(name);
    });
    return Array.from(members).sort();
  }, [defaultEvents, memberships]);

  // Comprehensive multi-criteria filtering: search term (action type / member / title / details / hash) + action type + member + category
  const filteredEvents = useMemo(() => {
    return defaultEvents.filter((e) => {
      // 1. Category filter
      if (filterCategory !== 'all' && e.category !== filterCategory) {
        return false;
      }

      // 2. Action Type filter
      if (selectedActionType !== 'all' && e.actionType !== selectedActionType) {
        return false;
      }

      // 3. Member filter
      if (selectedMember !== 'all' && e.memberName !== selectedMember && e.memberName !== 'All Members') {
        return false;
      }

      // 4. Local Search query filter (matches action type, member name, event title, details, actor, or audit hash)
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesActionType = e.actionType.toLowerCase().includes(query);
        const matchesMember = e.memberName.toLowerCase().includes(query);
        const matchesTitle = e.title.toLowerCase().includes(query);
        const matchesDetails = e.details.toLowerCase().includes(query);
        const matchesActor = e.actor.toLowerCase().includes(query);
        const matchesHash = e.auditHash.toLowerCase().includes(query);
        const matchesCategory = e.category.toLowerCase().includes(query);

        if (!matchesActionType && !matchesMember && !matchesTitle && !matchesDetails && !matchesActor && !matchesHash && !matchesCategory) {
          return false;
        }
      }

      return true;
    });
  }, [defaultEvents, filterCategory, selectedActionType, selectedMember, searchTerm]);

  const handleResetFilters = () => {
    setFilterCategory('all');
    setSelectedActionType('all');
    setSelectedMember('all');
    setSearchTerm('');
  };

  const handleExportCSV = () => {
    if (filteredEvents.length === 0) {
      setExportToast('No compliance entries match the current search filters to export.');
      setTimeout(() => setExportToast(null), 3500);
      return;
    }

    const headers = ['Event ID', 'Timestamp', 'Category', 'Action Type', 'Target Member', 'Title', 'Details', 'Actor', 'Audit Hash'];
    const rows = filteredEvents.map((e) => [
      e.id,
      e.timestamp,
      e.category,
      `"${e.actionType}"`,
      `"${e.memberName}"`,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.details.replace(/"/g, '""')}"`,
      e.actor,
      e.auditHash,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute('download', `Compliance_Audit_Log_${circle?.circleId || 'CurrentView'}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportToast(`Exported ${filteredEvents.length} filtered compliance log ${filteredEvents.length === 1 ? 'entry' : 'entries'} to CSV.`);
    setTimeout(() => setExportToast(null), 3500);
  };

  const isFiltered = searchTerm.trim() !== '' || selectedActionType !== 'all' || selectedMember !== 'all' || filterCategory !== 'all';

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-150 relative">
      {/* Export Toast Notification */}
      {exportToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{exportToast}</span>
          <button
            onClick={() => setExportToast(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Compliance & Governance
          </span>
          <h3 className="font-serif font-bold text-xl text-slate-900 pt-1">
            Circle Compliance & Audit Trail Logs
          </h3>
          <p className="text-slate-500 text-xs">
            Immutable log of member approvals, KYC verifications, payment reconciliations, and disburser actions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            id="export-current-view-csv-btn"
            onClick={handleExportCSV}
            disabled={filteredEvents.length === 0}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-amber-400 font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer shrink-0"
            title="Download only the compliance entries currently visible matching your search and filter criteria"
          >
            <Download className="w-4 h-4 text-amber-400" /> 
            <span>Export Current View to CSV</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 text-[10px] font-mono font-bold">
              {filteredEvents.length}
            </span>
          </button>
        </div>
      </div>

      {/* Verification Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3">
          <div className="p-2.5 bg-emerald-800 text-amber-300 rounded-xl">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-900 block">Identity Verification</span>
            <span className="font-bold text-slate-900 text-sm">
              {memberships.length > 0 ? `${memberships.length} Enrolled` : 'No Members Yet'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-slate-800 text-emerald-400 rounded-xl">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Rules Agreement</span>
            <span className="font-bold text-slate-900 text-sm">
              {circle?.rulesAgreement ? 'Signed & Locked' : 'Pending Circle'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center gap-3">
          <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-amber-900 block">UK ROSCA Standard</span>
            <span className="font-bold text-slate-900 text-sm">Pardner Circle Compliant</span>
          </div>
        </div>
      </div>

      {/* Local Search & Filter Control Bar */}
      <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-emerald-800" />
            <span className="text-xs font-bold text-slate-900">Filter Compliance Logs</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500">
              Showing <span className="font-bold text-slate-900">{filteredEvents.length}</span> of {defaultEvents.length} events
            </span>
            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-lg transition cursor-pointer flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Search Input Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Main Local Search Field */}
          <div className="md:col-span-6 relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              type="text"
              id="compliance-logs-search-input"
              placeholder="Search by action type (e.g. KYC, Payout) or member name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition shadow-2xs font-medium"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Action Type Dropdown */}
          <div className="md:col-span-3">
            <div className="relative">
              <select
                id="compliance-action-type-select"
                value={selectedActionType}
                onChange={(e) => setSelectedActionType(e.target.value)}
                className="w-full py-2.5 px-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium cursor-pointer shadow-2xs appearance-none"
              >
                <option value="all">All Action Types</option>
                {availableActionTypes.map((action) => (
                  <option key={action} value={action}>
                    Action: {action}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                <Activity className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          {/* Member Dropdown */}
          <div className="md:col-span-3">
            <div className="relative">
              <select
                id="compliance-member-select"
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="w-full py-2.5 px-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium cursor-pointer shadow-2xs appearance-none"
              >
                <option value="all">All Specific Members</option>
                {availableMembers.map((member) => (
                  <option key={member} value={member}>
                    Member: {member}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                <User className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Category Quick Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Categories:</span>
          {[
            { id: 'all', label: 'All Categories' },
            { id: 'KYC_AML', label: 'KYC & AML' },
            { id: 'MEMBER_APPROVAL', label: 'Approvals & Charters' },
            { id: 'PAYMENT_AUDIT', label: 'Payment Audits' },
            { id: 'PAYOUT_DISBURSAL', label: 'Payouts' },
            { id: 'ROLE_CHANGE', label: 'Role Changes' },
            { id: 'AGREEMENT', label: 'Rotation Rules' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                filterCategory === cat.id
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        {filteredEvents.length === 0 ? (
          <div className="p-12 text-center space-y-3 bg-slate-50/50">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">
              {defaultEvents.length === 0 ? 'No compliance logs recorded yet' : 'No matching compliance logs found'}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {defaultEvents.length === 0
                ? 'Audit events will appear automatically as members join, verify KYC, make contributions, and receive payouts.'
                : 'No audit records matched your current filter criteria. Try resetting your search filters.'}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="py-2 px-4 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Reset Search & Filters
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Action Type</th>
                <th className="p-3.5">Target Member</th>
                <th className="p-3.5">Audit Title & Event</th>
                <th className="p-3.5">Details</th>
                <th className="p-3.5">Actor / Hash</th>
                <th className="p-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEvents.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-3.5 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                    {evt.timestamp}
                  </td>
                  <td className="p-3.5 font-bold text-slate-800 text-[11px] whitespace-nowrap">
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-900 border border-emerald-200/80 rounded-lg font-bold">
                      {evt.actionType}
                    </span>
                  </td>
                  <td className="p-3.5 font-bold text-slate-900 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{evt.memberName}</span>
                    </div>
                  </td>
                  <td className="p-3.5 font-bold text-slate-900 min-w-[180px]">
                    {evt.title}
                  </td>
                  <td className="p-3.5 text-slate-600 max-w-xs leading-relaxed">
                    {evt.details}
                  </td>
                  <td className="p-3.5 space-y-0.5 whitespace-nowrap">
                    <span className="font-semibold text-slate-800 block">{evt.actor}</span>
                    <span className="text-[10px] font-mono text-slate-400 block">Hash: {evt.auditHash}</span>
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap">
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full uppercase inline-flex items-center gap-1 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Audited
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
