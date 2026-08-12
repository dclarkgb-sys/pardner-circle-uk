import { httpsCallable } from "firebase/functions";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, functions } from "../firebase";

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

export interface EmailNotificationResult {
  success: boolean;
  method: "cloud_function" | "firestore_trigger" | "in_app_fallback";
  messageId?: string;
  error?: string;
}

/**
 * Sends an email notification to a circle member when their role changes.
 * Invokes Firebase Cloud Function trigger, with automatic fallback to Firestore document trigger.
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
    updatedBy = "Circle Admin",
  } = payload;

  const subject = `Role Update: You are now a ${newRole === "admin" ? "Circle Admin" : "Member"} in ${circleName}`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 8px;">
      <h2 style="color: #059669;">Pardner Circle UK</h2>
      <h3>Hello ${userName},</h3>
      <p>Your access role in <strong>${circleName}</strong> has been updated by <em>${updatedBy}</em>.</p>
      <div style="background-color: #f1f5f9; padding: 15px; border-radius: 6px; margin: 15px 0;">
        <p style="margin: 0; font-weight: bold;">New Role: <span style="color: #0d9488; text-transform: uppercase;">${newRole}</span></p>
      </div>
      <p>Log in to Pardner Circle UK to access your updated circle features and tools.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b;">Unity • Prosperity • Growth • Strength</p>
    </div>
  `;

  // 1. Attempt Cloud Function Callable trigger
  try {
    const sendRoleChangeEmail = httpsCallable<{
      to: string;
      subject: string;
      html: string;
      circleId: string;
      userId: string;
      newRole: string;
      type: string;
    }, { messageId?: string }>(functions, "sendRoleChangeEmail");

    const response = await sendRoleChangeEmail({
      to: userEmail,
      subject,
      html: htmlContent,
      circleId,
      userId,
      newRole,
      type: "ROLE_CHANGE",
    });

    // Also write to in-app notifications
    await createInAppNotification(userId, circleId, subject, `Your role in ${circleName} was changed to ${newRole}.`);

    return {
      success: true,
      method: "cloud_function",
      messageId: response.data?.messageId,
    };
  } catch (cloudFnError) {
    console.warn("Cloud Function direct call failed/unreachable, falling back to Firestore trigger extension:", cloudFnError);
  }

  // 2. Firestore Mail Collection Trigger (Firebase Trigger Email extension / Cloud Function Firestore Trigger)
  try {
    const mailDocRef = await addDoc(collection(db, "mail"), {
      to: [userEmail],
      message: {
        subject,
        html: htmlContent,
        text: `Hello ${userName}, your role in ${circleName} has been updated to ${newRole}.`,
      },
      metadata: {
        type: "ROLE_CHANGE",
        circleId,
        userId,
        newRole,
        createdAt: serverTimestamp(),
      },
    });

    // Also create in-app notification
    await createInAppNotification(userId, circleId, subject, `Your role in ${circleName} was changed to ${newRole}.`);

    return {
      success: true,
      method: "firestore_trigger",
      messageId: mailDocRef.id,
    };
  } catch (firestoreError) {
    console.error("Failed to write to Firestore mail trigger collection:", firestoreError);
    
    // In-app notification fallback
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
 * Invokes Firebase Cloud Function trigger, with fallback to Firestore document triggers.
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
    authorName = "Circle Admin",
    recipients,
  } = payload;

  const results: EmailNotificationResult[] = [];

  const subject = `New Announcement in ${circleName}: ${title}`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #059669;">Pardner Circle UK</h2>
      <h3 style="color: #0f172a;">📢 ${title}</h3>
      <p style="font-size: 13px; color: #64748b;">Posted by <strong>${authorName}</strong> in <strong>${circleName}</strong></p>
      <div style="background-color: #f8fafc; padding: 15px; border-left: 4px solid #059669; margin: 15px 0; border-radius: 4px;">
        <p style="margin: 0; line-height: 1.5;">${content.replace(/\n/g, "<br/>")}</p>
      </div>
      <p>Log into Pardner Circle UK to view full circle updates and participate in discussion.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b;">Unity • Prosperity • Growth • Strength</p>
    </div>
  `;

  // 1. Try single batch Cloud Function Callable if available
  try {
    const sendAnnouncementEmail = httpsCallable<{
      circleId: string;
      announcementId?: string;
      title: string;
      content: string;
      subject: string;
      html: string;
      recipients: Array<{ userId: string; email: string }>;
    }, { results?: EmailNotificationResult[] }>(functions, "sendAnnouncementEmail");

    const response = await sendAnnouncementEmail({
      circleId,
      announcementId,
      title,
      content,
      subject,
      html: htmlContent,
      recipients: recipients.map((r) => ({ userId: r.userId, email: r.email })),
    });

    // Create in-app notifications for all recipients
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
    console.warn("Cloud Function sendAnnouncementEmail call failed/unreachable, falling back to Firestore triggers:", cloudFnError);
  }

  // 2. Fallback: Write each notification to Firestore `mail` trigger collection
  for (const recipient of recipients) {
    try {
      const mailDocRef = await addDoc(collection(db, "mail"), {
        to: [recipient.email],
        message: {
          subject,
          html: htmlContent,
          text: `📢 Announcement from ${authorName} in ${circleName}: ${title}\n\n${content}`,
        },
        metadata: {
          type: "ANNOUNCEMENT",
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

/**
 * Sends an invitation email to join a circle via Cloud Function trigger or Firestore mail collection trigger.
 */
export async function sendCircleInviteEmail(
  payload: CircleInvitePayload
): Promise<EmailNotificationResult> {
  const {
    recipientEmail,
    recipientName = "Future Circle Member",
    circleId,
    circleName = "Pardner Circle",
    invitedBy = "Circle Admin",
    inviteCode,
    inviteLink,
    customMessage,
    role = "member",
  } = payload;

  const subject = `You're invited to join ${circleName} on Pardner Circle UK!`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; padding-bottom: 16px; border-bottom: 2px solid #059669;">
        <h2 style="color: #059669; margin: 0;">Pardner Circle UK</h2>
        <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Community Savings • Rotating Funds • Financial Trust</p>
      </div>

      <div style="padding: 20px 0;">
        <h3 style="color: #0f172a; margin-top: 0;">Hello ${recipientName},</h3>
        <p style="line-height: 1.6; color: #334155;">
          <strong>${invitedBy}</strong> has invited you to join the trusted rotating savings circle: <strong>${circleName}</strong> as a <strong>${role}</strong>.
        </p>

        ${customMessage ? `
          <div style="background-color: #f8fafc; padding: 14px 18px; border-left: 4px solid #0d9488; margin: 16px 0; border-radius: 4px; font-style: italic; color: #475569;">
            "${customMessage}"
          </div>
        ` : ''}

        <div style="background-color: #ecfdf5; border: 1px dashed #10b981; padding: 16px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: bold; color: #047857; uppercase;">Your Unique Invite Code</p>
          <span style="font-family: monospace; font-size: 22px; font-weight: bold; letter-spacing: 3px; color: #065f46; background: #ffffff; padding: 6px 16px; border-radius: 6px; display: inline-block;">${inviteCode}</span>
        </div>

        <div style="text-align: center; margin: 28px 0;">
          <a href="${inviteLink}" style="background-color: #059669; color: #ffffff; font-weight: bold; padding: 12px 28px; text-decoration: none; border-radius: 30px; display: inline-block; box-shadow: 0 4px 12px rgba(5, 150, 105, 0.25);">
            Accept Invitation & Join Circle
          </a>
        </div>

        <p style="font-size: 12px; color: #64748b; text-align: center;">
          Or copy and paste this link in your browser:<br/>
          <a href="${inviteLink}" style="color: #0d9488;">${inviteLink}</a>
        </p>
      </div>

      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <div style="text-align: center; font-size: 11px; color: #94a3b8;">
        <p style="margin: 0;">Pardner Circle UK — Non-custodial record management platform for trusted ROSCAs.</p>
        <p style="margin: 4px 0 0 0;">Unity • Prosperity • Growth • Strength</p>
      </div>
    </div>
  `;

  // 1. Attempt Cloud Function direct call
  try {
    const sendInviteEmail = httpsCallable<{
      to: string;
      subject: string;
      html: string;
      circleId: string;
      inviteCode: string;
      role: string;
    }, { messageId?: string }>(functions, "sendInviteEmail");

    const response = await sendInviteEmail({
      to: recipientEmail,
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
    console.warn("Cloud Function sendInviteEmail failed/unreachable, falling back to Firestore triggers:", cloudFnErr);
  }

  // 2. Firestore mail collection trigger
  try {
    const mailDocRef = await addDoc(collection(db, "mail"), {
      to: [recipientEmail],
      message: {
        subject,
        html: htmlContent,
        text: `You are invited to join ${circleName} by ${invitedBy}. Use code ${inviteCode} or visit ${inviteLink}`,
      },
      metadata: {
        type: "INVITATION",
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
