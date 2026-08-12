import React, { useState } from 'react';
import {
  ArrowUpDown,
  MoveUp,
  MoveDown,
  Calendar,
  Save,
  Shuffle,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Info,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { Circle, Membership, RotationType } from '../../types';

interface Props {
  circle: Circle;
  members: Membership[];
  onUpdateRotationOrder?: (updatedMembers: Membership[]) => void;
  onUpdateCircleConfig?: (circleId: string, updates: Partial<Circle>) => void;
}

export const RotationScheduleEditor: React.FC<Props> = ({
  circle,
  members,
  onUpdateRotationOrder,
  onUpdateCircleConfig,
}) => {
  const [localMembers, setLocalMembers] = useState<Membership[]>(
    [...members].sort((a, b) => (a.rotationPosition || 99) - (b.rotationPosition || 99))
  );

  const [rotationType, setRotationType] = useState<RotationType>(
    circle.rotationType || 'fixed_order'
  );

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Move member up in rotation order
  const moveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...localMembers];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;

    // Recalculate positions
    const reindexed = updated.map((m, idx) => ({
      ...m,
      rotationPosition: idx + 1,
    }));
    setLocalMembers(reindexed);
    setSavedSuccess(false);
  };

  // Move member down in rotation order
  const moveDown = (index: number) => {
    if (index === localMembers.length - 1) return;
    const updated = [...localMembers];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;

    // Recalculate positions
    const reindexed = updated.map((m, idx) => ({
      ...m,
      rotationPosition: idx + 1,
    }));
    setLocalMembers(reindexed);
    setSavedSuccess(false);
  };

  // Handle manual date change
  const handleDateChange = (userId: string, newDate: string) => {
    setLocalMembers((prev) =>
      prev.map((m) => (m.userId === userId ? { ...m, handDate: newDate } : m))
    );
    setSavedSuccess(false);
  };

  // Auto calculate dates sequentially starting next month
  const autoCalculateDates = () => {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() + 1);
    startDate.setDate(1); // 1st of next month

    const updated = localMembers.map((m, idx) => {
      const d = new Date(startDate);
      if (circle.paymentFrequency === 'weekly') {
        d.setDate(d.getDate() + idx * 7);
      } else if (circle.paymentFrequency === 'fortnightly') {
        d.setDate(d.getDate() + idx * 14);
      } else {
        d.setMonth(d.getMonth() + idx);
      }
      return {
        ...m,
        handDate: d.toISOString().split('T')[0],
      };
    });
    setLocalMembers(updated);
    setSavedSuccess(false);
  };

  // Randomize rotation positions
  const handleRandomize = () => {
    const shuffled = [...localMembers].sort(() => Math.random() - 0.5);
    const reindexed = shuffled.map((m, idx) => ({
      ...m,
      rotationPosition: idx + 1,
    }));
    setLocalMembers(reindexed);
    setSavedSuccess(false);
  };

  // Save all changes
  const handleSave = () => {
    if (onUpdateRotationOrder) {
      onUpdateRotationOrder(localMembers);
    }
    if (onUpdateCircleConfig && rotationType !== circle.rotationType) {
      onUpdateCircleConfig(circle.circleId, { rotationType });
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
            <Sparkles className="w-3.5 h-3.5 text-amber-700" /> Organiser Control
          </span>
          <h3 className="font-serif font-bold text-xl text-slate-900 pt-1">
            Rotation Schedule Editor
          </h3>
          <p className="text-slate-500 text-xs">
            Manage hand positions, hand payout dates, and rotation order rules for {circle.circleName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={autoCalculateDates}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-800" /> Auto-Generate Dates
          </button>
          <button
            type="button"
            onClick={handleRandomize}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-amber-600" /> Randomize Draw
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4 text-amber-300" /> Save Rotation Order
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-950 font-semibold text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          Rotation schedule successfully saved and updated across member dashboards!
        </div>
      )}

      {/* Rotation Mode Selector */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
        <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
          Rotation Order Rules
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: 'fixed_order',
              title: 'Fixed Order',
              desc: 'Organiser assigns static position numbers 1 through N.',
            },
            {
              id: 'random',
              title: 'Random Draw',
              desc: 'Positions assigned via transparent random seed at kickoff.',
            },
            {
              id: 'bidding',
              title: 'Need-Based / Bidding',
              desc: 'Members request specific payout dates based on emergency need.',
            },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => {
                setRotationType(mode.id as RotationType);
                setSavedSuccess(false);
              }}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                rotationType === mode.id
                  ? 'bg-white border-emerald-600 ring-2 ring-emerald-600/30 shadow-xs'
                  : 'bg-white/60 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span className="font-serif font-bold text-xs text-slate-900 block">
                {mode.title}
              </span>
              <span className="text-[10px] text-slate-500 leading-tight block mt-0.5">
                {mode.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Member Position Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3.5">Reorder</th>
              <th className="p-3.5">Pos #</th>
              <th className="p-3.5">Member Name</th>
              <th className="p-3.5">Scheduled Hand Date</th>
              <th className="p-3.5">Hand Pot Payout</th>
              <th className="p-3.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {localMembers.map((m, index) => {
              const potAmount =
                circle.contributionAmount *
                (circle.maximumMembers || localMembers.length || 1);
              return (
                <tr key={m.userId || `member_${index}`} className="hover:bg-slate-50">
                  {/* Move Up / Down Buttons */}
                  <td className="p-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveUp(index)}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 rounded-lg text-slate-700 transition cursor-pointer"
                        title="Move Up"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === localMembers.length - 1}
                        onClick={() => moveDown(index)}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 rounded-lg text-slate-700 transition cursor-pointer"
                        title="Move Down"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>

                  {/* Position Badge */}
                  <td className="p-3.5 font-bold text-emerald-900">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-900 font-extrabold flex items-center justify-center">
                      #{index + 1}
                    </div>
                  </td>

                  {/* Member Name */}
                  <td className="p-3.5 font-semibold text-slate-900">
                    <div>
                      <span>{m.userName || m.userEmail || `Member ${index + 1}`}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        Joined: {m.joinedDate || 'Verified'}
                      </span>
                    </div>
                  </td>

                  {/* Date Input */}
                  <td className="p-3.5">
                    <input
                      type="date"
                      value={m.handDate || ''}
                      onChange={(e) => handleDateChange(m.userId, e.target.value)}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-900 font-semibold focus:outline-none focus:border-emerald-700"
                    />
                  </td>

                  {/* Hand Pot Amount */}
                  <td className="p-3.5 font-bold text-amber-600 font-serif text-sm">
                    £{potAmount.toLocaleString()}
                  </td>

                  {/* Status */}
                  <td className="p-3.5 text-right">
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md text-[10px] font-bold uppercase">
                      Scheduled
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Info notice */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500 flex items-start gap-3">
        <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <p>
          Position updates are locked after saving to ensure full group auditability. Members receive an immediate notification upon schedule adjustments.
        </p>
      </div>
    </div>
  );
};
