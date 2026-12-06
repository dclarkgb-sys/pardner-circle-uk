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

export default function Dashboard() {
  const navigate = useNavigate();
  const { activeRole, userProfile } = useAuth();
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  
  const [circles, setCircles] = useState<Circle[]>([]);
  const [memberships] = useState<Membership[]>([]);
  const [contributions] = useState<Contribution[]>([]);
  const [payouts] = useState<Payout[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [auditLogs] = useState<AuditLog[]>([]);
  const [supportTickets] = useState<SupportTicket[]>([]);
  const [users] = useState<UserProfile[]>(() => (userProfile ? [userProfile] : []));
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);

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
            onSendMessage={(circleId, content) => setMessages(prev => [...prev, {
              messageId: `msg_${Date.now()}`,
              circleId,
              senderId: userProfile?.userId || '',
              senderName: userProfile ? `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || 'Member' : 'Member',
              content,
              type: 'chat',
              createdAt: new Date().toISOString(),
            }])}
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
              users={users}
              circles={circles}
              auditLogs={auditLogs}
              supportTickets={supportTickets}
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
            vaultDocuments={[]}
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
