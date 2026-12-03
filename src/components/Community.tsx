import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from './common/Navbar';
import { Footer } from './common/Footer';
import { CircleExplorer } from './public/CircleExplorer';
import { CommunityValues } from './public/CommunityValues';
import { SmartMatchingTool } from './circles/SmartMatchingTool';
import { AuthModal } from './public/AuthModal';
import { AppNotification, Circle } from '../types';

export default function Community() {
  const navigate = useNavigate();
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [circles] = useState<Circle[]>([]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      <Navbar
        activeTab="explore_circles"
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab.includes('dashboard')) navigate('/dashboard');
        }}
        openAuthModal={(mode) => setAuthModalMode(mode)}
        notifications={notifications}
        onMarkRead={(id) => setNotifications(prev => prev.map(n => n.notificationId === id ? { ...n, read: true } : n))}
        onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 space-y-12">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
            Community & Circle Explorer
          </h1>
          <p className="text-lg text-slate-600">
            Discover verified Pardner and Susu savings circles across the UK, matched by location, rotation frequency, and budget preference.
          </p>
        </div>

        <SmartMatchingTool
          circles={circles}
          onSelectCircle={() => setAuthModalMode('register')}
          onReservePlace={() => setAuthModalMode('register')}
        />

        <CircleExplorer
          circles={circles}
          onJoinRequest={() => setAuthModalMode('register')}
          onReservePlace={() => setAuthModalMode('register')}
        />

        <CommunityValues />
      </main>

      <Footer setActiveTab={(tab) => {
        if (tab === 'home') navigate('/');
        else if (tab.includes('dashboard')) navigate('/dashboard');
      }} />

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={() => navigate('/dashboard')}
        />
      )}
    </div>
  );
}
