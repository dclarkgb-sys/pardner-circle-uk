import { apiFetch } from '../lib/apiClient';

export interface DashboardSummary {
  activeCircles: number;
  totalContributed: number;
  onTimePayments: number;
  nextPayout: {
    amount: number;
    date: string;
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
    return {
      activeCircles: typeof data?.activeCircles === 'number' ? data.activeCircles : 0,
      totalContributed: typeof data?.totalContributed === 'number' ? data.totalContributed : 0,
      onTimePayments: typeof data?.onTimePayments === 'number' ? data.onTimePayments : 100,
      nextPayout: data?.nextPayout ? {
        amount: data.nextPayout.amount || 0,
        date: data.nextPayout.date || ''
      } : null
    };
  } catch (err) {
    return DEFAULT_DASHBOARD_SUMMARY;
  }
}
