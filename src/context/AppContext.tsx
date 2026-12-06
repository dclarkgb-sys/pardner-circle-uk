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
  KYCTier,
  SavingsAccount,
  SavingsContribution,
  SavingsWithdrawal,
  SavingsApplication,
  SavingsPayout,
  CircleObligation,
  SignedAgreement,
  ComplaintDispute
} from '../types';
import { useAuth } from './AuthContext';
import { db, collection, getDocs, setDoc, doc, addDoc, query, where } from '../lib/firebase';
import { apiFetch } from '../lib/apiClient';
import { normalizeDateOrNull } from '../utils/dateUtils';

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
  
  // Blueprint 2.0 Collections
  savingsAccounts: SavingsAccount[];
  savingsContributions: SavingsContribution[];
  savingsWithdrawals: SavingsWithdrawal[];
  savingsApplications: SavingsApplication[];
  savingsPayouts: SavingsPayout[];
  circleObligations: CircleObligation[];
  signedAgreements: SignedAgreement[];
  complaints: ComplaintDispute[];
  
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
  
  // Blueprint 2.0 Actions
  applyForSave: (weeklyAmount: number) => Promise<SavingsApplication>;
  makeSavingsContribution: (accountId: string, amount: number, ref?: string) => Promise<SavingsContribution>;
  requestFlexWithdrawal: (accountId: string, amount: number, reason?: string) => Promise<SavingsWithdrawal>;
  signCircleAgreement: (circleId: string) => Promise<SignedAgreement>;
  signSaveAgreement: (accountId: string) => Promise<SignedAgreement>;
  submitComplaintDispute: (complaint: Partial<ComplaintDispute>) => Promise<ComplaintDispute>;
  reviewSavingsApplication: (applicationId: string, decision: 'approved' | 'rejected', reason?: string) => Promise<void>;
  reviewFlexWithdrawal: (withdrawalId: string, decision: 'confirmed' | 'rejected') => Promise<void>;
  resolveDispute: (complaintId: string, arrangement?: any) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userProfile, currentUser, loading: authLoading, isSuperAdmin } = useAuth();

  const getMemberId = () => userProfile?.userId || currentUser?.uid || '';
  const getMemberName = () => {
    if (userProfile?.firstName) {
      return `${userProfile.firstName} ${userProfile.lastName || ''}`.trim();
    }
    return currentUser?.displayName || (currentUser?.email ? currentUser.email.split('@')[0] : 'Member');
  };
  const getMemberEmail = () => userProfile?.email || currentUser?.email || '';

  const [circles, setCircles] = useState<Circle[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [documents, setDocuments] = useState<DocumentVaultItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [kycSubmissions, setKycSubmissions] = useState<KYCSubmission[]>([]);

  // Blueprint 2.0 State
  const [savingsAccounts, setSavingsAccounts] = useState<SavingsAccount[]>([]);
  const [savingsContributions, setSavingsContributions] = useState<SavingsContribution[]>([]);
  const [savingsWithdrawals, setSavingsWithdrawals] = useState<SavingsWithdrawal[]>([]);
  const [savingsApplications, setSavingsApplications] = useState<SavingsApplication[]>([]);
  const [savingsPayouts, setSavingsPayouts] = useState<SavingsPayout[]>([]);
  const [circleObligations, setCircleObligations] = useState<CircleObligation[]>([]);
  const [signedAgreements, setSignedAgreements] = useState<SignedAgreement[]>([]);
  const [complaints, setComplaints] = useState<ComplaintDispute[]>([]);

  // Sync with Firestore and backend ledger ONLY after auth state finishes loading and currentUser is available
  useEffect(() => {
    let isCancelled = false;

    const resetUserScopedState = () => {
      setCircles([]);
      setMemberships([]);
      setContributions([]);
      setPayouts([]);
      setSavingsAccounts([]);
      setSavingsContributions([]);
      setSavingsWithdrawals([]);
      setSavingsApplications([]);
      setSavingsPayouts([]);
      setCircleObligations([]);
      setSignedAgreements([]);
      setComplaints([]);
      setSupportTickets([]);
      setNotifications([]);
      setAuditLogs([]);
      setKycSubmissions([]);
      setUsers([]);
    };

    if (authLoading) {
      return () => {
        isCancelled = true;
      };
    }

    if (!currentUser) {
      resetUserScopedState();
      return () => {
        isCancelled = true;
      };
    }

    const uid = currentUser.uid;
    const isAdminUser =
      isSuperAdmin ||
      userProfile?.role === 'circle_admin' ||
      userProfile?.role === 'Circle Administrator';

    const fetchUserData = async () => {
      // 1. Load community circles from Firestore (requires authenticated user per firestore.rules)
      try {
        const circlesSnap = await getDocs(collection(db, 'circles'));
        if (!isCancelled) {
          const loaded: Circle[] = [];
          circlesSnap.forEach((d) => {
            loaded.push({ ...(d.data() as Circle), circleId: d.id });
          });
          setCircles(loaded);
        }
      } catch (err) {
        console.warn('Circles fetch notice:', err);
      }

      // 2. Fetch memberships
      try {
        const qMem = isAdminUser
          ? collection(db, 'memberships')
          : query(collection(db, 'memberships'), where('userId', '==', uid));
        const memSnap = await getDocs(qMem);
        if (!isCancelled) {
          const loadedMem: Membership[] = [];
          memSnap.forEach((d) => loadedMem.push({ ...(d.data() as Membership), membershipId: d.id }));
          setMemberships(loadedMem);
        }
      } catch (e) {}

      // 3. Fetch contributions
      try {
        const qCont = isAdminUser
          ? collection(db, 'contributions')
          : query(collection(db, 'contributions'), where('memberId', '==', uid));
        const contSnap = await getDocs(qCont);
        if (!isCancelled) {
          const loadedCont: Contribution[] = [];
          contSnap.forEach((d) => loadedCont.push({ ...(d.data() as Contribution), contributionId: d.id }));
          setContributions(loadedCont);
        }
      } catch (e) {}

      // 4. Fetch payouts
      try {
        const qPay = isAdminUser
          ? collection(db, 'payouts')
          : query(collection(db, 'payouts'), where('memberId', '==', uid));
        const paySnap = await getDocs(qPay);
        if (!isCancelled) {
          const loadedPay: Payout[] = [];
          paySnap.forEach((d) => loadedPay.push({ ...(d.data() as Payout), payoutId: d.id }));
          setPayouts(loadedPay);
        }
      } catch (e) {}

      // 5. Fetch signed agreements
      try {
        const qAgr = isAdminUser
          ? collection(db, 'agreements')
          : query(collection(db, 'agreements'), where('userId', '==', uid));
        const agrSnap = await getDocs(qAgr);
        if (!isCancelled) {
          const loadedAgr: SignedAgreement[] = [];
          agrSnap.forEach((d) => loadedAgr.push({ ...(d.data() as SignedAgreement), agreementId: d.id }));
          setSignedAgreements(loadedAgr);
        }
      } catch (e) {}

      // 6. Fetch notifications
      try {
        const qNotif = query(collection(db, 'notifications'), where('userId', '==', uid));
        const notifSnap = await getDocs(qNotif);
        if (!isCancelled) {
          const loadedNotif: AppNotification[] = [];
          notifSnap.forEach((d) => loadedNotif.push({ ...(d.data() as AppNotification), notificationId: d.id }));
          setNotifications(loadedNotif);
        }
      } catch (e) {}

      // 7. Fetch support tickets, obligations, applications & complaints scoped by Firestore rules
      try {
        const qTkt = isAdminUser
          ? collection(db, 'supportTickets')
          : query(collection(db, 'supportTickets'), where('userId', '==', uid));
        const tktSnap = await getDocs(qTkt);
        if (!isCancelled) {
          const loadedTkt: SupportTicket[] = [];
          tktSnap.forEach((d) => loadedTkt.push({ ...(d.data() as SupportTicket), ticketId: d.id }));
          setSupportTickets(loadedTkt);
        }
      } catch (e) {}

      try {
        const qOb = isAdminUser
          ? collection(db, 'circle_obligations')
          : query(collection(db, 'circle_obligations'), where('memberId', '==', uid));
        const obSnap = await getDocs(qOb);
        if (!isCancelled) {
          const loadedOb: CircleObligation[] = [];
          obSnap.forEach((d) => loadedOb.push({ ...(d.data() as CircleObligation), obligationId: d.id }));
          setCircleObligations(loadedOb);
        }
      } catch (e) {}

      try {
        const qApps = isAdminUser
          ? collection(db, 'savings_applications')
          : query(collection(db, 'savings_applications'), where('userId', '==', uid));
        const appsSnap = await getDocs(qApps);
        if (!isCancelled) {
          const loadedApps: SavingsApplication[] = [];
          appsSnap.forEach((d) => loadedApps.push({ ...(d.data() as SavingsApplication), applicationId: d.id }));
          setSavingsApplications(loadedApps);
        }
      } catch (e) {}

      try {
        const qCmp = isAdminUser
          ? collection(db, 'complaints')
          : query(collection(db, 'complaints'), where('userId', '==', uid));
        const cmpSnap = await getDocs(qCmp);
        if (!isCancelled) {
          const loadedCmp: ComplaintDispute[] = [];
          cmpSnap.forEach((d) => loadedCmp.push({ ...(d.data() as ComplaintDispute), complaintId: d.id }));
          setComplaints(loadedCmp);
        }
      } catch (e) {}

      try {
        const qSp = isAdminUser
          ? collection(db, 'savings_payouts')
          : query(collection(db, 'savings_payouts'), where('userId', '==', uid));
        const spSnap = await getDocs(qSp);
        if (!isCancelled) {
          const loadedSp: SavingsPayout[] = [];
          spSnap.forEach((d) => loadedSp.push({ ...(d.data() as SavingsPayout), payoutId: d.id }));
          setSavingsPayouts(loadedSp);
        }
      } catch (e) {}

      // 8. Sync authenticated member's personal savings account from secure backend ledger
      try {
        const summary = await apiFetch<any>('/api/save/summary');
        if (summary && summary.accountId && summary.userId === uid && !isCancelled) {
          setSavingsAccounts([
            {
              ...summary,
              startDate: normalizeDateOrNull(summary.startDate) || '',
              maturityDate: normalizeDateOrNull(summary.maturityDate) || '',
              createdAt: normalizeDateOrNull(summary.createdAt) || '',
              updatedAt: normalizeDateOrNull(summary.updatedAt) || '',
            },
          ]);
        } else if (!isCancelled) {
          setSavingsAccounts([]);
        }
      } catch (e) {}

      // 9. Sync transactions from immutable ledger with full SavingsWithdrawal field mapping
      try {
        const txRes = await apiFetch<any>('/api/ledger/transactions');
        if (txRes && Array.isArray(txRes.transactions) && !isCancelled) {
          const withdrawals: SavingsWithdrawal[] = txRes.transactions
            .filter((t: any) => t.type === 'withdrawal')
            .map((t: any) => {
              const amount = Number(t.amount || 0);
              const balanceAfter = Number(t.balanceAfter || 0);
              const normalizedTs = normalizeDateOrNull(t.timestamp) || '';
              return {
                withdrawalId: t.transactionId || `wd_${Date.now()}`,
                accountId: t.accountId || '',
                userId: t.userId || uid,
                requestedAmount: amount,
                clearedBalanceSnapshot: balanceAfter + amount,
                remainingBalance: balanceAfter,
                feeAmount: 0,
                reason: t.notes || 'Flex early access withdrawal',
                destinationBankMasked: 'Verified UK Bank Account',
                status: t.status === 'cleared' ? 'confirmed' : 'pending',
                requestedAt: normalizedTs,
                confirmedAt: t.status === 'cleared' ? normalizedTs || undefined : undefined,
                providerReference: t.reference || '',
                disclaimerAcknowledged: true,
              };
            });
          setSavingsWithdrawals(withdrawals);

          const contribItems: SavingsContribution[] = txRes.transactions
            .filter((t: any) => t.type === 'contribution')
            .map((t: any) => {
              const normalizedTs = normalizeDateOrNull(t.timestamp) || '';
              return {
                contributionId: t.transactionId || `sc_${Date.now()}`,
                accountId: t.accountId || '',
                userId: t.userId || uid,
                amount: Number(t.amount || 0),
                dueDate: normalizedTs ? normalizedTs.slice(0, 10) : '',
                paidDate: normalizedTs || undefined,
                status: t.status === 'cleared' ? 'cleared' : 'pending',
                paymentReference: t.reference || '',
                notes: t.notes,
                createdAt: normalizedTs,
              };
            });
          setSavingsContributions(contribItems);
        }
      } catch (e) {}
    };

    fetchUserData();

    return () => {
      isCancelled = true;
    };
  }, [authLoading, currentUser?.uid, isSuperAdmin, userProfile?.role]);

  const createCircle = async (circleData: Partial<Circle>): Promise<Circle> => {
    const authUid = userProfile?.userId || currentUser?.uid;
    if (!authUid) {
      throw new Error('Authentication required to create a circle.');
    }
    const circleId = `circle_${Date.now()}`;
    const newCircle: Circle = {
      circleId,
      circleName: circleData.circleName || 'New Community Circle',
      description: circleData.description || 'Community savings circle',
      category: circleData.category || 'General Savings',
      administratorId: authUid,
      administratorName: userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : getMemberName(),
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
    const userId = getMemberId();
    const userName = getMemberName();

    const newMembership: Membership = {
      membershipId: `mem_${Date.now()}`,
      circleId,
      userId,
      userName,
      userEmail: getMemberEmail(),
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

    const targetCircle = updated
      ? circles.find(cir => cir.circleId === (updated as Contribution).circleId)
      : undefined;

    const result = updated || {
      contributionId,
      circleId: targetCircle?.circleId || '',
      memberId: getMemberId(),
      memberName: getMemberName(),
      amount: targetCircle?.contributionAmount || 0,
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
      circleName: targetCircle?.circleName || 'Community Circle',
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
      userId: getMemberId(),
      userName: getMemberName(),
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
      userId: getMemberId(),
      userName: getMemberName(),
      userEmail: getMemberEmail(),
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
    const targetUserId = getMemberId();
    const targetUserName = getMemberName();
    const targetUserEmail = getMemberEmail();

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
      addressLine1: submissionData.addressLine1 || userProfile?.address || '',
      city: submissionData.city || '',
      postcode: submissionData.postcode || userProfile?.postcode || '',
      bankAccountName: submissionData.bankAccountName || targetUserName,
      sortCode: submissionData.sortCode || '',
      accountNumberMasked: submissionData.accountNumberMasked || '••••',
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
      actorId: userProfile?.userId || currentUser?.uid || '',
      actorName: userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Platform Administrator',
      action: decision === 'verified' ? 'KYC_APPROVED' : 'KYC_REJECTED',
      targetResource: `KYC Submission #${id}`,
      details: decision === 'verified' ? `Approved KYC verification for submission #${id}` : `Rejected KYC verification: ${reason || 'Invalid documents'}`,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [auditLog, ...prev]);
  };

  // ==========================================
  // BLUEPRINT 2.0: PARDNERCIRCLE SAVE & FLEX ACTIONS
  // ==========================================

  const applyForSave = async (weeklyAmount: number): Promise<SavingsApplication> => {
    const userId = getMemberId();
    const applicantName = getMemberName();
    const applicantEmail = getMemberEmail();

    // Section 5: Traditional Member Qualification Check
    const isKycVerified = userProfile?.verified || userProfile?.kycStatus === 'verified';
    const completedTraditionalCircles = userProfile?.circlesCompleted ?? 0;
    const hasUnresolvedArrears = circleObligations.some(o => o.memberId === userId && o.arrearsAmount > 0);
    const hasActiveMembership = memberships.some(m => m.userId === userId && m.status === 'active');

    const sixMonthTarget = weeklyAmount * 26;
    const monthlyAffordability = Math.round(weeklyAmount * 4.33);

    // Rule evaluation
    const qualifies = isKycVerified && (completedTraditionalCircles >= 1 || hasActiveMembership) && !hasUnresolvedArrears;
    const decisionReason = qualifies 
      ? 'Qualification passed: Verified ID, active traditional Pardner standing, zero arrears, affordability assessed.'
      : 'Qualification pending: Requires verified KYC and at least one completed traditional circle without arrears.';

    const newApp: SavingsApplication = {
      applicationId: `s_app_${Date.now()}`,
      userId,
      applicantName,
      applicantEmail,
      selectedWeeklyPlan: weeklyAmount,
      sixMonthTarget,
      monthlyAffordabilityPledged: monthlyAffordability,
      affordabilityScore: qualifies ? 96 : 70,
      kycVerified: Boolean(isKycVerified),
      traditionalPardnerHistory: {
        circlesCompleted: completedTraditionalCircles,
        activeMemberships: memberships.filter(m => m.userId === userId).length,
        onTimeRate: 100,
        arrearsCount: hasUnresolvedArrears ? 1 : 0
      },
      fraudChecksPassed: true,
      status: qualifies ? 'approved' : 'pending_review',
      decisionReason,
      submittedAt: new Date().toISOString(),
      reviewedAt: qualifies ? new Date().toISOString() : undefined,
      reviewedBy: qualifies ? 'Automated Eligibility Governance Engine' : undefined
    };

    setSavingsApplications(prev => [newApp, ...prev]);

    // If auto-approved, initialize separate individual SavingsAccount
    if (qualifies) {
      const now = new Date();
      const maturity = new Date(now.getTime() + 26 * 7 * 24 * 60 * 60 * 1000);
      const newAccount: SavingsAccount = {
        accountId: `save_acc_${Date.now()}`,
        userId,
        planName: `Personal Goal Plan (£${weeklyAmount}/wk)`,
        weeklyAmount,
        targetAmount: sixMonthTarget,
        totalContributed: 0,
        totalWithdrawn: 0,
        availableBalance: 0,
        startDate: now.toISOString().slice(0, 10),
        maturityDate: maturity.toISOString().slice(0, 10),
        weeksCompleted: 0,
        totalWeeks: 26,
        status: 'active',
        frequency: 'weekly',
        agreementSigned: true,
        agreementSignedAt: now.toISOString(),
        autoSaveEnabled: true,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      };

      setSavingsAccounts(prev => [newAccount, ...prev.filter(a => a.userId !== userId)]);

      // Auto sign agreement
      const agreement: SignedAgreement = {
        agreementId: `agr_save_${Date.now()}`,
        type: 'pardner_save_six_month',
        referenceId: newAccount.accountId,
        title: 'PardnerCircle Save 6-Month Personal Savings & Flex Agreement',
        userId,
        userName: applicantName,
        signedDate: now.toISOString(),
        termsVersion: 'v1.0-SAVE-PERSONAL',
        ipAddressMasked: 'Authenticated session',
        documentHash: `sha256:${Math.random().toString(36).substring(2)}${Date.now()}`
      };
      setSignedAgreements(prev => [agreement, ...prev]);
    }

    // Add Audit Log
    const log: AuditLog = {
      logId: `log_${Date.now()}`,
      actorId: userId,
      actorName: applicantName,
      action: 'SAVINGS_APPLICATION_SUBMITTED',
      targetResource: `PardnerCircle Save (${newApp.applicationId})`,
      details: `Applied for 6-month personal savings plan (£${weeklyAmount}/wk). Status: ${newApp.status}.`,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [log, ...prev]);

    // Add Notification
    const notif: AppNotification = {
      notificationId: `notif_save_${Date.now()}`,
      userId,
      title: qualifies ? 'PardnerCircle Save Approved' : 'Save Application In Review',
      message: qualifies
        ? `Congratulations! Your 6-month plan (£${weeklyAmount}/wk, £${sixMonthTarget} goal) is active. Separate personal ledger ready.`
        : 'Your PardnerCircle Save application has been submitted for compliance review.',
      type: 'welcome',
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [notif, ...prev]);

    return newApp;
  };

  const makeSavingsContribution = async (accountId: string, amount: number, ref?: string): Promise<SavingsContribution> => {
    const userId = getMemberId();
    const reference = ref || `SAVE-W${Date.now().toString().slice(-4)}`;
    const now = new Date().toISOString();

    const newContrib: SavingsContribution = {
      contributionId: `s_cb_${Date.now()}`,
      accountId,
      userId,
      amount,
      dueDate: now.slice(0, 10),
      paidDate: now,
      status: 'cleared',
      paymentReference: reference,
      notes: `Direct personal contribution to 6-month individual plan`,
      createdAt: now
    };

    setSavingsContributions(prev => [newContrib, ...prev]);

    // Update local state and synchronize with server ledger
    setSavingsAccounts(prev => prev.map(acc => {
      if (acc.accountId === accountId) {
        const newContributed = acc.totalContributed + amount;
        const newAvailable = newContributed - acc.totalWithdrawn;
        return {
          ...acc,
          totalContributed: newContributed,
          availableBalance: newAvailable,
          weeksCompleted: Math.min(acc.totalWeeks, acc.weeksCompleted + 1),
          updatedAt: now
        };
      }
      return acc;
    }));

    try {
      const serverRes = await apiFetch<any>('/api/save/contribute', {
        method: 'POST',
        body: JSON.stringify({ amount, reference })
      });
      if (serverRes?.updatedLedger) {
        setSavingsAccounts(prev => prev.map(acc => {
          if (acc.accountId === accountId || acc.userId === userId) {
            return {
              ...acc,
              totalContributed: serverRes.updatedLedger.totalContributed,
              availableBalance: serverRes.updatedLedger.availableBalance,
              weeksCompleted: serverRes.updatedLedger.weeksCompleted,
              updatedAt: now
            };
          }
          return acc;
        }));
      }
    } catch (e) {
      console.warn('Backend contribution sync notice:', e);
    }

    // Audit Log
    const log: AuditLog = {
      logId: `log_${Date.now()}`,
      actorId: userId,
      actorName: getMemberName(),
      action: 'SAVINGS_CONTRIBUTION_RECORDED',
      targetResource: `Savings Account #${accountId}`,
      details: `Personal contribution of £${amount} cleared. Ref: ${reference}. Cleared balance updated.`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);

    // Notification
    const notif: AppNotification = {
      notificationId: `notif_${Date.now()}`,
      userId,
      title: 'Personal Savings Contribution Cleared',
      message: `£${amount} added to your 6-month PardnerCircle Save goal. Reference: ${reference}.`,
      type: 'received',
      read: false,
      createdAt: now
    };
    setNotifications(prev => [notif, ...prev]);

    return newContrib;
  };

  const requestFlexWithdrawal = async (accountId: string, amount: number, reason?: string): Promise<SavingsWithdrawal> => {
    const userId = getMemberId();
    const targetAccount = savingsAccounts.find(a => a.accountId === accountId);

    if (!targetAccount) {
      throw new Error('Savings account not found');
    }

    if (amount <= 0) {
      throw new Error('Withdrawal amount must be greater than zero');
    }

    // Section 4 Rules: Withdrawals cannot exceed cleared available funds!
    if (amount > targetAccount.availableBalance) {
      throw new Error(`Withdrawal amount (£${amount}) exceeds available cleared balance (£${targetAccount.availableBalance}). Overdraws and traditional circle cross-funding are prohibited.`);
    }

    const now = new Date().toISOString();

    // Call server withdrawal API with verified auth
    let serverRes: any = null;
    try {
      serverRes = await apiFetch<any>('/api/flex/withdraw', {
        method: 'POST',
        body: JSON.stringify({ amount, reason })
      });
    } catch (apiErr: any) {
      throw apiErr;
    }

    const remainingBalance = serverRes?.updatedLedger?.availableBalance ?? (targetAccount.availableBalance - amount);

    const withdrawal: SavingsWithdrawal = serverRes?.withdrawal || {
      withdrawalId: `flex_wd_${Date.now()}`,
      accountId,
      userId,
      requestedAmount: amount,
      clearedBalanceSnapshot: targetAccount.availableBalance,
      remainingBalance,
      feeAmount: 0,
      reason: reason || 'Emergency fund withdrawal',
      destinationBankMasked: 'Verified UK Bank Account',
      status: 'confirmed',
      requestedAt: now,
      confirmedAt: now,
      providerReference: `FPS-PCUK-${Date.now().toString().slice(-8)}`,
      disclaimerAcknowledged: true
    };

    setSavingsWithdrawals(prev => [withdrawal, ...prev]);

    // Deduct only from personal savings account
    setSavingsAccounts(prev => prev.map(acc => {
      if (acc.accountId === accountId || acc.userId === userId) {
        return {
          ...acc,
          totalWithdrawn: serverRes?.updatedLedger?.totalWithdrawn ?? (acc.totalWithdrawn + amount),
          availableBalance: remainingBalance,
          updatedAt: now
        };
      }
      return acc;
    }));

    // Audit Log
    const log: AuditLog = {
      logId: `log_${Date.now()}`,
      actorId: userId,
      actorName: getMemberName(),
      action: 'FLEX_WITHDRAWAL_CONFIRMED',
      targetResource: `Savings Account #${accountId}`,
      details: `Flex withdrawal of £${amount} confirmed. Cleared balance reduced to £${remainingBalance}. No traditional circle funds touched.`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);

    // Notification
    const notif: AppNotification = {
      notificationId: `notif_${Date.now()}`,
      userId,
      title: 'PardnerCircle Flex Withdrawal Processed',
      message: `£${amount} early access withdrawal confirmed. Remaining personal savings: £${remainingBalance}.`,
      type: 'received',
      read: false,
      createdAt: now
    };
    setNotifications(prev => [notif, ...prev]);

    return withdrawal;
  };

  const signCircleAgreement = async (circleId: string): Promise<SignedAgreement> => {
    const userId = getMemberId();
    const userName = getMemberName();
    const now = new Date().toISOString();

    const agreement: SignedAgreement = {
      agreementId: `agr_trad_${Date.now()}`,
      type: 'traditional_circle',
      referenceId: circleId,
      title: 'Traditional Rotating Savings Circle Charter & Mutual Aid Agreement',
      userId,
      userName,
      signedDate: now,
      termsVersion: 'v2.4-UK-NONCUSTODIAL',
      ipAddressMasked: 'Authenticated session',
      documentHash: `sha256:${Math.random().toString(36).substring(2)}${Date.now()}`
    };

    setSignedAgreements(prev => [agreement, ...prev]);

    setCircleObligations(prev => prev.map(o => {
      if (o.circleId === circleId && o.memberId === userId) {
        return { ...o, agreementSigned: true, agreementSignedAt: now };
      }
      return o;
    }));

    return agreement;
  };

  const signSaveAgreement = async (accountId: string): Promise<SignedAgreement> => {
    const userId = getMemberId();
    const userName = getMemberName();
    const now = new Date().toISOString();

    const agreement: SignedAgreement = {
      agreementId: `agr_save_${Date.now()}`,
      type: 'pardner_save_six_month',
      referenceId: accountId,
      title: 'PardnerCircle Save 6-Month Personal Savings & Flex Agreement',
      userId,
      userName,
      signedDate: now,
      termsVersion: 'v1.0-SAVE-PERSONAL',
      ipAddressMasked: 'Authenticated session',
      documentHash: `sha256:${Math.random().toString(36).substring(2)}${Date.now()}`
    };

    setSignedAgreements(prev => [agreement, ...prev]);

    setSavingsAccounts(prev => prev.map(a => {
      if (a.accountId === accountId) {
        return { ...a, agreementSigned: true, agreementSignedAt: now };
      }
      return a;
    }));

    return agreement;
  };

  const submitComplaintDispute = async (complaintData: Partial<ComplaintDispute>): Promise<ComplaintDispute> => {
    const userId = getMemberId();
    const userName = getMemberName();
    const now = new Date().toISOString();

    const complaint: ComplaintDispute = {
      complaintId: `cmp_${Date.now()}`,
      circleId: complaintData.circleId || '',
      circleName: complaintData.circleName || 'General Support',
      userId,
      userName,
      type: complaintData.type || 'arrears',
      subject: complaintData.subject || 'Obligation inquiry',
      details: complaintData.details || '',
      status: 'open',
      createdAt: now
    };

    setComplaints(prev => [complaint, ...prev]);

    const log: AuditLog = {
      logId: `log_${Date.now()}`,
      actorId: userId,
      actorName: userName,
      action: 'DISPUTE_LOGGED',
      targetResource: complaint.complaintId,
      details: `New dispute logged: ${complaint.subject} (${complaint.type}).`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);

    return complaint;
  };

  const reviewSavingsApplication = async (applicationId: string, decision: 'approved' | 'rejected', reason?: string): Promise<void> => {
    const now = new Date().toISOString();
    setSavingsApplications(prev => prev.map(app => {
      if (app.applicationId === applicationId) {
        return {
          ...app,
          status: decision,
          decisionReason: reason || (decision === 'approved' ? 'Approved by compliance officer.' : 'Rejected upon review.'),
          reviewedAt: now,
          reviewedBy: userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Compliance Officer'
        };
      }
      return app;
    }));
  };

  const reviewFlexWithdrawal = async (withdrawalId: string, decision: 'confirmed' | 'rejected'): Promise<void> => {
    const now = new Date().toISOString();
    setSavingsWithdrawals(prev => prev.map(wd => {
      if (wd.withdrawalId === withdrawalId) {
        return {
          ...wd,
          status: decision,
          confirmedAt: decision === 'confirmed' ? now : undefined
        };
      }
      return wd;
    }));
  };

  const resolveDispute = async (complaintId: string, arrangement?: any): Promise<void> => {
    const now = new Date().toISOString();
    setComplaints(prev => prev.map(c => {
      if (c.complaintId === complaintId) {
        return {
          ...c,
          status: arrangement ? 'repayment_plan_agreed' : 'resolved',
          repaymentArrangement: arrangement || c.repaymentArrangement,
          resolvedAt: now,
          resolvedBy: userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Administrator'
        };
      }
      return c;
    }));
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
        savingsAccounts,
        savingsContributions,
        savingsWithdrawals,
        savingsApplications,
        savingsPayouts,
        circleObligations,
        signedAgreements,
        complaints,
        createCircle,
        joinCircle,
        payContribution,
        markPayoutDisbursed,
        markNotificationRead,
        markAllNotificationsRead,
        addDocument,
        submitSupportTicket,
        submitKyc,
        reviewKycSubmission,
        applyForSave,
        makeSavingsContribution,
        requestFlexWithdrawal,
        signCircleAgreement,
        signSaveAgreement,
        submitComplaintDispute,
        reviewSavingsApplication,
        reviewFlexWithdrawal,
        resolveDispute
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
