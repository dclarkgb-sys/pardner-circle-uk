import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MemberDashboard } from '../../src/components/member/MemberDashboard';
import { Navbar } from '../../src/components/common/Navbar';
import { Footer } from '../../src/components/common/Footer';
import { DEFAULT_VAULT_DOCUMENTS } from '../../src/components/trust/DocumentVault';
import { useApp } from '../../src/context/AppContext';

export default function MemberDashboardPage() {
  const navigate = useNavigate();
  const { circles, memberships, contributions, payouts, notifications, payContribution } = useApp();
  const [vaultDocuments] = useState(DEFAULT_VAULT_DOCUMENTS);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab="member_dashboard"
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab === 'admin_dashboard') navigate('/admin');
        }}
        openAuthModal={() => {}}
        notifications={notifications}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        <MemberDashboard
          circles={circles}
          memberships={memberships}
          contributions={contributions}
          payouts={payouts}
          notifications={notifications}
          vaultDocuments={vaultDocuments}
          isSubscribed={true}
          nextBillingDate=""
          onUpgradeClick={() => {}}
          onManageBillingClick={() => {}}
          onLockFeatureClick={() => {}}
          onOpenCircleDetails={(circle) => navigate(`/circle/${circle.circleId}`)}
          onJoinRequest={() => {}}
          onRecordPayment={(id, _amount, ref) => {
            void payContribution(id, 'bank_transfer', ref);
          }}
        />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
