import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ComplianceLogsView } from '../../../../../src/components/admin/ComplianceLogsView';
import { Sidebar } from '../../../../../src/components/admin/Sidebar';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { SAMPLE_CIRCLES, SAMPLE_AUDIT_LOGS } from '../../../../../src/lib/sampleData';

export default function CircleCompliancePage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();

  const circle = SAMPLE_CIRCLES.find(c => c.circleId === circleId) || SAMPLE_CIRCLES[0];
  const [auditLogs] = useState(SAMPLE_AUDIT_LOGS);

  const activeCircleId = circleId || circle.circleId;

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
        <div className="flex flex-col lg:flex-row gap-8">
          <Sidebar circleId={activeCircleId} circleName={circle.circleName} />
          <div className="flex-1 space-y-6">
            <ComplianceLogsView
              circle={circle}
              auditLogs={auditLogs}
            />
          </div>
        </div>
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}

