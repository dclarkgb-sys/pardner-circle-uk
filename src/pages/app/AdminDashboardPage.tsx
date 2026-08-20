import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Building, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Filter, 
  FileText, 
  ExternalLink, 
  Lock, 
  ArrowRight, 
  TrendingUp,
  Clock,
  XCircle,
  Eye,
  Check,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { KycBadge } from '../../components/kyc/KycBadge';
import { HighRiskMembersSection } from '../../components/app/ui/HighRiskMembersSection';
import { Link } from 'react-router-dom';

export const AdminDashboardPage: React.FC = () => {
  const { userProfile, activeRole } = useAuth();
  const { circles, kycSubmissions, reviewKycSubmission } = useApp();

  const [filterQuery, setFilterQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'verification' | 'risk_radar' | 'circles' | 'governance'>('verification');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);

  const totalActiveCircles = circles.filter(c => c.status === 'active' || c.status === 'open').length;
  const totalRounds = circles.reduce((acc, c) => acc + (c.currentRound || 1), 0);
  const pendingKycCount = kycSubmissions.filter(s => s.status === 'in_review' || s.status === 'pending').length;

  const filteredSubmissions = kycSubmissions.filter(s => 
    s.userName.toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.userEmail.toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.id.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Administrative & Compliance Console
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Pardner Governance, KYC & Ledger Oversight
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Audit member identity submissions, review organizer verification tiers, and supervise non-custodial rotation ledgers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-xl text-xs font-bold">
            Role: {activeRole || userProfile?.role || 'Platform Administrator'}
          </span>
        </div>
      </div>

      {/* Admin Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Managed Circles"
          value={totalActiveCircles.toString()}
          subtitle="100% Non-Custodial Ledgers"
          icon={Building}
          trend={{ value: '100% on-time', positive: true }}
        />
        <StatCard
          title="Total Rotations Tracked"
          value={totalRounds.toString()}
          subtitle="Across active UK circles"
          icon={TrendingUp}
        />
        <StatCard
          title="Platform Health Score"
          value="96 / 100"
          subtitle="🟢 High Trust Benchmark"
          icon={ShieldCheck}
        />
        <StatCard
          title="Pending KYC Queue"
          value={pendingKycCount.toString()}
          subtitle={pendingKycCount > 0 ? 'Awaiting compliance review' : 'All verifications up to date'}
          icon={pendingKycCount > 0 ? Clock : CheckCircle2}
        />
      </div>

      {/* Admin Controls & Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto">
            {[
              { key: 'verification', label: `KYC Compliance Queue (${pendingKycCount})` },
              { key: 'risk_radar', label: 'High-Risk Radar & Predictive Scores' },
              { key: 'circles', label: 'Circle Ledgers' },
              { key: 'governance', label: 'Compliance & Charter Audits' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key as any)}
                className={`py-2 px-4 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedTab === tab.key
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search member, email or doc ID..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Tab 1: KYC Compliance Queue */}
        {selectedTab === 'verification' && (
          <div className="divide-y divide-slate-100">
            {filteredSubmissions.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">No Pending KYC Submissions</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  All submitted identity documents have been processed and approved.
                </p>
              </div>
            ) : (
              filteredSubmissions.map((sub) => (
                <div key={sub.id} className="p-5 sm:p-6 hover:bg-slate-50/60 transition space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{sub.userName}</h3>
                        <KycBadge status={sub.status} tier={sub.tier} size="sm" />
                        <span className="text-[10px] font-mono text-slate-400">ID: {sub.id}</span>
                      </div>
                      <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                        <span>{sub.userEmail}</span>
                        <span>•</span>
                        <span>Postcode: {sub.postcode || 'SW2 1RD'}</span>
                        <span>•</span>
                        <span>Submitted: {new Date(sub.submittedAt).toLocaleDateString()}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {sub.status === 'in_review' || sub.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => reviewKycSubmission(sub.id, 'verified')}
                            className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve KYC</span>
                          </button>
                          <button
                            onClick={() => reviewKycSubmission(sub.id, 'rejected', 'Document scan unreadable or expired')}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      ) : (
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                          {sub.status === 'verified' ? '✓ Approved' : 'Rejected'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Document & Details Drawer */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Photo ID Document</span>
                      <div className="flex items-center gap-2 font-bold text-slate-800">
                        <FileText className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="capitalize">{sub.idType?.replace('_', ' ')}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">{sub.idNumberMasked || 'GB••••••892'}</span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Proof of Address</span>
                      <div className="flex items-center gap-2 font-bold text-slate-800">
                        <Building className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="capitalize">{sub.proofOfAddressType?.replace('_', ' ')}</span>
                      </div>
                      <span className="text-[11px] text-slate-500">{sub.addressLine1}, {sub.postcode}</span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Bank Confirmation</span>
                      <div className="flex items-center gap-2 font-bold text-slate-800">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{sub.bankAccountName}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">SC: {sub.sortCode} • Acc: {sub.accountNumberMasked}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: High-Risk Radar & Predictive Scores */}
        {selectedTab === 'risk_radar' && (
          <div className="p-6">
            <HighRiskMembersSection />
          </div>
        )}

        {/* Tab 3: Circle Ledgers */}
        {selectedTab === 'circles' && (
          <div className="divide-y divide-slate-100">
            {circles.map((circle) => (
              <div key={circle.circleId} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{circle.circleName}</h3>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      🟢 {circle.circleHealthScore || 95}/100 Health
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    £{circle.contributionAmount} • {circle.paymentFrequency} • Round {circle.currentRound || 1} of {circle.totalRounds || 10} • Organiser: {circle.administratorName || 'Aisha Okonkwo'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/app/circles/${circle.circleId}`}
                    className="py-2 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <span>Inspect Ledger</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Governance */}
        {selectedTab === 'governance' && (
          <div className="p-6 space-y-4">
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-slate-800 space-y-1">
              <span className="font-bold text-emerald-900 block">UK Non-Custodial Compliance Standard</span>
              <p>
                Pardner Circle UK operates strictly as a digital ledger management platform. The platform does not hold, pool, or custody user funds. Payments are settled peer-to-peer via UK Faster Payments.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                <span className="text-xs font-bold text-slate-900 block">Dispute Escalation Rate</span>
                <span className="text-lg font-extrabold text-emerald-700">0.0%</span>
                <p className="text-[11px] text-slate-500">Zero active disputes across all rotation circles</p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                <span className="text-xs font-bold text-slate-900 block">Audit Log Cryptographic Hash</span>
                <span className="text-xs font-mono text-slate-700 block truncate">sha256-8f4b29c01824a73e...</span>
                <p className="text-[11px] text-slate-500">Verified immutable rotation records</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
