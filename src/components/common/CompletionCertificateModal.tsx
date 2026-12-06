import React from 'react';
import { Award, Download, Printer, ShieldCheck, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { Circle, UserProfile } from '../../types';
import { Logo } from './Logo';

interface Props {
  circle: Circle;
  userProfile?: UserProfile | null;
  onClose: () => void;
}

export const CompletionCertificateModal: React.FC<Props> = ({ circle, userProfile, onClose }) => {
  const memberName = userProfile
    ? `${userProfile.firstName} ${userProfile.lastName}`
    : 'Valued Community Member';

  const handPot = circle.contributionAmount * circle.maximumMembers;
  const durationText = circle.paymentFrequency === 'weekly'
    ? `${circle.maximumMembers} Weeks`
    : circle.paymentFrequency === 'fortnightly'
    ? `${circle.maximumMembers * 2} Weeks`
    : `${circle.maximumMembers} Months`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Controls Bar */}
        <div className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span className="font-serif font-bold text-sm text-amber-300">Digital Completion Certificate</span>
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

        {/* Certificate Display Canvas */}
        <div className="p-8 overflow-y-auto bg-amber-50/40">
          <div className="border-8 border-double border-emerald-900 p-8 rounded-2xl bg-white shadow-lg space-y-6 text-center relative overflow-hidden">
            
            {/* Background watermark icon */}
            <Award className="w-64 h-64 text-emerald-900/5 absolute -right-12 -bottom-12 pointer-events-none" />

            {/* Certificate Header */}
            <div className="space-y-2 relative z-10 flex flex-col items-center">
              <Logo variant="stacked" size="md" theme="light" showTagline={true} />
              <h2 className="text-3xl font-serif font-bold text-emerald-950 tracking-tight">
                Certificate of Completion
              </h2>
              <p className="text-amber-800 text-xs font-semibold uppercase tracking-widest">
                Community Savings Discipline & Mutual Trust Award
              </p>
            </div>

            <div className="w-24 h-0.5 bg-amber-400 mx-auto" />

            {/* Certificate Recipient */}
            <div className="space-y-1 relative z-10">
              <p className="text-xs text-slate-500 font-medium italic">This is proudly presented to</p>
              <h3 className="text-2xl font-serif font-bold text-slate-900 underline decoration-amber-400 decoration-2 underline-offset-4">
                {memberName}
              </h3>
            </div>

            {/* Achievement text */}
            <p className="text-xs text-slate-700 max-w-md mx-auto leading-relaxed relative z-10 font-medium">
              For successfully completing all scheduled contributions on time in <strong className="text-emerald-950">{circle.circleName}</strong>, demonstrating exceptional commitment, reliability, and community solidarity.
            </p>

            {/* Certificate Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs relative z-10">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Circle Name</span>
                <strong className="text-slate-900 font-serif font-bold block truncate">{circle.circleName}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Contribution</span>
                <strong className="text-emerald-900 font-bold block">£{circle.contributionAmount} / {circle.paymentFrequency}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Circle Duration</span>
                <strong className="text-slate-900 font-bold block">{durationText}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Completion Date</span>
                <strong className="text-amber-800 font-bold block">{circle.endDate || 'Pending Completion'}</strong>
              </div>
            </div>

            {/* Signatures */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-6 text-xs relative z-10">
              <div className="space-y-1 text-left">
                <span className="font-serif font-bold text-slate-900 block">{circle.administratorName || 'Circle Organiser'}</span>
                <span className="text-[10px] text-slate-500 block">Circle Organiser</span>
                <span className="text-[9px] text-emerald-800 font-bold block">Verified Organiser</span>
              </div>
              <div className="space-y-1 text-right">
                <span className="font-serif font-bold text-slate-900 block">Pardner Circle UK • Platform Owner</span>
                <span className="text-[10px] text-slate-500 block font-mono">admin@pardnercircleuk.com</span>
                <span className="text-[9px] text-amber-700 font-bold block">ID: PCUK-CERT-{circle.circleId.toUpperCase()}</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
