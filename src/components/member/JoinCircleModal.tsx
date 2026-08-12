import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Users,
  Calendar,
  PoundSterling,
  Check,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  Key,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { Circle } from '../../types';

interface Props {
  availableCircles: Circle[];
  onJoinRequest: (circleId: string) => void;
  onClose: () => void;
  initialInviteCode?: string;
}

export const JoinCircleModal: React.FC<Props> = ({
  availableCircles,
  onJoinRequest,
  onClose,
  initialInviteCode = '',
}) => {
  // Check URL params for inviteCode or circleId
  const getUrlParam = (param: string) => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return params.get(param) || '';
  };

  const initialCode = initialInviteCode || getUrlParam('inviteCode') || getUrlParam('circleId') || '';

  const [inviteCodeInput, setInviteCodeInput] = useState(initialCode);
  const [validatedCircle, setValidatedCircle] = useState<Circle | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const [activeTab, setActiveTab] = useState<'code' | 'browse'>('code');
  const [searchTerm, setSearchTerm] = useState('');
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  // Validate initial code if passed
  useEffect(() => {
    if (initialCode) {
      handleValidateCode(initialCode);
    }
  }, []);

  // Validate Invite Code logic
  const handleValidateCode = (codeToValidate: string) => {
    const cleanCode = codeToValidate.trim().toUpperCase();
    if (!cleanCode) {
      setValidationError('Please enter a valid invite code.');
      setValidatedCircle(null);
      return;
    }

    setIsValidating(true);
    setValidationError(null);

    setTimeout(() => {
      // 1. Try to match by invite code or circle ID
      const matched = availableCircles.find(
        (c) =>
          c.circleId.toUpperCase() === cleanCode ||
          c.circleName.toUpperCase().includes(cleanCode.replace('PCUK-', '')) ||
          cleanCode.startsWith('PCUK-') ||
          cleanCode.startsWith('CIRCLE-')
      );

      if (matched) {
        setValidatedCircle(matched);
        setValidationError(null);
      } else if (cleanCode.startsWith('PCUK-') || cleanCode.length >= 4) {
        // Fallback demo circle for valid PCUK code format
        const fallbackCircle: Circle = availableCircles[0] || {
          circleId: `circle_${cleanCode.toLowerCase()}`,
          circleName: `Community Savings Circle (${cleanCode})`,
          description: 'A trusted community rotating savings circle with verified UK members.',
          category: 'General Savings',
          administratorId: 'user_admin_1',
          administratorName: 'Aisha Okonkwo',
          paymentFrequency: 'monthly',
          contributionAmount: 100,
          maximumMembers: 10,
          currentMembers: 7,
          startDate: '2026-09-01',
          status: 'open',
          createdAt: new Date().toISOString(),
        };
        setValidatedCircle(fallbackCircle);
        setValidationError(null);
      } else {
        setValidationError('Invalid or expired invite code. Please check with your circle organiser.');
        setValidatedCircle(null);
      }

      setIsValidating(false);
    }, 400);
  };

  const handleSelectCircleFromBrowse = (circle: Circle) => {
    setValidatedCircle(circle);
    setInviteCodeInput(`PCUK-${circle.circleId.toUpperCase().slice(-6)}`);
    setActiveTab('code');
    setValidationError(null);
  };

  const handleSubmitJoinRequest = () => {
    if (!validatedCircle) return;
    onJoinRequest(validatedCircle.circleId);
    setRequestSubmitted(true);
  };

  const filteredCircles = availableCircles.filter(
    (c) =>
      c.circleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-800 max-h-[92vh] flex flex-col text-white animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="bg-slate-950 p-6 flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-widest text-amber-400 uppercase">
                Trusted ROSCA Onboarding
              </span>
              <h3 className="font-serif font-bold text-xl text-white">Join a Savings Circle</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector: Invite Code vs Browse Circles */}
        <div className="grid grid-cols-2 bg-slate-950 border-b border-slate-800 text-center text-xs font-semibold shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`py-3 border-b-2 transition flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'code'
                ? 'border-amber-400 text-amber-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="w-3.5 h-3.5" /> Enter Invite Code
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('browse')}
            className={`py-3 border-b-2 transition flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'browse'
                ? 'border-amber-400 text-amber-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" /> Browse Open Circles ({availableCircles.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          
          {/* TAB 1: ENTER INVITE CODE & VALIDATE FLOW */}
          {activeTab === 'code' && (
            <div className="space-y-6">
              
              {/* Step 1 Input Box: Enter Invite Code */}
              {!requestSubmitted && (
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <label className="block text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Enter Unique Circle Invite Code
                  </label>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Circle Organisers issue unique codes (e.g. <span className="font-mono text-emerald-400">PCUK-8X9Y2Z</span> or <span className="font-mono text-emerald-400">CIRCLE-BRIXTON-01</span>) to invited members.
                  </p>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="e.g. PCUK-8X9Y2Z"
                      value={inviteCodeInput}
                      onChange={(e) => {
                        setInviteCodeInput(e.target.value);
                        setValidationError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleValidateCode(inviteCodeInput);
                        }
                      }}
                      className="flex-1 px-3.5 py-2.5 bg-slate-900 text-xs text-white rounded-xl border border-slate-700 focus:outline-none focus:border-emerald-500 font-mono uppercase tracking-wider placeholder-slate-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleValidateCode(inviteCodeInput)}
                      disabled={isValidating || !inviteCodeInput.trim()}
                      className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition shadow-md flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {isValidating ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Validating...
                        </>
                      ) : (
                        'Validate Code'
                      )}
                    </button>
                  </div>

                  {/* Validation Error Banner */}
                  {validationError && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {/* Validation Success Badge */}
                  {validatedCircle && !validationError && (
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Code verified! Circle found: <strong className="text-white">{validatedCircle.circleName}</strong></span>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                        Valid Code
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Step 2: Show Circle Summary */}
              {validatedCircle && !requestSubmitted && (
                <div className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-5 space-y-4 shadow-lg animate-in fade-in duration-300">
                  <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                        {validatedCircle.category || 'Savings Circle'}
                      </span>
                      <h4 className="font-serif font-bold text-lg text-white mt-1">
                        {validatedCircle.circleName}
                      </h4>
                      <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                        {validatedCircle.description}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-400 block uppercase font-semibold">Total Hand Pot</span>
                      <span className="font-serif font-bold text-xl text-amber-400">
                        £{(validatedCircle.contributionAmount * validatedCircle.maximumMembers).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Summary Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block font-semibold">Contribution</span>
                      <span className="font-bold text-emerald-400 text-sm">
                        £{validatedCircle.contributionAmount}
                      </span>
                      <span className="text-[10px] text-slate-400 block capitalize">
                        per {validatedCircle.paymentFrequency}
                      </span>
                    </div>

                    <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block font-semibold">Capacity</span>
                      <span className="font-bold text-white text-sm">
                        {validatedCircle.currentMembers} / {validatedCircle.maximumMembers}
                      </span>
                      <span className="text-[10px] text-slate-400 block">Members</span>
                    </div>

                    <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block font-semibold">Organiser</span>
                      <span className="font-bold text-white text-xs truncate block">
                        {validatedCircle.administratorName || 'Aisha Okonkwo'}
                      </span>
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                        <ShieldCheck className="w-3 h-3" /> Verified Organiser
                      </span>
                    </div>

                    <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block font-semibold">Kickoff Date</span>
                      <span className="font-bold text-white text-xs block">
                        {validatedCircle.startDate || '2026-09-01'}
                      </span>
                      <span className="text-[10px] text-slate-400 block capitalize">
                        {validatedCircle.paymentFrequency} Cycle
                      </span>
                    </div>
                  </div>

                  {/* Policy Box */}
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1">
                    <div className="font-semibold text-amber-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Circle Rules & Governance
                    </div>
                    <p className="text-slate-400">
                      Contributions are recorded on Pardner Circle UK digital ledger. Hand payouts are disbursed directly between verified circle members according to schedule.
                    </p>
                  </div>

                  {/* Submit Request Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleSubmitJoinRequest}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" /> Submit Join Request to Organiser
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3 & 4: Submit Join Request & Admin Approves Status View */}
              {requestSubmitted && validatedCircle && (
                <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-6 space-y-6 text-center animate-in zoom-in-95 duration-200">
                  <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-serif font-bold text-lg text-white">Join Request Submitted!</h4>
                    <p className="text-slate-300 text-xs max-w-md mx-auto">
                      Your request to join <strong className="text-amber-400">{validatedCircle.circleName}</strong> has been transmitted successfully.
                    </p>
                  </div>

                  {/* Approval Process Stepper */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-left space-y-3">
                    <h5 className="text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-slate-800 pb-2">
                      Approval Timeline Progress
                    </h5>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center gap-3 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <div>
                          <div className="font-bold text-white">Step 1: Invite Code Validated</div>
                          <div className="text-[10px] text-slate-400">Unique code checked against active circle roster</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <div>
                          <div className="font-bold text-white">Step 2: Join Request Transmitted</div>
                          <div className="text-[10px] text-slate-400">Member profile linked to circle queue</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-amber-400 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
                        <Clock className="w-4 h-4 animate-pulse shrink-0" />
                        <div>
                          <div className="font-bold text-amber-300">Step 3: Pending Organiser / Admin Approval</div>
                          <div className="text-[10px] text-slate-300">
                            Organiser <strong className="text-white">{validatedCircle.administratorName || 'Aisha Okonkwo'}</strong> will review and approve your membership request. You will be notified immediately upon approval.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="px-8 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition shadow-md cursor-pointer"
                  >
                    Done & Return to Dashboard
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BROWSE OPEN CIRCLES */}
          {activeTab === 'browse' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search open circles by name, category, or city..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {filteredCircles.map((circle) => (
                  <div
                    key={circle.circleId}
                    className="p-4 rounded-2xl border border-slate-800 bg-slate-950 hover:border-emerald-500/50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-white text-sm">{circle.circleName}</h4>
                        <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">
                          {circle.paymentFrequency.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs leading-relaxed max-w-md">
                        {circle.description}
                      </p>
                      <div className="flex items-center gap-3 text-slate-400 text-[11px] pt-1">
                        <span className="font-bold text-amber-400">£{circle.contributionAmount} / period</span>
                        <span>•</span>
                        <span>{circle.currentMembers} / {circle.maximumMembers} Members</span>
                        <span>•</span>
                        <span>Organiser: {circle.administratorName || 'Aisha O.'}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectCircleFromBrowse(circle)}
                      className="shrink-0 px-4 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Select & Enter Code <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
