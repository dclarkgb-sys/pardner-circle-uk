import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminDashboard } from '../../src/components/admin/AdminDashboard';
import { Navbar } from '../../src/components/common/Navbar';
import { Footer } from '../../src/components/common/Footer';
import {
  SAMPLE_CIRCLES,
  SAMPLE_MEMBERSHIPS,
  SAMPLE_CONTRIBUTIONS,
  SAMPLE_PAYOUTS
} from '../../src/lib/sampleData';

export default function OrganiserAdminPage() {
  const navigate = useNavigate();
  const [circles, setCircles] = useState(SAMPLE_CIRCLES);
  const [memberships, setMemberships] = useState(SAMPLE_MEMBERSHIPS);
  const [contributions, setContributions] = useState(SAMPLE_CONTRIBUTIONS);
  const [payouts, setPayouts] = useState(SAMPLE_PAYOUTS);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab="admin_dashboard"
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab === 'member_dashboard') navigate('/dashboard');
        }}
        openAuthModal={() => {}}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        <AdminDashboard
          circles={circles}
          memberships={memberships}
          contributions={contributions}
          payouts={payouts}
          onCreateCircle={(c) => setCircles(prev => [c as any, ...prev])}
          onApproveMember={(circleId, userId) => {
            setMemberships(prev => prev.map(m => m.circleId === circleId && m.userId === userId ? { ...m, status: 'active' } : m));
          }}
          onRemoveMember={(circleId, userId) => {
            setMemberships(prev => prev.filter(m => !(m.circleId === circleId && m.userId === userId)));
          }}
          onRecordContribution={(id, amount, ref) => {
            setContributions(prev => prev.map(c => c.contributionId === id ? { ...c, status: 'paid', paymentReference: ref } : c));
          }}
          onMarkPayout={(id) => {
            setPayouts(prev => prev.map(p => p.payoutId === id ? { ...p, status: 'paid' } : p));
          }}
          onSendAnnouncement={() => {}}
          isSubscribed={true}
          nextBillingDate="3rd September 2026"
          onUpgradeClick={() => {}}
          onManageBillingClick={() => {}}
          onLockFeatureClick={() => {}}
        />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
