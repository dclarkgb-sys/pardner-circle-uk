export type UserRole = 'Guest' | 'Member' | 'Circle Administrator' | 'Platform Administrator' | 'superadmin' | 'circle_admin';

export type KYCStatus = 'not_started' | 'pending' | 'in_review' | 'verified' | 'rejected';
export type KYCTier = 'unverified' | 'tier1_basic' | 'tier2_verified' | 'tier3_organiser';
export type KYCDocumentType = 
  | 'passport' 
  | 'driving_licence' 
  | 'national_id' 
  | 'utility_bill' 
  | 'council_tax' 
  | 'bank_statement';

export interface KYCDocumentFile {
  id: string;
  name: string;
  category: 'identity_doc' | 'proof_of_address' | 'bank_proof' | 'charter_signature';
  documentType: KYCDocumentType | string;
  fileSize: string;
  uploadedAt: string;
  status: 'verified' | 'pending' | 'flagged';
}

export interface KYCSubmission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: KYCStatus;
  tier: KYCTier;
  idType: KYCDocumentType | string;
  idNumberMasked?: string;
  idExpiryDate?: string;
  proofOfAddressType?: KYCDocumentType | string;
  addressLine1?: string;
  city?: string;
  postcode?: string;
  bankAccountName?: string;
  sortCode?: string;
  accountNumberMasked?: string;
  charterSigned: boolean;
  charterSignedAt?: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  documents?: KYCDocumentFile[];
}

export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  name?: string;
  email: string;
  phone?: string;
  photoURL?: string;
  address?: string;
  region?: string;
  postcode?: string;
  whatsappNotifications?: boolean;
  healthScore?: number;
  trustTier?: string;
  circlesCompleted?: number;
  role: UserRole;
  status?: 'active' | 'suspended' | 'pending' | 'disabled' | string;
  verified: boolean;
  kycStatus?: KYCStatus;
  kycTier?: KYCTier;
  kycVerifiedAt?: string;
  ukResidencyConfirmed?: boolean;
  bankDetailsConfirmed?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CircleStatus = 'open' | 'ready' | 'locked' | 'active' | 'completed' | 'draft' | 'pending';
export type PaymentFrequency = 'weekly' | 'fortnightly' | 'monthly';
export type RotationType = 'fixed_order' | 'random' | 'bidding';
export type CircleRotationType = RotationType;

export type CircleCategory = 
  | 'Business Builders'
  | 'General Savings'
  | 'Emergency Fund'
  | 'Home Improvements'
  | 'Education'
  | 'Travel'
  | 'Christmas Savings'
  | 'Vehicle Purchase'
  | 'Wedding Fund'
  | 'Family Goals'
  | 'Church Community'
  | 'Workplace Savings'
  | 'Community Group'
  | 'Custom Circle';

export interface CircleHealthFactors {
  contributionCompletionPct: number; // 40% weight
  paymentPunctualityPct: number; // 25% weight
  participationPct: number; // 15% weight
  organiserActivityPct: number; // 10% weight
  memberConfirmationsPct: number; // 10% weight
}

export type CircleHealthStatusType = 'excellent' | 'healthy' | 'attention' | 'action_required' | 'critical';

export interface Circle {
  circleId: string;
  circleName: string;
  description: string;
  category?: CircleCategory | string;
  administratorId: string;
  administratorName?: string;
  status: CircleStatus;
  contributionAmount: number; // e.g., £100
  paymentFrequency: PaymentFrequency;
  maximumMembers: number; // 5, 10, 15, 20, 25
  currentMembers: number;
  currency: string; // 'GBP' or '£'
  startDate: string;
  endDate?: string;
  rotationType: RotationType;
  createdAt: string;
  waitingListCount?: number;
  nextCircleName?: string;
  rulesAccepted?: boolean;
  
  // Health & Progress Score Engine
  circleHealthScore?: number; // 0-100
  healthStatus?: CircleHealthStatusType;
  lastCalculated?: string;
  calculationFactors?: CircleHealthFactors;
  totalRounds?: number;
  completedRounds?: number;
  currentRound?: number;
  completionPercentage?: number;
}

export type MembershipStatus = 'active' | 'pending_approval' | 'completed' | 'withdrawn';

export interface Membership {
  membershipId?: string;
  circleId: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  joinedDate: string;
  rotationPosition: number; // 1, 2, 3...
  handDate: string; // ISO date when member receives full pot
  status: MembershipStatus;
}

export type ContributionStatus = 'pending' | 'paid' | 'late' | 'verified' | 'overdue';

export interface Contribution {
  contributionId: string;
  circleId: string;
  memberId: string; // userId
  memberName?: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: ContributionStatus;
  paymentReference?: string;
  notes?: string;
}

export type PayoutStatus = 'scheduled' | 'paid' | 'pending' | 'on_hold';

export interface Payout {
  payoutId: string;
  circleId: string;
  memberId: string;
  memberName?: string;
  scheduledDate: string;
  completedDate?: string;
  amount: number; // total pot value = contributionAmount * members
  status: PayoutStatus;
}

export type NotificationType = 'reminder' | 'received' | 'payout' | 'announcement' | 'welcome' | 'system';

export interface AppNotification {
  notificationId: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface Message {
  messageId: string;
  circleId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: 'chat' | 'announcement';
  createdAt: string;
}

export interface Receipt {
  receiptId: string;
  contributionId: string;
  circleId: string;
  circleName: string;
  memberId: string;
  memberName: string;
  amount: number;
  date: string;
  reference: string;
  status: string;
}

export interface AuditLog {
  logId: string;
  actorId: string;
  actorName: string;
  action: string;
  targetResource: string;
  details: string;
  timestamp: string;
}

export type SupportTicketCategory = 
  | 'payment_issue' 
  | 'organiser_issue' 
  | 'member_communication' 
  | 'technical_problem' 
  | 'general';

export type SupportTicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface SupportTicket {
  ticketId: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  category: SupportTicketCategory | string;
  message: string;
  status: SupportTicketStatus;
  createdAt: string;
  circleId?: string;
  circleName?: string;
  evidenceUrl?: string;
}

export type DocumentType = 
  | 'membership_form' 
  | 'circle_agreement' 
  | 'terms_and_conditions' 
  | 'completion_certificate' 
  | 'payment_receipt';

export interface DocumentVaultItem {
  documentId: string;
  title: string;
  type: DocumentType;
  circleId?: string;
  circleName?: string;
  userId: string;
  userName?: string;
  createdDate: string;
  fileUrl?: string;
  fileSizeBytes?: number;
}

export interface OrganiserProfile {
  organiserId: string;
  name: string;
  badgeTier: 'new' | 'trusted' | 'experienced' | 'community_leader' | 'elite';
  completedCirclesCount: number;
  membersSupportedCount: number;
  successPercentage: number;
  averageRating: number;
  complaintHistoryCount: number;
}

export interface PlatformSettings {
  appName: string;
  currencySymbol: string;
  allowPublicCircleListing: boolean;
  maxCirclesPerAdmin: number;
  defaultPaymentReminderHours: number;
  disclaimerNotice: string;
}

export interface PlatformStabilitySnapshot {
  id?: string;
  snapshotId?: string;
  timestamp: string;
  overallHealthScore: number;
  activeCirclesCount: number;
  totalMembersCount: number;
  totalVolumeManaged: number;
  onTimePaymentRate: number;
  kycVerificationRate: number;
  activeAlertsCount: number;
  systemStatus: 'operational' | 'healthy' | 'degraded' | 'critical';
  metrics: {
    databaseLatencyMs?: number;
    uptimePercentage?: number;
    activeDisputes?: number;
    settlementReliability?: number;
    [key: string]: any;
  };
  capturedBy: string;
  notes?: string;
  createdAt?: string;
}
