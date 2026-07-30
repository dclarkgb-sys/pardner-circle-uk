# Pardner Circle UK

> **Traditional Savings. Stronger Communities.**

Pardner Circle UK is a production-ready community savings circle management platform that helps trusted groups organise and track their own rotating savings circles (Pardner, Pardna, Susu, Committee, or Tontine) with complete transparency, automated reminders, digital transaction receipts, and audit-ready reporting.

---

### ⚠️ IMPORTANT LEGAL & REGULATORY COMPLIANCE

**Pardner Circle UK is NOT a bank, credit union, or financial service provider, and does NOT present itself as an investment platform.**

- **Non-Custodial:** The software does NOT process, deposit, hold, or transfer funds on behalf of users.
- **Zero Promised Profits:** The platform provides zero interest, returns, or investments.
- **Record Keeping & Reminders:** The software provides group coordination, rotation scheduling, payment verification records, automated reminders, and reporting.

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** Next.js 15 / React 19, TypeScript, Tailwind CSS, Lucide React, Recharts, Motion
- **Backend Services:** Firebase Authentication, Cloud Firestore, Firebase Storage, Firebase Cloud Messaging, Firebase Functions, Firebase Hosting
- **Security:** Security Rules for Firestore & Storage, Role-Based Access Control (RBAC)

---

## 🔒 Role-Based Access Control (RBAC)

1. **Guest:** Views public landing page, how it works, FAQs, pricing, about, contact, and registers for an account.
2. **Member:** Views member dashboard, rotation schedule, hand payout countdown, contribution history, printable transaction receipts, requests to join/leave circles, and participates in circle message boards.
3. **Circle Administrator (Organiser):** Creates circles, approves/removes members, sets rotation order, records & verifies contribution payments, disburses hand payouts, broadcasts announcements, and exports CSV reports.
4. **Platform Administrator (Super Admin):** System-wide analytics, user role management, circle governance, audit trail verification, platform disclaimers, and support ticket desk.

---

## 🗄️ Database Collections Structure (Firestore)

- `users`: `{ userId, firstName, lastName, email, phone, photoURL, address, role, verified, createdAt, updatedAt }`
- `circles`: `{ circleId, circleName, description, administratorId, status, contributionAmount, paymentFrequency, maximumMembers, currentMembers, currency, startDate, endDate, rotationType, createdAt }`
- `memberships`: `{ circleId, userId, joinedDate, rotationPosition, handDate, status }`
- `contributions`: `{ contributionId, circleId, memberId, amount, dueDate, paidDate, status, paymentReference, notes }`
- `payouts`: `{ payoutId, circleId, memberId, scheduledDate, completedDate, amount, status }`
- `notifications`: `{ notificationId, userId, title, message, type, read, createdAt }`
- `messages`: `{ messageId, circleId, senderId, senderName, content, type, createdAt }`
- `receipts`: `{ receiptId, contributionId, circleId, memberId, amount, date, reference, status }`
- `auditLogs`: `{ logId, actorId, action, targetResource, details, timestamp }`
- `supportTickets`: `{ ticketId, userId, userName, userEmail, subject, category, message, status, createdAt }`
- `settings`: `{ platformSettings }`

---

## 🚀 Deployment Instructions

### 1. Firebase Configuration
Ensure your `firebase-applet-config.json` contains your Firebase project credentials.

### 2. Firestore Security Rules
Deploy `firestore.rules` using the Firebase CLI or AI Studio deploy tool:
```bash
firebase deploy --only firestore:rules
```

### 3. Local Development & Build
To verify type safety and build the application:
```bash
npm run lint
npm run build
```

---

## 📊 Included Reports & CSV Exports
- **Contribution History:** Complete payment logs and verification status.
- **Member Statements:** Rotation order and scheduled hand payout dates.
- **Circle Summary:** Active and completed circle rosters.
- **Outstanding Contributions:** Pending and overdue payment tracking.

---

© 2026 Pardner Circle UK. Built for trusted community savings across the United Kingdom.
