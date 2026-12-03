import { apiFetch } from '../lib/apiClient';
import { normalizeDateOrNull } from '../utils/dateUtils';

export interface DashboardSummary {
  activeCircles: number;
  totalContributed: number;
  onTimePayments: number;
  nextPayout: {
    amount: number;
    date: string | null;
  } | null;
}

export const DEFAULT_DASHBOARD_SUMMARY: DashboardSummary = {
  activeCircles: 0,
  totalContributed: 0,
  onTimePayments: 100,
  nextPayout: null
};

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  try {
    const data = await apiFetch<any>('/api/dashboard/summary');
    const rawNextPayout = data?.nextPayout;
    const normalizedPayout =
      rawNextPayout && typeof rawNextPayout === 'object'
        ? {
            amount: typeof rawNextPayout.amount === 'number' ? rawNextPayout.amount : 0,
            date: normalizeDateOrNull(rawNextPayout.date),
          }
        : null;

    return {
      activeCircles: typeof data?.activeCircles === 'number' ? data.activeCircles : 0,
      totalContributed: typeof data?.totalContributed === 'number' ? data.totalContributed : 0,
      onTimePayments: typeof data?.onTimePayments === 'number' ? data.onTimePayments : 100,
      nextPayout: normalizedPayout,
    };
  } catch {
    return DEFAULT_DASHBOARD_SUMMARY;
  }
}
