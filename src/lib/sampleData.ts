import {
  Circle,
  UserProfile,
  Membership,
  Contribution,
  Payout,
  AppNotification,
  AuditLog,
  SupportTicket,
  KYCSubmission,
  SavingsAccount,
  SavingsContribution,
  SavingsWithdrawal,
  SavingsApplication,
  SavingsPayout,
  CircleObligation,
  SignedAgreement,
  ComplaintDispute,
} from '../types';

export interface AuthenticatedActor {
  uid: string;
  email: string;
  displayName: string;
  role?: UserProfile['role'];
}

function assertValidAuthUid(actor: AuthenticatedActor): string {
  const uid = actor?.uid?.trim();
  if (!uid) {
    throw new Error('A valid Firebase Authentication UID is required.');
  }
  return uid;
}

/**
 * Builds an authenticated UserProfile record tied directly to a Firebase Auth UID.
 */
export function buildUserProfileForAuthUid(actor: AuthenticatedActor): UserProfile {
  const uid = assertValidAuthUid(actor);
  const nameParts = (actor.displayName || 'Member').trim().split(/\s+/);
  const firstName = nameParts[0] || 'Member';
  const lastName = nameParts.slice(1).join(' ');
  const now = new Date().toISOString();

  return {
    userId: uid,
    firstName,
    lastName,
    displayName: actor.displayName || firstName,
    email: actor.email || '',
    role: actor.role || 'Member',
    status: 'active',
    verified: false,
    kycStatus: 'not_started',
    kycTier: 'unverified',
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Builds Firestore-rule-compliant collections strictly owned by the authenticated Firebase Auth UID
 * (every userId, memberId, administratorId, and actorId equals actor.uid).
 */
export function buildAuthenticatedRecords(actor: AuthenticatedActor): {
  users: UserProfile[];
  kycSubmissions: KYCSubmission[];
  circles: Circle[];
  memberships: Membership[];
  contributions: Contribution[];
  payouts: Payout[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  supportTickets: SupportTicket[];
  savingsAccounts: SavingsAccount[];
  savingsContributions: SavingsContribution[];
  savingsWithdrawals: SavingsWithdrawal[];
  savingsApplications: SavingsApplication[];
  savingsPayouts: SavingsPayout[];
  circleObligations: CircleObligation[];
  signedAgreements: SignedAgreement[];
  complaints: ComplaintDispute[];
} {
  const uid = assertValidAuthUid(actor);
  buildUserProfileForAuthUid(actor);

  return {
    users: [],
    kycSubmissions: [],
    circles: [],
    memberships: [],
    contributions: [],
    payouts: [],
    notifications: [],
    auditLogs: [],
    supportTickets: [],
    savingsAccounts: [],
    savingsContributions: [],
    savingsWithdrawals: [],
    savingsApplications: [],
    savingsPayouts: [],
    circleObligations: [],
    signedAgreements: [],
    complaints: [],
  };
}

/**
 * Helper to build a new KYC submission owned by the authenticated Firebase Auth UID.
 */
export function buildKycSubmissionForUid(
  actor: AuthenticatedActor,
  overrides: Partial<KYCSubmission> = {}
): KYCSubmission {
  const uid = assertValidAuthUid(actor);
  return {
    id: overrides.id || `kyc_sub_${Date.now()}`,
    userId: uid,
    userName: overrides.userName || actor.displayName || 'Member',
    userEmail: overrides.userEmail || actor.email || '',
    status: overrides.status || 'in_review',
    tier: overrides.tier || 'tier2_verified',
    idType: overrides.idType || 'passport',
    idNumberMasked: overrides.idNumberMasked,
    idExpiryDate: overrides.idExpiryDate,
    proofOfAddressType: overrides.proofOfAddressType || 'council_tax',
    addressLine1: overrides.addressLine1,
    city: overrides.city,
    postcode: overrides.postcode,
    bankAccountName: overrides.bankAccountName || actor.displayName || 'Member',
    sortCode: overrides.sortCode,
    accountNumberMasked: overrides.accountNumberMasked,
    charterSigned: overrides.charterSigned ?? true,
    charterSignedAt: overrides.charterSignedAt || new Date().toISOString(),
    submittedAt: overrides.submittedAt || new Date().toISOString(),
    documents: overrides.documents || [],
  };
}

/**
 * Helper to build a Circle record administered by a real Firebase Auth UID.
 */
export function buildCircleForUid(
  actor: AuthenticatedActor,
  overrides: Partial<Circle> = {}
): Circle {
  const uid = assertValidAuthUid(actor);
  return {
    circleId: overrides.circleId || `circle_${Date.now()}`,
    circleName: overrides.circleName || 'Community Savings Circle',
    description: overrides.description || 'Community savings circle',
    category: overrides.category || 'General Savings',
    administratorId: uid,
    administratorName: overrides.administratorName || actor.displayName || 'Circle Organiser',
    status: overrides.status || 'open',
    contributionAmount: Number(overrides.contributionAmount || 100),
    paymentFrequency: overrides.paymentFrequency || 'monthly',
    maximumMembers: Number(overrides.maximumMembers || 10),
    currentMembers: Number(overrides.currentMembers || 1),
    currency: overrides.currency || '£',
    startDate: overrides.startDate || new Date().toISOString().slice(0, 10),
    rotationType: overrides.rotationType || 'fixed_order',
    createdAt: overrides.createdAt || new Date().toISOString(),
  };
}

/**
 * Helper to build a Membership record satisfying Firestore rule `resource.data.userId == request.auth.uid`.
 */
export function buildMembershipForUid(
  actor: AuthenticatedActor,
  circleId: string,
  overrides: Partial<Membership> = {}
): Membership {
  const uid = assertValidAuthUid(actor);
  return {
    membershipId: overrides.membershipId || `mem_${Date.now()}`,
    circleId,
    userId: uid,
    userName: overrides.userName || actor.displayName || 'Member',
    userEmail: overrides.userEmail || actor.email || '',
    joinedDate: overrides.joinedDate || new Date().toISOString().slice(0, 10),
    rotationPosition: overrides.rotationPosition ?? 1,
    handDate: overrides.handDate || 'Scheduled',
    status: overrides.status || 'active',
  };
}

/**
 * Helper to build a Contribution record satisfying Firestore rule `resource.data.memberId == request.auth.uid`.
 */
export function buildContributionForUid(
  actor: AuthenticatedActor,
  circleId: string,
  overrides: Partial<Contribution> = {}
): Contribution {
  const uid = assertValidAuthUid(actor);
  return {
    contributionId: overrides.contributionId || `cnt_${Date.now()}`,
    circleId,
    memberId: uid,
    memberName: overrides.memberName || actor.displayName || 'Member',
    amount: Number(overrides.amount || 0),
    dueDate: overrides.dueDate || new Date().toISOString().slice(0, 10),
    paidDate: overrides.paidDate,
    status: overrides.status || 'pending',
    paymentReference: overrides.paymentReference,
    notes: overrides.notes,
  };
}

/**
 * Helper to build a Payout record satisfying Firestore rule `resource.data.memberId == request.auth.uid`.
 */
export function buildPayoutForUid(
  actor: AuthenticatedActor,
  circleId: string,
  overrides: Partial<Payout> = {}
): Payout {
  const uid = assertValidAuthUid(actor);
  return {
    payoutId: overrides.payoutId || `pay_${Date.now()}`,
    circleId,
    memberId: uid,
    memberName: overrides.memberName || actor.displayName || 'Member',
    scheduledDate: overrides.scheduledDate || new Date().toISOString().slice(0, 10),
    completedDate: overrides.completedDate,
    amount: Number(overrides.amount || 0),
    status: overrides.status || 'scheduled',
  };
}

/**
 * Helper to build an AppNotification record owned by the authenticated Firebase Auth UID.
 */
export function buildNotificationForUid(
  actor: AuthenticatedActor,
  overrides: Partial<AppNotification> = {}
): AppNotification {
  const uid = assertValidAuthUid(actor);
  return {
    notificationId: overrides.notificationId || `notif_${Date.now()}`,
    userId: uid,
    title: overrides.title || 'Notification',
    message: overrides.message || '',
    type: overrides.type || 'system',
    read: overrides.read ?? false,
    createdAt: overrides.createdAt || new Date().toISOString(),
  };
}

/**
 * Helper to build a SupportTicket record owned by the authenticated Firebase Auth UID.
 */
export function buildSupportTicketForUid(
  actor: AuthenticatedActor,
  overrides: Partial<SupportTicket> = {}
): SupportTicket {
  const uid = assertValidAuthUid(actor);
  return {
    ticketId: overrides.ticketId || `ticket_${Date.now()}`,
    userId: uid,
    userName: overrides.userName || actor.displayName || 'Member',
    userEmail: overrides.userEmail || actor.email || '',
    subject: overrides.subject || 'Support Enquiry',
    category: overrides.category || 'general',
    message: overrides.message || '',
    status: overrides.status || 'open',
    createdAt: overrides.createdAt || new Date().toISOString(),
  };
}

/**
 * Helper to build a SavingsAccount record owned by the authenticated Firebase Auth UID.
 */
export function buildSavingsAccountForUid(
  actor: AuthenticatedActor,
  overrides: Partial<SavingsAccount> = {}
): SavingsAccount {
  const uid = assertValidAuthUid(actor);
  const now = new Date();
  const maturity = new Date(now.getTime() + 26 * 7 * 24 * 60 * 60 * 1000);
  const weeklyAmount = Number(overrides.weeklyAmount || 50);

  return {
    accountId: overrides.accountId || `save_acc_${uid}`,
    userId: uid,
    planName: overrides.planName || `Personal Goal Plan (£${weeklyAmount}/wk)`,
    weeklyAmount,
    targetAmount: overrides.targetAmount ?? weeklyAmount * 26,
    totalContributed: overrides.totalContributed ?? 0,
    totalWithdrawn: overrides.totalWithdrawn ?? 0,
    availableBalance: overrides.availableBalance ?? 0,
    startDate: overrides.startDate || now.toISOString().slice(0, 10),
    maturityDate: overrides.maturityDate || maturity.toISOString().slice(0, 10),
    weeksCompleted: overrides.weeksCompleted ?? 0,
    totalWeeks: overrides.totalWeeks ?? 26,
    status: overrides.status || 'active',
    frequency: overrides.frequency || 'weekly',
    agreementSigned: overrides.agreementSigned ?? true,
    agreementSignedAt: overrides.agreementSignedAt || now.toISOString(),
    autoSaveEnabled: overrides.autoSaveEnabled ?? true,
    createdAt: overrides.createdAt || now.toISOString(),
    updatedAt: overrides.updatedAt || now.toISOString(),
  };
}

/**
 * Helper to build a CircleObligation record satisfying Firestore rule `resource.data.memberId == request.auth.uid`.
 */
export function buildCircleObligationForUid(
  actor: AuthenticatedActor,
  circleId: string,
  circleName: string,
  overrides: Partial<CircleObligation> = {}
): CircleObligation {
  const uid = assertValidAuthUid(actor);
  return {
    obligationId: overrides.obligationId || `ob_${Date.now()}`,
    circleId,
    circleName,
    memberId: uid,
    memberName: overrides.memberName || actor.displayName || 'Member',
    totalPledged: overrides.totalPledged ?? 0,
    totalPaid: overrides.totalPaid ?? 0,
    arrearsAmount: overrides.arrearsAmount ?? 0,
    missedPaymentsCount: overrides.missedPaymentsCount ?? 0,
    payoutReceived: overrides.payoutReceived ?? false,
    postPayoutObligationRemaining: overrides.postPayoutObligationRemaining ?? 0,
    agreementSigned: overrides.agreementSigned ?? true,
    agreementSignedAt: overrides.agreementSignedAt || new Date().toISOString(),
    status: overrides.status || 'good_standing',
  };
}

/**
 * Helper to build a SignedAgreement record satisfying Firestore rule `resource.data.userId == request.auth.uid`.
 */
export function buildSignedAgreementForUid(
  actor: AuthenticatedActor,
  referenceId: string,
  overrides: Partial<SignedAgreement> = {}
): SignedAgreement {
  const uid = assertValidAuthUid(actor);
  return {
    agreementId: overrides.agreementId || `agr_${Date.now()}`,
    type: overrides.type || 'traditional_circle',
    referenceId,
    title: overrides.title || 'Traditional Rotating Savings Circle Charter & Mutual Aid Agreement',
    userId: uid,
    userName: overrides.userName || actor.displayName || 'Member',
    signedDate: overrides.signedDate || new Date().toISOString(),
    termsVersion: overrides.termsVersion || 'v2.4-UK-NONCUSTODIAL',
    documentHash: overrides.documentHash || '',
  };
}
