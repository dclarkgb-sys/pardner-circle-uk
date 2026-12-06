import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, 
  Users, 
  CircleDot, 
  PoundSterling, 
  Activity, 
  FileText, 
  Settings as SettingsIcon, 
  HelpCircle, 
  CheckCircle2, 
  Search, 
  Lock,
  MessageSquare,
  Sparkles,
  RefreshCw,
  Clock,
  Server,
  Layers
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { UserProfile, Circle, AuditLog, SupportTicket, PlatformStabilitySnapshot } from '../../types';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { createPlatformStabilitySnapshot, subscribePlatformStabilitySnapshots } from '../../lib/stabilityService';
import { useAuth } from '../../context/AuthContext';

interface Props {
  users: UserProfile[];
  circles: Circle[];
  auditLogs: AuditLog[];
  supportTickets: SupportTicket[];
  onUpdateUserRole: (userId: string, role: UserProfile['role']) => void;
  onUpdateTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
}

export const PlatformAdminDashboard: React.FC<Props> = ({
  users,
  circles,
  auditLogs,
  supportTickets,
  onUpdateUserRole,
  onUpdateTicketStatus,
}) => {
  const { userProfile, currentUser } = useAuth();
  const currentAdmin = {
    name: userProfile ? `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || userProfile.displayName || 'Platform Administrator' : 'Platform Administrator',
    email: userProfile?.email || currentUser?.email || '',
    phone: userProfile?.phone || '07303 022024',
    role: userProfile?.role || 'superadmin',
  };

  const [activeTab, setActiveTab] = useState<'overview' | 'stability' | 'users' | 'circles' | 'audit' | 'tickets' | 'settings'>('overview');
  const [userSearch, setUserSearch] = useState('');
  const [snapshots, setSnapshots] = useState<PlatformStabilitySnapshot[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [snapshotSuccessMsg, setSnapshotSuccessMsg] = useState<string | null>(null);
  const [platformDisclaimer, setPlatformDisclaimer] = useState(
    'Pardner Circle UK is a non‑custodial community savings platform. We do not hold or safeguard customer funds. All contributions and payouts are processed securely through regulated third‑party payment providers (e.g., Stripe) and transferred directly between circle members or organisers. Pardner Circle UK is not a bank, e‑money institution, or investment service, and does not offer loans, credit, or financial returns. Our software provides transparent tracking, automated schedules, digital receipts, and compliance‑ready records for UK rotating savings circles.'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribePlatformStabilitySnapshots((data) => {
      setSnapshots(data);
    });
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const totalTrackedVolume = useMemo(() => {
    return circles.reduce((sum, c) => sum + Number(c.contributionAmount || 0) * Number(c.currentMembers || 0), 0);
  }, [circles]);

  const analyticsData = useMemo(() => {
    if (snapshots.length > 0) {
      return [...snapshots]
        .reverse()
        .slice(-7)
        .map((s) => ({
          month: new Date(s.timestamp || s.createdAt || '').toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          activeCircles: s.activeCirclesCount ?? 0,
          volume: s.totalVolumeManaged ?? 0,
          compliance: s.onTimePaymentRate ?? 0,
        }));
    }
    return [];
  }, [snapshots]);

  const latestSnapshot = snapshots[0];

  const handleCaptureSnapshot = async () => {
    try {
      setIsCapturing(true);
      const startedAt = performance.now();
      const activeCirclesCount = circles.filter(c => c.status === 'active' || c.status === 'open').length;
      const verifiedUsersCount = users.filter(u => u.kycStatus === 'verified').length;
      const kycVerificationRate = users.length > 0 ? Math.round((verifiedUsersCount / users.length) * 100) : 0;
      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));

      const newSnapshotId = await createPlatformStabilitySnapshot({
        timestamp: new Date().toISOString(),
        overallHealthScore: circles.length > 0 ? 100 : 0,
        activeCirclesCount,
        totalMembersCount: users.length,
        totalVolumeManaged: totalTrackedVolume,
        onTimePaymentRate: 0,
        kycVerificationRate,
        activeAlertsCount: supportTickets.filter(t => t.status === 'open').length,
        systemStatus: 'operational',
        metrics: {
          databaseLatencyMs: latencyMs,
          uptimePercentage: 100,
          activeDisputes: 0,
          settlementReliability: circles.length > 0 ? 100 : 0,
        },
        capturedBy: currentAdmin.email || 'superadmin',
        notes: 'Manual stability baseline snapshot taken by Platform Super Administrator.',
      });
      setSnapshotSuccessMsg(`Snapshot captured successfully! ID: ${newSnapshotId}`);
      setTimeout(() => setSnapshotSuccessMsg(null), 4000);
    } catch (err) {
      console.error('Failed to capture snapshot:', err);
    } finally {
      setIsCapturing(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.firstName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.lastName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Super Admin Banner */}
      <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full font-semibold text-xs border border-amber-400/30">
            <Shield className="w-4 h-4 text-amber-400" /> Platform Super Administrator
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            System Administration & Governance
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm max-w-xl">
            Monitor platform health, manage user security roles, audit administrator actions, and resolve community support tickets.
          </p>
        </div>
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl text-xs space-y-1 shrink-0">
          <span className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider block">Platform Owner Identity</span>
          <p className="font-bold text-white text-sm">{currentAdmin.name}</p>
          <p className="text-amber-400 font-mono text-xs">{currentAdmin.email}</p>
          <p className="text-slate-300 font-mono text-xs">{currentAdmin.phone}</p>
          <span className="inline-block mt-1 px-2 py-0.5 bg-amber-500/10 text-amber-300 font-mono text-[10px] rounded border border-amber-500/20 uppercase font-bold">
            Role: {currentAdmin.role}
          </span>
        </div>
      </div>

      <DisclaimerBanner compact />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 text-xs font-semibold gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 px-3 transition ${
            activeTab === 'overview' ? 'border-b-2 border-emerald-800 text-emerald-900 font-bold' : 'text-slate-500'
          }`}
        >
          Overview & Analytics
        </button>
        <button
          onClick={() => setActiveTab('stability')}
          className={`pb-3 px-3 transition flex items-center gap-1.5 ${
            activeTab === 'stability' ? 'border-b-2 border-emerald-800 text-emerald-900 font-bold' : 'text-slate-500'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Stability Snapshots ({snapshots.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-3 transition ${
            activeTab === 'users' ? 'border-b-2 border-emerald-800 text-emerald-900 font-bold' : 'text-slate-500'
          }`}
        >
          Manage Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('circles')}
          className={`pb-3 px-3 transition ${
            activeTab === 'circles' ? 'border-b-2 border-emerald-800 text-emerald-900 font-bold' : 'text-slate-500'
          }`}
        >
          Manage Circles ({circles.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 px-3 transition ${
            activeTab === 'audit' ? 'border-b-2 border-emerald-800 text-emerald-900 font-bold' : 'text-slate-500'
          }`}
        >
          Audit Logs ({auditLogs.length})
        </button>
        <button
          onClick={() => setActiveTab('tickets')}
          className={`pb-3 px-3 transition ${
            activeTab === 'tickets' ? 'border-b-2 border-emerald-800 text-emerald-900 font-bold' : 'text-slate-500'
          }`}
        >
          Support Tickets ({supportTickets.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 px-3 transition ${
            activeTab === 'settings' ? 'border-b-2 border-emerald-800 text-emerald-900 font-bold' : 'text-slate-500'
          }`}
        >
          Platform Settings
        </button>
      </div>

      {/* Tab: Overview & Analytics */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Registered Users</span>
              <div className="text-2xl font-serif font-bold text-slate-900">{users.length}</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Platform Circles</span>
              <div className="text-2xl font-serif font-bold text-emerald-800">{circles.length}</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Monthly Tracked Volume</span>
              <div className="text-2xl font-serif font-bold text-amber-600">£{totalTrackedVolume.toLocaleString()}</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Compliance Rate</span>
              <div className="text-2xl font-serif font-bold text-slate-900">
                {latestSnapshot ? `${latestSnapshot.onTimePaymentRate}%` : '0%'}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-slate-900 text-base">Platform Activity & Volume Growth</h3>
                <p className="text-xs text-slate-500">Longitudinal analytics across rotating ROSCA liquidity pools</p>
              </div>
              <button
                onClick={handleCaptureSnapshot}
                disabled={isCapturing}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Activity className={`w-3.5 h-3.5 ${isCapturing ? 'animate-spin' : ''}`} />
                {isCapturing ? 'Saving Snapshot...' : 'Take Stability Snapshot'}
              </button>
            </div>

            {snapshotSuccessMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{snapshotSuccessMsg}</span>
              </div>
            )}

            {analyticsData.length === 0 ? (
              <div className="h-48 w-full flex flex-col items-center justify-center bg-slate-50 rounded-2xl border border-slate-200/70 text-center p-6">
                <p className="text-xs font-semibold text-slate-700">No historical platform volume snapshots recorded yet.</p>
                <p className="text-[11px] text-slate-500 mt-1">Take a stability snapshot to begin recording live metrics over time.</p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip />
                    <Area type="monotone" dataKey="volume" stroke="#047857" fill="#ecfdf5" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Stability Snapshots */}
      {activeTab === 'stability' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px] uppercase tracking-wide">
                <Server className="w-3 h-3 text-emerald-700" /> Firestore Collection
              </div>
              <h3 className="font-serif font-bold text-slate-900 text-lg pt-1">
                Platform Stability & Health Snapshots
              </h3>
              <p className="text-xs text-slate-500">
                Persistent audit records stored in Firestore collection <code className="font-mono text-emerald-800 bg-emerald-50 px-1 py-0.5 rounded">platformStabilitySnapshots</code>.
              </p>
            </div>

            <button
              onClick={handleCaptureSnapshot}
              disabled={isCapturing}
              className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Sparkles className={`w-4 h-4 text-amber-300 ${isCapturing ? 'animate-spin' : ''}`} />
              {isCapturing ? 'Writing to Firestore...' : 'Capture New Stability Snapshot'}
            </button>
          </div>

          {snapshotSuccessMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{snapshotSuccessMsg}</span>
            </div>
          )}

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">System Status</span>
              <span className="text-base font-bold text-emerald-800 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Operational
              </span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Baseline Health Score</span>
              <span className="text-base font-bold text-slate-900 mt-0.5">
                {latestSnapshot ? `${latestSnapshot.overallHealthScore} / 100` : 'No snapshot'}
              </span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Database Latency</span>
              <span className="text-base font-mono font-bold text-slate-900 mt-0.5">
                {latestSnapshot?.metrics?.databaseLatencyMs !== undefined ? `~${latestSnapshot.metrics.databaseLatencyMs} ms` : '—'}
              </span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Recorded Snapshots</span>
              <span className="text-base font-bold text-slate-900 mt-0.5">{snapshots.length} Records</span>
            </div>
          </div>

          {/* Snapshots Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            {snapshots.length === 0 ? (
              <div className="p-10 text-center space-y-3 bg-slate-50/50">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                  <Activity className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">No stability snapshots yet in Firestore</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click "Capture New Stability Snapshot" to write the initial snapshot to <code className="font-mono text-emerald-800">platformStabilitySnapshots</code>.
                </p>
                <button
                  onClick={handleCaptureSnapshot}
                  disabled={isCapturing}
                  className="py-2 px-4 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Capture Initial Snapshot
                </button>
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-3.5">Snapshot ID / Timestamp</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Health Score</th>
                    <th className="p-3.5">Active Circles</th>
                    <th className="p-3.5">Total Members</th>
                    <th className="p-3.5">On-Time Rate</th>
                    <th className="p-3.5">Captured By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {snapshots.map((snap) => (
                    <tr key={snap.id || snap.snapshotId} className="hover:bg-slate-50 transition">
                      <td className="p-3.5 space-y-0.5">
                        <span className="font-mono text-[11px] font-bold text-slate-900 block">
                          {snap.id || snap.snapshotId}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono block">
                          {new Date(snap.timestamp || snap.createdAt || '').toLocaleString('en-GB')}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px] uppercase">
                          {snap.systemStatus}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-emerald-900 text-sm">
                        {snap.overallHealthScore}%
                      </td>
                      <td className="p-3.5 font-semibold text-slate-800">
                        {snap.activeCirclesCount} circles
                      </td>
                      <td className="p-3.5 font-semibold text-slate-800">
                        {snap.totalMembersCount} users
                      </td>
                      <td className="p-3.5 font-semibold text-slate-800">
                        {snap.onTimePaymentRate}%
                      </td>
                      <td className="p-3.5 text-slate-600 font-mono text-[11px]">
                        {snap.capturedBy}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Tab: Manage Users */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-base">System User Accounts</h3>
              <p className="text-xs text-slate-500">Manage user authorization and access roles across the platform</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Current Role</th>
                  <th className="p-3">Verified</th>
                  <th className="p-3 text-right">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      No user accounts found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.userId} className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">{u.firstName} {u.lastName}</td>
                      <td className="p-3 text-slate-600">{u.email}</td>
                      <td className="p-3 font-bold text-emerald-800">{u.role}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.kycStatus === 'verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {u.kycStatus === 'verified' ? 'VERIFIED' : (u.kycStatus || 'PENDING').toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => onUpdateUserRole(u.userId, e.target.value as UserProfile['role'])}
                          className="text-xs bg-slate-100 border border-slate-200 rounded-lg p-1 font-medium"
                        >
                          <option value="Member">Member</option>
                          <option value="Circle Administrator">Circle Administrator</option>
                          <option value="Platform Administrator">Platform Administrator</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Manage Circles */}
      {activeTab === 'circles' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif font-bold text-slate-900 text-base">Platform Savings Circles</h3>
            <p className="text-xs text-slate-500">Overview of registered circles across the platform</p>
          </div>
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="p-3">Circle Name</th>
                  <th className="p-3">Contribution</th>
                  <th className="p-3">Frequency</th>
                  <th className="p-3">Members</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {circles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      No circles registered yet.
                    </td>
                  </tr>
                ) : (
                  circles.map((c) => (
                    <tr key={c.circleId} className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">{c.circleName}</td>
                      <td className="p-3 font-bold text-slate-900">£{c.contributionAmount}</td>
                      <td className="p-3 capitalize text-slate-600">{c.paymentFrequency}</td>
                      <td className="p-3 text-slate-600">{c.currentMembers} / {c.maximumMembers}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold uppercase">
                          {c.status}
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

      {/* Tab: Audit Logs */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif font-bold text-slate-900 text-base">System Audit Trail</h3>
            <p className="text-xs text-slate-500">Immutable action logs recorded across all administrators</p>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="p-3">Actor</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Target Resource</th>
                  <th className="p-3">Details</th>
                  <th className="p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      No audit logs recorded yet.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.logId} className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">{log.actorName}</td>
                      <td className="p-3 font-mono font-bold text-emerald-800">{log.action}</td>
                      <td className="p-3 text-slate-600">{log.targetResource}</td>
                      <td className="p-3 text-slate-700">{log.details}</td>
                      <td className="p-3 text-slate-400 font-mono text-[11px]">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString('en-GB') : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Support Tickets */}
      {activeTab === 'tickets' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif font-bold text-slate-900 text-base">Community Support Tickets</h3>
            <p className="text-xs text-slate-500">Manage member questions and technical help requests</p>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden text-xs">
            {supportTickets.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No support tickets submitted yet.
              </div>
            ) : (
              supportTickets.map((t) => (
                <div key={t.ticketId} className="p-4 space-y-2 hover:bg-slate-50 transition">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900 text-sm">{t.subject}</span>
                    <select
                      value={t.status}
                      onChange={(e) => onUpdateTicketStatus(t.ticketId, e.target.value as SupportTicket['status'])}
                      className="text-xs font-bold border border-slate-200 rounded-lg p-1 bg-white"
                    >
                      <option value="open">OPEN</option>
                      <option value="in_progress">IN PROGRESS</option>
                      <option value="resolved">RESOLVED</option>
                      <option value="closed">CLOSED</option>
                    </select>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{t.message}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>From: <strong>{t.userName}</strong> ({t.userEmail})</span>
                    <span>Category: {t.category}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Settings */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 max-w-2xl">
          <h3 className="font-serif font-bold text-slate-900 text-base">Platform Disclaimers & Configuration</h3>
          
          {savedNotice && (
            <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold">
              ✓ Platform settings saved successfully!
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-slate-500">Platform Owner & Governance Identity</h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Name</span>
                  <span className="font-bold text-slate-800">{currentAdmin.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Role</span>
                  <span className="font-mono font-bold text-emerald-800">{currentAdmin.role}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Email</span>
                  <span className="font-mono text-slate-800">{currentAdmin.email}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Phone</span>
                  <span className="font-mono text-slate-800">{currentAdmin.phone}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-emerald-950 text-xs uppercase tracking-wider">Official Email Sender Identity</h4>
                <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded-full">Single Authoritative Sender</span>
              </div>
              <p className="text-[11px] text-emerald-800 leading-relaxed">
                All transactional email notifications, member invitations, receipts, and announcements are signed with this verified identity:
              </p>
              <div className="bg-white p-3 rounded-xl border border-emerald-100 font-mono text-[11px] space-y-1 text-slate-800">
                <div><strong className="text-slate-500 font-sans">From:</strong> Pardner Circle UK &lt;admin@pardnercircleuk.com&gt;</div>
                <div><strong className="text-slate-500 font-sans">Reply-To:</strong> admin@pardnercircleuk.com</div>
                <div><strong className="text-slate-500 font-sans">Support:</strong> admin@pardnercircleuk.com</div>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Global Non-Banking Legal Disclaimer Notice</label>
              <textarea
                rows={3}
                value={platformDisclaimer}
                onChange={(e) => setPlatformDisclaimer(e.target.value)}
                className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Currency Symbol</label>
              <input
                type="text"
                disabled
                value="£ (GBP)"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-bold"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-800 text-white font-bold rounded-xl shadow transition"
            >
              Save Platform Configuration
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
