import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { useApp } from '../../../../../src/context/AppContext';
import { formatDisplayDate } from '../../../../../src/utils/dateUtils';
import { Banknote, CheckCircle, ArrowRight } from 'lucide-react';

export default function CircleDisbursePage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();
  const { payouts: allPayouts, markPayoutDisbursed } = useApp();

  const [payouts, setPayouts] = useState(
    allPayouts.filter(p => !circleId || p.circleId === circleId)
  );

  useEffect(() => {
    setPayouts(allPayouts.filter(p => !circleId || p.circleId === circleId));
  }, [allPayouts, circleId]);

  const handleDisburse = (payoutId: string) => {
    setPayouts(prev => prev.map(p => p.payoutId === payoutId ? { ...p, status: 'paid', completedDate: new Date().toISOString().slice(0, 10) } : p));
    void markPayoutDisbursed(payoutId);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab="admin_dashboard"
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab === 'admin_dashboard') navigate('/admin');
        }}
        openAuthModal={() => {}}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Banknote className="w-6 h-6 text-emerald-600" /> Disburse Payout Hands
            </h1>
            <p className="text-slate-500 text-sm">Record and confirm payout disbursements to circle recipients</p>
          </div>
          <button
            onClick={() => navigate('/admin')}
            className="text-xs text-slate-600 hover:text-slate-900 font-semibold bg-white border border-slate-300 px-3 py-1.5 rounded-lg"
          >
            ← Back to Admin
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="divide-y divide-slate-100">
            {payouts.length === 0 ? (
              <p className="text-sm text-slate-500 italic py-4">No scheduled payouts found for this circle.</p>
            ) : (
              payouts.map(p => (
                <div key={p.payoutId} className="py-4 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 text-base block">{p.recipientName || p.memberName}</span>
                    <span className="text-xs text-slate-500 font-mono">
                      Hand Date: {formatDisplayDate(p.scheduledDate)} • Amount: £{p.amount}
                    </span>
                  </div>
                  <div>
                    {p.status === 'paid' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                        <CheckCircle className="w-3.5 h-3.5" /> Disbursed ({formatDisplayDate(p.completedDate)})
                      </span>
                    ) : (
                      <button
                        onClick={() => handleDisburse(p.payoutId)}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-lg transition"
                      >
                        Confirm Disbursement <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
