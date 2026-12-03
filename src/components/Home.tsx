import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from './common/Navbar';
import { Footer } from './common/Footer';
import { Hero } from './public/Hero';
import { HowItWorks } from './public/HowItWorks';
import { Benefits } from './public/Benefits';
import { Testimonials } from './public/Testimonials';
import { FAQ } from './public/FAQ';
import { CommunityValues } from './public/CommunityValues';
import { SmartMatchingTool } from './circles/SmartMatchingTool';
import { AuthModal } from './public/AuthModal';
import { AppNotification, Circle } from '../types';

export default function Home() {
  const navigate = useNavigate();
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [circles] = useState<Circle[]>([]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      <Navbar
        activeTab="home"
        setActiveTab={(tab) => {
          if (tab === 'community' || tab === 'explore_circles') navigate('/community');
          else if (tab.includes('dashboard')) navigate('/dashboard');
        }}
        openAuthModal={(mode) => setAuthModalMode(mode)}
        notifications={notifications}
        onMarkRead={(id) => setNotifications(prev => prev.map(n => n.notificationId === id ? { ...n, read: true } : n))}
        onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
      />
      <main className="flex-1">
        <Hero
          onRegisterClick={() => setAuthModalMode('register')}
          onExploreClick={() => navigate('/community')}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <SmartMatchingTool
            circles={circles}
            onSelectCircle={() => navigate('/community')}
            onReservePlace={() => setAuthModalMode('register')}
          />
        </div>
        <HowItWorks onRegisterClick={() => setAuthModalMode('register')} />
        <CommunityValues />
        <Benefits />
        <Testimonials />
        <FAQ />
      </main>
      <Footer setActiveTab={(tab) => {
        if (tab === 'community' || tab === 'explore_circles') navigate('/community');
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
