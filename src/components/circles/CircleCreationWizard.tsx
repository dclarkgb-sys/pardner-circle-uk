import React, { useState } from 'react';
import { 
  X, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Calendar, 
  Users, 
  PoundSterling, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  Award,
  Share2,
  Lock,
  Layers
} from 'lucide-react';
import { Circle, PaymentFrequency, RotationType, CircleCategory } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface Props {
  onCreate?: (circleData: Partial<Circle>) => void;
  onClose?: () => void;
}

const CIRCLE_CATEGORIES: CircleCategory[] = [
  'Business Builders',
  'General Savings',
  'Emergency Fund',
  'Home Improvements',
  'Education',
  'Travel',
  'Christmas Savings',
  'Vehicle Purchase',
  'Wedding Fund',
  'Family Goals',
  'Church Community',
  'Workplace Savings',
  'Community Group',
  'Custom Circle'
];

export const CircleCreationWizard: React.FC<Props> = ({ onCreate, onClose }) => {
  const { userProfile, currentUser } = useAuth();
  
  // Wizard Step (1 to 3)
  const [step, setStep] = useState<number>(1);

  // Step 1: Circle Details
  const [circleName, setCircleName] = useState('');
  const [contributionAmount, setContributionAmount] = useState<number>(100);
  const [paymentFrequency, setPaymentFrequency] = useState<PaymentFrequency>('monthly');
  const [rotationType, setRotationType] = useState<RotationType>('fixed_order');
  const [category, setCategory] = useState<CircleCategory>('General Savings');
  const [description, setDescription] = useState('');

  // Step 2: Rules
  const [latePaymentPolicy, setLatePaymentPolicy] = useState<string>('24-hour grace period, £5 late administrative fee');
  const [approvalRequirement, setApprovalRequirement] = useState<'admin_approval' | 'invite_code_only'>('admin_approval');
  const [maximumMembers, setMaximumMembers] = useState<number>(10);
  const [rulesAccepted, setRulesAccepted] = useState(true);

  // Step 3: Generated Values
  const [generatedInviteCode] = useState<string>(() => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'PCUK-';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  });

  const [startDate, setStartDate] = useState<string>('2026-09-01');

  // Calculations
  const calculatedHandPot = contributionAmount * maximumMembers;
  const durationText = paymentFrequency === 'weekly' 
    ? `${maximumMembers} weeks` 
    : paymentFrequency === 'fortnightly' 
    ? `${maximumMembers * 2} weeks` 
    : `${maximumMembers} months`;

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleCompleteCreation = () => {
    const authUid = userProfile?.userId || currentUser?.uid;
    if (!authUid) return;

    onCreate?.({
      circleId: `circle_${Date.now()}`,
      circleName: circleName.trim() || `${category} Circle #${Math.floor(Math.random() * 100)}`,
      description: description.trim() || `${paymentFrequency} rotating savings circle for ${category}. Policy: ${latePaymentPolicy}`,
      category,
      administratorId: authUid,
      administratorName: userProfile?.firstName ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim() : (currentUser?.displayName || 'Circle Organiser'),
      status: 'open',
      contributionAmount: Number(contributionAmount),
      paymentFrequency,
      maximumMembers: Number(maximumMembers),
      currentMembers: 1, // Organiser starts as member 1
      currency: '£',
      startDate,
      rotationType,
      createdAt: new Date().toISOString(),
      waitingListCount: 0,
      rulesAccepted: true
    });

    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-800 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 text-white">
        
        {/* Header */}
        <div className="bg-slate-950 p-6 shrink-0 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-widest text-amber-400 uppercase">
                Step {step} of 3 • Create Circle Wizard
              </span>
              <h3 className="font-serif font-bold text-xl text-white">Form Your Circle & Set Rules</h3>
            </div>
          </div>
          <button 
            onClick={() => onClose?.()}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="grid grid-cols-3 bg-slate-950 border-b border-slate-800 text-center text-[11px] font-semibold">
          <div className={`py-2.5 border-b-2 transition ${step === 1 ? 'border-amber-400 text-amber-400 bg-slate-900/60' : 'border-transparent text-slate-500'}`}>
            1. Circle Details
          </div>
          <div className={`py-2.5 border-b-2 transition ${step === 2 ? 'border-amber-400 text-amber-400 bg-slate-900/60' : 'border-transparent text-slate-500'}`}>
            2. Circle Rules
          </div>
          <div className={`py-2.5 border-b-2 transition ${step === 3 ? 'border-amber-400 text-amber-400 bg-slate-900/60' : 'border-transparent text-slate-500'}`}>
            3. Confirm & Publish
          </div>
        </div>

        {/* Wizard Body */}
        <div className="p-6 overflow-y-auto flex-1 text-xs space-y-5">
          
          {/* STEP 1: Circle Details */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-amber-400">Step 1 — Circle Details</h4>
                <p className="text-slate-400 text-xs">Define circle name, contribution, frequency, and rotation type</p>
              </div>

              <div className="space-y-3.5">
                {/* Circle Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Circle Name <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={circleName}
                    onChange={(e) => setCircleName(e.target.value)}
                    placeholder="e.g. Birmingham NHS Nurses Savings Circle"
                    className="w-full px-3 py-2.5 text-xs rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Contribution Amount */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Contribution Amount (£ per member)
                  </label>
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    {[50, 100, 250, 500].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setContributionAmount(amt)}
                        className={`py-2 rounded-lg border text-center transition cursor-pointer font-bold ${
                          contributionAmount === amt
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        £{amt}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">£</span>
                    <input
                      type="number"
                      min={10}
                      step={10}
                      value={contributionAmount}
                      onChange={(e) => setContributionAmount(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-700 text-white font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Contribution Frequency */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Contribution Frequency
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'weekly', label: 'Weekly', desc: 'Every 7 days' },
                      { id: 'fortnightly', label: 'Fortnightly', desc: 'Every 14 days' },
                      { id: 'monthly', label: 'Monthly', desc: 'Every month' },
                    ].map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPaymentFrequency(item.id as PaymentFrequency)}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          paymentFrequency === item.id
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold ring-1 ring-emerald-500'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className="block font-semibold text-xs text-white">{item.label}</span>
                        <span className="block text-[10px] text-slate-400">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rotation Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Rotation Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'fixed_order', label: 'Fixed Order', desc: 'Organiser assigns spots' },
                      { id: 'random', label: 'Random Draw', desc: 'Automated shuffle' },
                      { id: 'bidding', label: 'Bidding / Need', desc: 'Need-based allocation' },
                    ].map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRotationType(item.id as RotationType)}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          rotationType === item.id
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold ring-1 ring-emerald-500'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className="block font-semibold text-xs text-white">{item.label}</span>
                        <span className="block text-[10px] text-slate-400">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Rules */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-amber-400">Step 2 — Circle Rules & Limits</h4>
                <p className="text-slate-400 text-xs">Set late payment policy, approval requirements, and member caps</p>
              </div>

              <div className="space-y-3.5">
                {/* Member Limit */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Maximum Member Limit
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {[5, 10, 15, 20, 25].map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setMaximumMembers(size)}
                        className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                          maximumMembers === size
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold ring-1 ring-emerald-500'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-lg font-bold block">{size}</span>
                        <span className="text-[9px] uppercase text-slate-400 block">Members</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Late Payment Policy */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Late Payment Policy
                  </label>
                  <select
                    value={latePaymentPolicy}
                    onChange={(e) => setLatePaymentPolicy(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="24-hour grace period, £5 late administrative fee">Strict: 24h grace period + £5 administrative penalty</option>
                    <option value="48-hour grace period with reminder notifications">Flexible: 48h grace period with automated SMS/email reminders</option>
                    <option value="Guaranteed reserve fund payout coverage">Shield: Organiser reserve buffer payout protection</option>
                  </select>
                </div>

                {/* Approval Requirements */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Member Joining Approval Requirement
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setApprovalRequirement('admin_approval')}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        approvalRequirement === 'admin_approval'
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold ring-1 ring-emerald-500'
                          : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className="block font-semibold text-xs text-white">Organiser Manual Approval</span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">Admin must review each member application.</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setApprovalRequirement('invite_code_only')}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        approvalRequirement === 'invite_code_only'
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold ring-1 ring-emerald-500'
                          : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className="block font-semibold text-xs text-white">Invite Code Instant Access</span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">Anyone with your circle invite code can join instantly.</span>
                    </button>
                  </div>
                </div>

                {/* Governance Checkbox */}
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rulesAccepted}
                      onChange={(e) => setRulesAccepted(e.target.checked)}
                      className="mt-0.5 rounded text-emerald-500 focus:ring-emerald-500"
                    />
                    <span className="text-[11px] text-slate-300 leading-relaxed">
                      Enforce standard ROSCA transparency rules: fixed payout amounts, non-custodial direct settlement, and clear audit logging.
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Confirm & Publish */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-amber-400">Step 3 — Confirm & Publish</h4>
                <p className="text-slate-400 text-xs">Review generated parameters and publish your new circle</p>
              </div>

              {/* Generated Invite Code Box */}
              <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-2xl text-center space-y-1">
                <span className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase">
                  Auto-Generated Unique Circle Invite Code
                </span>
                <div className="font-mono text-2xl font-extrabold text-amber-400 tracking-wider">
                  {generatedInviteCode}
                </div>
                <p className="text-[11px] text-slate-300">
                  New members can enter this code at signup or join directly via your admin share link.
                </p>
              </div>

              {/* Auto-Generated Rotation Schedule Preview */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-xs font-semibold text-amber-400">Auto-Generated Rotation Schedule</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {maximumMembers} Members • {durationText}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-slate-400 block">Total Hand Pot:</span>
                    <span className="font-serif font-bold text-emerald-400 text-base">£{calculatedHandPot.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Member Contribution:</span>
                    <span className="font-bold text-white">£{contributionAmount} / {paymentFrequency}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Kickoff Date:</span>
                    <span className="font-bold text-white">{startDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Rotation Mode:</span>
                    <span className="font-bold text-amber-400 capitalize">{rotationType.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>

              {/* Summary Checklist */}
              <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl text-[11px] text-slate-300 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Circle Name: <strong className="text-white">{circleName || 'New Savings Circle'}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Late Policy: <strong className="text-white">{latePaymentPolicy}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Joining Access: <strong className="text-white">{approvalRequirement === 'admin_approval' ? 'Organiser Approval' : 'Invite Code Instant'}</strong></span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Navigation Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={step === 2 && !rulesAccepted}
              className={`px-5 py-2.5 font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer ${
                step === 2 && !rulesAccepted
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              Next Step <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCompleteCreation}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Confirm & Publish Circle
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default CircleCreationWizard;
