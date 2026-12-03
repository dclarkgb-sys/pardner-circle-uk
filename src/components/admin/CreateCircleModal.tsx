import React, { useState } from 'react';
import { X, PlusCircle, Calendar, PoundSterling, Users, Shield, Sparkles } from 'lucide-react';
import { Circle, PaymentFrequency, RotationType } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface Props {
  onCreate: (circleData: Partial<Circle>) => void;
  onClose: () => void;
}

export const CreateCircleModal: React.FC<Props> = ({ onCreate, onClose }) => {
  const { userProfile, currentUser } = useAuth();
  const [circleName, setCircleName] = useState('');
  const [description, setDescription] = useState('');
  const [contributionAmount, setContributionAmount] = useState<number>(100);
  const [paymentFrequency, setPaymentFrequency] = useState<PaymentFrequency>('monthly');
  const [maximumMembers, setMaximumMembers] = useState<number>(10);
  const [startDate, setStartDate] = useState<string>('2026-08-01');
  const [rotationType, setRotationType] = useState<RotationType>('fixed_order');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!circleName.trim()) return;

    const authUid = userProfile?.userId || currentUser?.uid;
    if (!authUid) return;

    onCreate({
      circleId: `circle_${Date.now()}`,
      circleName,
      description,
      administratorId: authUid,
      administratorName: userProfile?.firstName ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim() : (currentUser?.displayName || 'Circle Organiser'),
      status: 'active',
      contributionAmount: Number(contributionAmount),
      paymentFrequency,
      maximumMembers: Number(maximumMembers),
      currentMembers: 1, // Organiser starts as member 1
      currency: '£',
      startDate,
      rotationType,
      createdAt: new Date().toISOString()
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 max-h-[90vh] flex flex-col">
        
        <div className="bg-emerald-900 text-white p-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 text-slate-950 rounded-xl">
              <PlusCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-xl text-amber-400">Create New Savings Circle</h3>
              <p className="text-emerald-200 text-xs">Set up rotation parameters and invite members</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-emerald-800 rounded-lg text-emerald-100 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-slate-900">
          
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Circle Name</label>
            <input
              type="text"
              required
              value={circleName}
              onChange={(e) => setCircleName(e.target.value)}
              placeholder="e.g. London Healthcare Staff Pardner"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description / Community Purpose</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe who this circle is for and its savings goal..."
              className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contribution Amount (£)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">£</span>
                <input
                  type="number"
                  required
                  min={10}
                  step={10}
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(Number(e.target.value))}
                  className="w-full pl-7 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Frequency</label>
              <select
                value={paymentFrequency}
                onChange={(e) => setPaymentFrequency(e.target.value as PaymentFrequency)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="weekly">Weekly</option>
                <option value="fortnightly">Fortnightly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Maximum Members</label>
              <input
                type="number"
                required
                min={2}
                max={50}
                value={maximumMembers}
                onChange={(e) => setMaximumMembers(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Rotation Type</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'fixed_order', label: 'Fixed Order', desc: 'Assigned by Organiser' },
                { id: 'random', label: 'Random Draw', desc: 'Auto-shuffled' },
                { id: 'bidding', label: 'Bidding', desc: 'Need-based' },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRotationType(item.id as RotationType)}
                  className={`p-2.5 text-xs rounded-xl border text-left transition ${
                    rotationType === item.id
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-bold ring-1 ring-emerald-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="block text-xs font-bold">{item.label}</span>
                  <span className="block text-[10px] text-slate-500 font-normal">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-slate-700 space-y-1">
            <strong>Calculated Total Pot per Rotation:</strong>
            <span className="block text-sm font-bold text-amber-950 font-serif">
              £{(contributionAmount * maximumMembers).toLocaleString()}
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 mt-2"
          >
            Create Savings Circle
          </button>
        </form>

      </div>
    </div>
  );
};
