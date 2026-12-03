import React from 'react';
import { X, Printer, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Logo } from '../../common/Logo';
import { formatDisplayDate } from '../../../utils/dateUtils';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receiptData: {
    receiptId: string;
    circleName: string;
    memberName: string;
    amount: number;
    date?: string | null;
    reference: string;
    status: string;
    rotationPosition?: number;
  } | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  receiptData,
}) => {
  if (!isOpen || !receiptData) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in duration-150">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Printable Receipt Area */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <Logo variant="horizontal" size="sm" theme="light" showTagline={false} />
            <div className="text-right">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Official Receipt</span>
              <span className="font-mono text-xs font-bold text-slate-900">{receiptData.receiptId}</span>
            </div>
          </div>

          <div className="text-center py-2 space-y-1">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Amount Paid</span>
            <div className="text-4xl font-extrabold text-slate-900">£{Number(receiptData.amount || 0)}.00</div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Payment Confirmed
            </span>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Circle:</span>
              <span className="font-bold text-slate-900 text-right">{receiptData.circleName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Member:</span>
              <span className="font-bold text-slate-900">{receiptData.memberName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Payment Date:</span>
              <span className="font-semibold text-slate-800">{formatDisplayDate(receiptData.date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Bank Reference:</span>
              <span className="font-mono font-bold text-slate-900">{receiptData.reference}</span>
            </div>
            {receiptData.rotationPosition && (
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Rotation Hand Position:</span>
                <span className="font-bold text-slate-900">Position #{receiptData.rotationPosition}</span>
              </div>
            )}
          </div>

          <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p>
              This is a digital record produced by Pardner Circle UK. Non-custodial record-keeping verified under UK community savings framework.
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2 print:hidden">
            <button
              onClick={handlePrint}
              className="flex-1 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>
            <button
              onClick={onClose}
              className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
