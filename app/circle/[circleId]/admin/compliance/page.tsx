import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ComplianceLogsView } from '../../../../../src/components/admin/ComplianceLogsView';
import { Sidebar } from '../../../../../src/components/admin/Sidebar';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { NoCirclesEmptyState } from '../../../../../src/components/app/ui/EmptyState';
import { useApp } from '../../../../../src/context/AppContext';

export default function CircleCompliancePage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();
  const { circles, auditLogs } = useApp();

  const circle = circles.find(c => c.circleId === circleId) || circles[0];
  const activeCircleId = circleId || circle?.circleId || '';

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
              <ComplianceLogsView
                circle={circle}
                auditLogs={auditLogs.filter(l => !circleId || l.circleId === circle.circleId)}
              />
            </div>
          </div>
        )}
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
