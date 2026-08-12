import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RotationScheduleEditor } from '../../../../../src/components/admin/RotationScheduleEditor';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { SAMPLE_CIRCLES, SAMPLE_MEMBERSHIPS, SAMPLE_PAYOUTS } from '../../../../../src/lib/sampleData';

export default function CircleRotationPage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();

  const circle = SAMPLE_CIRCLES.find(c => c.circleId === circleId) || SAMPLE_CIRCLES[0];
  const [memberships, setMemberships] = useState(SAMPLE_MEMBERSHIPS);
  const [payouts] = useState(SAMPLE_PAYOUTS);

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
        <RotationScheduleEditor
          circle={circle}
          memberships={memberships}
          payouts={payouts}
          onSaveRotationOrder={(updated) => setMemberships(updated)}
        />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
