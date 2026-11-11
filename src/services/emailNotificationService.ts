import { httpsCallable } from "firebase/functions";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, functions } from "../firebase";
import { EMAIL_CONFIG, wrapTransactionalEmail } from "../config/emailConfig";

export { EMAIL_CONFIG, wrapTransactionalEmail };

export interface RoleChangeNotificationPayload {
  userId: string;
  userEmail: string;
  userName?: string;
  circleId: string;
  circleName?: string;
  newRole: "admin" | "member" | string;
  oldRole?: string;
  updatedBy?: string;
}

export interface CircleAnnouncementPayload {
  circleId: string;
  circleName?: string;
  announcementId?: string;
  title: string;
  content: string;
  authorName?: string;
  recipients: Array<{
    userId: string;
    email: string;
    name?: string;
  }>;
}

export interface CircleInvitePayload {
  recipientEmail: string;
  recipientName?: string;
  circleId: string;
  circleName?: string;
  invitedBy?: string;
  inviteCode: string;
  inviteLink: string;
  customMessage?: string;
  role?: string;
}

export interface ReceiptEmailPayload {
  recipientEmail: string;
  recipientName?: string;
  circleName: string;
  amount: number;
  paymentReference: string;
  paidDate: string;
  receiptNumber: string;
}

export interface PayoutEmailPayload {
  recipientEmail: string;
  recipientName?: string;
  circleName: string;
  handAmount: number;
  rotationPosition: number;
  disbursedDate: string;
}

export interface EmailNotificationResult {
  success: boolean;
  method: "cloud_function" | "firestore_trigger" | "in_app_fallback";
  messageId?: string;
  error?: string;
}

/**
 * Sends an email notification to a circle member when their role changes.
 * Uses official sender: Pardner Circle UK <admin@pardnercircleuk.com>
 */
export async function sendRoleChangeEmailNotification(
  payload: RoleChangeNotificationPayload
): Promise<EmailNotificationResult> {
  const {
    userId,
    userEmail,
    userName = "Member",
    circleId,
    circleName = "Pardner Circle",
    newRole,
    updatedBy = "Circle Organiser",
  } = payload;

  const subject = `Role Update: You are now a ${newRole === "admin" ? "Circle Organiser" : "Member"} in ${circleName}`;
  const contentHtml = `
    <p>Your access role in <strong>${circleName}</strong> has been updated by <em>${updatedBy}</em>.</p>
    <div style="background-color: #f1f5f9; padding: 16px; border-radius: 8px; margin: 18px 0; border-left: 4px solid #059669;">
      <p style="margin: 0; font-size: 13px; font-weight: bold; color: #334155;">Updated Access Role:</p>
      <p style="margin: 4px 0 0 0; font-size: 18px; font-weight: 800; color: #0d9488; text-transform: uppercase;">${newRole}</p>
    </div>
    <p>Log in to Pardner Circle UK to access your updated circle features, rotation schedule, and management tools.</p>
    <div style="background-color: #f8fafc; padding: 12px; border-radius: 6px; font-size: 12px; color: #64748b; margin-top: 20px;">
      <strong>Security note:</strong> This is an automated notification from our single official platform address: <code>admin@pardnercircleuk.com</code>.
    </div>
  `;

  const htmlContent = wrapTransactionalEmail({
    title: subject,
    recipientName: userName,
    contentHtml,
    actionButton: {
      label: "Open My Circle",
      url: window.location.origin,
    },
  });

  // 1. Attempt Cloud Function Callable trigger with official sender metadata
  try {
    const sendRoleChangeEmail = httpsCallable<{
      to: string;
      from: string;
      replyTo: string;
      subject: string;
      html: string;
      circleId: string;
      userId: string;
      newRole: string;
      type: string;
    }, { messageId?: string }>(functions, "sendRoleChangeEmail");

    const response = await sendRoleChangeEmail({
      to: userEmail,
      from: EMAIL_CONFIG.FORMATTED_FROM,
      replyTo: EMAIL_CONFIG.REPLY_TO,
      subject,
      html: htmlContent,
      circleId,
      userId,
      newRole,
      type: "ROLE_CHANGE",
    });

    await createInAppNotification(userId, circleId, subject, `Your role in ${circleName} was changed to ${newRole}.`);

    return {
      success: true,
      method: "cloud_function",
      messageId: response.data?.messageId,
    };
  } catch (cloudFnError) {
    console.warn("Cloud Function direct call failed, falling back to Firestore trigger:", cloudFnError);
  }

  // 2. Firestore Mail Collection Trigger with official sender
  try {
    const mailDocRef = await addDoc(collection(db, "mail"), {
      to: [userEmail],
      from: EMAIL_CONFIG.FORMATTED_FROM,
      replyTo: EMAIL_CONFIG.REPLY_TO,
      message: {
        from: EMAIL_CONFIG.FORMATTED_FROM,
        replyTo: EMAIL_CONFIG.REPLY_TO,
        headers: {
          "From": EMAIL_CONFIG.FORMATTED_FROM,
          "Reply-To": EMAIL_CONFIG.REPLY_TO,
        },
        subject,
        html: htmlContent,
        text: `From: ${EMAIL_CONFIG.FORMATTED_FROM}\nReply-To: ${EMAIL_CONFIG.REPLY_TO}\n\nHello ${userName},\n\nYour role in ${circleName} has been updated to ${newRole} by ${updatedBy}.\n\nLog in to access your updated features: ${window.location.origin}`,
      },
      metadata: {
        type: "ROLE_CHANGE",
        sender: EMAIL_CONFIG.EMAIL_FROM,
        replyTo: EMAIL_CONFIG.REPLY_TO,
        circleId,
        userId,
        newRole,
        createdAt: serverTimestamp(),
      },
    });

    await createInAppNotification(userId, circleId, subject, `Your role in ${circleName} was changed to ${newRole}.`);

    return {
      success: true,
      method: "firestore_trigger",
      messageId: mailDocRef.id,
    };
  } catch (firestoreError) {
    console.error("Failed to write to Firestore mail trigger collection:", firestoreError);
    await createInAppNotification(userId, circleId, subject, `Your role in ${circleName} was changed to ${newRole}.`);
    return {
      success: false,
      method: "in_app_fallback",
      error: firestoreError instanceof Error ? firestoreError.message : String(firestoreError),
    };
  }
}

/**
 * Sends email notifications to members when a new announcement is posted in their circle.
 * Uses official sender: Pardner Circle UK <admin@pardnercircleuk.com>
 */
export async function sendAnnouncementEmailNotification(
  payload: CircleAnnouncementPayload
): Promise<EmailNotificationResult[]> {
  const {
    circleId,
    circleName = "Pardner Circle",
    announcementId,
    title,
    content,
    authorName = "Circle Organiser",
    recipients,
  } = payload;

  const results: EmailNotificationResult[] = [];
  const subject = `📢 [${circleName}] ${title}`;

  const contentHtml = `
    <p style="font-size: 13px; color: #64748b; margin-top: 0;">
      Official announcement posted by <strong>${authorName}</strong> in <strong>${circleName}</strong>:
    </p>
    <div style="background-color: #f8fafc; padding: 18px; border-left: 4px solid #059669; margin: 18px 0; border-radius: 6px;">
      <h3 style="margin: 0 0 10px 0; color: #0f172a; font-size: 16px;">${title}</h3>
      <p style="margin: 0; line-height: 1.6; color: #334155;">${content.replace(/\n/g, "<br/>")}</p>
    </div>
    <p>Please log in to your Pardner Circle UK dashboard to review circle progress and confirm payment deadlines.</p>
  `;

  const htmlContent = wrapTransactionalEmail({
    title: subject,
    contentHtml,
    actionButton: {
      label: "View Circle Announcements",
      url: window.location.origin,
    },
  });

  // 1. Try single batch Cloud Function Callable if available
  try {
    const sendAnnouncementEmail = httpsCallable<{
      circleId: string;
      announcementId?: string;
      title: string;
      content: string;
      subject: string;
      html: string;
      from: string;
      replyTo: string;
      recipients: Array<{ userId: string; email: string }>;
    }, { results?: EmailNotificationResult[] }>(functions, "sendAnnouncementEmail");

    const response = await sendAnnouncementEmail({
      circleId,
      announcementId,
      title,
      content,
      subject,
      html: htmlContent,
      from: EMAIL_CONFIG.FORMATTED_FROM,
      replyTo: EMAIL_CONFIG.REPLY_TO,
      recipients: recipients.map((r) => ({ userId: r.userId, email: r.email })),
    });

    for (const recipient of recipients) {
      await createInAppNotification(
        recipient.userId,
        circleId,
        `📢 ${title}`,
        `${authorName} posted an announcement in ${circleName}.`
      );
    }

    if (response.data?.results) {
      return response.data.results;
    }

    return recipients.map(() => ({
      success: true,
      method: "cloud_function",
    }));
  } catch (cloudFnError) {
    console.warn("Cloud Function sendAnnouncementEmail call failed, falling back to Firestore triggers:", cloudFnError);
  }

  // 2. Fallback: Write each notification to Firestore `mail` trigger collection
  for (const recipient of recipients) {
    try {
      const mailDocRef = await addDoc(collection(db, "mail"), {
        to: [recipient.email],
        from: EMAIL_CONFIG.FORMATTED_FROM,
        replyTo: EMAIL_CONFIG.REPLY_TO,
        message: {
          from: EMAIL_CONFIG.FORMATTED_FROM,
          replyTo: EMAIL_CONFIG.REPLY_TO,
          headers: {
            "From": EMAIL_CONFIG.FORMATTED_FROM,
            "Reply-To": EMAIL_CONFIG.REPLY_TO,
          },
          subject,
          html: htmlContent,
          text: `From: ${EMAIL_CONFIG.FORMATTED_FROM}\nReply-To: ${EMAIL_CONFIG.REPLY_TO}\n\nAnnouncement in ${circleName} by ${authorName}:\n\n${title}\n\n${content}\n\nVisit: ${window.location.origin}`,
        },
        metadata: {
          type: "ANNOUNCEMENT",
          sender: EMAIL_CONFIG.EMAIL_FROM,
          replyTo: EMAIL_CONFIG.REPLY_TO,
          circleId,
          announcementId,
          userId: recipient.userId,
          createdAt: serverTimestamp(),
        },
      });

      await createInAppNotification(
        recipient.userId,
        circleId,
        `📢 ${title}`,
        `${authorName} posted an announcement in ${circleName}.`
      );

      results.push({
        success: true,
        method: "firestore_trigger",
        messageId: mailDocRef.id,
      });
    } catch (err) {
      console.error(`Failed to send email to ${recipient.email}:`, err);
      await createInAppNotification(
        recipient.userId,
        circleId,
        `📢 ${title}`,
        `${authorName} posted an announcement in ${circleName}.`
      );
      results.push({
        success: false,
        method: "in_app_fallback",
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return results;
}

/**
 * Sends an invitation email to join a circle.
 * Uses official sender: Pardner Circle UK <admin@pardnercircleuk.com>
 */
export async function sendCircleInviteEmail(
  payload: CircleInvitePayload
): Promise<EmailNotificationResult> {
  const {
    recipientEmail,
    recipientName = "Future Circle Member",
    circleId,
    circleName = "Pardner Circle",
    invitedBy = "Circle Organiser",
    inviteCode,
    inviteLink,
    customMessage,
    role = "member",
  } = payload;

  const subject = `You're invited to join ${circleName} on Pardner Circle UK!`;
  const contentHtml = `
    <p><strong>${invitedBy}</strong> has invited you to join the trusted rotating savings circle: <strong>${circleName}</strong> as a <strong>${role}</strong>.</p>

    ${customMessage ? `
      <div style="background-color: #f8fafc; padding: 14px 18px; border-left: 4px solid #0d9488; margin: 16px 0; border-radius: 4px; font-style: italic; color: #475569;">
        "${customMessage}"
      </div>
    ` : ''}

    <div style="background-color: #ecfdf5; border: 1px dashed #10b981; padding: 18px; border-radius: 8px; text-align: center; margin: 24px 0;">
      <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: bold; color: #047857; text-transform: uppercase; letter-spacing: 1px;">Your Single-Use Invite Code</p>
      <span style="font-family: monospace; font-size: 24px; font-weight: 800; letter-spacing: 4px; color: #065f46; background: #ffffff; padding: 8px 20px; border-radius: 6px; display: inline-block; border: 1px solid #a7f3d0;">
        ${inviteCode}
      </span>
    </div>

    <p style="font-size: 13px; color: #64748b; line-height: 1.5;">
      Pardner Circle UK provides transparent digital record management, automated payment reminders, and mutual accountability for trusted ROSCA groups across the United Kingdom.
    </p>
  `;

  const htmlContent = wrapTransactionalEmail({
    title: subject,
    recipientName,
    contentHtml,
    actionButton: {
      label: "Accept Invitation & Join Circle",
      url: inviteLink,
    },
  });

  // 1. Attempt Cloud Function direct call
  try {
    const sendInviteEmail = httpsCallable<{
      to: string;
      from: string;
      replyTo: string;
      subject: string;
      html: string;
      circleId: string;
      inviteCode: string;
      role: string;
    }, { messageId?: string }>(functions, "sendInviteEmail");

    const response = await sendInviteEmail({
      to: recipientEmail,
      from: EMAIL_CONFIG.FORMATTED_FROM,
      replyTo: EMAIL_CONFIG.REPLY_TO,
      subject,
      html: htmlContent,
      circleId,
      inviteCode,
      role,
    });

    return {
      success: true,
      method: "cloud_function",
      messageId: response.data?.messageId,
    };
  } catch (cloudFnErr) {
    console.warn("Cloud Function sendInviteEmail failed, falling back to Firestore triggers:", cloudFnErr);
  }

  // 2. Firestore mail collection trigger
  try {
    const mailDocRef = await addDoc(collection(db, "mail"), {
      to: [recipientEmail],
      from: EMAIL_CONFIG.FORMATTED_FROM,
      replyTo: EMAIL_CONFIG.REPLY_TO,
      message: {
        from: EMAIL_CONFIG.FORMATTED_FROM,
        replyTo: EMAIL_CONFIG.REPLY_TO,
        headers: {
          "From": EMAIL_CONFIG.FORMATTED_FROM,
          "Reply-To": EMAIL_CONFIG.REPLY_TO,
        },
        subject,
        html: htmlContent,
        text: `From: ${EMAIL_CONFIG.FORMATTED_FROM}\nReply-To: ${EMAIL_CONFIG.REPLY_TO}\n\nHello ${recipientName},\n\nYou are invited to join ${circleName} by ${invitedBy}. Use code ${inviteCode} or visit ${inviteLink}`,
      },
      metadata: {
        type: "INVITATION",
        sender: EMAIL_CONFIG.EMAIL_FROM,
        replyTo: EMAIL_CONFIG.REPLY_TO,
        circleId,
        inviteCode,
        createdAt: serverTimestamp(),
      },
    });

    return {
      success: true,
      method: "firestore_trigger",
      messageId: mailDocRef.id,
    };
  } catch (err) {
    console.error("Failed to trigger invitation email via Firestore:", err);
    return {
      success: false,
      method: "in_app_fallback",
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Sends an official payment receipt transactional email.
 * Uses official sender: Pardner Circle UK <admin@pardnercircleuk.com>
 */
export async function sendReceiptEmailNotification(
  payload: ReceiptEmailPayload
): Promise<EmailNotificationResult> {
  const {
    recipientEmail,
    recipientName = "Valued Member",
    circleName,
    amount,
    paymentReference,
    paidDate,
    receiptNumber,
  } = payload;

  const subject = `Official Contribution Receipt: £${amount} for ${circleName} [#${receiptNumber}]`;
  const contentHtml = `
    <p>Thank you for your punctual contribution. Your payment has been verified by the circle organiser and recorded on the platform ledger.</p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Receipt Number:</td>
          <td style="padding: 6px 0; text-align: right; font-weight: bold; font-family: monospace; color: #0f172a;">${receiptNumber}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Circle:</td>
          <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #0f172a;">${circleName}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Contribution Amount:</td>
          <td style="padding: 6px 0; text-align: right; font-weight: 800; color: #059669; font-size: 16px;">£${amount.toFixed(2)} GBP</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Payment Date:</td>
          <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #0f172a;">${paidDate}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Bank Reference:</td>
          <td style="padding: 6px 0; text-align: right; font-family: monospace; color: #0f172a;">${paymentReference}</td>
        </tr>
      </table>
    </div>

    <p style="font-size: 12px; color: #64748b;">
      A PDF copy of this receipt has also been archived to your personal Document Vault on Pardner Circle UK.
    </p>
  `;

  const htmlContent = wrapTransactionalEmail({
    title: subject,
    recipientName,
    contentHtml,
    actionButton: {
      label: "Download Receipt from Vault",
      url: window.location.origin,
    },
  });

  try {
    const mailDocRef = await addDoc(collection(db, "mail"), {
      to: [recipientEmail],
      from: EMAIL_CONFIG.FORMATTED_FROM,
      replyTo: EMAIL_CONFIG.REPLY_TO,
      message: {
        from: EMAIL_CONFIG.FORMATTED_FROM,
        replyTo: EMAIL_CONFIG.REPLY_TO,
        headers: {
          "From": EMAIL_CONFIG.FORMATTED_FROM,
          "Reply-To": EMAIL_CONFIG.REPLY_TO,
        },
        subject,
        html: htmlContent,
        text: `From: ${EMAIL_CONFIG.FORMATTED_FROM}\nReply-To: ${EMAIL_CONFIG.REPLY_TO}\n\nReceipt #${receiptNumber}\nContribution: £${amount} for ${circleName}\nReference: ${paymentReference}\nDate: ${paidDate}`,
      },
      metadata: {
        type: "RECEIPT",
        sender: EMAIL_CONFIG.EMAIL_FROM,
        replyTo: EMAIL_CONFIG.REPLY_TO,
        receiptNumber,
        createdAt: serverTimestamp(),
      },
    });

    return {
      success: true,
      method: "firestore_trigger",
      messageId: mailDocRef.id,
    };
  } catch (err) {
    console.error("Failed to trigger receipt email:", err);
    return {
      success: false,
      method: "in_app_fallback",
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Creates an in-app notification entry in Firestore for the specified member.
 */
async function createInAppNotification(
  userId: string,
  circleId: string,
  title: string,
  message: string
) {
  try {
    await addDoc(collection(db, "notifications"), {
      userId,
      circleId,
      title,
      message,
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn("Could not write in-app notification:", err);
  }
}
