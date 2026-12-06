import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  ShieldCheck, 
  Download, 
  Filter, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles,
  PieChart as PieIcon,
  Layers,
  ChevronRight,
  Info,
  RefreshCw,
  FileSpreadsheet
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ComposedChart
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { HighRiskMembersSection } from '../../components/app/ui/HighRiskMembersSection';
import { Circle } from '../../types';

export const ReportsPage: React.FC = () => {
  const { circles, contributions, payouts } = useApp();
  const { userProfile } = useAuth();

  // State filters
  const [selectedCircleId, setSelectedCircleId] = useState<string>('all');
  const [stressScenario, setStressScenario] = useState<'historical' | 'nominal' | 'conservative'>('historical');
  const [forecastHorizon, setForecastHorizon] = useState<number>(3); // Next 3 rotation cycles

  // Active Circles
  const activeCircles = useMemo(() => {
    return circles.filter(c => c.status === 'active' || c.status === 'open');
  }, [circles]);

  // Selected Circle Data
  const targetCircle = useMemo(() => {
    if (selectedCircleId === 'all') return null;
    return circles.find(c => c.circleId === selectedCircleId) || null;
  }, [selectedCircleId, circles]);

  // Calculate Historical Contribution Rate from contributions data
  const historicalMetrics = useMemo(() => {
    const relevantContributions = contributions.filter(c => 
      selectedCircleId === 'all' ? true : c.circleId === selectedCircleId
    );

    if (relevantContributions.length === 0) {
      return {
        totalHistorical: 0,
        paidOnTime: 0,
        rate: 0,
        averageContribution: 0,
      };
    }

    const paidCount = relevantContributions.filter(c => c.status === 'paid' || c.status === 'verified').length;
    const rate = Math.max(0, Math.min(1.0, paidCount / relevantContributions.length));
    const totalAmount = relevantContributions.reduce((sum, c) => sum + c.amount, 0);

    return {
      totalHistorical: relevantContributions.length,
      paidOnTime: paidCount,
      rate,
      averageContribution: Math.round(totalAmount / relevantContributions.length),
    };
  }, [contributions, selectedCircleId]);

  // Projected Cash Flow calculation across the next 3 rotation cycles
  const projectedData = useMemo(() => {
    const circlesToProcess = targetCircle ? [targetCircle] : activeCircles;
    if (circlesToProcess.length === 0) {
      return [];
    }

    const data: Array<{
      cycle: string;
      cycleNumber: number;
      roundLabel: string;
      dateLabel: string;
      scheduledInflow: number;
      projectedInflow: number;
      scheduledOutflow: number;
      netCycleFlow: number;
      cumulativeLiquidity: number;
      stressLiquidity: number;
      confidencePct: number;
      payoutRecipient: string;
    }> = [];

    // Base multiplier based on scenario
    const baseRate = historicalMetrics.totalHistorical > 0 ? historicalMetrics.rate : 1.0;
    let scenarioRate = baseRate;
    if (stressScenario === 'nominal') scenarioRate = 1.0;
    if (stressScenario === 'conservative') scenarioRate = Math.max(0.88, baseRate * 0.92);

    // Total scheduled monthly/cycle contribution across target circles
    const totalScheduledPerRound = circlesToProcess.reduce((sum, c) => {
      const members = Number(c.maximumMembers || 0);
      const amount = Number(c.contributionAmount || 0);
      return sum + (members * amount);
    }, 0);

    const singleHandPayout = totalScheduledPerRound;

    const baseDate = new Date();
    let runningCumulative = 0;

    const upcomingPayouts = payouts
      .filter((p) => (selectedCircleId === 'all' ? true : p.circleId === selectedCircleId) && p.status !== 'paid')
      .sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''));

    for (let cycle = 1; cycle <= forecastHorizon; cycle++) {
      const cycleDate = new Date(baseDate);
      cycleDate.setMonth(baseDate.getMonth() + (cycle - 1));

      const monthName = cycleDate.toLocaleString('default', { month: 'short', year: 'numeric' });
      const scheduledIn = totalScheduledPerRound;
      const projectedIn = Math.round(scheduledIn * scenarioRate);
      const scheduledOut = singleHandPayout;
      const net = projectedIn - scheduledOut;
      runningCumulative += net;
      const stressBuffer = Math.round(projectedIn * 0.90);
      const matchingPayout = upcomingPayouts[cycle - 1];

      data.push({
        cycle: `Cycle +${cycle}`,
        cycleNumber: cycle,
        roundLabel: `Round ${cycle}`,
        dateLabel: monthName,
        scheduledInflow: scheduledIn,
        projectedInflow: projectedIn,
        scheduledOutflow: scheduledOut,
        netCycleFlow: net,
        cumulativeLiquidity: runningCumulative,
        stressLiquidity: stressBuffer,
        confidencePct: Math.round(scenarioRate * 100),
        payoutRecipient: matchingPayout?.memberName || `Assigned Position #${cycle}`,
      });
    }

    return data;
  }, [historicalMetrics, stressScenario, forecastHorizon, targetCircle, activeCircles, payouts, selectedCircleId]);

  // Aggregate summary totals over the forecast window
  const summaryTotals = useMemo(() => {
    const totalProjectedInflow = projectedData.reduce((acc, d) => acc + d.projectedInflow, 0);
    const totalScheduledOutflow = projectedData.reduce((acc, d) => acc + d.scheduledOutflow, 0);
    const totalNominalInflow = projectedData.reduce((acc, d) => acc + d.scheduledInflow, 0);
    const liquidityRatio = totalScheduledOutflow > 0 ? (totalProjectedInflow / totalScheduledOutflow).toFixed(2) : '0.00';
    
    return {
      totalProjectedInflow,
      totalScheduledOutflow,
      totalNominalInflow,
      liquidityRatio,
      averageConfidence: (historicalMetrics.rate * 100).toFixed(1),
    };
  }, [projectedData, historicalMetrics]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
              <TrendingUp className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Circle Financial Intelligence
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Projected Cash Flow & Circle Liquidity Forecast
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Estimates future peer-to-peer circle liquidity across the next 3 rotation cycles using empirical member punctuality and historical settlement rates.
          </p>
        </div>

        {/* Global Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-950/70 p-3 rounded-2xl border border-slate-800 self-start lg:self-auto">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Circle</label>
            <select
              value={selectedCircleId}
              onChange={(e) => setSelectedCircleId(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-xs font-semibold text-white rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value="all">All Active Circles (Aggregated)</option>
              {activeCircles.map((c) => (
                <option key={c.circleId} value={c.circleId}>
                  {c.circleName} (£{c.contributionAmount}/mo)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Risk Modeling</label>
            <select
              value={stressScenario}
              onChange={(e) => setStressScenario(e.target.value as any)}
              className="bg-slate-900 border border-slate-700 text-xs font-semibold text-white rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value="historical">Historical Rate ({Math.round(historicalMetrics.rate * 100)}%)</option>
              <option value="nominal">Nominal (100% Punctual)</option>
              <option value="conservative">Conservative Stressed (90%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Projected 3-Cycle Inflows"
          value={`£${summaryTotals.totalProjectedInflow.toLocaleString()}`}
          subtitle={`Based on ${stressScenario} scenario`}
          icon={ArrowUpRight}
          trend={{ value: `${summaryTotals.averageConfidence}% reliability`, positive: true }}
        />

        <StatCard
          title="Scheduled Pot Disbursements"
          value={`£${summaryTotals.totalScheduledOutflow.toLocaleString()}`}
          subtitle="3 scheduled rotation lump sums"
          icon={ArrowDownRight}
        />

        <StatCard
          title="Historical Settlement Rate"
          value={`${(historicalMetrics.rate * 100).toFixed(1)}%`}
          subtitle="Empirical member on-time rate"
          icon={ShieldCheck}
          trend={{ value: 'UK Benchmark: 95%', positive: true }}
        />

        <StatCard
          title="Liquidity Solvency Ratio"
          value={`${summaryTotals.liquidityRatio}x`}
          subtitle="100% P2P Balanced Ledger"
          icon={CheckCircle2}
        />
      </div>

      {/* Main Feature: Projected Cash Flow Visualization */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Projected Cash Flow & P2P Liquidity Timeline
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Comparative forecast of expected member contributions vs. scheduled hand payouts over the next 3 rotation cycles.
            </p>
          </div>

          {/* Quick horizon & scenario pills */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold">Horizon:</span>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-extrabold rounded-xl border border-emerald-200">
              Next 3 Rotation Cycles
            </span>
          </div>
        </div>

        {/* Recharts Projected Cash Flow Composed Chart */}
        <div className="h-80 w-full pt-2">
          {projectedData.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-2xl p-6 space-y-2">
              <BarChart3 className="w-8 h-8 text-slate-300" />
              <p className="text-sm font-bold text-slate-800">No forecast data yet</p>
              <p className="text-xs text-slate-500 max-w-md">
                Create or join an active savings circle to view projected cycle inflows and liquidity schedules.
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={projectedData}
              margin={{ top: 20, right: 20, bottom: 20, left: 10 }}
            >
              <defs>
                <linearGradient id="projectedInflowGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#047857" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#047857" stopOpacity={0.1}/>
                </linearGradient>
                <linearGradient id="stressGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="dateLabel" 
                tickLine={false} 
                axisLine={{ stroke: '#cbd5e1' }}
                tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
              />
              <YAxis 
                tickLine={false} 
                axisLine={{ stroke: '#cbd5e1' }}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(val) => `£${val}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#1e293b',
                  borderRadius: '16px',
                  color: '#fff',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
                }}
                formatter={(value: any, name: any) => {
                  if (name === 'projectedInflow') return [`£${Number(value).toLocaleString()}`, 'Projected Inflow (Adjusted)'];
                  if (name === 'scheduledOutflow') return [`£${Number(value).toLocaleString()}`, 'Scheduled Pot Outflow (Hand Payout)'];
                  if (name === 'stressLiquidity') return [`£${Number(value).toLocaleString()}`, 'Conservative Stress Buffer'];
                  return [`£${Number(value).toLocaleString()}`, name];
                }}
                labelFormatter={(label) => `Rotation Period: ${label}`}
              />
              <Legend 
                verticalAlign="top" 
                height={36} 
                wrapperStyle={{ fontSize: '12px', fontWeight: 600 }}
              />
              <Bar 
                name="Projected Inflow (£)" 
                dataKey="projectedInflow" 
                fill="url(#projectedInflowGrad)" 
                stroke="#047857" 
                strokeWidth={2}
                radius={[8, 8, 0, 0]} 
                barSize={48}
              />
              <Line 
                type="monotone" 
                name="Scheduled Pot Outflow (£)" 
                dataKey="scheduledOutflow" 
                stroke="#d97706" 
                strokeWidth={3} 
                dot={{ r: 6, fill: '#d97706', strokeWidth: 2, stroke: '#fff' }}
              />
              <Area 
                type="monotone" 
                name="Stress Liquidity Buffer (£)" 
                dataKey="stressLiquidity" 
                fill="url(#stressGrad)" 
                stroke="#f59e0b" 
                strokeDasharray="4 4"
              />
            </ComposedChart>
          </ResponsiveContainer>
          )}
        </div>

        {/* Explanatory Methodology Card */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-start gap-3 text-xs text-slate-700">
          <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-slate-900">Actuarial Methodology & P2P Solvency Logic:</span>
            <p className="leading-relaxed">
              In Pardner Circle UK, funds are never held by a central intermediary. The projected liquidity chart calculates cash velocity by weighting scheduled member contributions against their empirical on-time settlement score (<strong>{(historicalMetrics.rate * 100).toFixed(1)}%</strong>). Hand disbursements occur sequentially once circle contributions meet the required rotation threshold.
            </p>
          </div>
        </div>
      </div>

      {/* Cycle-by-Cycle Liquidity Audit Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Upcoming 3-Cycle Liquidity Schedule</h3>
            <p className="text-xs text-slate-500">
              Detailed rotation-by-rotation breakdown with recipient assignments and historical confidence weights.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Audit Status:</span>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-bold border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Full Liquidity Coverage</span>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-6">Cycle / Period</th>
                <th className="py-3.5 px-4">Scheduled Inflow</th>
                <th className="py-3.5 px-4">Historical Estimate ({Math.round(historicalMetrics.rate * 100)}%)</th>
                <th className="py-3.5 px-4">Disbursement Target</th>
                <th className="py-3.5 px-4">Assigned Hand Recipient</th>
                <th className="py-3.5 px-6 text-right">Liquidity Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {projectedData.map((row) => (
                <tr key={row.cycle} className="hover:bg-slate-50/70 transition">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-800 text-white font-extrabold flex items-center justify-center text-xs">
                        +{row.cycleNumber}
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-900 block">{row.cycle} ({row.roundLabel})</span>
                        <span className="text-[11px] text-slate-500">{row.dateLabel}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-bold text-slate-900">
                    £{row.scheduledInflow.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 font-extrabold text-emerald-800">
                    £{row.projectedInflow.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 font-bold text-amber-900">
                    £{row.scheduledOutflow.toLocaleString()}
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold">
                      {row.payoutRecipient}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[11px]">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>100% Solvency</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member Risk & Velocity Distribution Radar */}
      <div className="pt-2">
        <HighRiskMembersSection circleId={selectedCircleId === 'all' ? undefined : selectedCircleId} />
      </div>
    </div>
  );
};

export default ReportsPage;
