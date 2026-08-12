import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CircleDetailsView } from '../../../src/components/member/CircleDetailsView';
import { Navbar } from '../../../src/components/common/Navbar';
import { Footer } from '../../../src/components/common/Footer';
import {
  SAMPLE_CIRCLES,
  SAMPLE_MEMBERSHIPS,
  SAMPLE_CONTRIBUTIONS
} from '../../../src/lib/sampleData';

export default function CircleOverviewPage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();

  const circle = SAMPLE_CIRCLES.find(c => c.circleId === circleId) || SAMPLE_CIRCLES[0];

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
        <CircleDetailsView
          circle={circle}
          memberships={SAMPLE_MEMBERSHIPS}
          contributions={SAMPLE_CONTRIBUTIONS}
          messages={[]}
          onSendMessage={() => {}}
          onRequestLeave={() => {}}
          onBack={() => navigate('/dashboard')}
        />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
