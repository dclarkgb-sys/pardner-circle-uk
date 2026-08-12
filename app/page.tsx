import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Hero } from '../src/components/public/Hero';
import { HowItWorks } from '../src/components/public/HowItWorks';
import { Benefits } from '../src/components/public/Benefits';
import { Testimonials } from '../src/components/public/Testimonials';
import { FAQ } from '../src/components/public/FAQ';
import { Pricing } from '../src/components/public/Pricing';
import { CommunityValues } from '../src/components/public/CommunityValues';
import { FreeVsMembershipSection } from '../src/components/membership/FreeVsMembershipSection';
import { SmartMatchingTool } from '../src/components/circles/SmartMatchingTool';
import { SAMPLE_CIRCLES } from '../src/lib/sampleData';
import { Navbar } from '../src/components/common/Navbar';
import { Footer } from '../src/components/common/Footer';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab="home"
        setActiveTab={(tab) => {
          if (tab === 'dashboard') navigate('/dashboard');
          else if (tab === 'explore_circles') navigate('/circle/create');
          else if (tab === 'contact') navigate('/support');
        }}
        openAuthModal={(mode) => {
          if (mode === 'login') navigate('/auth/sign-in');
          else navigate('/auth/register');
        }}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1">
        <Hero
          onRegisterClick={() => navigate('/auth/register')}
          onExploreClick={() => navigate('/circle/create')}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
          <FreeVsMembershipSection
            onRegisterClick={() => navigate('/auth/register')}
            onUpgradeClick={() => navigate('/auth/register')}
          />
          <SmartMatchingTool
            circles={SAMPLE_CIRCLES}
            onSelectCircle={(circle) => navigate(`/circle/${circle.circleId}`)}
            onReservePlace={() => {}}
          />
        </div>
        <HowItWorks onRegisterClick={() => navigate('/auth/register')} />
        <CommunityValues />
        <Benefits />
        <Testimonials />
        <FAQ />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
