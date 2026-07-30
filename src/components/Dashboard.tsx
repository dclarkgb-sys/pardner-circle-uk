import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from './common/Navbar';
import { Footer } from './common/Footer';
import { MemberDashboard } from './member/MemberDashboard';
import { AdminDashboard } from './admin/AdminDashboard';
import { PlatformAdminDashboard } from './superadmin/PlatformAdminDashboard';
import { CircleDetailsView } from './member/CircleDetailsView';
import { SecurityRuleTester } from './testing/SecurityRuleTester';
import { AuthModal } from './public/AuthModal';
import { 
  Circle, 
  Membership, 
  Contribution, 
  Payout, 
  AppNotification, 
  AuditLog, 
  SupportTicket, 
  UserProfile, 
  Message 
} from '../types';
import { 
  SAMPLE_CIRCLES, 
  SAMPLE_MEMBERSHIPS, 
  SAMPLE_CONTRIBUTIONS, 
  SAMPLE_PAYOUTS, 
  SAMPLE_NOTIFICATIONS, 
  SAMPLE_AUDIT_LOGS, 
  SAMPLE_SUPPORT_TICKETS, 
  SAMPLE_USERS 
} from '../lib/sampleData';
import { DEFAULT_VAULT_DOCUMENTS } from './trust/DocumentVault';

export default function Dashboard() {
  const navigate = useNavigate();
  const { activeRole } = useAuth();
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  
  const [circles, setCircles] = useState<Circle[]>(SAMPLE_CIRCLES);
  const [memberships] = useState<Membership[]>(SAMPLE_MEMBERSHIPS);
  const [contributions] = useState<Contribution[]>(SAMPLE_CONTRIBUTIONS);
  const [payouts] = useState<Payout[]>(SAMPLE_PAYOUTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SAMPLE_NOTIFICATIONS);
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      messageId: 'msg_1',
      circleId: 'circle_brixton_01',
      senderId: 'user_admin_1',
      senderName: 'Aisha Okonkwo',
      content: 'Welcome to the August rotation period everyone! Please ensure payments are logged by the 1st.',
      type: 'announcement',
      createdAt: '2026-07-20T10:00:00Z'
    }
  ]);

  const activeTab = (activeRole === 'Circle Administrator' || activeRole === 'circle_admin') ? 'admin_dashboard' 
    : (activeRole === 'Platform Administrator' || activeRole === 'superadmin') ? 'platform_dashboard' 
    : 'member_dashboard';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      <Navbar
        activeTab={selectedCircle ? 'circle_details' : activeTab}
        setActiveTab={(tab) => {
          if (tab === 'home') navigate('/');
          else if (tab === 'community' || tab === 'explore_circles') navigate('/community');
        }}
        openAuthModal={(mode) => setAuthModalMode(mode)}
        notifications={notifications}
        onMarkRead={(id) => setNotifications(prev => prev.map(n => n.notificationId === id ? { ...n, read: true } : n))}
        onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 w-full">
        {selectedCircle ? (
          <CircleDetailsView
            circle={selectedCircle}
            memberships={memberships}
            contributions={contributions}
            messages={messages}
            onSendMessage={(msg) => setMessages(prev => [...prev, msg])}
            onRequestLeave={() => setSelectedCircle(null)}
            onBack={() => setSelectedCircle(null)}
          />
        ) : (activeRole === 'Circle Administrator' || activeRole === 'circle_admin') ? (
          <AdminDashboard
            circles={circles}
            memberships={memberships}
            contributions={contributions}
            payouts={payouts}
            onCreateCircle={(newCircle) => setCircles(prev => [newCircle as Circle, ...prev])}
            onApproveMember={() => {}}
            onRemoveMember={() => {}}
            onRecordContribution={() => {}}
            onMarkPayout={() => {}}
            onSendAnnouncement={() => {}}
          />
        ) : (activeRole === 'Platform Administrator' || activeRole === 'superadmin') ? (
          <div className="space-y-8">
            <PlatformAdminDashboard
              users={SAMPLE_USERS}
              circles={circles}
              auditLogs={SAMPLE_AUDIT_LOGS}
              supportTickets={SAMPLE_SUPPORT_TICKETS}
              onUpdateUserRole={() => {}}
              onUpdateTicketStatus={() => {}}
            />
            <SecurityRuleTester />
          </div>
        ) : (
          <MemberDashboard
            circles={circles}
            memberships={memberships}
            contributions={contributions}
            payouts={payouts}
            notifications={notifications}
            vaultDocuments={DEFAULT_VAULT_DOCUMENTS}
            onOpenCircleDetails={(circle) => setSelectedCircle(circle)}
            onJoinRequest={() => {}}
            onRecordPayment={() => {}}
          />
        )}
      </main>

      <Footer setActiveTab={(tab) => {
        if (tab === 'home') navigate('/');
        else if (tab === 'community' || tab === 'explore_circles') navigate('/community');
      }} />

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={() => {}}
        />
      )}
    </div>
  );
}
