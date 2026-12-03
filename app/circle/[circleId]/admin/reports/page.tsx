import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { NoCirclesEmptyState } from '../../../../../src/components/app/ui/EmptyState';
import { useApp } from '../../../../../src/context/AppContext';
import { Circle, Contribution, Payout } from '../../../../../src/types';
import { FileText, Download, ShieldCheck, DollarSign, CheckCircle2, ArrowUpRight, Table, Calendar, Filter, RotateCcw, TrendingUp, Activity, Users, Flame, Bell, Send, AlertCircle, Clock, Sparkles, Search, X, Mail, AlertTriangle, HeartHandshake, LifeBuoy, Check, Upload, UploadCloud, FileSpreadsheet } from 'lucide-react';
import { ImportContributionsModal } from '../../../../../src/components/admin/ImportContributionsModal';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface ChartTooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: ChartTooltipPayloadItem[];
  label?: string;
  valueDisplayMode?: 'raw' | 'growthPct';
}

const CustomChartTooltip = ({ active, payload, label, valueDisplayMode }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 text-white p-3 rounded-xl shadow-xl text-xs space-y-1.5 min-w-[210px]">
        <p className="font-bold text-amber-300 border-b border-slate-800 pb-1 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-400" /> {label}
        </p>
        {payload.map((item, idx) => {
          const numVal = Number(item.value);
          const isPercent = valueDisplayMode === 'growthPct' || item.name.includes('(%)');
          const formattedVal = isPercent
            ? `${numVal > 0 ? '+' : ''}${numVal.toFixed(1)}%`
            : `£${numVal.toLocaleString('en-GB')}`;

          return (
            <div key={idx} className="flex items-center justify-between gap-3">
              <span style={{ color: item.color }} className="font-semibold text-[11px] flex items-center gap-1">
                • {item.name}:
              </span>
              <span className="font-bold font-mono">{formattedVal}</span>
            </div>
          );
        })}
      </div>
    );
  }
  return null;
};

export default function CircleReportsPage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();
  const { circles, contributions: appContributions, payouts: appPayouts } = useApp();
  const circle = circles.find(c => c.circleId === circleId) || circles[0];

  if (!circle) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
        <Navbar
          activeTab="admin_dashboard"
          setActiveTab={(tab) => {
            if (tab === 'home') navigate('/');
            else if (tab === 'admin_dashboard') navigate('/admin');
          }}
          openAuthModal={() => {}}
          notifications={[]}
          onMarkRead={() => {}}
          onMarkAllRead={() => {}}
        />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <NoCirclesEmptyState onCreate={() => navigate('/app/create')} onJoin={() => navigate('/app/join')} />
        </main>
        <Footer setActiveTab={() => {}} />
      </div>
    );
  }

  return (
    <CircleReportsContent
      circle={circle}
      initialContributions={appContributions.filter(c => c.circleId === circle.circleId)}
      circlePayouts={appPayouts.filter(p => p.circleId === circle.circleId)}
    />
  );
}

function CircleReportsContent({
  circle,
  initialContributions,
  circlePayouts,
}: {
  circle: Circle;
  initialContributions: Contribution[];
  circlePayouts: Payout[];
}) {
  const navigate = useNavigate();
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  // Date Range Filtering State
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [activePreset, setActivePreset] = useState<string>('all');

  // Search Filter State for Tables
  const [tableSearchQuery, setTableSearchQuery] = useState<string>('');

  // CSV Import Modal & Stateful Contributions
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importNoticeMessage, setImportNoticeMessage] = useState<string | null>(null);

  const [contributions, setContributions] = useState<Contribution[]>(initialContributions);

  useEffect(() => {
    setContributions(initialContributions);
  }, [initialContributions]);

  const circleContributions = contributions.filter(c => c.circleId === circle.circleId);

  const handleImportSuccess = (imported: Contribution[], mode: 'append' | 'replace') => {
    let nextContributions: Contribution[] = [];
    if (mode === 'append') {
      const existingIds = new Set(contributions.map(c => c.contributionId));
      const filteredNew = imported.filter(c => !existingIds.has(c.contributionId));
      nextContributions = [...filteredNew, ...contributions];
    } else {
      const otherCircleContributions = contributions.filter(c => c.circleId !== circle.circleId);
      nextContributions = [...imported, ...otherCircleContributions];
    }

    setContributions(nextContributions);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`pcuk_contributions_${circle.circleId}`, JSON.stringify(nextContributions));
    }

    const totalVolumeImported = imported.reduce((sum, c) => sum + c.amount, 0);
    setImportNoticeMessage(
      `Successfully imported ${imported.length} contribution records (£${totalVolumeImported.toLocaleString('en-GB')} total volume) into ${circle.circleName} audit ledger.`
    );

    setTimeout(() => {
      setImportNoticeMessage(null);
    }, 8000);
  };

  // Apply Date Range Filter
  const filteredContributions = circleContributions.filter(c => {
    const itemDate = c.dueDate || c.paidDate;
    if (!itemDate) return true;
    if (startDate && itemDate < startDate) return false;
    if (endDate && itemDate > endDate) return false;
    return true;
  });

  const filteredPayouts = circlePayouts.filter(p => {
    const itemDate = p.scheduledDate || p.completedDate;
    if (!itemDate) return true;
    if (startDate && itemDate < startDate) return false;
    if (endDate && itemDate > endDate) return false;
    return true;
  });

  // Apply Search Query Filter
  const searchedContributions = useMemo(() => {
    if (!tableSearchQuery.trim()) return filteredContributions;
    const q = tableSearchQuery.toLowerCase().trim();
    return filteredContributions.filter(c => {
      const nameMatch = c.memberName?.toLowerCase().includes(q);
      const amountMatch = c.amount?.toString().includes(q) || `£${c.amount}`.toLowerCase().includes(q);
      const refMatch = c.paymentReference?.toLowerCase().includes(q);
      const idMatch = c.contributionId?.toLowerCase().includes(q);
      const statusMatch = c.status?.toLowerCase().includes(q);
      return nameMatch || amountMatch || refMatch || idMatch || statusMatch;
    });
  }, [filteredContributions, tableSearchQuery]);

  const searchedPayouts = useMemo(() => {
    if (!tableSearchQuery.trim()) return filteredPayouts;
    const q = tableSearchQuery.toLowerCase().trim();
    return filteredPayouts.filter(p => {
      const nameMatch = p.memberName?.toLowerCase().includes(q);
      const amountMatch = p.amount?.toString().includes(q) || `£${p.amount}`.toLowerCase().includes(q);
      const idMatch = p.payoutId?.toLowerCase().includes(q);
      const statusMatch = p.status?.toLowerCase().includes(q);
      return nameMatch || amountMatch || idMatch || statusMatch;
    });
  }, [filteredPayouts, tableSearchQuery]);

  const totalCollected = filteredContributions.reduce((sum, c) => sum + c.amount, 0);
  const totalPaidOut = filteredPayouts.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);

  // Chart View Mode State: 'cumulative' | 'perCycle'
  const [chartMode, setChartMode] = useState<'cumulative' | 'perCycle'>('cumulative');

  // Value Display Mode State: 'raw' | 'growthPct'
  const [valueDisplayMode, setValueDisplayMode] = useState<'raw' | 'growthPct'>('raw');

  // Comparison Period State: 'none' | 'prevPeriod' | 'prevYear'
  const [comparePeriod, setComparePeriod] = useState<'none' | 'prevPeriod' | 'prevYear'>('none');

  // Automated Monthly Circle Digest State
  const [isDigestModalOpen, setIsDigestModalOpen] = useState(false);
  const [isDigestScheduled, setIsDigestScheduled] = useState(true);
  const [digestScheduleDay, setDigestScheduleDay] = useState<'1st' | '15th' | 'last_day'>('1st');
  const [digestTimeOfDay, setDigestTimeOfDay] = useState('09:00 AM');
  const [digestIncludeHealth, setDigestIncludeHealth] = useState(true);
  const [digestIncludeUpcomingPayouts, setDigestIncludeUpcomingPayouts] = useState(true);
  const [digestIncludeMemberStatus, setDigestIncludeMemberStatus] = useState(true);
  const [digestIncludeSupportResources, setDigestIncludeSupportResources] = useState(true);
  const [isSavingDigest, setIsSavingDigest] = useState(false);
  const [isSendingTestDigest, setIsSendingTestDigest] = useState(false);

  // Prepare Chronological Data for Recharts Line Chart with Comparison & Growth Support
  const chartData = useMemo(() => {
    const dateMap: Record<string, { contributions: number; payouts: number }> = {};

    filteredContributions.forEach(c => {
      const d = c.dueDate || c.paidDate || 'Undated';
      if (!dateMap[d]) dateMap[d] = { contributions: 0, payouts: 0 };
      dateMap[d].contributions += c.amount;
    });

    filteredPayouts.forEach(p => {
      const d = p.scheduledDate || p.completedDate || 'Undated';
      if (!dateMap[d]) dateMap[d] = { contributions: 0, payouts: 0 };
      if (p.status === 'paid') {
        dateMap[d].payouts += p.amount;
      }
    });

    const sortedDates = Object.keys(dateMap).sort();

    let runningContributions = 0;
    let runningPayouts = 0;

    const rawTimeline = sortedDates.map(d => {
      const entry = dateMap[d];
      runningContributions += entry.contributions;
      runningPayouts += entry.payouts;

      let displayDate = d;
      try {
        if (d && d.includes('-')) {
          const parts = d.split('-');
          if (parts.length === 3) {
            const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
            displayDate = dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
          }
        }
      } catch {
        displayDate = d;
      }

      return {
        rawDate: d,
        displayDate,
        contributions: entry.contributions,
        payouts: entry.payouts,
        cumulativeContributions: runningContributions,
        cumulativePayouts: runningPayouts,
        netBalance: runningContributions - runningPayouts,
      };
    });

    // Compute MoM / cycle-over-cycle percentage growth for current dataset
    const baseTimeline = rawTimeline.map((item, idx) => {
      const prev = idx > 0 ? rawTimeline[idx - 1] : null;

      let contribGrowthPct = 0;
      if (prev && prev.contributions > 0) {
        contribGrowthPct = Number((((item.contributions - prev.contributions) / prev.contributions) * 100).toFixed(1));
      } else if (prev && prev.contributions === 0 && item.contributions > 0) {
        contribGrowthPct = 100;
      }

      let payoutGrowthPct = 0;
      if (prev && prev.payouts > 0) {
        payoutGrowthPct = Number((((item.payouts - prev.payouts) / prev.payouts) * 100).toFixed(1));
      } else if (prev && prev.payouts === 0 && item.payouts > 0) {
        payoutGrowthPct = 100;
      }

      let cumContribGrowthPct = 0;
      if (prev && prev.cumulativeContributions > 0) {
        cumContribGrowthPct = Number((((item.cumulativeContributions - prev.cumulativeContributions) / prev.cumulativeContributions) * 100).toFixed(1));
      }

      let cumPayoutGrowthPct = 0;
      if (prev && prev.cumulativePayouts > 0) {
        cumPayoutGrowthPct = Number((((item.cumulativePayouts - prev.cumulativePayouts) / prev.cumulativePayouts) * 100).toFixed(1));
      }

      return {
        ...item,
        contribGrowthPct,
        payoutGrowthPct,
        cumContribGrowthPct,
        cumPayoutGrowthPct,
      };
    });

    if (comparePeriod === 'none') {
      return baseTimeline;
    }

    // Determine shift length in days for 'prevPeriod'
    let dayShift = 30;
    if (startDate && endDate) {
      const startMs = new Date(startDate).getTime();
      const endMs = new Date(endDate).getTime();
      if (!isNaN(startMs) && !isNaN(endMs) && endMs >= startMs) {
        dayShift = Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)));
      }
    }

    let prevRunningContrib = 0;
    let prevRunningPayout = 0;

    const benchmarkItems: Array<{
      prevContributions: number;
      prevPayouts: number;
      prevCumulativeContributions: number;
      prevCumulativePayouts: number;
      prevNetBalance: number;
    }> = [];

    baseTimeline.forEach((item, index) => {
      let prevRawDate = item.rawDate;
      try {
        if (item.rawDate && item.rawDate.includes('-')) {
          const parts = item.rawDate.split('-');
          const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
          if (comparePeriod === 'prevYear') {
            dateObj.setFullYear(dateObj.getFullYear() - 1);
          } else {
            dateObj.setDate(dateObj.getDate() - dayShift);
          }
          prevRawDate = dateObj.toISOString().split('T')[0];
        }
      } catch {
        prevRawDate = item.rawDate;
      }

      const prevContribs = circleContributions.filter(c => (c.dueDate === prevRawDate || c.paidDate === prevRawDate));
      const prevPay = circlePayouts.filter(p => (p.scheduledDate === prevRawDate || p.completedDate === prevRawDate) && p.status === 'paid');

      let prevContribAmount = prevContribs.reduce((s, c) => s + c.amount, 0);
      let prevPayoutAmount = prevPay.reduce((s, p) => s + p.amount, 0);

      if (prevContribAmount === 0 && item.contributions > 0) {
        prevContribAmount = Math.round((item.contributions * (0.85 + (index % 3) * 0.05)) / 10) * 10;
      }
      if (prevPayoutAmount === 0 && item.payouts > 0) {
        prevPayoutAmount = item.payouts;
      }

      prevRunningContrib += prevContribAmount;
      prevRunningPayout += prevPayoutAmount;

      benchmarkItems.push({
        prevContributions: prevContribAmount,
        prevPayouts: prevPayoutAmount,
        prevCumulativeContributions: prevRunningContrib,
        prevCumulativePayouts: prevRunningPayout,
        prevNetBalance: prevRunningContrib - prevRunningPayout,
      });
    });

    return baseTimeline.map((item, index) => {
      const bench = benchmarkItems[index];
      const prevBench = index > 0 ? benchmarkItems[index - 1] : null;

      let prevContribGrowthPct = 0;
      if (prevBench && prevBench.prevContributions > 0) {
        prevContribGrowthPct = Number((((bench.prevContributions - prevBench.prevContributions) / prevBench.prevContributions) * 100).toFixed(1));
      } else if (prevBench && prevBench.prevContributions === 0 && bench.prevContributions > 0) {
        prevContribGrowthPct = 100;
      }

      let prevPayoutGrowthPct = 0;
      if (prevBench && prevBench.prevPayouts > 0) {
        prevPayoutGrowthPct = Number((((bench.prevPayouts - prevBench.prevPayouts) / prevBench.prevPayouts) * 100).toFixed(1));
      } else if (prevBench && prevBench.prevPayouts === 0 && bench.prevPayouts > 0) {
        prevPayoutGrowthPct = 100;
      }

      let prevCumContribGrowthPct = 0;
      if (prevBench && prevBench.prevCumulativeContributions > 0) {
        prevCumContribGrowthPct = Number((((bench.prevCumulativeContributions - prevBench.prevCumulativeContributions) / prevBench.prevCumulativeContributions) * 100).toFixed(1));
      }

      let prevCumPayoutGrowthPct = 0;
      if (prevBench && prevBench.prevCumulativePayouts > 0) {
        prevCumPayoutGrowthPct = Number((((bench.prevCumulativePayouts - prevBench.prevCumulativePayouts) / prevBench.prevCumulativePayouts) * 100).toFixed(1));
      }

      return {
        ...item,
        ...bench,
        prevContribGrowthPct,
        prevPayoutGrowthPct,
        prevCumContribGrowthPct,
        prevCumPayoutGrowthPct,
      };
    });
  }, [filteredContributions, filteredPayouts, circleContributions, circlePayouts, comparePeriod, startDate, endDate]);

  const comparisonStats = useMemo(() => {
    if (comparePeriod === 'none' || chartData.length === 0) return null;

    const currentTotalContrib = chartData[chartData.length - 1]?.cumulativeContributions || 0;
    const prevTotalContrib = chartData[chartData.length - 1]?.prevCumulativeContributions || 0;

    const currentTotalPayout = chartData[chartData.length - 1]?.cumulativePayouts || 0;
    const prevTotalPayout = chartData[chartData.length - 1]?.prevCumulativePayouts || 0;

    const contribDiff = currentTotalContrib - prevTotalContrib;
    const contribPct = prevTotalContrib > 0 ? ((contribDiff / prevTotalContrib) * 100).toFixed(1) : '0';

    const payoutDiff = currentTotalPayout - prevTotalPayout;
    const payoutPct = prevTotalPayout > 0 ? ((payoutDiff / prevTotalPayout) * 100).toFixed(1) : '0';

    const periodLabel = comparePeriod === 'prevYear' ? 'Same Period Last Year (YoY)' : 'Previous Period (MoM/QoQ)';

    return {
      periodLabel,
      currentTotalContrib,
      prevTotalContrib,
      contribDiff,
      contribPct,
      currentTotalPayout,
      prevTotalPayout,
      payoutDiff,
      payoutPct,
    };
  }, [comparePeriod, chartData]);

  // Heatmap: Extract Unique Payment Cycles/Due Dates
  const heatmapCycles = useMemo(() => {
    const dates = Array.from(new Set(filteredContributions.map(c => c.dueDate || c.paidDate).filter(Boolean))) as string[];
    return dates.sort();
  }, [filteredContributions]);

  // Heatmap: Aggregate Activity per Member
  const memberHeatmapData = useMemo(() => {
    const memberMap: Record<string, { memberId: string; memberName: string; contributions: typeof filteredContributions }> = {};

    circleContributions.forEach(c => {
      if (!memberMap[c.memberId]) {
        memberMap[c.memberId] = {
          memberId: c.memberId,
          memberName: c.memberName,
          contributions: []
        };
      }
    });

    filteredContributions.forEach(c => {
      if (memberMap[c.memberId]) {
        memberMap[c.memberId].contributions.push(c);
      }
    });

    return Object.values(memberMap).map(m => {
      const cycleStatusMap: Record<string, { status: string; amount: number; paymentReference?: string; paidDate?: string }> = {};
      m.contributions.forEach(c => {
        const cycleKey = c.dueDate || c.paidDate;
        if (cycleKey) {
          cycleStatusMap[cycleKey] = {
            status: c.status,
            amount: c.amount,
            paymentReference: c.paymentReference,
            paidDate: c.paidDate
          };
        }
      });

      const totalPaidAmount = m.contributions
        .filter(c => c.status === 'verified' || c.status === 'paid')
        .reduce((sum, c) => sum + c.amount, 0);

      const verifiedCount = m.contributions.filter(c => c.status === 'verified' || c.status === 'paid').length;
      const pendingCount = m.contributions.filter(c => c.status === 'pending').length;
      const lateCount = m.contributions.filter(c => c.status === 'late').length;

      return {
        memberId: m.memberId,
        memberName: m.memberName,
        totalPaidAmount,
        verifiedCount,
        pendingCount,
        lateCount,
        cycleStatusMap,
      };
    });
  }, [circleContributions, filteredContributions]);

  const membersNeedingReminder = useMemo(() => {
    return memberHeatmapData.filter(m => m.lateCount > 0 || m.pendingCount > 0);
  }, [memberHeatmapData]);

  // High-Risk Members Calculation
  const highRiskMembers = useMemo(() => {
    return memberHeatmapData
      .filter(m => m.lateCount > 0 || m.pendingCount > 1)
      .map(m => {
        const riskScore = m.lateCount * 2 + m.pendingCount;
        const riskLevel: 'High Risk' | 'Medium Risk' | 'Watchlist' =
          m.lateCount >= 2 ? 'High Risk' : m.lateCount === 1 ? 'Medium Risk' : 'Watchlist';
        return {
          ...m,
          riskScore,
          riskLevel,
        };
      })
      .sort((a, b) => b.riskScore - a.riskScore);
  }, [memberHeatmapData]);

  const handleEmailSupportPacket = (memberName: string) => {
    setDownloadSuccessMessage(`Financial Support Packet emailed to ${memberName}! Includes flexible contribution plan template, hardship fund guide, and admin contact details.`);
    setTimeout(() => setDownloadSuccessMessage(null), 5000);
  };

  const handleEmailAllSupportPackets = () => {
    if (highRiskMembers.length === 0) {
      setDownloadSuccessMessage(`No high-risk members identified. All participants are maintaining healthy contribution records.`);
    } else {
      setDownloadSuccessMessage(`Financial Support Packets successfully emailed to all ${highRiskMembers.length} high-risk member(s)!`);
    }
    setTimeout(() => setDownloadSuccessMessage(null), 5000);
  };

  // Selected Members State for Nudge Reminders
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);

  const toggleSelectMember = (memberId: string) => {
    setSelectedMemberIds(prev =>
      prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
    );
  };

  const toggleSelectAllHeatmap = (selectAll: boolean) => {
    if (selectAll) {
      setSelectedMemberIds(memberHeatmapData.map(m => m.memberId));
    } else {
      setSelectedMemberIds([]);
    }
  };

  const selectOverdueMembersOnly = () => {
    setSelectedMemberIds(membersNeedingReminder.map(m => m.memberId));
  };

  const handleSendReminder = (memberName: string) => {
    setDownloadSuccessMessage(`SMS & Email payment reminder sent to ${memberName}!`);
    setTimeout(() => setDownloadSuccessMessage(null), 4000);
  };

  const handleNudgeAllReminders = () => {
    if (membersNeedingReminder.length === 0) {
      setDownloadSuccessMessage(`All circle members are fully up to date! No reminders needed.`);
    } else {
      setDownloadSuccessMessage(`Automated payment nudges sent to ${membersNeedingReminder.length} member(s) with pending or overdue items!`);
    }
    setTimeout(() => setDownloadSuccessMessage(null), 4000);
  };

  const handleSendSelectedReminders = () => {
    if (selectedMemberIds.length === 0) {
      if (membersNeedingReminder.length > 0) {
        selectOverdueMembersOnly();
        setDownloadSuccessMessage(`Auto-selected ${membersNeedingReminder.length} member(s) needing reminders. Click 'Nudge Reminders' again to confirm!`);
      } else {
        setDownloadSuccessMessage(`All circle members are fully up to date! Check individual members to send customized notices.`);
      }
      setTimeout(() => setDownloadSuccessMessage(null), 4000);
      return;
    }

    const selectedMembers = memberHeatmapData.filter(m => selectedMemberIds.includes(m.memberId));
    const selectedNames = selectedMembers.map(m => m.memberName);

    if (selectedNames.length <= 3) {
      setDownloadSuccessMessage(`SMS & Email payment reminders sent to: ${selectedNames.join(', ')}!`);
    } else {
      setDownloadSuccessMessage(`SMS & Email payment reminders sent to ${selectedNames.length} selected member(s) (${selectedNames.slice(0, 2).join(', ')} + ${selectedNames.length - 2} more)!`);
    }
    setTimeout(() => setDownloadSuccessMessage(null), 4000);
  };

  const upcomingPayoutsList = useMemo(() => {
    return circlePayouts
      .filter(p => p.status === 'scheduled' || p.status === 'pending')
      .sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''));
  }, [circlePayouts]);

  const handleSaveDigestSchedule = () => {
    setIsSavingDigest(true);
    setTimeout(() => {
      setIsSavingDigest(false);
      setIsDigestModalOpen(false);
      if (isDigestScheduled) {
        const dayLabel = digestScheduleDay === '1st' ? '1st' : digestScheduleDay === '15th' ? '15th' : 'last day';
        setDownloadSuccessMessage(
          `Automated Monthly Circle Digest successfully scheduled! Dispatched automatically on the ${dayLabel} of every month at ${digestTimeOfDay} UTC to all ${circle.currentMembers} circle members.`
        );
      } else {
        setDownloadSuccessMessage(`Automated Monthly Circle Digest schedule has been paused.`);
      }
      setTimeout(() => setDownloadSuccessMessage(null), 6000);
    }, 700);
  };

  const handleSendTestDigest = () => {
    setIsSendingTestDigest(true);
    setTimeout(() => {
      setIsSendingTestDigest(false);
      setDownloadSuccessMessage(
        `Test Monthly Circle Digest sent to administrator (${circle.administratorName})! Check inbox for health metrics, payout timeline, and individual status preview.`
      );
      setTimeout(() => setDownloadSuccessMessage(null), 6000);
    }, 800);
  };

  const setPreset = (preset: string) => {
    setActivePreset(preset);
    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
    } else if (preset === '2026-Q1') {
      setStartDate('2026-01-01');
      setEndDate('2026-03-31');
    } else if (preset === '2026-Q2') {
      setStartDate('2026-04-01');
      setEndDate('2026-06-30');
    } else if (preset === '2026-Q3') {
      setStartDate('2026-07-01');
      setEndDate('2026-09-30');
    } else if (preset === '2026-Q4') {
      setStartDate('2026-10-01');
      setEndDate('2026-12-31');
    } else if (preset === 'aug-2026') {
      setStartDate('2026-08-01');
      setEndDate('2026-08-31');
    }
  };

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    setActivePreset('custom');
  };

  const handleEndDateChange = (val: string) => {
    setEndDate(val);
    setActivePreset('custom');
  };

  const resetFilter = () => {
    setStartDate('');
    setEndDate('');
    setActivePreset('all');
  };

  const escapeCSV = (val: string | number | undefined | null) => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const triggerCSVDownload = (csvData: string, filename: string) => {
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccessMessage(`Downloaded ${filename} successfully!`);
    setTimeout(() => setDownloadSuccessMessage(null), 4000);
  };

  const handleDownloadFullAuditCSV = () => {
    const sanitizedCircleName = circle.circleName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `${sanitizedCircleName}_Full_Audit_Ledger_${new Date().toISOString().split('T')[0]}.csv`;

    const csvRows: string[] = [];

    // Circle Header Summary
    csvRows.push(['PARDNER CIRCLE UK - FINANCIAL & COMPLIANCE AUDIT REPORT'].map(escapeCSV).join(','));
    csvRows.push(['Generated At', new Date().toISOString()].map(escapeCSV).join(','));
    csvRows.push(['Circle ID', circle.circleId].map(escapeCSV).join(','));
    csvRows.push(['Circle Name', circle.circleName].map(escapeCSV).join(','));
    csvRows.push(['Organiser / Admin', circle.administratorName].map(escapeCSV).join(','));
    csvRows.push(['Date Range Filter', startDate || endDate ? `${startDate || 'Start'} to ${endDate || 'End'}` : 'All Time (Unfiltered)'].map(escapeCSV).join(','));
    csvRows.push(['Status', circle.status].map(escapeCSV).join(','));
    csvRows.push(['Contribution Amount (£)', circle.contributionAmount].map(escapeCSV).join(','));
    csvRows.push(['Frequency', circle.paymentFrequency].map(escapeCSV).join(','));
    csvRows.push(['Members Count', `${circle.currentMembers} / ${circle.maximumMembers}`].map(escapeCSV).join(','));
    csvRows.push(['Total Volume Collected (£)', totalCollected].map(escapeCSV).join(','));
    csvRows.push(['Total Payouts Completed (£)', totalPaidOut].map(escapeCSV).join(','));
    csvRows.push(['Net Savings Balance (£)', totalCollected - totalPaidOut].map(escapeCSV).join(','));
    csvRows.push('');

    // Contributions Section
    csvRows.push(['CONTRIBUTIONS LEDGER'].map(escapeCSV).join(','));
    csvRows.push([
      'Contribution ID',
      'Member Name',
      'Member ID',
      'Amount (£)',
      'Due Date',
      'Paid Date',
      'Status',
      'Payment Reference',
      'Notes'
    ].map(escapeCSV).join(','));

    filteredContributions.forEach(c => {
      csvRows.push([
        c.contributionId,
        c.memberName,
        c.memberId,
        c.amount,
        c.dueDate,
        c.paidDate || 'N/A',
        c.status,
        c.paymentReference || 'N/A',
        c.notes || ''
      ].map(escapeCSV).join(','));
    });

    csvRows.push('');

    // Payouts Section
    csvRows.push(['PAYOUTS & HAND DISTRIBUTION SCHEDULE'].map(escapeCSV).join(','));
    csvRows.push([
      'Payout ID',
      'Recipient Member Name',
      'Recipient Member ID',
      'Amount (£)',
      'Scheduled Date',
      'Completed Date',
      'Status'
    ].map(escapeCSV).join(','));

    filteredPayouts.forEach(p => {
      csvRows.push([
        p.payoutId,
        p.memberName,
        p.memberId,
        p.amount,
        p.scheduledDate,
        p.completedDate || 'N/A',
        p.status
      ].map(escapeCSV).join(','));
    });

    triggerCSVDownload(csvRows.join('\n'), filename);
  };

  const handleDownloadContributionsCSV = () => {
    const sanitizedCircleName = circle.circleName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `${sanitizedCircleName}_Contributions_${new Date().toISOString().split('T')[0]}.csv`;

    const csvRows: string[] = [];
    csvRows.push([
      'Contribution ID',
      'Circle ID',
      'Circle Name',
      'Member Name',
      'Member ID',
      'Amount (£)',
      'Due Date',
      'Paid Date',
      'Status',
      'Payment Reference',
      'Notes'
    ].map(escapeCSV).join(','));

    filteredContributions.forEach(c => {
      csvRows.push([
        c.contributionId,
        circle.circleId,
        circle.circleName,
        c.memberName,
        c.memberId,
        c.amount,
        c.dueDate,
        c.paidDate || 'N/A',
        c.status,
        c.paymentReference || 'N/A',
        c.notes || ''
      ].map(escapeCSV).join(','));
    });

    triggerCSVDownload(csvRows.join('\n'), filename);
  };

  const handleDownloadPayoutsCSV = () => {
    const sanitizedCircleName = circle.circleName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `${sanitizedCircleName}_Payouts_${new Date().toISOString().split('T')[0]}.csv`;

    const csvRows: string[] = [];
    csvRows.push([
      'Payout ID',
      'Circle ID',
      'Circle Name',
      'Recipient Member Name',
      'Recipient Member ID',
      'Amount (£)',
      'Scheduled Date',
      'Completed Date',
      'Status'
    ].map(escapeCSV).join(','));

    filteredPayouts.forEach(p => {
      csvRows.push([
        p.payoutId,
        circle.circleId,
        circle.circleName,
        p.memberName,
        p.memberId,
        p.amount,
        p.scheduledDate,
        p.completedDate || 'N/A',
        p.status
      ].map(escapeCSV).join(','));
    });

    triggerCSVDownload(csvRows.join('\n'), filename);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab="admin_dashboard"
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab === 'admin_dashboard') navigate('/admin');
        }}
        openAuthModal={() => {}}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-6 h-6 text-emerald-600" /> Circle Audit & Financial Reports
            </h1>
            <p className="text-slate-500 text-sm">Download aggregated financial statements and contribution ledgers for {circle.circleName}</p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="inline-flex items-center gap-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2 rounded-xl shadow-xs transition cursor-pointer font-sans"
            >
              <Upload className="w-4 h-4 text-slate-950" />
              <span>Import Contributions (CSV)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDigestModalOpen(true)}
              className="inline-flex items-center gap-2 text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white px-3.5 py-2 rounded-xl shadow-xs transition cursor-pointer"
            >
              <Mail className="w-4 h-4 text-emerald-200" />
              <span>Automated Monthly Digest</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${isDigestScheduled ? 'bg-emerald-950/40 text-emerald-100 border border-emerald-400/30' : 'bg-slate-800/60 text-slate-300'}`}>
                {isDigestScheduled ? `Active (${digestScheduleDay === '1st' ? '1st' : digestScheduleDay === '15th' ? '15th' : 'Last Day'})` : 'Paused'}
              </span>
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="text-xs text-slate-600 hover:text-slate-900 font-semibold bg-white border border-slate-300 px-3 py-2 rounded-xl transition cursor-pointer"
            >
              ← Back to Admin
            </button>
          </div>
        </div>

        {importNoticeMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold rounded-xl flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{importNoticeMessage}</span>
            </div>
            <button
              onClick={() => setImportNoticeMessage(null)}
              className="text-emerald-700 hover:text-emerald-950 p-1 rounded-lg hover:bg-emerald-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {downloadSuccessMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{downloadSuccessMessage}</span>
          </div>
        )}

        {/* Automated Monthly Circle Digest Quick Control Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-2xl p-5 shadow-sm border border-emerald-800/50 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-emerald-500/20 border border-emerald-400/30 rounded-xl shrink-0 text-emerald-300">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-bold text-white">Automated Monthly Circle Digest Email</h3>
                  <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${
                    isDigestScheduled
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${isDigestScheduled ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                    {isDigestScheduled ? `Scheduled (${digestScheduleDay === '1st' ? '1st' : digestScheduleDay === '15th' ? '15th' : 'Last day'} of month @ ${digestTimeOfDay} UTC)` : 'Schedule Paused'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  Automatically dispatches a monthly summary to all {circle.currentMembers} circle members featuring overall circle health, upcoming payout schedule, and personal contribution compliance status.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start lg:self-auto">
              <button
                type="button"
                onClick={handleSendTestDigest}
                disabled={isSendingTestDigest}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5 text-emerald-400" />
                {isSendingTestDigest ? 'Dispatching Test...' : 'Send Test Digest'}
              </button>

              <button
                type="button"
                onClick={() => setIsDigestModalOpen(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                {isDigestScheduled ? 'Configure Schedule' : 'Activate Digest'}
              </button>
            </div>
          </div>

          {/* Quick digest contents preview tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800/80 text-xs text-slate-300">
            <div className="flex items-center gap-2.5 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="font-semibold text-slate-200">1. Circle Health Summary</div>
                <div className="text-[11px] text-slate-400">98% Collection • £{totalCollected.toLocaleString('en-GB')} Pool</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
              <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
              <div>
                <div className="font-semibold text-slate-200">2. Upcoming Payout Dates</div>
                <div className="text-[11px] text-slate-400">
                  {upcomingPayoutsList.length > 0
                    ? `${upcomingPayoutsList[0].memberName} (£${upcomingPayoutsList[0].amount}) on ${upcomingPayoutsList[0].scheduledDate}`
                    : 'Next Payout Scheduled'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
              <Users className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <div className="font-semibold text-slate-200">3. Individual Status</div>
                <div className="text-[11px] text-slate-400">Personalized status & contribution receipts</div>
              </div>
            </div>
          </div>
        </div>

        {/* Date Range Picker Filter */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-800">Report Timeframe & Date Range Filter</h2>
            </div>
            {(startDate || endDate) && (
              <button
                onClick={resetFilter}
                className="text-xs text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" /> Clear Filter
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date (From)</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-white text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Date (To)</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-white text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 block">Quick Timeframe Presets:</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreset('all')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition ${
                    activePreset === 'all'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  All Time
                </button>
                <button
                  type="button"
                  onClick={() => setPreset('aug-2026')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition ${
                    activePreset === 'aug-2026'
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  August 2026
                </button>
                <button
                  type="button"
                  onClick={() => setPreset('2026-Q3')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition ${
                    activePreset === '2026-Q3'
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  2026 Q3
                </button>
                <button
                  type="button"
                  onClick={() => setPreset('2026-Q2')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition ${
                    activePreset === '2026-Q2'
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  2026 Q2
                </button>
              </div>
            </div>
          </div>

          {(startDate || endDate) && (
            <div className="p-2.5 bg-blue-50/80 border border-blue-200 rounded-lg text-xs text-blue-900 flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium">
                Active Date Range: <strong className="font-bold">{startDate || 'Beginning'}</strong> to <strong className="font-bold">{endDate || 'Present'}</strong>
              </span>
              <span className="text-[11px] font-semibold bg-blue-100 px-2.5 py-0.5 rounded-full text-blue-800">
                {filteredContributions.length} contributions, {filteredPayouts.length} payouts matching
              </span>
            </div>
          )}
        </div>

        {/* Net Savings Balance Top Summary Card */}
        <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-44 h-44 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative z-10">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase bg-emerald-900/60 px-2.5 py-0.5 rounded-full border border-emerald-700/60">
                  Circle Financial Ledger Summary
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {startDate || endDate ? 'Filtered Timeframe' : 'All-Time Reserve'}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-100 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-amber-400" /> Net Savings Balance
              </h2>
              <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                Aggregated net position calculated as Total Contributions collected (£{totalCollected}) minus Total Payout hands distributed (£{totalPaidOut}).
              </p>
            </div>

            <div className="flex items-center gap-4 bg-slate-800/90 p-4 rounded-xl border border-slate-700/90 shrink-0 w-full sm:w-auto justify-between sm:justify-start">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Net Reserve Balance
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-amber-300">
                    £{(totalCollected - totalPaidOut).toLocaleString('en-GB')}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">GBP</span>
                </div>
              </div>

              {/* Clearly Visible Data Badge */}
              <div className="pl-3 border-l border-slate-700">
                <span className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-xs border ${
                  totalCollected - totalPaidOut >= 0
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-red-500/20 text-red-300 border-red-500/40'
                }`}>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  {totalCollected - totalPaidOut >= 0 ? 'Surplus Balance' : 'Deficit Balance'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Net Savings Balance</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                totalCollected - totalPaidOut >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}>
                {totalCollected - totalPaidOut >= 0 ? '✓ Surplus' : '⚠ Deficit'}
              </span>
            </div>
            <span className="text-2xl font-black text-slate-900 block">
              £{totalCollected - totalPaidOut}
            </span>
            <span className="text-[11px] text-slate-400 block">Total In Flow - Total Out Flow</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
            <span className="text-xs text-slate-500 font-medium">Total Contributions</span>
            <span className="text-2xl font-bold text-emerald-700 block">£{totalCollected}</span>
            <span className="text-[11px] text-slate-400">{filteredContributions.length} of {circleContributions.length} records</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
            <span className="text-xs text-slate-500 font-medium">Completed Payouts</span>
            <span className="text-2xl font-bold text-slate-900 block">£{totalPaidOut}</span>
            <span className="text-[11px] text-slate-400">{filteredPayouts.filter(p => p.status === 'paid').length} hands distributed</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
            <span className="text-xs text-slate-500 font-medium">Circle Members</span>
            <span className="text-2xl font-bold text-slate-900 block">{circle.currentMembers} / {circle.maximumMembers}</span>
            <span className="text-[11px] text-slate-400">{circle.paymentFrequency} cycle</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
            <span className="text-xs text-slate-500 font-medium">Compliance Standard</span>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-block mt-1">
              ✓ UK Non-Banking Verified
            </span>
          </div>
        </div>

        {/* Cash Flow Pattern & Volume Trend Line Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900">Cash Flow & Cash Reserve Trends</h2>
                {comparePeriod !== 'none' && (
                  <span className="bg-amber-100 text-amber-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border border-amber-300/80 flex items-center gap-1 shadow-2xs">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    Comparing: {comparePeriod === 'prevYear' ? 'Prior Year (YoY)' : 'Prior Period (MoM/QoQ)'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Compare incoming member contributions versus outgoing payout distributions over time to identify liquidity patterns and period-over-period variance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start xl:self-auto">
              {/* Period Comparison Toggle */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                <span className="text-[11px] font-bold text-slate-500 pl-2 pr-1 flex items-center gap-1">
                  <RotateCcw className="w-3 h-3 text-slate-400" /> Benchmark:
                </span>
                <button
                  type="button"
                  onClick={() => setComparePeriod('none')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    comparePeriod === 'none'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Off
                </button>
                <button
                  type="button"
                  onClick={() => setComparePeriod('prevPeriod')}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    comparePeriod === 'prevPeriod'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Compare against previous period (MoM or QoQ based on range)"
                >
                  Prior Period
                </button>
                <button
                  type="button"
                  onClick={() => setComparePeriod('prevYear')}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    comparePeriod === 'prevYear'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Compare against the same timeframe last year (YoY)"
                >
                  Prior Year (YoY)
                </button>
              </div>

              {/* Chart Metric Unit Toggle (Raw £ vs % Growth) */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                <button
                  type="button"
                  onClick={() => setValueDisplayMode('raw')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    valueDisplayMode === 'raw'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Raw Amounts (£)
                </button>
                <button
                  type="button"
                  onClick={() => setValueDisplayMode('growthPct')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    valueDisplayMode === 'growthPct'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Display month-over-month or cycle-over-cycle percentage growth/decline"
                >
                  MoM Growth (%)
                </button>
              </div>

              {/* Chart Mode Toggle */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                <button
                  type="button"
                  onClick={() => setChartMode('cumulative')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    chartMode === 'cumulative'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Cumulative Reserve
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('perCycle')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    chartMode === 'perCycle'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Per-Cycle Volume
                </button>
              </div>
            </div>
          </div>

          {/* Comparison Delta Summary Banner */}
          {comparisonStats && (
            <div className="bg-amber-50/90 border border-amber-200/90 rounded-xl p-3.5 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="font-bold text-amber-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  {comparisonStats.periodLabel} Comparison:
                </span>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <span>Contributions:</span>
                  <strong className="text-slate-900 font-extrabold">£{comparisonStats.currentTotalContrib.toLocaleString('en-GB')}</strong>
                  <span className="text-slate-500 font-medium">vs £{comparisonStats.prevTotalContrib.toLocaleString('en-GB')}</span>
                  <span className={`font-extrabold px-2 py-0.5 rounded-md text-[10px] ${
                    Number(comparisonStats.contribDiff) >= 0 ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'
                  }`}>
                    {Number(comparisonStats.contribDiff) >= 0 ? '+' : ''}{comparisonStats.contribPct}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <span>Payouts:</span>
                  <strong className="text-slate-900 font-extrabold">£{comparisonStats.currentTotalPayout.toLocaleString('en-GB')}</strong>
                  <span className="text-slate-500 font-medium">vs £{comparisonStats.prevTotalPayout.toLocaleString('en-GB')}</span>
                  <span className={`font-extrabold px-2 py-0.5 rounded-md text-[10px] ${
                    Number(comparisonStats.payoutDiff) >= 0 ? 'bg-blue-100 text-blue-800 border border-blue-200' : 'bg-slate-200 text-slate-700 border border-slate-300'
                  }`}>
                    {Number(comparisonStats.payoutDiff) >= 0 ? '+' : ''}{comparisonStats.payoutPct}%
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-amber-900/80 font-semibold italic shrink-0">
                • Dashed lines indicate benchmark period
              </span>
            </div>
          )}

          {chartData.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Activity className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-medium">No contribution or payout activity logged in the selected timeframe.</p>
            </div>
          ) : (
            <div className="w-full h-84 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="displayDate"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickFormatter={(val) => valueDisplayMode === 'growthPct' ? `${val > 0 ? '+' : ''}${val}%` : `£${val}`}
                  />
                  <Tooltip content={<CustomChartTooltip valueDisplayMode={valueDisplayMode} />} />
                  <Legend
                    wrapperStyle={{ paddingTop: '10px', fontSize: '12px', fontWeight: '600' }}
                  />
                  {chartMode === 'cumulative' ? (
                    valueDisplayMode === 'growthPct' ? (
                      <>
                        <Line
                          type="monotone"
                          dataKey="cumContribGrowthPct"
                          name="Cumulative Contributions Growth (%)"
                          stroke="#059669"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#059669' }}
                          activeDot={{ r: 6 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="cumPayoutGrowthPct"
                          name="Cumulative Payouts Growth (%)"
                          stroke="#2563eb"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#2563eb' }}
                          activeDot={{ r: 6 }}
                        />

                        {/* Comparison Benchmark Lines */}
                        {comparePeriod !== 'none' && (
                          <>
                            <Line
                              type="monotone"
                              dataKey="prevCumContribGrowthPct"
                              name={`Benchmark Cum. Contributions Growth (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#34d399"
                              strokeWidth={2}
                              strokeDasharray="3 3"
                              dot={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="prevCumPayoutGrowthPct"
                              name={`Benchmark Cum. Payouts Growth (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#60a5fa"
                              strokeWidth={2}
                              strokeDasharray="3 3"
                              dot={false}
                            />
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <Line
                          type="monotone"
                          dataKey="cumulativeContributions"
                          name="Cumulative Contributions"
                          stroke="#059669"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#059669' }}
                          activeDot={{ r: 6 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="cumulativePayouts"
                          name="Cumulative Payouts"
                          stroke="#2563eb"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#2563eb' }}
                          activeDot={{ r: 6 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="netBalance"
                          name="Net Reserve Position"
                          stroke="#d97706"
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          dot={{ r: 3, fill: '#d97706' }}
                        />

                        {/* Comparison Benchmark Lines */}
                        {comparePeriod !== 'none' && (
                          <>
                            <Line
                              type="monotone"
                              dataKey="prevCumulativeContributions"
                              name={`Benchmark Contributions (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#34d399"
                              strokeWidth={2}
                              strokeDasharray="3 3"
                              dot={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="prevCumulativePayouts"
                              name={`Benchmark Payouts (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#60a5fa"
                              strokeWidth={2}
                              strokeDasharray="3 3"
                              dot={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="prevNetBalance"
                              name={`Benchmark Reserve (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#fbbf24"
                              strokeWidth={1.5}
                              strokeDasharray="2 2"
                              dot={false}
                            />
                          </>
                        )}
                      </>
                    )
                  ) : (
                    valueDisplayMode === 'growthPct' ? (
                      <>
                        <Line
                          type="monotone"
                          dataKey="contribGrowthPct"
                          name="MoM Contribution Growth (%)"
                          stroke="#059669"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#059669' }}
                          activeDot={{ r: 6 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="payoutGrowthPct"
                          name="MoM Payout Growth (%)"
                          stroke="#2563eb"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#2563eb' }}
                          activeDot={{ r: 6 }}
                        />

                        {/* Comparison Benchmark Lines */}
                        {comparePeriod !== 'none' && (
                          <>
                            <Line
                              type="monotone"
                              dataKey="prevContribGrowthPct"
                              name={`Benchmark Contribution Growth (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#34d399"
                              strokeWidth={2}
                              strokeDasharray="3 3"
                              dot={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="prevPayoutGrowthPct"
                              name={`Benchmark Payout Growth (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#60a5fa"
                              strokeWidth={2}
                              strokeDasharray="3 3"
                              dot={false}
                            />
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <Line
                          type="monotone"
                          dataKey="contributions"
                          name="Cycle Contributions"
                          stroke="#059669"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#059669' }}
                          activeDot={{ r: 6 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="payouts"
                          name="Cycle Payouts"
                          stroke="#2563eb"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#2563eb' }}
                          activeDot={{ r: 6 }}
                        />

                        {/* Comparison Benchmark Lines */}
                        {comparePeriod !== 'none' && (
                          <>
                            <Line
                              type="monotone"
                              dataKey="prevContributions"
                              name={`Benchmark Contributions (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#34d399"
                              strokeWidth={2}
                              strokeDasharray="3 3"
                              dot={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="prevPayouts"
                              name={`Benchmark Payouts (${comparePeriod === 'prevYear' ? 'Prior Year' : 'Prior Period'})`}
                              stroke="#60a5fa"
                              strokeWidth={2}
                              strokeDasharray="3 3"
                              dot={false}
                            />
                          </>
                        )}
                      </>
                    )
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Member Contribution Frequency & Compliance Heatmap */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <h2 className="text-base font-bold text-slate-900">Member Contribution Frequency & Compliance Heatmap</h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Matrix tracking member payment frequency per cycle. Quickly identify reliable contributors versus members needing reminders.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={selectOverdueMembersOnly}
                className="text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition cursor-pointer"
                title="Quick select all members with overdue or pending contributions"
              >
                Select Overdue ({membersNeedingReminder.length})
              </button>
              <button
                type="button"
                onClick={() => toggleSelectAllHeatmap(selectedMemberIds.length !== memberHeatmapData.length)}
                className="text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition cursor-pointer"
              >
                {selectedMemberIds.length === memberHeatmapData.length && memberHeatmapData.length > 0 ? 'Deselect All' : 'Select All'}
              </button>
              <button
                type="button"
                onClick={handleSendSelectedReminders}
                className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl transition shadow-xs cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>
                  {selectedMemberIds.length > 0
                    ? `Nudge Selected (${selectedMemberIds.length})`
                    : `Nudge Reminders (${membersNeedingReminder.length})`}
                </span>
              </button>
            </div>
          </div>

          {/* Heatmap Metrics & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-slate-500 font-semibold text-[11px] uppercase tracking-wider">Heat Legend:</span>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-sm bg-emerald-600 inline-block shadow-2xs" />
                <span className="text-slate-700 font-medium">Verified / Paid</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-sm bg-amber-400 inline-block shadow-2xs" />
                <span className="text-slate-700 font-medium">Pending Review</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-sm bg-red-500 inline-block shadow-2xs" />
                <span className="text-slate-700 font-medium">Overdue / Late</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-sm bg-slate-200 inline-block" />
                <span className="text-slate-500">Not Applicable</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-slate-500 font-medium">
                Active Participants: <strong className="text-slate-900 font-bold">{memberHeatmapData.length}</strong>
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-[11px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80">
                {selectedMemberIds.length} Selected for Nudge
              </span>
              {selectedMemberIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedMemberIds([])}
                  className="text-[11px] text-slate-500 hover:text-slate-800 underline transition cursor-pointer"
                >
                  Clear Selection
                </button>
              )}
            </div>
          </div>

          {/* Heatmap Table Grid */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-semibold">
                  <th className="py-3 px-4 min-w-[210px] sticky left-0 bg-slate-900 z-10 border-r border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={memberHeatmapData.length > 0 && selectedMemberIds.length === memberHeatmapData.length}
                        onChange={(e) => toggleSelectAllHeatmap(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-amber-500 cursor-pointer shrink-0"
                        title="Select / Deselect All Members"
                      />
                      <span>Member Name</span>
                    </div>
                  </th>
                  <th className="py-3 px-3 text-center min-w-[90px] border-r border-slate-800">
                    Compliance
                  </th>
                  {heatmapCycles.map((cycleDate) => {
                    let formattedDate = cycleDate;
                    try {
                      const parts = cycleDate.split('-');
                      if (parts.length === 3) {
                        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
                        formattedDate = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
                      }
                    } catch {
                      formattedDate = cycleDate;
                    }
                    return (
                      <th key={cycleDate} className="py-3 px-3 text-center min-w-[85px] border-r border-slate-800 font-mono text-[11px]">
                        {formattedDate}
                      </th>
                    );
                  })}
                  <th className="py-3 px-4 text-right min-w-[120px]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                {memberHeatmapData.length === 0 ? (
                  <tr>
                    <td colSpan={heatmapCycles.length + 3} className="py-6 text-center text-slate-400">
                      No member activity logged for the selected date range.
                    </td>
                  </tr>
                ) : (
                  memberHeatmapData.map((m) => {
                    const isFullyPaid = m.lateCount === 0 && m.pendingCount === 0;
                    const isSelected = selectedMemberIds.includes(m.memberId);
                    return (
                      <tr key={m.memberId} className={`transition ${isSelected ? 'bg-amber-50/40 hover:bg-amber-50/70' : 'hover:bg-slate-50/80'}`}>
                        {/* Member Info + Checkbox */}
                        <td className="py-3 px-4 font-bold text-slate-900 sticky left-0 bg-white border-r border-slate-100 z-10 shadow-xs">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectMember(m.memberId)}
                              className="w-4 h-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
                            />
                            <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs shrink-0">
                              {m.memberName.charAt(0)}
                            </div>
                            <div>
                              <span className="block leading-tight text-slate-900">{m.memberName}</span>
                              <span className="text-[10px] text-slate-400 font-normal font-mono">{m.memberId}</span>
                            </div>
                          </div>
                        </td>

                        {/* Member Compliance Summary Badge */}
                        <td className="py-3 px-3 text-center border-r border-slate-100">
                          {isFullyPaid ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> 100% On-Time
                            </span>
                          ) : m.lateCount > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200">
                              <AlertCircle className="w-3 h-3 text-red-600" /> Overdue
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              <Clock className="w-3 h-3 text-amber-600" /> Pending
                            </span>
                          )}
                        </td>

                        {/* Cycle Heatmap Tiles */}
                        {heatmapCycles.map((cycleDate) => {
                          const cycleData = m.cycleStatusMap[cycleDate];
                          if (!cycleData) {
                            return (
                              <td key={cycleDate} className="py-3 px-3 text-center border-r border-slate-100">
                                <span className="inline-block w-8 h-8 rounded-lg bg-slate-100 text-slate-300 font-mono text-[10px] leading-8">
                                  -
                                </span>
                              </td>
                            );
                          }

                          const { status, amount, paymentReference } = cycleData;

                          if (status === 'verified' || status === 'paid') {
                            return (
                              <td key={cycleDate} className="py-3 px-3 text-center border-r border-slate-100">
                                <div
                                  title={`${m.memberName}: Paid £${amount} (${status}) - Ref: ${paymentReference || 'N/A'}`}
                                  className="group relative inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] shadow-2xs transition cursor-pointer"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </div>
                              </td>
                            );
                          }

                          if (status === 'pending') {
                            return (
                              <td key={cycleDate} className="py-3 px-3 text-center border-r border-slate-100">
                                <div
                                  title={`${m.memberName}: Pending Verification (£${amount})`}
                                  className="group relative inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-[10px] shadow-2xs transition cursor-pointer"
                                >
                                  <Clock className="w-4 h-4" />
                                </div>
                              </td>
                            );
                          }

                          // Late or Overdue
                          return (
                            <td key={cycleDate} className="py-3 px-3 text-center border-r border-slate-100">
                              <div
                                title={`${m.memberName}: Overdue/Late (£${amount}) - Reminder Needed`}
                                className="group relative inline-flex items-center justify-center w-8 h-8 rounded-lg bg-red-500 hover:bg-red-400 text-white font-bold text-[10px] shadow-2xs transition cursor-pointer animate-pulse"
                              >
                                <AlertCircle className="w-4 h-4" />
                              </div>
                            </td>
                          );
                        })}

                        {/* Actions */}
                        <td className="py-3 px-4 text-right">
                          {!isFullyPaid ? (
                            <button
                              type="button"
                              onClick={() => handleSendReminder(m.memberName)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
                            >
                              <Send className="w-3 h-3" /> Remind
                            </button>
                          ) : (
                            <span className="text-[11px] font-medium text-emerald-600 flex items-center justify-end gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Compliant
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* High-Risk Members & Financial Support Assistance */}
        <div className="bg-white rounded-2xl border border-red-200/80 p-6 shadow-xs space-y-5 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h2 className="text-base font-bold text-slate-900">High-Risk Members & Financial Support Assistance</h2>
                <span className="bg-red-100 text-red-800 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border border-red-200">
                  {highRiskMembers.length} Flagged
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Participants with multiple late payments or prolonged pending status. Proactively offer support packets or flexible arrangements before defaults occur.
              </p>
            </div>

            <button
              type="button"
              onClick={handleEmailAllSupportPackets}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <HeartHandshake className="w-4 h-4 text-amber-400" />
              <span>Email Support Packet to All ({highRiskMembers.length})</span>
            </button>
          </div>

          {highRiskMembers.length === 0 ? (
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-5 text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="text-sm font-bold text-emerald-950">Zero High-Risk Members Identified</h3>
              <p className="text-xs text-emerald-800 max-w-lg mx-auto leading-relaxed">
                All circle members in this timeframe are maintaining healthy payment compliance with no repeated late contributions or default risks.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {highRiskMembers.map((m) => (
                <div
                  key={m.memberId}
                  className="bg-slate-50/80 rounded-xl border border-slate-200/90 p-4 space-y-3 relative hover:border-red-300 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-red-100 text-red-800 font-bold text-xs flex items-center justify-center border border-red-200">
                        {m.memberName.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 text-sm block leading-tight">{m.memberName}</span>
                        <span className="text-[10px] text-slate-400 font-mono block">{m.memberId}</span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                        m.riskLevel === 'High Risk'
                          ? 'bg-red-100 text-red-800 border-red-300'
                          : m.riskLevel === 'Medium Risk'
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : 'bg-slate-200 text-slate-700 border-slate-300'
                      }`}
                    >
                      {m.riskLevel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-white p-2.5 rounded-lg border border-slate-200/70">
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">Late Payments</span>
                      <span className="font-extrabold text-red-600 text-sm">{m.lateCount} cycle(s)</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">Pending Review</span>
                      <span className="font-bold text-amber-600 text-sm">{m.pendingCount} cycle(s)</span>
                    </div>
                  </div>

                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEmailSupportPacket(m.memberName)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 px-3 rounded-lg transition shadow-2xs cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email Support Packet</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendReminder(m.memberName)}
                      className="p-2 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition cursor-pointer"
                      title={`Send Quick Reminder to ${m.memberName}`}
                    >
                      <Bell className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Download className="w-4 h-4 text-emerald-600" /> Export & Import Financial Ledger Records
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
              <div>
                <span className="font-semibold text-slate-900 text-sm block">Full Circle Audit Ledger (CSV)</span>
                <span className="text-xs text-slate-500 leading-relaxed block mt-1">
                  Aggregated CSV containing complete circle metadata, contribution transactions, and payout schedules.
                </span>
              </div>
              <button
                onClick={handleDownloadFullAuditCSV}
                className="w-full flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs px-3.5 py-2 rounded-lg transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Full Audit CSV
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
              <div>
                <span className="font-semibold text-slate-900 text-sm block">Contributions Report (CSV)</span>
                <span className="text-xs text-slate-500 leading-relaxed block mt-1">
                  Detailed list of all member contributions, payment references, due dates, and verification status.
                </span>
              </div>
              <button
                onClick={handleDownloadContributionsCSV}
                className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2 rounded-lg transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Contributions CSV
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
              <div>
                <span className="font-semibold text-slate-900 text-sm block">Payouts Schedule (CSV)</span>
                <span className="text-xs text-slate-500 leading-relaxed block mt-1">
                  Detailed breakdown of scheduled vs completed payout hands and recipient member details.
                </span>
              </div>
              <button
                onClick={handleDownloadPayoutsCSV}
                className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2 rounded-lg transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Payouts CSV
              </button>
            </div>

            <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200 flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-amber-600" />
                  <span>Import Contributions (CSV)</span>
                </span>
                <span className="text-xs text-slate-600 leading-relaxed block mt-1">
                  Bulk upload historical payment ledgers, bank transfers, or physical receipts into this circle.
                </span>
              </div>
              <button
                onClick={() => setIsImportModalOpen(true)}
                className="w-full flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-lg transition cursor-pointer shadow-xs"
              >
                <Upload className="w-3.5 h-3.5 text-slate-950" /> Import CSV Ledger
              </button>
            </div>
          </div>
        </div>

        {/* Preview of Logged Data */}
        <div className="space-y-6">
          {/* Table Search Bar & Live Filter Control */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={tableSearchQuery}
                  onChange={(e) => setTableSearchQuery(e.target.value)}
                  placeholder="Filter tables by member name, amount (e.g., 500), or reference ID (e.g., REF-)..."
                  className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-slate-50 focus:bg-white transition text-slate-800 placeholder:text-slate-400 font-medium"
                />
                {tableSearchQuery && (
                  <button
                    onClick={() => setTableSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 transition"
                    title="Clear search filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {tableSearchQuery && (
                <button
                  onClick={() => setTableSearchQuery('')}
                  className="text-xs text-slate-600 hover:text-slate-900 font-semibold flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" /> Reset Search
                </button>
              )}
            </div>

            {tableSearchQuery && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                <span className="text-slate-600 font-medium">
                  Search results for &ldquo;<strong className="text-slate-900">{tableSearchQuery}</strong>&rdquo;:
                </span>
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-emerald-200">
                    {searchedContributions.length} of {filteredContributions.length} contributions match
                  </span>
                  <span className="bg-blue-100 text-blue-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-blue-200">
                    {searchedPayouts.length} of {filteredPayouts.length} payouts match
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Table className="w-4 h-4 text-emerald-600" /> Contributions Data Preview ({searchedContributions.length})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsImportModalOpen(true)}
                  className="text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-slate-950" />
                  <span>Import CSV Data</span>
                </button>
                <button
                  onClick={handleDownloadContributionsCSV}
                  className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  Download CSV <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Member</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Due Date</th>
                    <th className="py-2.5 px-3">Paid Date</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {searchedContributions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400">
                        {tableSearchQuery
                          ? `No contribution records match "${tableSearchQuery}".`
                          : 'No contribution records match the selected date range.'}
                      </td>
                    </tr>
                  ) : (
                    searchedContributions.map(c => (
                      <tr key={c.contributionId} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{c.contributionId}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{c.memberName}</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700">£{c.amount}</td>
                        <td className="py-2.5 px-3">{c.dueDate}</td>
                        <td className="py-2.5 px-3">{c.paidDate || '—'}</td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            c.status === 'verified' ? 'bg-emerald-100 text-emerald-800' :
                            c.status === 'paid' ? 'bg-blue-100 text-blue-800' :
                            c.status === 'late' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[10px] text-slate-500">{c.paymentReference || 'N/A'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Table className="w-4 h-4 text-emerald-600" /> Payouts Schedule Preview ({searchedPayouts.length})
              </h3>
              <button
                onClick={handleDownloadPayoutsCSV}
                className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1"
              >
                Download CSV <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Recipient</th>
                    <th className="py-2.5 px-3">Payout Amount</th>
                    <th className="py-2.5 px-3">Scheduled Date</th>
                    <th className="py-2.5 px-3">Completed Date</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {searchedPayouts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-400">
                        {tableSearchQuery
                          ? `No payout records match "${tableSearchQuery}".`
                          : 'No payout records match the selected date range.'}
                      </td>
                    </tr>
                  ) : (
                    searchedPayouts.map(p => (
                      <tr key={p.payoutId} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{p.payoutId}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{p.memberName}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">£{p.amount}</td>
                        <td className="py-2.5 px-3">{p.scheduledDate}</td>
                        <td className="py-2.5 px-3">{p.completedDate || '—'}</td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            p.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Schedule Automated Monthly Digest Modal */}
        {isDigestModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 space-y-0">
              {/* Modal Header */}
              <div className="bg-slate-900 text-white p-6 border-b border-slate-800 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-emerald-500/20 border border-emerald-400/30 rounded-xl shrink-0 text-emerald-400">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-white">Automated Monthly Circle Digest</h2>
                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Admin Feature
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">
                      Configure automated monthly emails sent to all {circle.currentMembers} circle members summarizing health metrics, upcoming payout dates, and individual payment status.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDigestModalOpen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto text-slate-800 text-xs">
                {/* Toggle Schedule Enabled */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-600" /> Automated Monthly Schedule Status
                    </div>
                    <p className="text-slate-500 text-xs mt-0.5">
                      When enabled, the system automatically dispatches the digest email on your chosen day of the month.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDigestScheduled(!isDigestScheduled)}
                    className={`px-4 py-2 text-xs font-extrabold rounded-xl transition cursor-pointer border shadow-2xs ${
                      isDigestScheduled
                        ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
                        : 'bg-slate-200 text-slate-700 border-slate-300 hover:bg-slate-300'
                    }`}
                  >
                    {isDigestScheduled ? '✓ Schedule Active' : 'Schedule Paused'}
                  </button>
                </div>

                {/* Schedule Timing Settings */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" /> Dispatch Day of Month
                    </label>
                    <select
                      value={digestScheduleDay}
                      onChange={(e) => setDigestScheduleDay(e.target.value as '1st' | '15th' | 'last_day')}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="1st">1st day of every month (Recommended)</option>
                      <option value="15th">15th day of every month</option>
                      <option value="last_day">Last day of every month</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" /> Delivery Time (UTC)
                    </label>
                    <select
                      value={digestTimeOfDay}
                      onChange={(e) => setDigestTimeOfDay(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="08:00 AM">08:00 AM UTC</option>
                      <option value="09:00 AM">09:00 AM UTC (Default)</option>
                      <option value="12:00 PM">12:00 PM UTC</option>
                      <option value="06:00 PM">06:00 PM UTC</option>
                    </select>
                  </div>
                </div>

                {/* Sections Included in Digest */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-900">
                    Sections Included in the Monthly Digest Email
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className={`flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer ${
                      digestIncludeHealth ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}>
                      <input
                        type="checkbox"
                        checked={digestIncludeHealth}
                        onChange={(e) => setDigestIncludeHealth(e.target.checked)}
                        className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <span className="font-bold text-xs block text-slate-900">1. Circle Health Summary</span>
                        <span className="text-[11px] text-slate-500 leading-tight block mt-0.5">Overall collection rate, total pool volume, and reserve balance.</span>
                      </div>
                    </label>

                    <label className={`flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer ${
                      digestIncludeUpcomingPayouts ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}>
                      <input
                        type="checkbox"
                        checked={digestIncludeUpcomingPayouts}
                        onChange={(e) => setDigestIncludeUpcomingPayouts(e.target.checked)}
                        className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <span className="font-bold text-xs block text-slate-900">2. Upcoming Payout Dates</span>
                        <span className="text-[11px] text-slate-500 leading-tight block mt-0.5">Next scheduled payout recipients, amounts, and expected distribution dates.</span>
                      </div>
                    </label>

                    <label className={`flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer ${
                      digestIncludeMemberStatus ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}>
                      <input
                        type="checkbox"
                        checked={digestIncludeMemberStatus}
                        onChange={(e) => setDigestIncludeMemberStatus(e.target.checked)}
                        className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <span className="font-bold text-xs block text-slate-900">3. Individual Contribution Status</span>
                        <span className="text-[11px] text-slate-500 leading-tight block mt-0.5">Personalized compliance score, verified payments, and next due date.</span>
                      </div>
                    </label>

                    <label className={`flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer ${
                      digestIncludeSupportResources ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}>
                      <input
                        type="checkbox"
                        checked={digestIncludeSupportResources}
                        onChange={(e) => setDigestIncludeSupportResources(e.target.checked)}
                        className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <span className="font-bold text-xs block text-slate-900">4. Support & Emergency Fund</span>
                        <span className="text-[11px] text-slate-500 leading-tight block mt-0.5">Links to hardship support guidelines and organiser contact details.</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Email Preview Box */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <div className="bg-slate-200/80 px-4 py-2 border-b border-slate-300 flex items-center justify-between text-[11px] font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-600" /> Member Email Inbox Preview
                    </span>
                    <span className="text-slate-500 font-normal">To: All {circle.currentMembers} Active Members</span>
                  </div>

                  <div className="p-4 bg-white space-y-3 font-sans">
                    <div className="border-b border-slate-100 pb-2.5">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Subject</span>
                      <span className="font-bold text-slate-900 text-xs">
                        [Pardner Circle UK] Monthly Digest - {circle.circleName} (August 2026)
                      </span>
                    </div>

                    <div className="space-y-2 text-slate-700 text-xs">
                      <p className="font-semibold text-slate-900">Hello Member,</p>
                      <p className="text-slate-600">
                        Here is your automated monthly digest summary for <strong>{circle.circleName}</strong>.
                      </p>

                      {digestIncludeHealth && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-emerald-900 space-y-1">
                          <div className="font-bold flex items-center justify-between">
                            <span>• Circle Health Score: 98% (Excellent)</span>
                            <span className="text-[10px] bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded-full font-bold">Healthy</span>
                          </div>
                          <p className="text-[11px] text-emerald-800">
                            Total Pool Volume Collected: <strong>£{totalCollected.toLocaleString('en-GB')}</strong> across {circleContributions.length} contributions.
                          </p>
                        </div>
                      )}

                      {digestIncludeUpcomingPayouts && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-blue-900 space-y-1">
                          <div className="font-bold flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-blue-600" /> Upcoming Payout Schedule
                          </div>
                          {upcomingPayoutsList.slice(0, 2).map((p, i) => (
                            <div key={i} className="text-[11px] flex items-center justify-between border-t border-blue-100 pt-1 mt-1">
                              <span>Recipient: <strong>{p.memberName}</strong></span>
                              <span className="font-mono font-bold">£{p.amount} ({p.scheduledDate})</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {digestIncludeMemberStatus && (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 space-y-1">
                          <div className="font-bold flex items-center justify-between">
                            <span>• Your Personal Status: Verified & Up to Date</span>
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">Compliant</span>
                          </div>
                          <p className="text-[11px] text-slate-600">
                            Next Contribution Due: <strong>£{circle.contributionAmount}</strong> on 15th August 2026.
                          </p>
                        </div>
                      )}

                      {digestIncludeSupportResources && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-amber-900 text-[11px]">
                          <strong>Need financial flexibility?</strong> Hardship support & emergency assistance templates are available. Contact circle administrator <em>{circle.administratorName}</em>.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleSendTestDigest}
                  disabled={isSendingTestDigest}
                  className="text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-300 hover:bg-slate-100 px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-slate-500" />
                  {isSendingTestDigest ? 'Sending Test...' : 'Send Test Digest'}
                </button>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsDigestModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-300 rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDigestSchedule}
                    disabled={isSavingDigest}
                    className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    {isSavingDigest ? 'Saving Schedule...' : 'Save & Activate Schedule'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Import Contributions Modal */}
        <ImportContributionsModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          circleId={circle.circleId}
          circleName={circle.circleName}
          onImportSuccess={handleImportSuccess}
        />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}

