import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CircleDetailsView } from '../../../src/components/member/CircleDetailsView';
import { Navbar } from '../../../src/components/common/Navbar';
import { Footer } from '../../../src/components/common/Footer';
import { NoCirclesEmptyState } from '../../../src/components/app/ui/EmptyState';
import { useApp } from '../../../src/context/AppContext';

export default function CircleOverviewPage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();
  const { circles, memberships, contributions } = useApp();

  const circle = circles.find(c => c.circleId === circleId) || circles[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab="circle_details"
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab === 'dashboard') navigate('/dashboard');
        }}
        openAuthModal={() => {}}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {circle ? (
          <CircleDetailsView
            circle={circle}
            memberships={memberships}
            contributions={contributions}
            messages={[]}
            onSendMessage={() => {}}
            onRequestLeave={() => {}}
            onBack={() => navigate('/dashboard')}
          />
        ) : (
          <NoCirclesEmptyState onCreate={() => navigate('/app/create')} onJoin={() => navigate('/app/join')} />
        )}
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
