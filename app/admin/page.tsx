import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminDashboard } from '../../src/components/admin/AdminDashboard';
import { Navbar } from '../../src/components/common/Navbar';
import { Footer } from '../../src/components/common/Footer';
import { useApp } from '../../src/context/AppContext';

export default function OrganiserAdminPage() {
  const navigate = useNavigate();
  const {
    circles,
    memberships,
    contributions,
    payouts,
    createCircle,
    payContribution,
    markPayoutDisbursed,
  } = useApp();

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
          onCreateCircle={(c) => { void createCircle(c as any); }}
          onApproveMember={() => {}}
          onRemoveMember={() => {}}
          onRecordContribution={(id, _amount, ref) => { void payContribution(id, 'bank_transfer', ref); }}
          onMarkPayout={(id) => { void markPayoutDisbursed(id); }}
          onSendAnnouncement={() => {}}
          isSubscribed={true}
          nextBillingDate=""
          onUpgradeClick={() => {}}
          onManageBillingClick={() => {}}
          onLockFeatureClick={() => {}}
        />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
