import React, { useState } from 'react';
import {
  Settings,
  Save,
  CheckCircle2,
  AlertTriangle,
  PoundSterling,
  Users,
  Calendar,
  Sparkles,
  Shield,
  RotateCcw,
  Building,
} from 'lucide-react';
import { Circle, PaymentFrequency, CircleCategory } from '../../types';

interface Props {
  circle: Circle;
  onUpdateCircleConfig?: (circleId: string, updates: Partial<Circle>) => void;
}

export const CircleSettingsView: React.FC<Props> = ({
  circle,
  onUpdateCircleConfig,
}) => {
  const [circleName, setCircleName] = useState(circle.circleName);
  const [contributionAmount, setContributionAmount] = useState(circle.contributionAmount);
  const [paymentFrequency, setPaymentFrequency] = useState<PaymentFrequency>(
    circle.paymentFrequency
  );
  const [maximumMembers, setMaximumMembers] = useState(circle.maximumMembers || 10);
  const [category, setCategory] = useState<CircleCategory>(circle.category || 'savings');
  const [status, setStatus] = useState<Circle['status']>(circle.status || 'active');
  const [circleNotes, setCircleNotes] = useState(circle.circleNotes || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateCircleConfig) {
      onUpdateCircleConfig(circle.circleId, {
        circleName,
        contributionAmount: Number(contributionAmount),
        paymentFrequency,
        maximumMembers: Number(maximumMembers),
        category,
        status,
        circleNotes,
      });
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5">
            <Settings className="w-3.5 h-3.5 text-amber-700" /> Circle Settings
          </span>
          <h3 className="font-serif font-bold text-xl text-slate-900 pt-1">
            Organiser Circle Parameters
          </h3>
          <p className="text-slate-500 text-xs">
            Configure financial rules, frequency, member caps, and governance settings.
          </p>
        </div>

        {savedSuccess && (
          <div className="px-3.5 py-2 bg-emerald-100 border border-emerald-300 text-emerald-950 font-bold text-xs rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            Circle Settings Updated Successfully!
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Circle Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Circle Name
            </label>
            <input
              type="text"
              required
              value={circleName}
              onChange={(e) => setCircleName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:outline-none focus:border-emerald-700"
            />
          </div>

          {/* Contribution Amount */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Contribution Amount (£ per member)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 font-bold text-slate-500 text-xs">£</span>
              <input
                type="number"
                min={10}
                max={10000}
                required
                value={contributionAmount}
                onChange={(e) => setContributionAmount(Number(e.target.value))}
                className="w-full pl-8 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:border-emerald-700"
              />
            </div>
          </div>

          {/* Payment Frequency */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Contribution Frequency
            </label>
            <select
              value={paymentFrequency}
              onChange={(e) => setPaymentFrequency(e.target.value as PaymentFrequency)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:outline-none focus:border-emerald-700 cursor-pointer"
            >
              <option value="weekly">Weekly</option>
              <option value="fortnightly">Fortnightly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          {/* Maximum Members */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Maximum Circle Members
            </label>
            <input
              type="number"
              min={2}
              max={50}
              required
              value={maximumMembers}
              onChange={(e) => setMaximumMembers(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:outline-none focus:border-emerald-700"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Circle Purpose / Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CircleCategory)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:outline-none focus:border-emerald-700 cursor-pointer"
            >
              <option value="savings">Savings & Wealth Building</option>
              <option value="business">Business & Enterprise</option>
              <option value="community">Community & Support</option>
              <option value="emergency">Emergency Relief Fund</option>
            </select>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Circle Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Circle['status'])}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:outline-none focus:border-emerald-700 cursor-pointer"
            >
              <option value="recruiting">Recruiting Members</option>
              <option value="active">Active Circle</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed Cycle</option>
            </select>
          </div>
        </div>

        {/* Circle Notes / Custom Guidelines */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Circle Notes & Community Guidelines
            </label>
            <span className="text-[11px] text-slate-400 font-medium">
              Visible to all circle members
            </span>
          </div>
          <textarea
            rows={4}
            value={circleNotes}
            onChange={(e) => setCircleNotes(e.target.value)}
            placeholder="Document custom circle rules, payment deadlines, handover meeting arrangements, bank reference instructions, or communication preferences..."
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none focus:border-emerald-700 leading-relaxed placeholder:text-slate-400"
          />
        </div>

        {/* Calculated Pot Summary */}
        <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Calculated Hand Pot</span>
            <span className="font-serif font-bold text-xl text-amber-400">
              £{(contributionAmount * maximumMembers).toLocaleString()} GBP
            </span>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};
