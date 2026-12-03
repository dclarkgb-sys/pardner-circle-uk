import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CircleSettingsView } from '../../../../../src/components/admin/CircleSettingsView';
import { Navbar } from '../../../../../src/components/common/Navbar';
import { Footer } from '../../../../../src/components/common/Footer';
import { NoCirclesEmptyState } from '../../../../../src/components/app/ui/EmptyState';
import { useApp } from '../../../../../src/context/AppContext';

export default function CircleSettingsPage() {
  const { circleId } = useParams<{ circleId: string }>();
  const navigate = useNavigate();
  const { circles } = useApp();

  const matched = circles.find(c => c.circleId === circleId) || circles[0];
  const [circle, setCircle] = useState(matched);

  useEffect(() => {
    setCircle(circles.find(c => c.circleId === circleId) || circles[0]);
  }, [circles, circleId]);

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
          <CircleSettingsView
            circle={circle}
            onUpdateCircle={(updated) => setCircle(updated)}
          />
        ) : (
          <NoCirclesEmptyState onCreate={() => navigate('/app/create')} onJoin={() => navigate('/app/join')} />
        )}
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
