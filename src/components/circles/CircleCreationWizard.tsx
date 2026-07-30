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
  onCreate: (circleData: Partial<Circle>) => void;
  onClose: () => void;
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
  const { userProfile } = useAuth();
  
  // Wizard Step (1 to 7)
  const [step, setStep] = useState<number>(1);

  // Step 1: Schedule Frequency
  const [paymentFrequency, setPaymentFrequency] = useState<PaymentFrequency>('monthly');

  // Step 2: Circle Size
  const [maximumMembers, setMaximumMembers] = useState<number>(10);

  // Step 3: Contribution Amount
  const [contributionAmount, setContributionAmount] = useState<number>(100);

  // Step 4: Start Date & Name/Description
  const [circleName, setCircleName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState<string>('2026-09-01');

  // Step 5: Category & Review Rules
  const [category, setCategory] = useState<CircleCategory>('General Savings');
  const [rulesAccepted, setRulesAccepted] = useState(false);

  // Step 6: Rotation & Invites
  const [rotationType, setRotationType] = useState<RotationType>('fixed_order');
  const [invitedEmails, setInvitedEmails] = useState<string>('');

  // Calculations
  const calculatedHandPot = contributionAmount * maximumMembers;
  const durationText = paymentFrequency === 'weekly' 
    ? `${maximumMembers} weeks` 
    : paymentFrequency === 'fortnightly' 
    ? `${maximumMembers * 2} weeks` 
    : `${maximumMembers} months`;

  const handleNext = () => {
    if (step < 7) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleCompleteCreation = () => {
    onCreate({
      circleId: `circle_${Date.now()}`,
      circleName: circleName.trim() || `${category} Circle #${Math.floor(Math.random() * 100)}`,
      description: description.trim() || `${paymentFrequency} rotating savings circle for ${category}.`,
      category,
      administratorId: userProfile?.userId || 'user_admin_1',
      administratorName: `${userProfile?.firstName || 'Aisha'} ${userProfile?.lastName || 'Okonkwo'}`,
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

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-100 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-emerald-950 text-white p-6 shrink-0 flex items-center justify-between border-b border-emerald-900">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-widest text-amber-400 uppercase">
                Step {step} of 7 • Circle Creation Wizard
              </span>
              <h3 className="font-serif font-bold text-xl text-white">Create Savings Circle</h3>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-emerald-900 rounded-lg text-emerald-200 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-1.5 shrink-0">
          <div 
            className="bg-amber-500 h-1.5 transition-all duration-300"
            style={{ width: `${(step / 7) * 100}%` }}
          />
        </div>

        {/* Wizard Body */}
        <div className="p-6 overflow-y-auto flex-1 text-slate-900 text-xs space-y-5">
          
          {/* STEP 1: Choose Weekly or Monthly */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-slate-900">Step 1: Choose Contribution Schedule</h4>
                <p className="text-slate-500 text-xs">Select how frequently members will contribute to the circle pot</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'weekly',
                    title: 'Weekly Circle',
                    subtitle: 'For weekly wages & self-employed',
                    desc: 'Smaller, frequent contributions over weeks.'
                  },
                  {
                    id: 'fortnightly',
                    title: 'Fortnightly Circle',
                    subtitle: 'Bi-weekly payroll schedule',
                    desc: 'Balanced 2-week rotation intervals.'
                  },
                  {
                    id: 'monthly',
                    title: 'Monthly Circle',
                    subtitle: 'For salaried employees & families',
                    desc: 'Predictable monthly budgeting cycle.'
                  }
                ].map(option => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPaymentFrequency(option.id as PaymentFrequency)}
                    className={`p-4 rounded-2xl border text-left transition space-y-2 cursor-pointer ${
                      paymentFrequency === option.id
                        ? 'border-emerald-700 bg-emerald-50/80 ring-2 ring-emerald-700 text-emerald-950 font-bold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-serif text-sm font-bold block">{option.title}</span>
                      {paymentFrequency === option.id && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-800 block">{option.subtitle}</span>
                    <p className="text-[10px] text-slate-500 font-normal">{option.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: Choose Circle Size */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-slate-900">Step 2: Choose Circle Size</h4>
                <p className="text-slate-500 text-xs">Standard member counts supported on Pardner Circle UK</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[5, 10, 15, 20, 25].map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setMaximumMembers(size)}
                    className={`p-4 rounded-2xl border text-center transition space-y-1 cursor-pointer ${
                      maximumMembers === size
                        ? 'border-emerald-700 bg-emerald-50/80 ring-2 ring-emerald-700 text-emerald-950 font-bold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    <span className="text-xl font-serif font-bold block text-emerald-900">{size}</span>
                    <span className="text-[10px] uppercase font-semibold text-slate-500 block">Members</span>
                    {size === 25 && <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-full block mt-1">Premium</span>}
                  </button>
                ))}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 text-[11px] flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-800 shrink-0" />
                <span>Circle duration with {maximumMembers} members: <strong className="text-slate-900 font-bold">{durationText}</strong></span>
              </div>
            </div>
          )}

          {/* STEP 3: Choose Contribution Amount */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-slate-900">Step 3: Choose Contribution Amount</h4>
                <p className="text-slate-500 text-xs">Amount each member contributes per {paymentFrequency === 'weekly' ? 'week' : paymentFrequency === 'fortnightly' ? 'fortnight' : 'month'}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[25, 50, 100, 250, 500].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setContributionAmount(amt)}
                    className={`p-3.5 rounded-2xl border text-center transition cursor-pointer ${
                      contributionAmount === amt
                        ? 'border-emerald-700 bg-emerald-50/80 ring-2 ring-emerald-700 text-emerald-950 font-bold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    <span className="text-lg font-serif font-bold block text-emerald-900">£{amt}</span>
                    <span className="text-[10px] text-slate-500 block capitalize">per {paymentFrequency}</span>
                  </button>
                ))}
              </div>

              {/* Custom Amount input */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Or enter custom amount (£)</label>
                <div className="relative max-w-xs">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">£</span>
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={contributionAmount}
                    onChange={(e) => setContributionAmount(Number(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 font-bold"
                  />
                </div>
              </div>

              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/90 text-slate-800 space-y-1">
                <span className="text-[11px] text-amber-900 uppercase font-semibold tracking-wider">Calculated Total Hand Pot</span>
                <div className="text-2xl font-serif font-bold text-amber-950">
                  £{calculatedHandPot.toLocaleString()}
                </div>
                <p className="text-[10px] text-amber-800">
                  Each member receives a lump sum payout of £{calculatedHandPot.toLocaleString()} on their scheduled Hand date!
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: Choose Start Date & Circle Info */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-slate-900">Step 4: Circle Name & Start Date</h4>
                <p className="text-slate-500 text-xs">Define your circle details and kickoff date</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Circle Name</label>
                  <input
                    type="text"
                    required
                    value={circleName}
                    onChange={(e) => setCircleName(e.target.value)}
                    placeholder="e.g. London Healthcare Staff Pardner #2"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Description / Community Goal</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of this circle's savings objective..."
                    className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Agreed Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Category & Review Rules */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-slate-900">Step 5: Category & Circle Rules</h4>
                <p className="text-slate-500 text-xs">Categorise your circle and review fundamental guidelines</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Circle Category</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-1">
                  {CIRCLE_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`p-2 rounded-xl text-left border text-[11px] transition cursor-pointer ${
                        category === cat
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-bold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <h5 className="font-bold text-slate-900 text-xs uppercase flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-800" /> Circle Governance Rules
                </h5>
                <ul className="text-[11px] text-slate-600 space-y-1 list-disc pl-4">
                  <li>Locked status triggers when all member spots are filled and verified.</li>
                  <li>No new members may join once rotation commences.</li>
                  <li>Hand schedule remains fixed and transparent to all circle members.</li>
                  <li>Receiving a Hand payout does not reduce or end contribution obligation.</li>
                </ul>
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={rulesAccepted}
                  onChange={(e) => setRulesAccepted(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-800 focus:ring-emerald-700"
                />
                <span className="text-xs text-slate-700 font-medium">
                  I accept the Circle Rules and agree to administer this circle transparently according to platform governance standards.
                </span>
              </label>
            </div>
          )}

          {/* STEP 6: Invite Members & Rotation Type */}
          {step === 6 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif font-bold text-base text-slate-900">Step 6: Rotation Order & Member Invites</h4>
                <p className="text-slate-500 text-xs">Configure how payout order is determined and invite initial members</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rotation Order Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'fixed_order', label: 'Fixed Order', desc: 'Assigned by Organiser' },
                    { id: 'random', label: 'Random Draw', desc: 'Auto-shuffled draw' },
                    { id: 'bidding', label: 'Bidding / Need', desc: 'Need-based request' },
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRotationType(item.id as RotationType)}
                      className={`p-2.5 text-xs rounded-xl border text-left transition cursor-pointer ${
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

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Invite Members via Email (Optional)</label>
                <textarea
                  rows={2}
                  value={invitedEmails}
                  onChange={(e) => setInvitedEmails(e.target.value)}
                  placeholder="Enter email addresses separated by commas (e.g. member1@example.com, member2@example.com)"
                  className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>
          )}

          {/* STEP 7: Circle Ready & Summary Confirmation */}
          {step === 7 && (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div>
                <h4 className="font-serif font-bold text-lg text-slate-900">Step 7: Circle Ready for Launch!</h4>
                <p className="text-slate-500 text-xs">Review your circle parameters before publishing</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
                <div className="flex justify-between border-b border-slate-200/80 pb-2">
                  <span className="text-slate-500">Circle Name:</span>
                  <span className="font-bold text-slate-900">{circleName || 'New Savings Circle'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/80 pb-2">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-semibold text-emerald-800">{category}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/80 pb-2">
                  <span className="text-slate-500">Schedule & Size:</span>
                  <span className="font-semibold text-slate-900">{maximumMembers} Members • <span className="capitalize">{paymentFrequency}</span></span>
                </div>
                <div className="flex justify-between border-b border-slate-200/80 pb-2">
                  <span className="text-slate-500">Contribution:</span>
                  <span className="font-bold text-emerald-800">£{contributionAmount} per member</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500 font-bold">Total Hand Pot:</span>
                  <span className="font-serif font-bold text-amber-700 text-sm">£{calculatedHandPot.toLocaleString()}</span>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-900 text-[11px]">
                Status will start as <strong className="uppercase">OPEN</strong>. Once {maximumMembers} members join and verify, it moves to <strong>READY</strong> then <strong>LOCKED</strong> at start date!
              </div>
            </div>
          )}

        </div>

        {/* Navigation Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          {step > 1 ? (
            <button
              onClick={handleBack}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 7 ? (
            <button
              onClick={handleNext}
              disabled={step === 5 && !rulesAccepted}
              className={`px-5 py-2.5 font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer ${
                step === 5 && !rulesAccepted
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-800 hover:bg-emerald-900 text-white'
              }`}
            >
              Next Step <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleCompleteCreation}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Launch Savings Circle
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
