import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { 
  Circle, 
  Membership, 
  Contribution, 
  Payout, 
  AppNotification, 
  AuditLog, 
  SupportTicket, 
  Message,
  UserProfile 
} from './types';
import { 
  SAMPLE_CIRCLES, 
  SAMPLE_MEMBERSHIPS, 
  SAMPLE_CONTRIBUTIONS, 
  SAMPLE_PAYOUTS, 
  SAMPLE_NOTIFICATIONS, 
  SAMPLE_AUDIT_LOGS, 
  SAMPLE_SUPPORT_TICKETS,
  SAMPLE_USERS 
} from './lib/sampleData';

import { 
  sendAnnouncementEmailNotification, 
  sendRoleChangeEmailNotification,
  sendReceiptEmailNotification 
} from './services/emailNotificationService';

import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Hero } from './components/public/Hero';
import { HowItWorks } from './components/public/HowItWorks';
import { Benefits } from './components/public/Benefits';
import { Testimonials } from './components/public/Testimonials';
import { FAQ } from './components/public/FAQ';
import { Pricing } from './components/public/Pricing';
import { Contact } from './components/public/Contact';
import { About } from './components/public/About';
import { CommunityValues } from './components/public/CommunityValues';
import { TrustAndTransparencyPage } from './components/public/TrustAndTransparencyPage';
import { CircleExplorer } from './components/public/CircleExplorer';
import { SmartMatchingTool } from './components/circles/SmartMatchingTool';
import { AuthModal } from './components/public/AuthModal';

import { MemberDashboard } from './components/member/MemberDashboard';
import { CircleDetailsView } from './components/member/CircleDetailsView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { PlatformAdminDashboard } from './components/superadmin/PlatformAdminDashboard';
import { SecurityRuleTester } from './components/testing/SecurityRuleTester';
import { DEFAULT_VAULT_DOCUMENTS } from './components/trust/DocumentVault';
import { generateAndSaveContributionReceipt } from './lib/pdfReceiptService';
import { DocumentVaultItem } from './types';
import { MembershipPaywallModal } from './components/membership/MembershipPaywallModal';
import { MembershipUpgradeModal } from './components/membership/MembershipUpgradeModal';
import { FreeVsMembershipSection } from './components/membership/FreeVsMembershipSection';

function MainContent() {
  const { activeRole, userProfile, currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTabState] = useState<string>(() => {
    if (window.location.pathname === '/dashboard') {
      return (activeRole === 'Circle Administrator' || activeRole === 'circle_admin') ? 'admin_dashboard' 
        : (activeRole === 'Platform Administrator' || activeRole === 'superadmin') ? 'platform_dashboard' 
        : 'member_dashboard';
    }
    return 'home';
  });

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    if (tab === 'home' && location.pathname !== '/') {
      navigate('/');
    } else if (tab.includes('dashboard') && location.pathname !== '/dashboard') {
      navigate('/dashboard');
    }
  };

  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);

  // Membership & Paywall State
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [nextBillingDate, setNextBillingDate] = useState<string>('3rd September 2026');
  const [paywallModalOpen, setPaywallModalOpen] = useState<boolean>(false);
  const [paywallReason, setPaywallReason] = useState<{ title: string; desc: string }>({
    title: 'Membership Required',
    desc: 'Activate membership (£4.99/month) to unlock unlimited circles and advanced features.'
  });
  const [upgradeModalOpen, setUpgradeModalOpen] = useState<boolean>(false);

  // Application Collections State
  const [circles, setCircles] = useState<Circle[]>(SAMPLE_CIRCLES);
  const [memberships, setMemberships] = useState<Membership[]>(SAMPLE_MEMBERSHIPS);
  const [contributions, setContributions] = useState<Contribution[]>(SAMPLE_CONTRIBUTIONS);
  const [payouts, setPayouts] = useState<Payout[]>(SAMPLE_PAYOUTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SAMPLE_NOTIFICATIONS);
  const [vaultDocuments, setVaultDocuments] = useState<DocumentVaultItem[]>(DEFAULT_VAULT_DOCUMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(SAMPLE_AUDIT_LOGS);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(SAMPLE_SUPPORT_TICKETS);
  const [users, setUsers] = useState<UserProfile[]>(SAMPLE_USERS);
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
    },
    {
      messageId: 'msg_2',
      circleId: 'circle_brixton_01',
      senderId: 'user_member_trevor',
      senderName: 'Trevor Bailey',
      content: 'Thanks Aisha! Sent my contribution via direct bank transfer.',
      type: 'chat',
      createdAt: '2026-07-21T14:20:00Z'
    }
  ]);

  // Handle role navigation switches
  useEffect(() => {
    if (activeRole === 'Member' && activeTab === 'home') {
      setActiveTab('member_dashboard');
    } else if ((activeRole === 'Circle Administrator' || activeRole === 'circle_admin') && activeTab === 'home') {
      setActiveTab('admin_dashboard');
    } else if ((activeRole === 'Platform Administrator' || activeRole === 'superadmin') && activeTab === 'home') {
      setActiveTab('platform_dashboard');
    }
  }, [activeRole]);

  // Handlers
  const handleMarkNotifRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.notificationId === id ? { ...n, read: true } : n));
  };

  const handleMarkAllNotifsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleCreateCircle = (newCircle: Partial<Circle>) => {
    // Free Tier Limit Check: User can create 1 free circle
    const myCreatedCirclesCount = circles.filter(c => c.administratorId === (userProfile?.userId || currentUser?.uid)).length;
    if (!isSubscribed && myCreatedCirclesCount >= 1) {
      setPaywallReason({
        title: "Membership Required",
        desc: "You've reached your free circle limit. Activate membership (£4.99/month) to create unlimited circles."
      });
      setPaywallModalOpen(true);
      return;
    }

    const created = newCircle as Circle;
    setCircles(prev => [created, ...prev]);
    
    // Add admin membership
    const adminMembership: Membership = {
      membershipId: `mem_${Date.now()}`,
      circleId: created.circleId,
      userId: created.administratorId,
      userName: created.administratorName || 'Organiser',
      joinedDate: new Date().toISOString().slice(0, 10),
      rotationPosition: 1,
      handDate: created.startDate,
      status: 'active'
    };
    setMemberships(prev => [adminMembership, ...prev]);

    // Audit log
    const log: AuditLog = {
      logId: `log_${Date.now()}`,
      actorId: created.administratorId,
      actorName: created.administratorName || 'Organiser',
      action: 'CREATE_CIRCLE',
      targetResource: created.circleName,
      details: `Created new savings circle with £${created.contributionAmount} ${created.paymentFrequency} frequency.`,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  const handleJoinRequest = (circleId: string) => {
    // Free Tier Limit Check: User can join 1 free circle
    const currentUid = userProfile?.userId || currentUser?.uid || '';
    const myJoinedCount = memberships.filter(m => m.userId === currentUid).length;
    if (!isSubscribed && myJoinedCount >= 1) {
      setPaywallReason({
        title: "Membership Required",
        desc: "Join unlimited circles with membership (£4.99/month)."
      });
      setPaywallModalOpen(true);
      return;
    }

    const target = circles.find(c => c.circleId === circleId);
    const newMem: Membership = {
      membershipId: `mem_${Date.now()}`,
      circleId,
      userId: currentUid,
      userName: `${userProfile?.firstName || ''} ${userProfile?.lastName || ''}`.trim() || userProfile?.displayName || 'Member',
      userEmail: userProfile?.email || currentUser?.email || '',
      joinedDate: new Date().toISOString().slice(0, 10),
      rotationPosition: (target?.currentMembers || 1) + 1,
      handDate: 'TBD',
      status: 'pending_approval'
    };
    setMemberships(prev => [...prev, newMem]);

    // Add notification
    const notif: AppNotification = {
      notificationId: `notif_${Date.now()}`,
      userId: currentUid,
      title: 'Join Request Submitted',
      message: `Your request to join ${target?.circleName || 'the circle'} is pending organiser approval.`,
      type: 'reminder',
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const handleApproveMember = (circleId: string, userId: string) => {
    setMemberships(prev => prev.map(m => {
      if (m.circleId === circleId && m.userId === userId) {
        return { ...m, status: 'active' };
      }
      return m;
    }));

    setCircles(prev => prev.map(c => {
      if (c.circleId === circleId) {
        return { ...c, currentMembers: c.currentMembers + 1 };
      }
      return c;
    }));
  };

  const handleRemoveMember = (circleId: string, userId: string) => {
    setMemberships(prev => prev.filter(m => !(m.circleId === circleId && m.userId === userId)));
  };

  const handleRecordContribution = async (contributionId: string, amount: number, reference: string) => {
    let updatedContrib: Contribution | null = null;

    setContributions(prev => prev.map(c => {
      if (c.contributionId === contributionId) {
        updatedContrib = {
          ...c,
          status: 'paid',
          paidDate: new Date().toISOString().slice(0, 10),
          paymentReference: reference || 'BANK-REF-DIRECT'
        };
        return updatedContrib;
      }
      return c;
    }));

    if (updatedContrib) {
      const contrib = updatedContrib as Contribution;
      const targetCircle = circles.find(cir => cir.circleId === contrib.circleId);

      try {
        const currentUid = userProfile?.userId || currentUser?.uid || '';
        const memberDisplayName = userProfile ? `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() : 'Member';
        const newVaultDoc = await generateAndSaveContributionReceipt({
          contribution: contrib,
          circle: targetCircle,
          user: userProfile || { userId: contrib.memberId || currentUid, firstName: memberDisplayName, lastName: '' }
        });

        setVaultDocuments(prev => [newVaultDoc, ...prev]);

        const notif: AppNotification = {
          notificationId: `notif_rec_${Date.now()}`,
          userId: contrib.memberId || currentUid,
          title: 'PDF Receipt Generated & Saved',
          message: `Official receipt for £${contrib.amount} contribution was automatically created and saved to your DocumentVault in Firebase Storage.`,
          type: 'received',
          read: false,
          createdAt: new Date().toISOString()
        };
        setNotifications(prev => [notif, ...prev]);

        // Dispatch transactional receipt email using official sender: admin@pardnercircleuk.com
        const recipientEmail = userProfile?.email || currentUser?.email;
        if (recipientEmail) {
          sendReceiptEmailNotification({
            recipientEmail,
            recipientName: memberDisplayName,
            circleName: targetCircle?.circleName || 'Pardner Circle UK',
            amount: contrib.amount,
            paymentReference: contrib.paymentReference || `REC-${contrib.contributionId.toUpperCase()}`,
            paidDate: contrib.paidDate || new Date().toISOString().slice(0, 10),
            receiptNumber: newVaultDoc.documentId,
          }).catch(emailErr => {
            console.warn('Optional receipt email dispatch deferred:', emailErr);
          });
        }
      } catch (err) {
        console.error('Error generating PDF receipt for vault:', err);
      }
    }
  };

  const handleMarkPayout = (payoutId: string) => {
    setPayouts(prev => prev.map(p => {
      if (p.payoutId === payoutId) {
        return {
          ...p,
          status: 'paid',
          completedDate: new Date().toISOString().slice(0, 10)
        };
      }
      return p;
    }));
  };

  const handleSendMessage = (circleId: string, content: string) => {
    const currentUid = userProfile?.userId || currentUser?.uid || '';
    const memberDisplayName = userProfile ? `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() : (userProfile?.displayName || 'Member');
    const msg: Message = {
      messageId: `msg_${Date.now()}`,
      circleId,
      senderId: currentUid,
      senderName: memberDisplayName,
      content,
      type: 'chat',
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, msg]);
  };

  const handleSendAnnouncement = async (circleId: string, title: string, message: string) => {
    const msg: Message = {
      messageId: `msg_${Date.now()}`,
      circleId,
      senderId: userProfile?.userId || 'user_admin_1',
      senderName: `${userProfile?.firstName || 'Aisha'} ${userProfile?.lastName || 'Okonkwo'}`,
      content: `[ANNOUNCEMENT: ${title}] ${message}`,
      type: 'announcement',
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, msg]);

    // Dispatch email notifications to circle members
    const circleMembers = memberships.filter(m => m.circleId === circleId);
    const recipients = circleMembers.map(m => ({
      userId: m.userId,
      email: m.userEmail || `${m.userId}@example.co.uk`,
      name: m.userName,
    }));

    try {
      await sendAnnouncementEmailNotification({
        circleId,
        title,
        content: message,
        authorName: userProfile ? `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || userProfile.displayName || 'Circle Organiser' : 'Circle Organiser',
        recipients,
      });
    } catch (err) {
      console.error('Failed to dispatch announcement emails:', err);
    }
  };

  const handleUpdateUserRole = async (userId: string, role: UserProfile['role']) => {
    const targetUser = users.find(u => u.userId === userId);
    setUsers(prev => prev.map(u => u.userId === userId ? { ...u, role } : u));

    if (targetUser) {
      try {
        await sendRoleChangeEmailNotification({
          userId,
          userEmail: targetUser.email,
          userName: `${targetUser.firstName} ${targetUser.lastName}`,
          circleId: 'global',
          newRole: role,
        });
      } catch (err) {
        console.error('Failed to dispatch role change email:', err);
      }
    }
  };

  const handleUpdateTicketStatus = (ticketId: string, status: SupportTicket['status']) => {
    setSupportTickets(prev => prev.map(t => t.ticketId === ticketId ? { ...t, status } : t));
  };

  const handleReservePlace = (circle: Circle) => {
    setCircles(prev => prev.map(c => {
      if (c.circleId === circle.circleId) {
        return { ...c, waitingListCount: (c.waitingListCount || 0) + 1 };
      }
      return c;
    }));

    const currentUid = userProfile?.userId || currentUser?.uid || '';
    const notif: AppNotification = {
      notificationId: `notif_wl_${Date.now()}`,
      userId: currentUid,
      title: 'Waiting List Spot Reserved',
      message: `You are #${(circle.waitingListCount || 0) + 1} on the waiting list for ${circle.circleName}. We will notify you when ${circle.nextCircleName || 'the next circle'} launches!`,
      type: 'reminder',
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [notif, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      
      {/* Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openAuthModal={(mode) => setAuthModalMode(mode)}
        notifications={notifications}
        onMarkRead={handleMarkNotifRead}
        onMarkAllRead={handleMarkAllNotifsRead}
      />

      {/* Main Body Routing */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            <Hero
              onRegisterClick={() => setAuthModalMode('register')}
              onExploreClick={() => setActiveTab('explore_circles')}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
              <FreeVsMembershipSection
                onRegisterClick={() => setAuthModalMode('register')}
                onUpgradeClick={() => setUpgradeModalOpen(true)}
              />
              <SmartMatchingTool
                circles={circles}
                onSelectCircle={(circle) => {
                  handleJoinRequest(circle.circleId);
                }}
                onReservePlace={handleReservePlace}
              />
            </div>
            <HowItWorks onRegisterClick={() => setAuthModalMode('register')} />
            <CommunityValues />
            <Benefits />
            <Testimonials />
            <FAQ />
          </>
        )}

        {activeTab === 'explore_circles' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-8">
            <SmartMatchingTool
              circles={circles}
              onSelectCircle={(circle) => handleJoinRequest(circle.circleId)}
              onReservePlace={handleReservePlace}
            />
            <CircleExplorer
              circles={circles}
              onJoinRequest={handleJoinRequest}
              onReservePlace={handleReservePlace}
            />
          </div>
        )}

        {activeTab === 'trust_transparency' && (
          <TrustAndTransparencyPage />
        )}

        {activeTab === 'how_it_works' && (
          <HowItWorks onRegisterClick={() => setAuthModalMode('register')} />
        )}

        {activeTab === 'about' && (
          <>
            <About />
            <CommunityValues />
          </>
        )}

        {activeTab === 'faqs' && <FAQ />}

        {activeTab === 'pricing' && (
          <Pricing
            onRegisterClick={() => setAuthModalMode('register')}
            onUpgradeClick={() => setUpgradeModalOpen(true)}
          />
        )}

        {activeTab === 'contact' && <Contact />}

        {/* Member Dashboard */}
        {activeTab === 'member_dashboard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <MemberDashboard
              circles={circles}
              memberships={memberships}
              contributions={contributions}
              payouts={payouts}
              notifications={notifications}
              vaultDocuments={vaultDocuments}
              isSubscribed={isSubscribed}
              nextBillingDate={nextBillingDate}
              onUpgradeClick={() => setUpgradeModalOpen(true)}
              onManageBillingClick={() => setUpgradeModalOpen(true)}
              onLockFeatureClick={(title, desc) => {
                setPaywallReason({ title, desc });
                setPaywallModalOpen(true);
              }}
              onOpenCircleDetails={(circle) => {
                setSelectedCircle(circle);
                setActiveTab('circle_details');
              }}
              onJoinRequest={handleJoinRequest}
              onRecordPayment={handleRecordContribution}
            />
          </div>
        )}

        {/* Circle Details View */}
        {activeTab === 'circle_details' && selectedCircle && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
            <CircleDetailsView
              circle={selectedCircle}
              memberships={memberships}
              contributions={contributions}
              messages={messages}
              onSendMessage={handleSendMessage}
              onRequestLeave={(circleId) => {
                // handle leave request
              }}
              onBack={() => setActiveTab('member_dashboard')}
            />
          </div>
        )}

        {/* Circle Admin Dashboard */}
        {activeTab === 'admin_dashboard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <AdminDashboard
              circles={circles}
              memberships={memberships}
              contributions={contributions}
              payouts={payouts}
              onCreateCircle={handleCreateCircle}
              onApproveMember={handleApproveMember}
              onRemoveMember={handleRemoveMember}
              onRecordContribution={handleRecordContribution}
              onMarkPayout={handleMarkPayout}
              onSendAnnouncement={handleSendAnnouncement}
              isSubscribed={isSubscribed}
              nextBillingDate={nextBillingDate}
              onUpgradeClick={() => setUpgradeModalOpen(true)}
              onManageBillingClick={() => setUpgradeModalOpen(true)}
              onLockFeatureClick={(title, desc) => {
                setPaywallReason({ title, desc });
                setPaywallModalOpen(true);
              }}
            />
          </div>
        )}

        {/* Super Admin Dashboard */}
        {activeTab === 'platform_dashboard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
            <PlatformAdminDashboard
              users={users}
              circles={circles}
              auditLogs={auditLogs}
              supportTickets={supportTickets}
              onUpdateUserRole={handleUpdateUserRole}
              onUpdateTicketStatus={handleUpdateTicketStatus}
            />
            <SecurityRuleTester />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />

      {/* Auth Modal */}
      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={() => {
            if (activeRole === 'Circle Administrator' || activeRole === 'circle_admin') setActiveTab('admin_dashboard');
            else if (activeRole === 'Platform Administrator' || activeRole === 'superadmin') setActiveTab('platform_dashboard');
            else setActiveTab('member_dashboard');
          }}
        />
      )}

      {/* Membership Paywall Modal */}
      <MembershipPaywallModal
        isOpen={paywallModalOpen}
        onClose={() => setPaywallModalOpen(false)}
        onUpgradeClick={() => {
          setPaywallModalOpen(false);
          setUpgradeModalOpen(true);
        }}
        reasonTitle={paywallReason.title}
        reasonDescription={paywallReason.desc}
      />

      {/* Membership Upgrade Modal */}
      <MembershipUpgradeModal
        isOpen={upgradeModalOpen}
        userEmail={userProfile?.email}
        userId={userProfile?.userId}
        onClose={() => setUpgradeModalOpen(false)}
        onSuccess={() => {
          setIsSubscribed(true);
          const notif: AppNotification = {
            notificationId: `notif_upg_${Date.now()}`,
            userId: userProfile?.userId || currentUser?.uid || '',
            title: 'Membership Activated (£4.99/month)',
            message: 'You now have unlimited circles, admin dashboards, rotation schedule editors, digital receipts, and compliance logs unlocked.',
            type: 'received',
            read: false,
            createdAt: new Date().toISOString()
          };
          setNotifications(prev => [notif, ...prev]);
        }}
      />

    </div>
  );
}

export default function App() {
  return <MainContent />;
}
