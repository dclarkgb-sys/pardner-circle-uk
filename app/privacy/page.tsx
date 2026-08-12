import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../src/components/common/Navbar';
import { Footer } from '../../src/components/common/Footer';
import { ShieldCheck, Lock } from 'lucide-react';

export default function PrivacyPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab="privacy"
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab === 'dashboard') navigate('/dashboard');
        }}
        openAuthModal={() => {}}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <Lock className="w-8 h-8 text-emerald-600" /> Privacy Policy
          </h1>
          <p className="text-slate-500 text-sm mt-1">Data Protection & GDPR Compliance Notice</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6 text-slate-700 text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Data Minimisation</h2>
            <p>
              We collect only essential information required to verify membership and issue receipts for community savings circles.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Encryption & Security</h2>
            <p>
              All communication and documents stored in Document Vault are encrypted in transit and at rest using modern security standards.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. User Control & Data Rights</h2>
            <p>
              UK users retain full rights under UK GDPR to request access, correction, or deletion of their account records at any time by contacting admin@pardnercircleuk.com.
            </p>
          </section>
        </div>
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
