import { Circle, UserProfile, Membership, Contribution, Payout, AppNotification, AuditLog, SupportTicket } from '../types';

export const SAMPLE_USERS: UserProfile[] = [
  {
    userId: 'user_member_1',
    firstName: 'Marcus',
    lastName: 'Campbell',
    email: 'marcus.campbell@example.co.uk',
    phone: '+44 7700 900123',
    address: '14 Brixton Hill, London, SW2 1RD',
    role: 'Member',
    verified: true,
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z',
  },
  {
    userId: 'user_admin_1',
    firstName: 'Aisha',
    lastName: 'Okonkwo',
    email: 'aisha.admin@pardnercircle.uk',
    phone: '+44 7700 900456',
    address: '88 High Street, Birmingham, B1 1AA',
    role: 'circle_admin',
    status: 'disabled',
    verified: true,
    createdAt: '2025-11-01T09:00:00Z',
    updatedAt: '2026-07-29T18:30:00Z',
  },
  {
    userId: 'user_platform_admin',
    firstName: 'Pardner Circle UK',
    lastName: '',
    name: 'Pardner Circle UK',
    email: 'admin@pardnercircleuk.com',
    phone: '07303022024',
    address: '1 Platform Square, London, EC1A 1BB',
    role: 'superadmin',
    status: 'active',
    verified: true,
    createdAt: '2025-08-01T08:00:00Z',
    updatedAt: '2026-07-29T08:00:00Z',
  },
  {
    userId: 'user_member_2',
    firstName: 'Kofi',
    lastName: 'Mensa',
    email: 'kofi.m@example.co.uk',
    phone: '+44 7700 900321',
    address: '42 Commercial Road, London, E1 1LN',
    role: 'Member',
    verified: true,
    createdAt: '2026-02-01T11:00:00Z',
    updatedAt: '2026-02-01T11:00:00Z',
  },
  {
    userId: 'user_member_3',
    firstName: 'Grace',
    lastName: 'Taylor',
    email: 'grace.t@example.co.uk',
    phone: '+44 7700 900654',
    address: '19 Park Lane, Leeds, LS1 2RR',
    role: 'Member',
    verified: true,
    createdAt: '2026-02-10T14:00:00Z',
    updatedAt: '2026-02-10T14:00:00Z',
  }
];

export const SAMPLE_CIRCLES: Circle[] = [
  {
    circleId: 'circle_brixton_01',
    circleName: 'Brixton Community Pardner #12',
    description: 'A friendly 10-member monthly savings circle for local London community projects and personal goals.',
    category: 'General Savings',
    administratorId: 'user_admin_1',
    administratorName: 'Aisha Okonkwo',
    status: 'active',
    contributionAmount: 200,
    paymentFrequency: 'monthly',
    maximumMembers: 10,
    currentMembers: 10,
    currency: '£',
    startDate: '2026-01-01',
    endDate: '2026-10-01',
    rotationType: 'fixed_order',
    createdAt: '2025-12-15T12:00:00Z',
    waitingListCount: 3,
    nextCircleName: 'Brixton Community Pardner #13'
  },
  {
    circleId: 'circle_business_15',
    circleName: 'Business Builders Circle #15',
    description: 'Monthly £250 circle for small business owners and entrepreneurs scaling their enterprises.',
    category: 'Business Builders',
    administratorId: 'user_admin_1',
    administratorName: 'Aisha Okonkwo',
    status: 'locked',
    contributionAmount: 250,
    paymentFrequency: 'monthly',
    maximumMembers: 10,
    currentMembers: 10,
    currency: '£',
    startDate: '2026-08-01',
    endDate: '2027-05-01',
    rotationType: 'fixed_order',
    createdAt: '2026-06-01T10:00:00Z',
    waitingListCount: 5,
    nextCircleName: 'Business Builders Circle #16'
  },
  {
    circleId: 'circle_weekly_50',
    circleName: 'Weekly Express Savings Circle',
    description: 'Weekly £50 contribution circle designed for agency workers and self-employed members.',
    category: 'Emergency Fund',
    administratorId: 'user_admin_1',
    administratorName: 'Aisha Okonkwo',
    status: 'open',
    contributionAmount: 50,
    paymentFrequency: 'weekly',
    maximumMembers: 10,
    currentMembers: 6,
    currency: '£',
    startDate: '2026-08-15',
    rotationType: 'random',
    createdAt: '2026-07-01T09:00:00Z',
    waitingListCount: 0
  },
  {
    circleId: 'circle_nhs_health',
    circleName: 'Midlands NHS Health Staff Circle',
    description: 'Fortnightly mutual support group for healthcare staff saving towards emergency reserves.',
    category: 'Workplace Savings',
    administratorId: 'user_admin_1',
    administratorName: 'Aisha Okonkwo',
    status: 'ready',
    contributionAmount: 100,
    paymentFrequency: 'fortnightly',
    maximumMembers: 8,
    currentMembers: 8,
    currency: '£',
    startDate: '2026-08-05',
    endDate: '2026-12-01',
    rotationType: 'random',
    createdAt: '2026-02-01T10:00:00Z',
    waitingListCount: 1
  },
  {
    circleId: 'circle_completed_01',
    circleName: 'Christmas Savings Circle 2025',
    description: 'Completed 20-week savings circle helping families prepare for end-of-year celebrations.',
    category: 'Christmas Savings',
    administratorId: 'user_admin_1',
    administratorName: 'Aisha Okonkwo',
    status: 'completed',
    contributionAmount: 50,
    paymentFrequency: 'weekly',
    maximumMembers: 20,
    currentMembers: 20,
    currency: '£',
    startDate: '2025-07-01',
    endDate: '2025-11-20',
    rotationType: 'fixed_order',
    createdAt: '2025-06-01T09:00:00Z',
    waitingListCount: 0
  }
];

export const SAMPLE_MEMBERSHIPS: Membership[] = [
  {
    membershipId: 'mem_1',
    circleId: 'circle_brixton_01',
    userId: 'user_member_1',
    userName: 'Marcus Campbell',
    userEmail: 'marcus.campbell@example.co.uk',
    joinedDate: '2025-12-20',
    rotationPosition: 3,
    handDate: '2026-03-01',
    status: 'active'
  },
  {
    membershipId: 'mem_2',
    circleId: 'circle_brixton_01',
    userId: 'user_admin_1',
    userName: 'Aisha Okonkwo',
    userEmail: 'aisha.admin@pardnercircle.uk',
    joinedDate: '2025-12-15',
    rotationPosition: 1,
    handDate: '2026-01-01',
    status: 'active'
  },
  {
    membershipId: 'mem_3',
    circleId: 'circle_brixton_01',
    userId: 'user_member_2',
    userName: 'Kofi Mensa',
    userEmail: 'kofi.m@example.co.uk',
    joinedDate: '2025-12-18',
    rotationPosition: 2,
    handDate: '2026-02-01',
    status: 'active'
  },
  {
    membershipId: 'mem_4',
    circleId: 'circle_birmingham_02',
    userId: 'user_member_1',
    userName: 'Marcus Campbell',
    userEmail: 'marcus.campbell@example.co.uk',
    joinedDate: '2026-02-15',
    rotationPosition: 5,
    handDate: '2026-05-01',
    status: 'active'
  }
];

export const SAMPLE_CONTRIBUTIONS: Contribution[] = [
  {
    contributionId: 'cnt_101',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_1',
    memberName: 'Marcus Campbell',
    amount: 200,
    dueDate: '2026-07-01',
    paidDate: '2026-06-28',
    status: 'verified',
    paymentReference: 'STRIPE-CH-883921',
    notes: 'Verified via Stripe Auto-Debit & Organiser Receipt'
  },
  {
    contributionId: 'cnt_102',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_1',
    memberName: 'Marcus Campbell',
    amount: 200,
    dueDate: '2026-08-01',
    paidDate: '2026-07-31',
    status: 'paid',
    paymentReference: 'BANK-REF-99210',
    notes: 'Paid via Faster Payments'
  },
  {
    contributionId: 'cnt_103',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_1',
    memberName: 'Marcus Campbell',
    amount: 200,
    dueDate: '2026-09-01',
    status: 'pending',
    notes: 'Upcoming monthly contribution round'
  },
  {
    contributionId: 'cnt_104',
    circleId: 'circle_brixton_01',
    memberId: 'user_admin_1',
    memberName: 'Aisha Okonkwo',
    amount: 200,
    dueDate: '2026-08-01',
    paidDate: '2026-07-30',
    status: 'verified',
    paymentReference: 'PCUK-VERIFIED-001',
    notes: 'Organiser self-contribution verified'
  },
  {
    contributionId: 'cnt_105',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_2',
    memberName: 'Kofi Mensa',
    amount: 200,
    dueDate: '2026-08-01',
    paidDate: '2026-08-01',
    status: 'paid',
    paymentReference: 'BANK-REF-11440',
    notes: 'Paid on due date'
  },
  {
    contributionId: 'cnt_106',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_3',
    memberName: 'Grace Taylor',
    amount: 200,
    dueDate: '2026-08-01',
    status: 'late',
    notes: 'Payment delayed by 2 days, grace period active'
  },
  {
    contributionId: 'cnt_107',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_4',
    memberName: 'David Osei',
    amount: 200,
    dueDate: '2026-08-01',
    status: 'pending',
    notes: 'Awaiting member transfer confirmation'
  }
];

export const SAMPLE_PAYOUTS: Payout[] = [
  {
    payoutId: 'pay_001',
    circleId: 'circle_brixton_01',
    memberId: 'user_admin_1',
    memberName: 'Aisha Okonkwo',
    scheduledDate: '2026-01-01',
    completedDate: '2026-01-01',
    amount: 1600,
    status: 'paid'
  },
  {
    payoutId: 'pay_002',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_2',
    memberName: 'Kofi Mensa',
    scheduledDate: '2026-02-01',
    completedDate: '2026-02-01',
    amount: 1600,
    status: 'paid'
  },
  {
    payoutId: 'pay_003',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_1',
    memberName: 'Marcus Campbell',
    scheduledDate: '2026-03-01',
    completedDate: '2026-03-01',
    amount: 1600,
    status: 'paid'
  },
  {
    payoutId: 'pay_004',
    circleId: 'circle_brixton_01',
    memberId: 'user_member_3',
    memberName: 'Grace Taylor',
    scheduledDate: '2026-08-01',
    amount: 1600,
    status: 'scheduled'
  }
];

export const SAMPLE_NOTIFICATIONS: AppNotification[] = [
  {
    notificationId: 'notif_1',
    userId: 'user_member_1',
    title: 'Upcoming Contribution Due',
    message: 'Your monthly contribution of £200 for Brixton Trusted Community Pardner is due on 1st August 2026.',
    type: 'reminder',
    read: false,
    createdAt: '2026-07-25T09:00:00Z'
  },
  {
    notificationId: 'notif_2',
    userId: 'user_member_1',
    title: 'Payment Received & Verified',
    message: 'Aisha Okonkwo has verified your £200 payment for July.',
    type: 'received',
    read: true,
    createdAt: '2026-07-02T14:30:00Z'
  },
  {
    notificationId: 'notif_3',
    userId: 'user_member_1',
    title: 'Circle Announcement',
    message: 'Next circle review meeting scheduled for Sunday 10th August at 4 PM via Zoom.',
    type: 'announcement',
    read: false,
    createdAt: '2026-07-20T11:15:00Z'
  },
  {
    notificationId: 'notif_4',
    userId: 'user_member_1',
    title: 'Welcome to Pardner Circle UK',
    message: 'Your profile has been verified. Welcome to our community savings platform!',
    type: 'welcome',
    read: true,
    createdAt: '2026-01-15T10:05:00Z'
  }
];

export const SAMPLE_AUDIT_LOGS: AuditLog[] = [
  {
    logId: 'log_1',
    actorId: 'user_admin_1',
    actorName: 'Aisha Okonkwo',
    action: 'RECORD_CONTRIBUTION',
    targetResource: 'Contribution #cnt_102',
    details: 'Verified payment of £200 from Marcus Campbell with reference BANK-REF-99210.',
    timestamp: '2026-01-31T16:20:00Z'
  },
  {
    logId: 'log_2',
    actorId: 'user_admin_1',
    actorName: 'Aisha Okonkwo',
    action: 'MARK_PAYOUT_COMPLETED',
    targetResource: 'Payout #pay_003',
    details: 'Disbursed hand payout of £1,600 to Marcus Campbell for March rotation.',
    timestamp: '2026-03-01T12:00:00Z'
  },
  {
    logId: 'log_3',
    actorId: 'user_platform_admin',
    actorName: 'Pardner Circle UK',
    action: 'PLATFORM_SETTINGS_UPDATE',
    targetResource: 'System Settings',
    details: 'Updated global compliance notices and UK non-banking disclaimers.',
    timestamp: '2026-06-01T10:00:00Z'
  }
];

export const SAMPLE_SUPPORT_TICKETS: SupportTicket[] = [
  {
    ticketId: 'tkt_001',
    userId: 'user_member_1',
    userName: 'Marcus Campbell',
    userEmail: 'marcus.campbell@example.co.uk',
    subject: 'Request to update phone number for SMS reminders',
    category: 'Account',
    message: 'Hello, please update my primary contact phone number to +44 7700 900123. Thank you!',
    status: 'resolved',
    createdAt: '2026-06-10T09:30:00Z'
  },
  {
    ticketId: 'tkt_002',
    userId: 'user_member_2',
    userName: 'Kofi Mensa',
    userEmail: 'kofi.m@example.co.uk',
    subject: 'Question regarding rotation re-assignment rules',
    category: 'Circle Question',
    message: 'Can an administrator swap rotation order mid-circle if both members mutually agree?',
    status: 'in_progress',
    createdAt: '2026-07-22T15:10:00Z'
  }
];
