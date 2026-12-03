import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RotationScheduleEditor } from '../../../../../src/components/admin/RotationScheduleEditor';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { NoCirclesEmptyState } from '../../../../../src/components/app/ui/EmptyState';
import { useApp } from '../../../../../src/context/AppContext';

export default function CircleRotationPage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();
  const { circles, memberships: allMemberships, payouts } = useApp();

  const circle = circles.find(c => c.circleId === circleId) || circles[0];
  const [memberships, setMemberships] = useState(allMemberships);

  useEffect(() => {
    setMemberships(allMemberships);
  }, [allMemberships]);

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
          <RotationScheduleEditor
            circle={circle}
            memberships={memberships}
            payouts={payouts}
            onSaveRotationOrder={(updated) => setMemberships(updated)}
          />
        ) : (
          <NoCirclesEmptyState onCreate={() => navigate('/app/create')} onJoin={() => navigate('/app/join')} />
        )}
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
