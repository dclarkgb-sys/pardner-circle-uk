import React, { useState } from 'react';
import { 
  FileText, 
  CheckCircle2, 
  Printer, 
  Download, 
  X, 
  ShieldCheck, 
  Clock, 
  AlertTriangle 
} from 'lucide-react';
import { Circle, UserProfile } from '../../types';

interface Props {
  circle: Circle;
  userProfile?: UserProfile | null;
  onAcceptAgreement?: () => void;
  onClose: () => void;
}

export const CircleAgreementModal: React.FC<Props> = ({ 
  circle, 
  userProfile, 
  onAcceptAgreement, 
  onClose 
}) => {
  const [accepted, setAccepted] = useState(false);

  const memberName = userProfile
    ? `${userProfile.firstName} ${userProfile.lastName}`
    : 'Valued Community Member';

  const totalPot = circle.contributionAmount * circle.maximumMembers;

  const handlePrint = () => {
    window.print();
  };

  const handleDigitalAccept = () => {
    setAccepted(true);
    if (onAcceptAgreement) onAcceptAgreement();
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Controls */}
        <div className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <span className="font-serif font-bold text-sm text-amber-300">Circle Agreement & Rules Document</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Content */}
        <div className="p-8 overflow-y-auto space-y-6 text-xs text-slate-700 bg-slate-50/50">
          
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            
            {/* Document Header */}
            <div className="border-b border-slate-200 pb-4 text-center space-y-1">
              <div className="flex items-center justify-center gap-2 text-emerald-900">
                <ShieldCheck className="w-5 h-5" />
                <span className="font-serif font-bold text-xs uppercase tracking-widest">Pardner Circle UK</span>
              </div>
              <h2 className="text-2xl font-serif font-bold text-slate-900">
                Community Savings Circle Constitution & Agreement
              </h2>
              <p className="text-slate-500 text-[11px]">
                Legally binding community rules and contribution schedule for <strong>{circle.circleName}</strong>
              </p>
            </div>

            {/* Section 1: Summary of Terms */}
            <div className="space-y-2">
              <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                1. Circle Schedule & Contribution Terms
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px]">
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Circle Name</span>
                  <strong className="text-slate-900 block font-serif">{circle.circleName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Contribution</span>
                  <strong className="text-emerald-800 block font-bold">£{circle.contributionAmount} / {circle.paymentFrequency}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Total Hand Pot</span>
                  <strong className="text-amber-700 block font-bold">£{totalPot.toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Circle Members</span>
                  <strong className="text-slate-900 block font-bold">{circle.maximumMembers} Participants</strong>
                </div>
              </div>
            </div>

            {/* Section 2: Core Rules & Commitment */}
            <div className="space-y-2">
              <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                2. Member Obligations & Punctuality
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-slate-600 leading-relaxed pl-2">
                <li><strong>On-Time Contributions:</strong> Each member agrees to pay £{circle.contributionAmount} strictly on or before the due date for each scheduled {circle.paymentFrequency} round.</li>
                <li><strong>Rotation Order:</strong> Hand payout dates are assigned via {circle.rotationType.replace('_', ' ')}. No changes are permitted without organiser approval.</li>
                <li><strong>Full Duration Commitment:</strong> Even after receiving the full hand pot, members are strictly obligated to continue paying contributions until all {circle.maximumMembers} rounds are completed.</li>
              </ul>
            </div>

            {/* Section 3: Late Payment Policy */}
            <div className="space-y-2">
              <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                3. Late Payment & Communication Policy
              </h3>
              <p className="leading-relaxed">
                If a contribution cannot be paid on time, the member must notify the Circle Organiser at least 24 hours prior to the due date. The organiser will engage the platform Dispute Resolution Centre to manage follow-ups according to Pardner Circle UK rules.
              </p>
            </div>

            {/* Digital Acceptance Block */}
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-emerald-950 font-serif font-bold text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                <span>Digital Acceptance & Verification</span>
              </div>
              <p className="text-[11px] text-emerald-900">
                By clicking "Accept Circle Rules", <strong>{memberName}</strong> digitally accepts the constitution and contribution schedule for {circle.circleName}.
              </p>
            </div>

          </div>

        </div>

        {/* Footer Actions */}
        <div className="bg-white p-4 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
          >
            Close
          </button>

          <button
            onClick={handleDigitalAccept}
            disabled={accepted}
            className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold text-xs rounded-xl shadow transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
            {accepted ? 'Agreement Accepted ✓' : 'Accept Circle Rules & Sign'}
          </button>
        </div>

      </div>
    </div>
  );
};
