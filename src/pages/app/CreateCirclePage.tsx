import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlusCircle, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  ShieldCheck, 
  Users, 
  Calendar, 
  DollarSign, 
  FileText, 
  Share2,
  Sparkles,
  Lock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { CircleRotationType } from '../../types';

export const CreateCirclePage: React.FC = () => {
  const { createCircle } = useApp();
  const { userProfile } = useAuth();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 9;

  // Form State
  const [circleName, setCircleName] = useState('');
  const [category, setCategory] = useState('General Savings');
  const [description, setDescription] = useState('');
  const [contributionAmount, setContributionAmount] = useState('200');
  const [paymentFrequency, setPaymentFrequency] = useState<'weekly' | 'fortnightly' | 'monthly'>('monthly');
  const [maximumMembers, setMaximumMembers] = useState(10);
  const [rotationType, setRotationType] = useState<CircleRotationType>('fixed_order');
  const [customRules, setCustomRules] = useState('All contributions due on the 1st of each month by 6 PM.');
  const [inviteEmails, setInviteEmails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdCircleId, setCreatedCircleId] = useState<string | null>(null);

  const potValue = Number(contributionAmount || 0) * maximumMembers;

  const handleNext = () => {
    if (currentStep < totalSteps) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleLaunch = async () => {
    setIsSubmitting(true);
    const newCircle = await createCircle({
      circleName: circleName || `${category} Circle`,
      category,
      description: description || `A community savings circle for ${category.toLowerCase()}.`,
      contributionAmount: Number(contributionAmount),
      paymentFrequency,
      maximumMembers,
      rotationType,
      startDate: new Date().toISOString().slice(0, 10),
    });
    setCreatedCircleId(newCircle.circleId);
    setIsSubmitting(false);
    setCurrentStep(9);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Step Header & Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Create a Circle
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
              Step {currentStep} of {totalSteps}: {
                currentStep === 1 ? 'Purpose & Category' :
                currentStep === 2 ? 'Contribution Amount' :
                currentStep === 3 ? 'Payment Frequency' :
                currentStep === 4 ? 'Number of Members' :
                currentStep === 5 ? 'Rotation Method' :
                currentStep === 6 ? 'Trust & Rules' :
                currentStep === 7 ? 'Invite Members' :
                currentStep === 8 ? 'Review & Summary' : 'Circle Launched!'
              }
            </h1>
          </div>
          <span className="text-xs font-bold text-slate-400">
            {Math.round((currentStep / totalSteps) * 100)}% Complete
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
          <div
            className="bg-emerald-700 h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        {/* Step 1: Purpose & Category */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Circle Name
              </label>
              <input
                type="text"
                value={circleName}
                onChange={(e) => setCircleName(e.target.value)}
                placeholder="e.g. South London Business Pardner, Family Holiday Circle"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Savings Category / Goal
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  'General Savings',
                  'Business Builders',
                  'Emergency Fund',
                  'Special Occasions',
                  'Home & Property',
                  'Education & Family',
                ].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition cursor-pointer ${
                      category === cat
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Short Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the purpose, expectations, and spirit of your savings group..."
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none resize-none"
              />
            </div>
          </div>
        )}

        {/* Step 2: Contribution Amount */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Contribution per Member (£ GBP)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">£</span>
                <input
                  type="number"
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                  placeholder="200"
                  className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg font-extrabold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {['50', '100', '200', '250', '500', '1000'].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setContributionAmount(amt)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    contributionAmount === amt
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  £{amt}
                </button>
              ))}
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <span className="font-bold">Pot Value Calculation:</span>
              <p>
                With {maximumMembers} members at £{contributionAmount || 0} each, each hand payout will be{' '}
                <strong>£{potValue.toLocaleString()}</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Payment Frequency */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              How often will members contribute?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: 'weekly', title: 'Weekly', sub: 'Great for short circles & weekly wage earners' },
                { key: 'fortnightly', title: 'Fortnightly', sub: 'Every two weeks schedule' },
                { key: 'monthly', title: 'Monthly', sub: 'Most popular community standard' },
              ].map((freq) => (
                <button
                  key={freq.key}
                  type="button"
                  onClick={() => setPaymentFrequency(freq.key as any)}
                  className={`p-4 rounded-2xl border text-left space-y-1.5 transition cursor-pointer ${
                    paymentFrequency === freq.key
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-extrabold text-sm block">{freq.title}</span>
                  <span className="text-[11px] opacity-75 leading-snug block">{freq.sub}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Number of Members */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Total Number of Members (Rounds)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[5, 10, 12, 15, 20].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setMaximumMembers(num)}
                  className={`p-4 rounded-2xl border text-center space-y-1 transition cursor-pointer ${
                    maximumMembers === num
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xl font-extrabold block">{num}</span>
                  <span className="text-[11px] opacity-75 block">Members</span>
                </button>
              ))}
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600">
              This circle will run for <strong>{maximumMembers} {paymentFrequency === 'monthly' ? 'months' : 'weeks'}</strong>.
            </div>
          </div>
        )}

        {/* Step 5: Rotation Method */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              How will hand positions be determined?
            </label>
            <div className="space-y-3">
              {[
                {
                  key: 'fixed_order',
                  title: 'Fixed Order (Organiser Assigned)',
                  desc: 'Hand order is agreed upon mutually by the organiser and members prior to start.',
                },
                {
                  key: 'random_draw',
                  title: 'Transparent Random Draw',
                  desc: 'Positions are randomly drawn transparently upon the circle filling all spots.',
                },
                {
                  key: 'need_based',
                  title: 'Need-based / Mutual Agreement',
                  desc: 'Members request specific positions based on life milestones or capital requirements.',
                },
              ].map((rot) => (
                <button
                  key={rot.key}
                  type="button"
                  onClick={() => setRotationType(rot.key as any)}
                  className={`p-4 rounded-2xl border text-left w-full space-y-1 transition cursor-pointer ${
                    rotationType === rot.key
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-extrabold text-sm block">{rot.title}</span>
                  <p className="text-xs opacity-75">{rot.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 6: Trust & Rules */}
        {currentStep === 6 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Circle Rules & Guidelines
              </label>
              <textarea
                value={customRules}
                onChange={(e) => setCustomRules(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none resize-none"
              />
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Pardner Circle UK Safeguards Auto-Enabled:</span>
              </div>
              <ul className="list-disc list-inside space-y-1 opacity-90 text-[11px]">
                <li>48-Hour automated payment reminders</li>
                <li>Digital receipt vault & immutable audit trail</li>
                <li>Non-custodial rotation tracking</li>
                <li>UK community savings charter adherence</li>
              </ul>
            </div>
          </div>
        )}

        {/* Step 7: Invite Members */}
        {currentStep === 7 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Invite Members via Email (Optional)
              </label>
              <textarea
                value={inviteEmails}
                onChange={(e) => setInviteEmails(e.target.value)}
                placeholder="Enter member email addresses separated by commas (e.g. name1@domain.co.uk, name2@domain.co.uk)"
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none resize-none"
              />
            </div>

            <p className="text-xs text-slate-500">
              You can also share your private circle link once the circle is created.
            </p>
          </div>
        )}

        {/* Step 8: Review & Summary */}
        {currentStep === 8 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900">Circle Summary Review</h3>
            
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
              <div className="flex justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500">Circle Name:</span>
                <span className="font-bold text-slate-900">{circleName || `${category} Circle`}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500">Category:</span>
                <span className="font-bold text-slate-900">{category}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500">Contribution:</span>
                <span className="font-extrabold text-slate-900">£{contributionAmount} / {paymentFrequency}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500">Total Members:</span>
                <span className="font-bold text-slate-900">{maximumMembers} Members</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500">Total Hand Payout:</span>
                <span className="font-extrabold text-emerald-800 text-sm">£{potValue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Rotation Method:</span>
                <span className="font-bold text-slate-900 capitalize">{rotationType.replace('_', ' ')}</span>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-700 shrink-0" />
              <span>You will be assigned as Organiser (Position #1) and can manage rotation invites.</span>
            </div>
          </div>
        )}

        {/* Step 9: Confirmed & Launch */}
        {currentStep === 9 && (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Circle Successfully Launched!</h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              Your Pardner Circle is now live. Invite your {maximumMembers - 1} members to join and start contributing.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => navigate(createdCircleId ? `/app/circles/${createdCircleId}` : '/app/circles')}
                className="py-3 px-6 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
              >
                Go to Circle Dashboard
              </button>
              <button
                onClick={() => navigate('/app/circles')}
                className="py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                View All Circles
              </button>
            </div>
          </div>
        )}

        {/* Navigation Buttons (Steps 1 to 8) */}
        {currentStep < 9 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : <div />}

            {currentStep === 8 ? (
              <button
                type="button"
                onClick={handleLaunch}
                disabled={isSubmitting}
                className="py-2.5 px-6 bg-emerald-800 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? 'Launching Circle...' : 'Launch Circle'}
                <Sparkles className="w-4 h-4 text-amber-300" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="py-2.5 px-6 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
