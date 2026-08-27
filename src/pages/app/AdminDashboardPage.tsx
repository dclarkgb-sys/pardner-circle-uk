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
  X,
  Download,
  Activity,
  History,
  Shield,
  FileSpreadsheet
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
  const [selectedTab, setSelectedTab] = useState<'circles' | 'users' | 'kyc' | 'health' | 'audit' | 'compliance'>('kyc');

  const totalActiveCircles = circles.filter(c => c.status === 'active' || c.status === 'open').length;
  const totalRounds = circles.reduce((acc, c) => acc + (c.currentRound || 1), 0);
  const pendingKycCount = kycSubmissions.filter(s => s.status === 'in_review' || s.status === 'pending').length;

  const filteredSubmissions = kycSubmissions.filter(s => 
    s.userName.toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.userEmail.toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.id.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const sampleUsers = [
    { id: 'usr-1', name: 'Marcus Campbell', email: 'marcus.campbell@example.co.uk', role: 'Member', circlesCount: 3, onTimeRate: 100, kycTier: 'Tier 2 (Verified)', status: 'Active' },
    { id: 'usr-2', name: 'Aisha Okonkwo', email: 'aisha.okonkwo@example.co.uk', role: 'Organiser', circlesCount: 5, onTimeRate: 100, kycTier: 'Tier 3 (Organiser)', status: 'Active' },
    { id: 'usr-3', name: 'Grace Taylor', email: 'grace.t@example.co.uk', role: 'Member', circlesCount: 2, onTimeRate: 98, kycTier: 'Tier 2 (Verified)', status: 'Active' },
    { id: 'usr-4', name: 'Hannah Clarke', email: 'hannah.c@example.co.uk', role: 'Member', circlesCount: 1, onTimeRate: 100, kycTier: 'Tier 1 (Basic)', status: 'Active' },
    { id: 'usr-5', name: 'Leroy Johnson', email: 'leroy.j@example.co.uk', role: 'Member', circlesCount: 2, onTimeRate: 94, kycTier: 'Tier 2 (Verified)', status: 'Active' },
  ];

  const sampleAuditLogs = [
    { id: 'log-1', timestamp: '2026-08-22 14:32:05', event: 'KYC Document Verified', actor: 'Compliance Officer (Auto)', target: 'USR-88219 (Marcus C.)', hash: '8f4b29c01824a73e' },
    { id: 'log-2', timestamp: '2026-08-22 12:15:10', event: 'Hand Payout Completed', actor: 'Brixton Circle #12 Organiser', target: 'Position #3 (£2,000)', hash: '3e11a9c40b82f641' },
    { id: 'log-3', timestamp: '2026-08-22 09:00:22', event: 'Circle Charter Certified', actor: 'System Governance Engine', target: 'CHT-BRX12-001', hash: '992a7cc44e112d8a' },
    { id: 'log-4', timestamp: '2026-08-21 18:45:00', event: 'Contribution Settlement Logged', actor: 'Direct Faster Payment', target: 'Round 8 (£200)', hash: '5b839aa102c77f09' },
  ];

  const handleExportRecords = () => {
    alert('Exporting complete non-custodial platform records as CSV/JSON audit package...');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans pb-12 animate-in fade-in duration-200">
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
            Pardner Governance, KYC & Platform Oversight
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Audit member identity submissions, review organizer verification tiers, and supervise non-custodial rotation ledgers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportRecords}
            className="py-2 px-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export Records</span>
          </button>
          <span className="px-3 py-2 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-xl text-xs font-bold">
            Role: {activeRole || userProfile?.role || 'Admin'}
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
          title="System Health Score"
          value="98 / 100"
          subtitle="🟢 High Trust Benchmark"
          icon={Activity}
        />
        <StatCard
          title="Pending KYC Queue"
          value={pendingKycCount.toString()}
          subtitle={pendingKycCount > 0 ? 'Awaiting compliance review' : 'All verifications up to date'}
          icon={pendingKycCount > 0 ? Clock : CheckCircle2}
        />
      </div>

      {/* 6 Tabs as specified in Section 15 */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto">
            {[
              { key: 'circles', label: '1. All Circles', count: circles.length },
              { key: 'users', label: '2. All Users', count: sampleUsers.length },
              { key: 'kyc', label: `3. KYC Verification Queue (${pendingKycCount})` },
              { key: 'health', label: '4. System Health & Risk' },
              { key: 'audit', label: '5. Audit Logs' },
              { key: 'compliance', label: '6. Non-Custodial Compliance' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key as any)}
                className={`py-2 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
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
              placeholder="Search in admin console..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Tab 1: All Circles */}
        {selectedTab === 'circles' && (
          <div className="divide-y divide-slate-100">
            {circles.map((circle) => (
              <div key={circle.circleId} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{circle.circleName}</h3>
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      🟢 {circle.circleHealthScore || 95}/100 Health
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize">
                      {circle.status || 'Active'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    £{circle.contributionAmount} • {circle.paymentFrequency} • {circle.currentMembers}/{circle.maximumMembers} Members • Round {circle.currentRound || 1} of {circle.totalRounds || 10} • Organiser: {circle.administratorName || 'Aisha Okonkwo'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/app/circles/${circle.circleId}`}
                    className="py-2 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <span>View Circle</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: All Users */}
        {selectedTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">Member Name</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Circles</th>
                  <th className="py-3.5 px-4">On-Time Rate</th>
                  <th className="py-3.5 px-4">KYC Tier</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {sampleUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <span className="font-bold text-slate-900 block">{user.name}</span>
                      <span className="text-[11px] text-slate-500">{user.email}</span>
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-800">{user.role}</td>
                    <td className="py-4 px-4">{user.circlesCount} Circles</td>
                    <td className="py-4 px-4 font-bold text-emerald-700">{user.onTimeRate}%</td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full font-bold text-[10px]">
                        {user.kycTier}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full font-bold text-[10px]">
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: KYC Verification Queue */}
        {selectedTab === 'kyc' && (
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
                            className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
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

        {/* Tab 4: System Health & High-Risk Radar */}
        {selectedTab === 'health' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
                <span className="text-xs font-bold text-emerald-950 block">Platform Uptime</span>
                <span className="text-2xl font-extrabold text-emerald-800">99.98%</span>
                <p className="text-[11px] text-emerald-700">All Firestore synchronisations healthy</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-xs font-bold text-slate-900 block">Ledger Verification Hash Rate</span>
                <span className="text-2xl font-extrabold text-slate-900">100%</span>
                <p className="text-[11px] text-slate-500">Zero cryptographic inconsistencies</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-xs font-bold text-slate-900 block">Average Contribution Velocity</span>
                <span className="text-2xl font-extrabold text-slate-900">4.2 hrs</span>
                <p className="text-[11px] text-slate-500">Mean time from reminder to settlement</p>
              </div>
            </div>

            {/* Predictive Risk Radar Component */}
            <div>
              <HighRiskMembersSection />
            </div>
          </div>
        )}

        {/* Tab 5: Audit Logs */}
        {selectedTab === 'audit' && (
          <div className="divide-y divide-slate-100">
            <div className="p-4 bg-slate-50/80 flex items-center justify-between text-xs text-slate-500 font-bold uppercase tracking-wider">
              <span>Event / Timestamp</span>
              <span>Actor / Hash</span>
            </div>
            {sampleAuditLogs.map((log) => (
              <div key={log.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-slate-900">{log.event}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Target: {log.target}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">{log.timestamp}</p>
                </div>
                <div className="text-right space-y-0.5">
                  <span className="text-xs font-semibold text-slate-700 block">{log.actor}</span>
                  <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Hash: {log.hash}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 6: Non-Custodial Compliance */}
        {selectedTab === 'compliance' && (
          <div className="p-6 space-y-6">
            <div className="p-5 bg-emerald-50/80 rounded-2xl border border-emerald-200 text-xs text-slate-800 space-y-2">
              <span className="font-bold text-emerald-950 text-sm block">UK Non-Custodial Administrative Record-Keeping Compliance</span>
              <p className="leading-relaxed text-emerald-900">
                Pardner Circle UK is exclusively an administrative record-keeping system. The platform never holds, transmits, pools, or custodies consumer funds. Peer-to-peer contributions are directly executed between participants via UK Faster Payments.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                <span className="text-xs font-bold text-slate-900 block">Dispute Escalation Rate</span>
                <span className="text-2xl font-extrabold text-emerald-700">0.0%</span>
                <p className="text-[11px] text-slate-500">Zero active disputes across all circles</p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                <span className="text-xs font-bold text-slate-900 block">Charter Agreement Sign-rate</span>
                <span className="text-2xl font-extrabold text-emerald-700">100%</span>
                <p className="text-[11px] text-slate-500">All participating members verified</p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                <span className="text-xs font-bold text-slate-900 block">Cryptographic Integrity</span>
                <span className="text-2xl font-extrabold text-emerald-700">Verified</span>
                <p className="text-[11px] text-slate-500">Immutable settlement records</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
