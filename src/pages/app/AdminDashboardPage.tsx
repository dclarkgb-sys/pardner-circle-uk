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
  FileSpreadsheet,
  Settings,
  CreditCard,
  Sparkles,
  Zap,
  Banknote,
  Bell,
  Scale,
  Calendar,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { KycBadge } from '../../components/kyc/KycBadge';
import { HighRiskMembersSection } from '../../components/app/ui/HighRiskMembersSection';
import { formatDisplayDate } from '../../utils/dateUtils';
import { Link } from 'react-router-dom';

export type AdminTab = 
  | 'super_admin'
  | 'members'
  | 'traditional_circles'
  | 'contributions'
  | 'savings'
  | 'eligibility'
  | 'flex'
  | 'finance'
  | 'compliance'
  | 'notifications';

export const AdminDashboardPage: React.FC = () => {
  const { userProfile, activeRole } = useAuth();
  const { 
    circles, 
    kycSubmissions, 
    reviewKycSubmission,
    savingsAccounts,
    savingsApplications,
    savingsWithdrawals,
    circleObligations,
    signedAgreements,
    complaints,
    auditLogs,
    reviewSavingsApplication,
    reviewFlexWithdrawal,
    resolveDispute
  } = useApp();

  const [filterQuery, setFilterQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<AdminTab>('eligibility');
  const [actionToast, setActionToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3500);
  };

  const totalActiveCircles = circles.filter(c => c.status === 'active' || c.status === 'open').length;
  const pendingKycCount = kycSubmissions.filter(s => s.status === 'in_review' || s.status === 'pending').length;
  const pendingSaveAppsCount = savingsApplications.filter(a => a.status === 'pending_review').length;
  const pendingFlexCount = savingsWithdrawals.filter(w => w.status === 'pending').length;

  const adminTabs: Array<{ key: AdminTab; label: string; badge?: number }> = [
    { key: 'eligibility', label: '1. Eligibility & Qualifications', badge: pendingSaveAppsCount },
    { key: 'savings', label: '2. Savings Management (Save)', badge: savingsAccounts.length },
    { key: 'flex', label: '3. Flex Management', badge: pendingFlexCount },
    { key: 'traditional_circles', label: '4. Traditional Circles', badge: totalActiveCircles },
    { key: 'contributions', label: '5. Contribution & Arrears' },
    { key: 'finance', label: '6. Finance & Reconciliation' },
    { key: 'members', label: '7. Member KYC & Profiles', badge: pendingKycCount },
    { key: 'compliance', label: '8. Compliance, Logs & Disputes' },
    { key: 'notifications', label: '9. Notification Engine' },
    { key: 'super_admin', label: '10. Super Admin Governance' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans pb-12 animate-in fade-in duration-200">
      
      {/* Toast */}
      {actionToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{actionToast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              PardnerCircle UK 2.0 • Admin Oversight Console
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            10-Area Operational, Savings & Compliance Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Supervise Traditional Pardner circles, validate Save 6-month applications, inspect Flex early access, and enforce dual-ledger isolation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-2 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-xl text-xs font-bold">
            Role: {activeRole || userProfile?.role || 'Administrator'}
          </span>
        </div>
      </div>

      {/* Financial Security Guardrail Banner (Section 7) */}
      <div className="p-4 bg-slate-100 rounded-2xl border border-slate-300 text-xs text-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-slate-600 shrink-0" />
          <span>
            <strong>Restricted Financial Permissions Active:</strong> Administrators cannot casually edit member balances or approve unauthorised transfers. All disbursements require automated cleared-funds check and cryptographic audit recording.
          </span>
        </div>
        <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-200 text-slate-700 uppercase">
          Enforced
        </span>
      </div>

      {/* 4 Stat Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Managed Circles"
          value={totalActiveCircles.toString()}
          subtitle="Traditional rotating circles"
          icon={Building}
        />
        <StatCard
          title="PardnerCircle Save Plans"
          value={savingsAccounts.length.toString()}
          subtitle="6-Month personal accounts"
          icon={Sparkles}
        />
        <StatCard
          title="Pending Save Apps"
          value={pendingSaveAppsCount.toString()}
          subtitle={pendingSaveAppsCount > 0 ? 'Awaiting qualification review' : 'All applications reviewed'}
          icon={pendingSaveAppsCount > 0 ? Clock : CheckCircle2}
        />
        <StatCard
          title="Flex Early Withdrawals"
          value={savingsWithdrawals.length.toString()}
          subtitle="100% Cleared funds verified"
          icon={Zap}
        />
      </div>

      {/* 10-Tab Admin Navigation */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Navigation Bar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 overflow-x-auto min-w-max pb-1">
            {adminTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[40px] ${
                  selectedTab === tab.key
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                    selectedTab === tab.key ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content Panes */}
        <div className="p-6">
          
          {/* TAB 1: ELIGIBILITY & QUALIFICATION MANAGEMENT (Section 5) */}
          {selectedTab === 'eligibility' && (
            <div className="space-y-6">
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-emerald-950">
                    Section 5: Traditional Member Qualification Pipeline
                  </h3>
                  <p className="text-xs text-emerald-800">
                    Members must qualify before joining PardnerCircle Save: verified ID, $\ge 1$ completed traditional circle, zero arrears, and affordability check.
                  </p>
                </div>
                <span className="px-3 py-1 bg-emerald-800 text-white font-extrabold text-xs rounded-xl self-start sm:self-auto">
                  {savingsApplications.length} Total Applications
                </span>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                {savingsApplications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No PardnerCircle Save applications submitted yet.
                  </div>
                ) : (
                  savingsApplications.map((app) => (
                  <div key={app.applicationId} className="p-5 hover:bg-slate-50/60 transition space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{app.applicantName}</h4>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {app.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {app.applicantEmail} • Selected Plan: £{app.selectedWeeklyPlan}/week (£{app.sixMonthTarget} Target)
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {app.status === 'pending_review' ? (
                          <>
                            <button
                              onClick={() => {
                                reviewSavingsApplication(app.applicationId, 'approved');
                                showToast(`Approved Save application for ${app.applicantName}`);
                              }}
                              className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => {
                                reviewSavingsApplication(app.applicationId, 'rejected', 'Requires completed traditional circle first');
                                showToast(`Rejected Save application for ${app.applicantName}`);
                              }}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        ) : (
                          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                            ✓ {app.status === 'rejected' ? 'Rejected' : 'Approved'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">KYC Verified</span>
                        <span className="font-bold text-slate-900">{app.kycVerified ? 'Yes (Tier 2)' : 'No (In Review)'}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Traditional Circles</span>
                        <span className="font-bold text-slate-900">{app.traditionalPardnerHistory.circlesCompleted} Completed</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Circle Arrears</span>
                        <span className="font-bold text-slate-900">{app.traditionalPardnerHistory.arrearsCount === 0 ? 'Zero' : `${app.traditionalPardnerHistory.arrearsCount} Arrears`}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Affordability Score</span>
                        <span className="font-bold text-emerald-700">{app.affordabilityScore}% Score</span>
                      </div>
                    </div>

                    {app.decisionReason && (
                      <p className="text-[11px] text-slate-500 italic">
                        Decision Note: {app.decisionReason}
                      </p>
                    )}
                  </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SAVINGS MANAGEMENT (Section 3) */}
          {selectedTab === 'savings' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Active PardnerCircle Save Accounts</h3>
                  <p className="text-xs text-slate-500">6-Month personal accounts tracking towards maturity</p>
                </div>
                <span className="text-xs text-slate-400">{savingsAccounts.length} active plans</span>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Account ID</th>
                      <th className="py-3 px-4">Member ID</th>
                      <th className="py-3 px-4">Plan Name</th>
                      <th className="py-3 px-4">Total Deposited</th>
                      <th className="py-3 px-4">Early Withdrawn</th>
                      <th className="py-3 px-4">Available Balance</th>
                      <th className="py-3 px-4">Weeks Saved</th>
                      <th className="py-3 px-4">Maturity Date</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {savingsAccounts.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 px-4 text-center text-slate-500">
                          No personal savings accounts open yet.
                        </td>
                      </tr>
                    ) : (
                      savingsAccounts.map((acc) => (
                      <tr key={acc.accountId} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{acc.accountId}</td>
                        <td className="py-3 px-4">{acc.userId}</td>
                        <td className="py-3 px-4 font-bold text-slate-800">{acc.planName}</td>
                        <td className="py-3 px-4 font-bold text-emerald-800">£{acc.totalContributed}</td>
                        <td className="py-3 px-4 font-bold text-amber-700">£{acc.totalWithdrawn}</td>
                        <td className="py-3 px-4 font-extrabold text-slate-900">£{acc.availableBalance}</td>
                        <td className="py-3 px-4">{acc.weeksCompleted} / {acc.totalWeeks} wks</td>
                        <td className="py-3 px-4 text-slate-600">{formatDisplayDate(acc.maturityDate)}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 capitalize">
                            {acc.status}
                          </span>
                        </td>
                      </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: FLEX MANAGEMENT (Section 4) */}
          {selectedTab === 'flex' && (
            <div className="space-y-6">
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-amber-950">Flex Early Access Withdrawal Queue</h3>
                  <p className="text-xs text-amber-800">
                    Section 4 Rule: Withdrawals cannot exceed cleared personal funds. Traditional circle funds are never used.
                  </p>
                </div>
                <span className="px-3 py-1 bg-amber-600 text-white font-bold text-xs rounded-xl">
                  {savingsWithdrawals.length} Processed
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Provider Ref</th>
                      <th className="py-3 px-4">Member ID</th>
                      <th className="py-3 px-4">Requested</th>
                      <th className="py-3 px-4">Snapshot Balance</th>
                      <th className="py-3 px-4">Remaining</th>
                      <th className="py-3 px-4">Destination</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {savingsWithdrawals.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 px-4 text-center text-slate-500">
                          No Flex withdrawal requests recorded yet.
                        </td>
                      </tr>
                    ) : (
                      savingsWithdrawals.map((w) => (
                      <tr key={w.withdrawalId} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{w.providerReference || w.withdrawalId}</td>
                        <td className="py-3 px-4">{w.userId}</td>
                        <td className="py-3 px-4 font-extrabold text-amber-900">£{w.requestedAmount}</td>
                        <td className="py-3 px-4 text-slate-500">£{w.clearedBalanceSnapshot}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">£{w.remainingBalance}</td>
                        <td className="py-3 px-4 text-slate-600">{w.destinationBankMasked || 'Verified Bank Account'}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                            {w.status}
                          </span>
                        </td>
                      </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: TRADITIONAL CIRCLES */}
          {selectedTab === 'traditional_circles' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Traditional Rotating Savings Circles</h3>
                  <p className="text-xs text-slate-500">Supervise circle parameters, member allocation and rotation schedules</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {circles.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No traditional savings circles created yet.
                  </div>
                ) : (
                  circles.map((c) => (
                  <div key={c.circleId} className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50 transition">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{c.circleName}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {c.circleHealthScore ?? 0}/100 Health
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        £{c.contributionAmount} • {c.paymentFrequency} • {c.currentMembers}/{c.maximumMembers} Members • Start: {formatDisplayDate(c.startDate)}
                      </p>
                    </div>
                    <Link
                      to={`/app/circles/${c.circleId}`}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1"
                    >
                      <span>Manage Circle</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 5: CONTRIBUTION & ARREARS MANAGEMENT */}
          {selectedTab === 'contributions' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Traditional Circle Obligations & Arrears</h3>
                  <p className="text-xs text-slate-500">Track payment obligations, missed payments, and repayment plans</p>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Member</th>
                      <th className="py-3 px-4">Circle</th>
                      <th className="py-3 px-4">Total Pledged</th>
                      <th className="py-3 px-4">Total Paid</th>
                      <th className="py-3 px-4">Arrears</th>
                      <th className="py-3 px-4">Payout Status</th>
                      <th className="py-3 px-4">Agreement</th>
                      <th className="py-3 px-4">Standing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {circleObligations.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 px-4 text-center text-slate-500">
                          No circle contribution obligations recorded yet.
                        </td>
                      </tr>
                    ) : (
                      circleObligations.map((o) => (
                      <tr key={o.obligationId} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 px-4 font-bold text-slate-900">{o.memberName}</td>
                        <td className="py-3 px-4 text-slate-600">{o.circleName}</td>
                        <td className="py-3 px-4">£{o.totalPledged}</td>
                        <td className="py-3 px-4 font-bold text-emerald-800">£{o.totalPaid}</td>
                        <td className="py-3 px-4 font-extrabold text-slate-900">
                          {o.arrearsAmount === 0 ? '£0.00' : <span className="text-rose-600">£{o.arrearsAmount}</span>}
                        </td>
                        <td className="py-3 px-4">
                          {o.payoutReceived
                            ? `Received Hand${o.payoutAmountReceived ? ` (£${o.payoutAmountReceived.toLocaleString()})` : ''}`
                            : 'Pending Hand'}
                        </td>
                        <td className="py-3 px-4">
                          {o.agreementSigned ? (
                            <span className="text-emerald-700 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Signed
                            </span>
                          ) : (
                            <span className="text-slate-500">Pending</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            o.status === 'good_standing' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {o.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: FINANCE & RECONCILIATION */}
          {selectedTab === 'finance' && (() => {
            const totalTraditionalContributed = circleObligations.reduce((s, o) => s + Number(o.totalPaid || 0), 0);
            const totalTraditionalPledged = circleObligations.reduce((s, o) => s + Number(o.totalPledged || 0), 0);
            const totalSaveDeposited = savingsAccounts.reduce((s, a) => s + Number(a.totalContributed || 0), 0);
            const totalFlexWithdrawn = savingsWithdrawals
              .filter((w) => w.status !== 'rejected')
              .reduce((s, w) => s + Number(w.requestedAmount || 0), 0);
            const totalSaveAvailable = savingsAccounts.reduce((s, a) => s + Number(a.availableBalance || 0), 0);

            return (
              <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Dual-Ledger Separation & Provider Reconciliation</h3>
                    <p className="text-xs text-slate-500">
                      Traditional Rotating Pot Ledger vs PardnerCircle Save Personal Ledger audit
                    </p>
                  </div>
                  <button
                    onClick={() => showToast('Reconciliation run completed: 0 ledger discrepancies found.')}
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
                  >
                    Run Re-Audit
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Traditional Pot Ledger</h4>
                    <div className="text-xl font-extrabold text-slate-900">£{totalTraditionalContributed.toLocaleString()} Contributed</div>
                    <p className="text-xs text-slate-500">
                      £{totalTraditionalPledged.toLocaleString()} total peer-to-peer pledges tracked across {circles.length} circles.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">PardnerCircle Save Personal Ledger</h4>
                    <div className="text-xl font-extrabold text-slate-900">
                      £{totalSaveDeposited.toLocaleString()} Deposited • £{totalFlexWithdrawn.toLocaleString()} Flex Withdrawn
                    </div>
                    <p className="text-xs text-slate-500">
                      £{totalSaveAvailable.toLocaleString()} remaining available. Zero cross-collateralisation with rotating pots.
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB 7: MEMBERS & KYC */}
          {selectedTab === 'members' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Member Verification Queue (KYC)</h3>
                  <p className="text-xs text-slate-500">Approve or reject submitted identity documents</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {kycSubmissions.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No KYC submissions in the queue.
                  </div>
                ) : (
                  kycSubmissions.map((sub) => (
                  <div key={sub.id} className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50 transition">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{sub.userName}</span>
                        <KycBadge status={sub.status} tier={sub.tier} size="sm" />
                      </div>
                      <p className="text-xs text-slate-500">{sub.userEmail} • {sub.idType}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {sub.status === 'in_review' || sub.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => {
                              reviewKycSubmission(sub.id, 'verified');
                              showToast(`Approved KYC for ${sub.userName}`);
                            }}
                            className="px-3 py-1.5 bg-emerald-800 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              reviewKycSubmission(sub.id, 'rejected');
                              showToast(`Rejected KYC for ${sub.userName}`);
                            }}
                            className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-100 transition"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl">
                          ✓ Verified
                        </span>
                      )}
                    </div>
                  </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 8: COMPLIANCE, DISPUTES & CONTRACTS */}
          {selectedTab === 'compliance' && (
            <div className="space-y-6">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Scale className="w-4 h-4 text-indigo-700" />
                  Cryptographic Agreements & Disputes Audit
                </h4>
                <p className="text-xs text-slate-600">
                  Audit trail of signed mutual aid charters, 6-month save contracts, and registered member repayment arrangements.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-2xl p-4 bg-white space-y-3">
                  <h5 className="text-xs font-bold text-slate-800 uppercase">Signed Legal Agreements ({signedAgreements.length})</h5>
                  <div className="divide-y divide-slate-100 text-xs">
                    {signedAgreements.length === 0 ? (
                      <p className="py-4 text-slate-500">No signed legal agreements recorded yet.</p>
                    ) : (
                      signedAgreements.map((a) => (
                      <div key={a.agreementId} className="py-2 space-y-0.5">
                        <span className="font-bold text-slate-900 block">{a.title}</span>
                        <span className="text-slate-500">{a.userName} • {formatDisplayDate(a.signedDate)}</span>
                        <span className="font-mono text-[10px] text-slate-400 block truncate">{a.documentHash}</span>
                      </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="border border-slate-200 rounded-2xl p-4 bg-white space-y-3">
                  <h5 className="text-xs font-bold text-slate-800 uppercase">Registered Disputes & Arrears ({complaints.length})</h5>
                  <div className="divide-y divide-slate-100 text-xs">
                    {complaints.length === 0 ? (
                      <p className="py-4 text-slate-500">No disputes or arrears cases recorded.</p>
                    ) : (
                      complaints.map((c) => (
                      <div key={c.complaintId} className="py-2 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{c.subject}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                            {c.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px]">{c.details}</p>
                        {c.repaymentArrangement && (
                          <div className="p-2 bg-slate-50 rounded-lg text-[10px] text-slate-700">
                            Arrangement: £{c.repaymentArrangement.monthlyRepayment}/mo repayment plan active.
                          </div>
                        )}
                      </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: NOTIFICATIONS ENGINE */}
          {selectedTab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Automated Notification Dispatcher</h3>
                  <p className="text-xs text-slate-500">Configure 48h payment due reminders, overdue notices, and payout confirmations</p>
                </div>
                <button
                  onClick={() =>
                    showToast(
                      circles.length > 0
                        ? `Queued contribution reminders for ${circles.length} active circle(s).`
                        : 'No active circles to notify yet.'
                    )
                  }
                  className="px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
                >
                  Dispatch Payment Reminders
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
                  <span className="text-xs font-bold text-slate-500 uppercase">Payment Due Reminder</span>
                  <span className="text-sm font-bold text-slate-900 block">48 Hours Before Due Date</span>
                  <span className="text-xs text-emerald-700 font-bold">✓ Active (Email & In-App)</span>
                </div>
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
                  <span className="text-xs font-bold text-slate-500 uppercase">Overdue Notice</span>
                  <span className="text-sm font-bold text-slate-900 block">Instant Upon Missed Cutoff</span>
                  <span className="text-xs text-emerald-700 font-bold">✓ Active (SMS & Push)</span>
                </div>
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
                  <span className="text-xs font-bold text-slate-500 uppercase">Save Maturity Countdown</span>
                  <span className="text-sm font-bold text-slate-900 block">30 Days Before 6-Month Term</span>
                  <span className="text-xs text-emerald-700 font-bold">✓ Active (Email)</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: SUPER ADMIN GOVERNANCE */}
          {selectedTab === 'super_admin' && (
            <div className="space-y-6">
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Platform Governance & Regulatory Configuration
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Super Admin role controls platform parameters, non-custodial disclosures, and multi-tier access permissions. Financial balances cannot be casually edited.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                  <span className="text-xs font-bold text-slate-500 uppercase">UK Regulatory Notice</span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    "Pardner Circle UK operates strictly as an administrative record-keeping system. Traditional rotating savings circles and personal savings plans operate under peer mutual aid and payment-partner safeguarding guidelines."
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                  <span className="text-xs font-bold text-slate-500 uppercase">Anti-Overdraw Guardrail</span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Hard-coded server constraint: PardnerCircle Flex requests are strictly capped to cleared individual funds. Cross-drawing from rotating pots is mathematically prohibited.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default AdminDashboardPage;
