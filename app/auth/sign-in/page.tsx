import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthModal } from '../../../src/components/public/AuthModal';
import { Navbar } from '../../../src/components/common/Navbar';
import { Footer } from '../../../src/components/common/Footer';

export default function SignInPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <Navbar
        activeTab="auth"
        setActiveTab={() => navigate('/')}
        openAuthModal={(mode) => navigate(mode === 'login' ? '/auth/sign-in' : '/auth/register')}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
      />
      <main className="flex-1 flex items-center justify-center p-4">
        <AuthModal
          initialMode="login"
          onClose={() => navigate('/')}
          onSuccess={() => navigate('/dashboard')}
        />
      </main>
      <Footer setActiveTab={() => {}} />
    </div>
  );
}
