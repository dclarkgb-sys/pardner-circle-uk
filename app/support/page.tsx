import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Contact } from '../../src/components/public/Contact';
import { Navbar } from '../../src/components/common/Navbar';
import { Footer } from '../../src/components/common/Footer';

export default function SupportPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab="contact"
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab === 'dashboard') navigate('/dashboard');
        }}
        openAuthModal={() => {}}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1 py-8">
        <Contact />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
