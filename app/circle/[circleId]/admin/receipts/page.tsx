import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ReceiptLogsView } from '../../../../../src/components/admin/ReceiptLogsView';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { NoCirclesEmptyState } from '../../../../../src/components/app/ui/EmptyState';
import { DEFAULT_VAULT_DOCUMENTS } from '../../../../../src/components/trust/DocumentVault';
import { useApp } from '../../../../../src/context/AppContext';

export default function CircleReceiptsPage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();
  const { circles, contributions } = useApp();

  const circle = circles.find(c => c.circleId === circleId) || circles[0];
  const [vaultDocuments] = useState(DEFAULT_VAULT_DOCUMENTS);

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
        {circle ? (
          <ReceiptLogsView
            circle={circle}
            contributions={contributions}
            vaultDocuments={vaultDocuments}
          />
        ) : (
          <NoCirclesEmptyState onCreate={() => navigate('/app/create')} onJoin={() => navigate('/app/join')} />
        )}
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
