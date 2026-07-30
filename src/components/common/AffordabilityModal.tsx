import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, CheckSquare, Square, X, HeartHandshake, HelpCircle, ArrowRight } from 'lucide-react';
import { Circle } from '../../types';

interface Props {
  circle: Circle;
  onConfirm: () => void;
  onClose: () => void;
}

export type ConfidenceLevel = 'very_confident' | 'mostly_confident' | 'unsure';

export const AffordabilityModal: React.FC<Props> = ({ circle, onConfirm, onClose }) => {
  const [understoodSchedule, setUnderstoodSchedule] = useState(false);
  const [canAffordOnTime, setCanAffordOnTime] = useState(false);
  const [handNotEndCommitment, setHandNotEndCommitment] = useState(false);
  const [agreeUntilAllHands, setAgreeUntilAllHands] = useState(false);
  const [acceptedRules, setAcceptedRules] = useState(false);
  
  // Confidence state
  const [confidence, setConfidence] = useState<ConfidenceLevel>('very_confident');

  const allChecked =
    understoodSchedule &&
    canAffordOnTime &&
    handNotEndCommitment &&
    agreeUntilAllHands &&
    acceptedRules;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (allChecked) {
      onConfirm();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-emerald-950 text-white p-6 flex items-center justify-between shrink-0 border-b border-emerald-900">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-xl text-amber-400">Affordability Check & Commitment</h3>
              <p className="text-emerald-200 text-xs">Mandatory Member Self-Assessment</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-emerald-900 rounded-lg text-emerald-200 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto space-y-5 text-slate-900 text-xs">
          
          {/* Main Notice Box */}
          <div className="p-4 bg-amber-50/90 border border-amber-300/80 rounded-2xl space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-amber-950 text-sm font-serif">
                  "I confirm I have considered my current financial commitments and believe I can afford the agreed contribution for the full duration of this Circle."
                </strong>
                <p className="text-amber-900 text-[11px] mt-1">
                  Circle: <strong className="text-slate-900">{circle.circleName}</strong> •{' '}
                  <span className="capitalize">{circle.paymentFrequency}</span> contribution:{' '}
                  <strong className="text-emerald-800 font-bold">£{circle.contributionAmount}</strong> ({circle.maximumMembers} members)
                </p>
              </div>
            </div>
          </div>

          {/* Confidence Question */}
          <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <label className="block font-serif font-bold text-xs text-slate-900">
              How confident are you?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'very_confident', label: '🟢 Very Confident', desc: 'No financial strain expected' },
                { id: 'mostly_confident', label: '🟡 Mostly Confident', desc: 'Fits comfortably in budget' },
                { id: 'unsure', label: '🟠 Unsure', desc: 'Might stretch budget' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setConfidence(item.id as ConfidenceLevel)}
                  className={`p-2.5 text-left rounded-xl border transition cursor-pointer ${
                    confidence === item.id
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-700/50'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="block text-xs font-bold">{item.label}</span>
                  <span className="block text-[9px] text-slate-500 font-normal">{item.desc}</span>
                </button>
              ))}
            </div>

            {/* Unsure suggestion prompt */}
            {confidence === 'unsure' && (
              <div className="p-3 bg-amber-100/80 rounded-xl border border-amber-300 text-amber-950 space-y-2 text-[11px] animate-in fade-in duration-200">
                <div className="flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="font-semibold">
                    Would you like to explore a Circle with a lower contribution or a monthly schedule instead?
                  </p>
                </div>
                <p className="text-[10px] text-amber-900">
                  Choosing a lower contribution amount helps ensure a stress-free savings experience.
                </p>
              </div>
            )}
          </div>

          <p className="text-slate-600 leading-relaxed font-medium">
            Rotating savings circles depend on mutual trust. Before proceeding, please actively confirm each statement below:
          </p>

          {/* Checkboxes */}
          <div className="space-y-3">
            
            <label className="flex items-start gap-3 p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition">
              <input
                type="checkbox"
                checked={understoodSchedule}
                onChange={(e) => setUnderstoodSchedule(e.target.checked)}
                className="sr-only"
              />
              <div className="mt-0.5 shrink-0 text-emerald-800">
                {understoodSchedule ? <CheckSquare className="w-5 h-5 fill-emerald-100 text-emerald-800" /> : <Square className="w-5 h-5 text-slate-400" />}
              </div>
              <span className="text-slate-700 font-medium">
                I understand the contribution amount (<strong className="text-slate-900">£{circle.contributionAmount}</strong>) and payment schedule (<strong className="capitalize text-slate-900">{circle.paymentFrequency}</strong>).
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition">
              <input
                type="checkbox"
                checked={canAffordOnTime}
                onChange={(e) => setCanAffordOnTime(e.target.checked)}
                className="sr-only"
              />
              <div className="mt-0.5 shrink-0 text-emerald-800">
                {canAffordOnTime ? <CheckSquare className="w-5 h-5 fill-emerald-100 text-emerald-800" /> : <Square className="w-5 h-5 text-slate-400" />}
              </div>
              <span className="text-slate-700 font-medium">
                I believe I can make every contribution on time for the complete duration.
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition">
              <input
                type="checkbox"
                checked={handNotEndCommitment}
                onChange={(e) => setHandNotEndCommitment(e.target.checked)}
                className="sr-only"
              />
              <div className="mt-0.5 shrink-0 text-emerald-800">
                {handNotEndCommitment ? <CheckSquare className="w-5 h-5 fill-emerald-100 text-emerald-800" /> : <Square className="w-5 h-5 text-slate-400" />}
              </div>
              <span className="text-slate-700 font-medium">
                I understand that receiving my Hand payout does <strong>NOT</strong> end my financial commitment to the circle.
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition">
              <input
                type="checkbox"
                checked={agreeUntilAllHands}
                onChange={(e) => setAgreeUntilAllHands(e.target.checked)}
                className="sr-only"
              />
              <div className="mt-0.5 shrink-0 text-emerald-800">
                {agreeUntilAllHands ? <CheckSquare className="w-5 h-5 fill-emerald-100 text-emerald-800" /> : <Square className="w-5 h-5 text-slate-400" />}
              </div>
              <span className="text-slate-700 font-medium">
                I agree to continue contributing faithfully until every single member of the circle has received their Hand.
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition">
              <input
                type="checkbox"
                checked={acceptedRules}
                onChange={(e) => setAcceptedRules(e.target.checked)}
                className="sr-only"
              />
              <div className="mt-0.5 shrink-0 text-emerald-800">
                {acceptedRules ? <CheckSquare className="w-5 h-5 fill-emerald-100 text-emerald-800" /> : <Square className="w-5 h-5 text-slate-400" />}
              </div>
              <span className="text-slate-700 font-medium">
                I have read and accepted the <strong>Circle Rules and Member Agreement</strong>.
              </span>
            </label>

          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2 text-emerald-900">
            <HeartHandshake className="w-5 h-5 text-emerald-700 shrink-0" />
            <p className="text-[11px] leading-snug">
              Built on <strong>Trust, Commitment, Transparency</strong> and mutual support.
            </p>
          </div>

          <button
            type="submit"
            disabled={!allChecked}
            className={`w-full py-3.5 font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 ${
              allChecked
                ? 'bg-emerald-800 hover:bg-emerald-900 text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> Confirm Acknowledgement & Continue
          </button>

        </form>

      </div>
    </div>
  );
};

