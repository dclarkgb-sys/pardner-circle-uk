import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Clock, 
  TrendingDown, 
  TrendingUp, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  Search, 
  Filter, 
  Zap, 
  Send, 
  Lock, 
  UserCheck,
  ChevronDown,
  ChevronUp,
  Info,
  Calendar,
  Activity,
  Gauge
} from 'lucide-react';
import { StatCard } from './StatCard';

export interface MemberRiskProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  circleId: string;
  circleName: string;
  rotationPosition: number;
  totalRounds: number;
  handReceived: boolean;
  handReceivedDate?: string;
  
  // Predictive Risk Metrics
  predictiveRiskScore: number; // 0 to 100
  riskLevel: 'low' | 'moderate' | 'high' | 'critical';
  
  // Payment Velocity
  paymentVelocityHours: number; // average response latency in hours
  velocityDeviationDays: number; // + days slower than circle baseline
  velocityTrend: 'improving' | 'stable' | 'decelerating' | 'severe_lag';
  
  // Schedule Deviation
  scheduleDeviationPct: number; // % variance from established due dates
  missedRoundsCount: number;
  lateRoundsCount: number;
  lastPaymentDate: string;
  nextDueDate: string;
  
  // Exposure
  outstandingAmount: number;
  potReceivedAmount: number;
  netExposure: number; // exposure to default
  
  // Triggers & Actions
  earlyWarningTriggers: string[];
  recommendedAction: string;
  actionStatus: 'pending' | 'nudge_sent' | 'on_hold' | 'resolved';
}

const DEFAULT_RISK_MEMBERS: MemberRiskProfile[] = [
  {
    id: 'usr-risk-1',
    name: 'David Smith',
    email: 'david.smith@example.co.uk',
    phone: '+44 7700 900142',
    circleId: 'circle-1',
    circleName: 'Brixton Business Builders',
    rotationPosition: 1,
    totalRounds: 10,
    handReceived: true,
    handReceivedDate: '15 May 2026',
    predictiveRiskScore: 84,
    riskLevel: 'critical',
    paymentVelocityHours: 138, // 5.7 days to respond
    velocityDeviationDays: 5.2,
    velocityTrend: 'severe_lag',
    scheduleDeviationPct: 38.5,
    missedRoundsCount: 1,
    lateRoundsCount: 3,
    lastPaymentDate: '28 July 2026',
    nextDueDate: '15 August 2026',
    outstandingAmount: 200,
    potReceivedAmount: 2000,
    netExposure: 1400,
    earlyWarningTriggers: [
      'Velocity slowed by +5.2 days compared to Cycle 1 baseline',
      'Hand payout (£2,000) collected early at Position #1',
      '2 consecutive late Faster Payments cut-offs recorded'
    ],
    recommendedAction: 'Place automatic WhatsApp nudge & require payment proof before Round 9',
    actionStatus: 'pending',
  },
  {
    id: 'usr-risk-2',
    name: 'Kofi Mensa',
    email: 'kofi.mensa@example.co.uk',
    phone: '+44 7700 900889',
    circleId: 'circle-2',
    circleName: 'North London Property & Growth',
    rotationPosition: 6,
    totalRounds: 12,
    handReceived: false,
    predictiveRiskScore: 68,
    riskLevel: 'high',
    paymentVelocityHours: 86,
    velocityDeviationDays: 3.1,
    velocityTrend: 'decelerating',
    scheduleDeviationPct: 24.0,
    missedRoundsCount: 0,
    lateRoundsCount: 2,
    lastPaymentDate: '02 August 2026',
    nextDueDate: '15 August 2026',
    outstandingAmount: 250,
    potReceivedAmount: 0,
    netExposure: 0,
    earlyWarningTriggers: [
      'Settlement velocity decelerating over past 2 cycles',
      'Schedule drift of 3.1 days past standard 1st of month cycle'
    ],
    recommendedAction: 'Send automated reminder 48 hours prior to due date',
    actionStatus: 'nudge_sent',
  },
  {
    id: 'usr-risk-3',
    name: 'Hannah Clarke',
    email: 'hannah.clarke@example.co.uk',
    phone: '+44 7700 900331',
    circleId: 'circle-1',
    circleName: 'Brixton Business Builders',
    rotationPosition: 10,
    totalRounds: 10,
    handReceived: false,
    predictiveRiskScore: 48,
    riskLevel: 'moderate',
    paymentVelocityHours: 42,
    velocityDeviationDays: 1.4,
    velocityTrend: 'stable',
    scheduleDeviationPct: 12.0,
    missedRoundsCount: 0,
    lateRoundsCount: 1,
    lastPaymentDate: '16 July 2026',
    nextDueDate: '15 August 2026',
    outstandingAmount: 0,
    potReceivedAmount: 0,
    netExposure: 0,
    earlyWarningTriggers: [
      'Slight schedule variance (+1.4 days) on previous month contribution'
    ],
    recommendedAction: 'Standard SMS reminder enabled',
    actionStatus: 'pending',
  },
  {
    id: 'usr-risk-4',
    name: 'Leroy Johnson',
    email: 'leroy.j@example.co.uk',
    phone: '+44 7700 900554',
    circleId: 'circle-3',
    circleName: 'Birmingham Entrepreneurs Pardner',
    rotationPosition: 2,
    totalRounds: 8,
    handReceived: true,
    handReceivedDate: '01 June 2026',
    predictiveRiskScore: 79,
    riskLevel: 'high',
    paymentVelocityHours: 112,
    velocityDeviationDays: 4.5,
    velocityTrend: 'decelerating',
    scheduleDeviationPct: 31.0,
    missedRoundsCount: 0,
    lateRoundsCount: 2,
    lastPaymentDate: '24 July 2026',
    nextDueDate: '01 September 2026',
    outstandingAmount: 150,
    potReceivedAmount: 1200,
    netExposure: 750,
    earlyWarningTriggers: [
      'Early Hand Recipient with 4 cycles remaining',
      'Velocity slowed by +4.5 days past circle target'
    ],
    recommendedAction: 'Organiser direct phone check-in & bank reference audit',
    actionStatus: 'pending',
  }
];

interface HighRiskMembersSectionProps {
  circleId?: string;
  isOrganiserView?: boolean;
}

export const HighRiskMembersSection: React.FC<HighRiskMembersSectionProps> = ({
  circleId,
  isOrganiserView = false,
}) => {
  const [members, setMembers] = useState<MemberRiskProfile[]>(DEFAULT_RISK_MEMBERS);
  const [filterLevel, setFilterLevel] = useState<'all' | 'critical' | 'high' | 'moderate'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>('usr-risk-1');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  // Filter members
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      if (circleId && m.circleId !== circleId) return false;
      if (filterLevel !== 'all' && m.riskLevel !== filterLevel) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.circleName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [members, circleId, filterLevel, searchQuery]);

  // Aggregate stats
  const riskStats = useMemo(() => {
    const list = circleId ? members.filter(m => m.circleId === circleId) : members;
    const criticalCount = list.filter(m => m.riskLevel === 'critical').length;
    const highCount = list.filter(m => m.riskLevel === 'high').length;
    const totalExposure = list.reduce((sum, m) => sum + m.netExposure, 0);
    const avgVelocityLag = (list.reduce((sum, m) => sum + m.velocityDeviationDays, 0) / (list.length || 1)).toFixed(1);

    return {
      totalMonitored: list.length,
      criticalCount,
      highCount,
      totalExposure,
      avgVelocityLag,
    };
  }, [members, circleId]);

  const handleTriggerAction = (memberId: string, actionType: 'nudge' | 'hold' | 'resolve') => {
    setMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        let newStatus: MemberRiskProfile['actionStatus'] = 'pending';
        let feedback = '';
        if (actionType === 'nudge') {
          newStatus = 'nudge_sent';
          feedback = `Instant SMS & WhatsApp payment velocity reminder sent to ${m.name}`;
        } else if (actionType === 'hold') {
          newStatus = 'on_hold';
          feedback = `Hand disbursement hold placed on ${m.name} pending payment reconciliation`;
        } else if (actionType === 'resolve') {
          newStatus = 'resolved';
          feedback = `Risk flag resolved for ${m.name}`;
        }
        setActionSuccessMessage(feedback);
        setTimeout(() => setActionSuccessMessage(null), 4000);
        return { ...m, actionStatus: newStatus };
      }
      return m;
    }));
  };

  const getRiskBadge = (level: MemberRiskProfile['riskLevel'], score: number) => {
    switch (level) {
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800 border border-rose-200">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
            <span>Score {score}/100 • Critical Risk</span>
          </span>
        );
      case 'high':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-600" />
            <span>Score {score}/100 • High Risk</span>
          </span>
        );
      case 'moderate':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-blue-100 text-blue-900 border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Score {score}/100 • Moderate Drift</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>Score {score}/100 • Low Risk</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Alert Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-rose-500/20 text-rose-400 rounded-lg border border-rose-500/30">
                <Gauge className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                Predictive Risk & Payment Velocity Engine
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              High-Risk Members & Schedule Deviation Radar
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl">
              Calculates real-time default probability based on empirical payment response velocity, delay deviations from the established rotation schedule, and uncollateralized pot exposure.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 bg-rose-950/80 text-rose-300 border border-rose-800/80 rounded-xl text-xs font-extrabold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>{riskStats.criticalCount} Critical Alerts</span>
            </span>
          </div>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monitored High-Risk Members"
          value={riskStats.totalMonitored.toString()}
          subtitle="Flagged by Predictive AI Model"
          icon={ShieldAlert}
        />
        <StatCard
          title="Critical Default Probability"
          value={`${riskStats.criticalCount} Accounts`}
          subtitle="Score > 80/100 threshold"
          icon={AlertCircle}
        />
        <StatCard
          title="Average Velocity Delay"
          value={`+${riskStats.avgVelocityLag} Days`}
          subtitle="Lag vs. circle target cut-off"
          icon={Clock}
        />
        <StatCard
          title="Net Rotation Exposure"
          value={`£${riskStats.totalExposure.toLocaleString()}`}
          subtitle="Hands taken minus remaining dues"
          icon={TrendingDown}
        />
      </div>

      {/* Toast Feedback */}
      {actionSuccessMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center justify-between gap-3 text-xs text-emerald-950 font-bold shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button 
            onClick={() => setActionSuccessMessage(null)}
            className="text-emerald-800 hover:text-emerald-950 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter Risk:</span>
          </span>
          {[
            { key: 'all', label: 'All Monitored' },
            { key: 'critical', label: 'Critical (80+)' },
            { key: 'high', label: 'High (60-79)' },
            { key: 'moderate', label: 'Moderate (40-59)' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilterLevel(f.key as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterLevel === f.key
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search member or circle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-600 focus:outline-none w-full sm:w-56"
          />
        </div>
      </div>

      {/* Risk Profiles List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
        {filteredMembers.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No High-Risk Anomalies Detected</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              All member contribution payments are within acceptable velocity tolerance thresholds.
            </p>
          </div>
        ) : (
          filteredMembers.map((member) => {
            const isExpanded = expandedMemberId === member.id;

            return (
              <div key={member.id} className="p-5 sm:p-6 transition hover:bg-slate-50/50">
                {/* Summary Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-sm font-bold text-slate-900">{member.name}</h3>
                      {getRiskBadge(member.riskLevel, member.predictiveRiskScore)}
                      <span className="text-xs text-slate-500 font-semibold px-2 py-0.5 bg-slate-100 rounded-md">
                        {member.circleName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                      <span>{member.email}</span>
                      <span>•</span>
                      <span>Position #{member.rotationPosition} of {member.totalRounds}</span>
                      <span>•</span>
                      <span className={member.handReceived ? 'text-amber-800 font-bold' : 'text-slate-500'}>
                        {member.handReceived ? `✓ Hand Received (${member.handReceivedDate})` : 'Hand Pending'}
                      </span>
                    </p>
                  </div>

                  {/* Right summary metrics & toggle */}
                  <div className="flex items-center gap-3 self-end lg:self-center">
                    <div className="text-right hidden sm:block">
                      <span className="block text-xs font-extrabold text-slate-900">
                        {member.velocityDeviationDays > 0 ? `+${member.velocityDeviationDays} days lag` : 'On Schedule'}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        {member.scheduleDeviationPct}% schedule drift
                      </span>
                    </div>

                    <button
                      onClick={() => setExpandedMemberId(isExpanded ? null : member.id)}
                      className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Factors' : 'Inspect Risk'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Detailed Risk Breakdown */}
                {isExpanded && (
                  <div className="mt-5 pt-5 border-t border-slate-100 space-y-4">
                    {/* Predictive Factor Metrics Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Factor 1: Payment Velocity */}
                      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span className="flex items-center gap-1.5 text-slate-900">
                            <Clock className="w-3.5 h-3.5 text-rose-600" />
                            <span>1. Payment Velocity Latency</span>
                          </span>
                          <span className="text-rose-700 font-extrabold">{member.paymentVelocityHours}h</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Takes an average of <strong>{Math.round(member.paymentVelocityHours / 24)} days</strong> to clear Faster Payment once contribution cycle opens.
                        </p>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-rose-700 pt-1">
                          <TrendingDown className="w-3 h-3" />
                          <span>Velocity Trend: {member.velocityTrend.replace('_', ' ').toUpperCase()}</span>
                        </div>
                      </div>

                      {/* Factor 2: Schedule Deviation */}
                      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span className="flex items-center gap-1.5 text-slate-900">
                            <Activity className="w-3.5 h-3.5 text-amber-600" />
                            <span>2. Schedule Deviation Index</span>
                          </span>
                          <span className="text-amber-800 font-extrabold">{member.scheduleDeviationPct}%</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Variance from fixed due date cut-off. Recorded <strong>{member.lateRoundsCount} late rounds</strong> out of {member.totalRounds}.
                        </p>
                        <div className="text-[10px] font-bold text-slate-600 pt-1">
                          Next Due: <strong>{member.nextDueDate}</strong>
                        </div>
                      </div>

                      {/* Factor 3: Net Circle Exposure */}
                      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span className="flex items-center gap-1.5 text-slate-900">
                            <Zap className="w-3.5 h-3.5 text-purple-600" />
                            <span>3. Uncollateralized Exposure</span>
                          </span>
                          <span className="text-purple-900 font-extrabold">£{member.netExposure}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {member.handReceived 
                            ? `Received £${member.potReceivedAmount} pot with remaining future cycle dues.`
                            : `Hand pending. Zero uncollected pot exposure to date.`
                          }
                        </p>
                        <div className="text-[10px] font-bold text-slate-600 pt-1">
                          Outstanding Due: <strong>£{member.outstandingAmount}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Early Warning Triggers & Action Plan */}
                    <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                          Active Algorithmic Risk Triggers:
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
                        {member.earlyWarningTriggers.map((t, idx) => (
                          <li key={idx} className="leading-relaxed">{t}</li>
                        ))}
                      </ul>

                      {/* Intervention Action Bar */}
                      <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-xs text-slate-300">
                          <span className="font-bold text-white">Recommended Protocol: </span>
                          <span>{member.recommendedAction}</span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleTriggerAction(member.id, 'nudge')}
                            className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Send className="w-3 h-3" />
                            <span>Send Velocity Nudge</span>
                          </button>

                          {member.handReceived && (
                            <button
                              onClick={() => handleTriggerAction(member.id, 'hold')}
                              className="px-3 py-1.5 bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-800 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                            >
                              <Lock className="w-3 h-3" />
                              <span>Audit Hold</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleTriggerAction(member.id, 'resolve')}
                            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default HighRiskMembersSection;
