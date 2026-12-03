import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { Sidebar } from '../../../../../src/components/admin/Sidebar';
import { NoCirclesEmptyState } from '../../../../../src/components/app/ui/EmptyState';
import { useApp } from '../../../../../src/context/AppContext';
import { formatDisplayDate } from '../../../../../src/utils/dateUtils';
import { UserCheck, Clock, CheckCircle2, XCircle } from 'lucide-react';

export default function CircleApprovalsPage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();
  const { circles, memberships: allMemberships } = useApp();

  const circle = circles.find(c => c.circleId === circleId) || circles[0];
  const activeCircleId = circleId || circle?.circleId || '';

  const [memberships, setMemberships] = useState(
    allMemberships.filter(m => m.circleId === activeCircleId)
  );

  useEffect(() => {
    setMemberships(allMemberships.filter(m => m.circleId === activeCircleId));
  }, [allMemberships, activeCircleId]);

  const pendingApprovals = memberships.filter(m => m.status === 'pending_approval');
  const activeMembers = memberships.filter(m => m.status === 'active');

  const handleApprove = (membershipId: string) => {
    setMemberships(prev => prev.map(m => m.membershipId === membershipId ? { ...m, status: 'active' } : m));
  };

  const handleReject = (membershipId: string) => {
    setMemberships(prev => prev.filter(m => m.membershipId !== membershipId));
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!circle ? (
          <NoCirclesEmptyState onCreate={() => navigate('/app/create')} onJoin={() => navigate('/app/join')} />
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            <Sidebar circleId={activeCircleId} circleName={circle.circleName} />
            <div className="flex-1 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <UserCheck className="w-6 h-6 text-emerald-600" /> Member Approvals
                  </h1>
                  <p className="text-slate-500 text-sm">Review and approve pending join requests for {circle.circleName}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" /> Pending Requests ({pendingApprovals.length})
                </h2>
                {pendingApprovals.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">No pending member join requests at this time.</p>
                ) : (
                  <div className="space-y-3">
                    {pendingApprovals.map(m => (
                      <div key={m.membershipId} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm">
                        <div>
                          <span className="font-semibold text-slate-900 block">{m.userName}</span>
                          <span className="text-xs text-slate-500">{m.userEmail || m.userId} • Joined {formatDisplayDate(m.joinedDate)}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(m.membershipId)}
                            className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => handleReject(m.membershipId)}
                            className="flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-800">Active Approved Members ({activeMembers.length})</h2>
                <div className="divide-y divide-slate-100">
                  {activeMembers.map(m => (
                    <div key={m.membershipId} className="py-2 flex justify-between items-center text-xs text-slate-700">
                      <span className="font-medium text-slate-900">{m.userName}</span>
                      <span className="bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-full border border-emerald-200">Position #{m.rotationPosition}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
