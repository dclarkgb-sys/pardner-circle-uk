import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Circle, 
  Membership, 
  Contribution, 
  Payout, 
  AppNotification, 
  DocumentVaultItem, 
  AuditLog, 
  SupportTicket, 
  UserProfile,
  KYCSubmission,
  KYCStatus,
  KYCTier
} from '../types';
import { 
  SAMPLE_CIRCLES, 
  SAMPLE_MEMBERSHIPS, 
  SAMPLE_CONTRIBUTIONS, 
  SAMPLE_PAYOUTS, 
  SAMPLE_NOTIFICATIONS, 
  SAMPLE_AUDIT_LOGS, 
  SAMPLE_SUPPORT_TICKETS,
  SAMPLE_USERS,
  SAMPLE_KYC_SUBMISSIONS
} from '../lib/sampleData';
import { DEFAULT_VAULT_DOCUMENTS } from '../components/trust/DocumentVault';
import { useAuth } from './AuthContext';
import { db, collection, getDocs, setDoc, doc, addDoc } from '../lib/firebase';

interface AppContextType {
  circles: Circle[];
  memberships: Membership[];
  contributions: Contribution[];
  payouts: Payout[];
  notifications: AppNotification[];
  documents: DocumentVaultItem[];
  auditLogs: AuditLog[];
  supportTickets: SupportTicket[];
  users: UserProfile[];
  kycSubmissions: KYCSubmission[];
  
  // Actions
  createCircle: (circleData: Partial<Circle>) => Promise<Circle>;
  joinCircle: (circleId: string, notes?: string) => Promise<void>;
  payContribution: (contributionId: string, method: 'card' | 'bank_transfer', reference?: string) => Promise<Contribution>;
  markPayoutDisbursed: (payoutId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  addDocument: (document: Partial<DocumentVaultItem>) => Promise<DocumentVaultItem>;
  submitSupportTicket: (ticket: Partial<SupportTicket>) => Promise<void>;
  submitKyc: (submission: Partial<KYCSubmission>) => Promise<KYCSubmission>;
  reviewKycSubmission: (id: string, decision: 'verified' | 'rejected', reason?: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userProfile, currentUser } = useAuth();

  // Enriched initial state with health scores and calculation factors
  const enrichedCircles: Circle[] = SAMPLE_CIRCLES.map((circle, idx) => {
    const totalRounds = circle.maximumMembers || 10;
    const completedRounds = idx === 0 ? 8 : idx === 1 ? 4 : 1;
    const score = idx === 0 ? 94 : idx === 1 ? 98 : 88;
    return {
      ...circle,
      circleHealthScore: score,
      healthStatus: score >= 90 ? 'excellent' : 'healthy',
      totalRounds,
      completedRounds,
      currentRound: completedRounds,
      completionPercentage: Math.round((completedRounds / totalRounds) * 100),
      calculationFactors: {
        contributionCompletionPct: 100,
        paymentPunctualityPct: idx === 0 ? 96 : 98,
        participationPct: 92,
        organiserActivityPct: 100,
        memberConfirmationsPct: 95
      }
    };
  });

  const [circles, setCircles] = useState<Circle[]>(enrichedCircles);
  const [memberships, setMemberships] = useState<Membership[]>(SAMPLE_MEMBERSHIPS);
  const [contributions, setContributions] = useState<Contribution[]>(SAMPLE_CONTRIBUTIONS);
  const [payouts, setPayouts] = useState<Payout[]>(SAMPLE_PAYOUTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SAMPLE_NOTIFICATIONS);
  const [documents, setDocuments] = useState<DocumentVaultItem[]>(DEFAULT_VAULT_DOCUMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(SAMPLE_AUDIT_LOGS);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(SAMPLE_SUPPORT_TICKETS);
  const [users, setUsers] = useState<UserProfile[]>(SAMPLE_USERS);
  const [kycSubmissions, setKycSubmissions] = useState<KYCSubmission[]>(SAMPLE_KYC_SUBMISSIONS);

  // Sync with Firestore on mount if collections exist
  useEffect(() => {
    const fetchFirestoreData = async () => {
      try {
        const circlesSnap = await getDocs(collection(db, 'circles'));
        if (!circlesSnap.empty) {
          const loadedCircles: Circle[] = [];
          circlesSnap.forEach(d => {
            loadedCircles.push({ ...(d.data() as Circle), circleId: d.id });
          });
          if (loadedCircles.length > 0) {
            setCircles(prev => {
              const ids = new Set(loadedCircles.map(c => c.circleId));
              return [...loadedCircles, ...prev.filter(c => !ids.has(c.circleId))];
            });
          }
        }
      } catch (err) {
        console.warn('Firestore initial sync non-blocking error:', err);
      }
    };

    fetchFirestoreData();
  }, []);

  const createCircle = async (circleData: Partial<Circle>): Promise<Circle> => {
    const circleId = `circle_${Date.now()}`;
    const newCircle: Circle = {
      circleId,
      circleName: circleData.circleName || 'New Community Circle',
      description: circleData.description || 'Community savings circle',
      category: circleData.category || 'General Savings',
      administratorId: userProfile?.userId || currentUser?.uid || 'user_admin_1',
      administratorName: userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Circle Organiser',
      status: 'active',
      contributionAmount: Number(circleData.contributionAmount) || 100,
      paymentFrequency: circleData.paymentFrequency || 'monthly',
      maximumMembers: Number(circleData.maximumMembers) || 10,
      currentMembers: 1,
      currency: '£',
      startDate: circleData.startDate || new Date().toISOString().slice(0, 10),
      rotationType: circleData.rotationType || 'fixed_order',
      createdAt: new Date().toISOString(),
      circleHealthScore: 100,
      healthStatus: 'excellent',
      totalRounds: Number(circleData.maximumMembers) || 10,
      completedRounds: 0,
      currentRound: 1,
      completionPercentage: 0,
      calculationFactors: {
        contributionCompletionPct: 100,
        paymentPunctualityPct: 100,
        participationPct: 100,
        organiserActivityPct: 100,
        memberConfirmationsPct: 100
      }
    };

    setCircles(prev => [newCircle, ...prev]);

    // Add creator as rotation position 1
    const adminMembership: Membership = {
      membershipId: `mem_${Date.now()}`,
      circleId: newCircle.circleId,
      userId: newCircle.administratorId,
      userName: newCircle.administratorName || 'Organiser',
      joinedDate: new Date().toISOString().slice(0, 10),
      rotationPosition: 1,
      handDate: newCircle.startDate,
      status: 'active'
    };
    setMemberships(prev => [adminMembership, ...prev]);

    // Add notification
    const notif: AppNotification = {
      notificationId: `notif_${Date.now()}`,
      userId: newCircle.administratorId,
      title: 'Circle Created Successfully',
      message: `Your circle "${newCircle.circleName}" has been created. Invite members to fill the remaining ${newCircle.maximumMembers - 1} spots.`,
      type: 'system',
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [notif, ...prev]);

    // Firestore persistence
    try {
      await setDoc(doc(db, 'circles', circleId), newCircle);
    } catch (e) {
      console.warn('Firestore write circle failed, persisted in local state:', e);
    }

    return newCircle;
  };

  const joinCircle = async (circleId: string, notes?: string) => {
    const target = circles.find(c => c.circleId === circleId);
    const userId = userProfile?.userId || currentUser?.uid || 'user_member_1';
    const userName = userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Community Member';

    const newMembership: Membership = {
      membershipId: `mem_${Date.now()}`,
      circleId,
      userId,
      userName,
      userEmail: userProfile?.email || 'member@example.co.uk',
      joinedDate: new Date().toISOString().slice(0, 10),
      rotationPosition: (target?.currentMembers || 1) + 1,
      handDate: 'Scheduled after circle fills',
      status: 'active'
    };

    setMemberships(prev => [...prev, newMembership]);

    // Increment current members
    setCircles(prev => prev.map(c => {
      if (c.circleId === circleId) {
        return { ...c, currentMembers: Math.min(c.maximumMembers, c.currentMembers + 1) };
      }
      return c;
    }));

    // Add notification
    const notif: AppNotification = {
      notificationId: `notif_${Date.now()}`,
      userId,
      title: 'Joined Circle Successfully',
      message: `You are now an active member of ${target?.circleName || 'the circle'}. Position #${newMembership.rotationPosition} assigned.`,
      type: 'welcome',
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const payContribution = async (
    contributionId: string, 
    method: 'card' | 'bank_transfer', 
    reference?: string
  ): Promise<Contribution> => {
    const refCode = reference || `PCUK-REF-${Math.floor(100000 + Math.random() * 900000)}`;
    let updated: Contribution | null = null;

    setContributions(prev => prev.map(c => {
      if (c.contributionId === contributionId || c.status === 'pending' || c.status === 'overdue') {
        if (!updated) {
          updated = {
            ...c,
            status: 'paid',
            paidDate: new Date().toISOString().slice(0, 10),
            paymentReference: refCode,
            notes: `Paid via ${method === 'card' ? 'Debit Card (Stripe)' : 'UK Faster Payments'}`
          };
          return updated;
        }
      }
      return c;
    }));

    const result = updated || {
      contributionId,
      circleId: 'circle_brixton_01',
      memberId: userProfile?.userId || 'user_member_1',
      memberName: userProfile?.firstName || 'Marcus Campbell',
      amount: 50,
      dueDate: new Date().toISOString().slice(0, 10),
      paidDate: new Date().toISOString().slice(0, 10),
      status: 'paid' as const,
      paymentReference: refCode
    };

    // Auto generate receipt document
    const newDoc: DocumentVaultItem = {
      documentId: `doc_rec_${Date.now()}`,
      title: `Contribution Receipt #${refCode}`,
      type: 'payment_receipt',
      circleId: result.circleId,
      circleName: 'Brixton Community Pardner #12',
      userId: result.memberId,
      userName: result.memberName,
      createdDate: new Date().toISOString().slice(0, 10),
      fileSizeBytes: 24500
    };
    setDocuments(prev => [newDoc, ...prev]);

    // Add confirmation notification
    const notif: AppNotification = {
      notificationId: `notif_${Date.now()}`,
      userId: result.memberId,
      title: 'Payment Received',
      message: `Your £${result.amount} contribution was recorded successfully (Ref: ${refCode}). Receipt is ready in Documents.`,
      type: 'received',
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [notif, ...prev]);

    return result;
  };

  const markPayoutDisbursed = async (payoutId: string) => {
    setPayouts(prev => prev.map(p => {
      if (p.payoutId === payoutId) {
        return { ...p, status: 'paid', completedDate: new Date().toISOString().slice(0, 10) };
      }
      return p;
    }));
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications(prev => prev.map(n => n.notificationId === notificationId ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const addDocument = async (docData: Partial<DocumentVaultItem>): Promise<DocumentVaultItem> => {
    const docId = `doc_${Date.now()}`;
    const newDoc: DocumentVaultItem = {
      documentId: docId,
      title: docData.title || 'Official Community Document',
      type: docData.type || 'circle_agreement',
      circleId: docData.circleId,
      circleName: docData.circleName,
      userId: userProfile?.userId || 'user_member_1',
      userName: userProfile?.firstName || 'Marcus Campbell',
      createdDate: new Date().toISOString().slice(0, 10),
      fileSizeBytes: docData.fileSizeBytes || 32000
    };
    setDocuments(prev => [newDoc, ...prev]);
    return newDoc;
  };

  const submitSupportTicket = async (ticketData: Partial<SupportTicket>) => {
    const ticketId = `ticket_${Date.now()}`;
    const newTicket: SupportTicket = {
      ticketId,
      userId: userProfile?.userId || 'user_member_1',
      userName: `${userProfile?.firstName || 'Marcus'} ${userProfile?.lastName || 'Campbell'}`.trim(),
      userEmail: userProfile?.email || 'member@example.co.uk',
      subject: ticketData.subject || 'Support Enquiry',
      category: ticketData.category || 'general',
      message: ticketData.message || '',
      status: 'open',
      createdAt: new Date().toISOString()
    };
    setSupportTickets(prev => [newTicket, ...prev]);
    try {
      await addDoc(collection(db, 'supportTickets'), newTicket);
    } catch (e) {
      console.warn('Firestore ticket add:', e);
    }
  };

  const submitKyc = async (submissionData: Partial<KYCSubmission>): Promise<KYCSubmission> => {
    const subId = `kyc_sub_${Date.now()}`;
    const targetUserId = userProfile?.userId || currentUser?.uid || 'user_member_1';
    const targetUserName = userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Member';
    const targetUserEmail = userProfile?.email || currentUser?.email || 'member@example.co.uk';

    const newSub: KYCSubmission = {
      id: subId,
      userId: targetUserId,
      userName: targetUserName,
      userEmail: targetUserEmail,
      status: 'in_review',
      tier: submissionData.tier || 'tier2_verified',
      idType: submissionData.idType || 'passport',
      idNumberMasked: submissionData.idNumberMasked || '••••••••',
      idExpiryDate: submissionData.idExpiryDate,
      proofOfAddressType: submissionData.proofOfAddressType || 'council_tax',
      addressLine1: submissionData.addressLine1 || userProfile?.address || '14 High Street',
      city: submissionData.city || 'London',
      postcode: submissionData.postcode || userProfile?.postcode || 'SW2 1RD',
      bankAccountName: submissionData.bankAccountName || targetUserName,
      sortCode: submissionData.sortCode || '20-00-00',
      accountNumberMasked: submissionData.accountNumberMasked || '••••1234',
      charterSigned: true,
      charterSignedAt: new Date().toISOString(),
      submittedAt: new Date().toISOString(),
      documents: submissionData.documents || [
        {
          id: `doc_${Date.now()}_1`,
          name: `${submissionData.idType || 'ID_Document'}_Submission.pdf`,
          category: 'identity_doc',
          documentType: (submissionData.idType as any) || 'passport',
          fileSize: '2.3 MB',
          uploadedAt: new Date().toISOString(),
          status: 'pending'
        },
        {
          id: `doc_${Date.now()}_2`,
          name: `${submissionData.proofOfAddressType || 'Proof_of_Address'}_Submission.pdf`,
          category: 'proof_of_address',
          documentType: (submissionData.proofOfAddressType as any) || 'council_tax',
          fileSize: '1.4 MB',
          uploadedAt: new Date().toISOString(),
          status: 'pending'
        }
      ]
    };

    setKycSubmissions(prev => [newSub, ...prev.filter(s => s.userId !== targetUserId)]);

    // Update user profile local and users collection
    setUsers(prev => prev.map(u => {
      if (u.userId === targetUserId) {
        return {
          ...u,
          kycStatus: 'in_review',
          kycTier: newSub.tier,
          ukResidencyConfirmed: true
        };
      }
      return u;
    }));

    // Add audit log
    const auditLog: AuditLog = {
      logId: `log_${Date.now()}`,
      actorId: targetUserId,
      actorName: targetUserName,
      action: 'KYC_SUBMISSION',
      targetResource: `KYC Submission #${subId}`,
      details: `Submitted UK identity verification and community charter agreement for tier ${newSub.tier}.`,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [auditLog, ...prev]);

    // Send notification
    const notif: AppNotification = {
      notificationId: `notif_${Date.now()}`,
      userId: targetUserId,
      title: 'KYC Verification Submitted',
      message: 'Your UK identity verification is now in review with the Pardner compliance desk. Verification typically completes within 24 hours.',
      type: 'system',
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [notif, ...prev]);

    try {
      await setDoc(doc(db, 'kycSubmissions', subId), newSub);
    } catch (e) {
      console.warn('Firestore KYC submission non-blocking:', e);
    }

    return newSub;
  };

  const reviewKycSubmission = async (id: string, decision: 'verified' | 'rejected', reason?: string) => {
    setKycSubmissions(prev => prev.map(sub => {
      if (sub.id === id) {
        const updated: KYCSubmission = {
          ...sub,
          status: decision,
          reviewedAt: new Date().toISOString(),
          reviewedBy: userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Platform Administrator',
          rejectionReason: decision === 'rejected' ? (reason || 'Document unreadable or invalid') : undefined,
          documents: sub.documents?.map(d => ({ ...d, status: decision === 'verified' ? 'verified' : 'flagged' }))
        };

        // Also update users state
        setUsers(uPrev => uPrev.map(u => {
          if (u.userId === sub.userId) {
            return {
              ...u,
              kycStatus: decision,
              kycVerifiedAt: decision === 'verified' ? new Date().toISOString() : undefined,
              ukResidencyConfirmed: decision === 'verified',
              bankDetailsConfirmed: decision === 'verified'
            };
          }
          return u;
        }));

        return updated;
      }
      return sub;
    }));

    // Add audit log
    const auditLog: AuditLog = {
      logId: `log_${Date.now()}`,
      actorId: userProfile?.userId || 'user_platform_admin',
      actorName: userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Platform Administrator',
      action: decision === 'verified' ? 'KYC_APPROVED' : 'KYC_REJECTED',
      targetResource: `KYC Submission #${id}`,
      details: decision === 'verified' ? `Approved KYC verification for submission #${id}` : `Rejected KYC verification: ${reason || 'Invalid documents'}`,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [auditLog, ...prev]);
  };

  return (
    <AppContext.Provider
      value={{
        circles,
        memberships,
        contributions,
        payouts,
        notifications,
        documents,
        auditLogs,
        supportTickets,
        users,
        kycSubmissions,
        createCircle,
        joinCircle,
        payContribution,
        markPayoutDisbursed,
        markNotificationRead,
        markAllNotificationsRead,
        addDocument,
        submitSupportTicket,
        submitKyc,
        reviewKycSubmission
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
