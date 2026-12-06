import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useCircleRole } from "../../../hooks/useCircleRole";
import { db } from "../../../firebase";
import {
  collection,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import {
  sendRoleChangeEmailNotification,
  sendAnnouncementEmailNotification,
} from "../../../services/emailNotificationService";
import { InviteMember } from "../../../components/admin/InviteMember";
import { Logo } from "../../../components/common/Logo";

type Params = {
  params?: {
    circleId: string;
  };
};

type Member = {
  id: string;
  role: string;
  name?: string;
  email?: string;
};

export default function CircleAdminDashboardPage({ params }: Params = {}) {
  const routerParams = useParams<{ circleId: string }>();
  const circleId = params?.circleId || routerParams.circleId || "";

  const [loading, setLoading] = useState(true);
  const [roleInfo, setRoleInfo] = useState<{ isMember: boolean; isCircleAdmin: boolean }>({
    isMember: false,
    isCircleAdmin: false,
  });
  const [members, setMembers] = useState<Member[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Announcement state
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");
  const [sendingAnnouncement, setSendingAnnouncement] = useState(false);
  const [announcementStatus, setAnnouncementStatus] = useState<string | null>(null);

  const fetchMembersAndRoles = useCallback(async () => {
    if (!circleId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const roleRes = await useCircleRole(circleId);
      setRoleInfo({
        isMember: roleRes.isMember,
        isCircleAdmin: roleRes.isCircleAdmin || roleRes.isGlobalAdmin,
      });

      if (roleRes.isMember || roleRes.isCircleAdmin || roleRes.isGlobalAdmin) {
        const membersSnap = await getDocs(
          collection(db, "circles", circleId, "members")
        );
        const fetchedMembers: Member[] = membersSnap.docs.map((d) => ({
          id: d.id,
          role: (d.data().role as string) ?? "member",
          name: d.data().name || d.data().displayName,
          email: d.data().email || "",
        }));
        setMembers(fetchedMembers);
      }
    } catch (err) {
      console.error("Error fetching circle admin data:", err);
    } finally {
      setLoading(false);
    }
  }, [circleId]);

  useEffect(() => {
    fetchMembersAndRoles();
  }, [fetchMembersAndRoles]);

  async function promoteToAdmin(memberOrId: Member | string) {
    const memberId = typeof memberOrId === "string" ? memberOrId : memberOrId.id;
    const targetMember = typeof memberOrId === "string" ? members.find((m) => m.id === memberId) : memberOrId;
    const memberName = targetMember?.name || memberId;
    const memberEmail = targetMember?.email || "";
    const oldRole = targetMember?.role || "member";

    setActionLoading(memberId);
    try {
      const memberRef = doc(db, "circles", circleId, "members", memberId);
      await updateDoc(memberRef, { role: "admin" });

      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: "admin" } : m))
      );

      // Trigger Email Notification only when member has a valid email address
      if (memberEmail) {
        await sendRoleChangeEmailNotification({
          userId: memberId,
          userEmail: memberEmail,
          userName: memberName,
          circleId,
          newRole: "admin",
          oldRole,
        });
      }
    } catch (err) {
      console.error("Failed to promote member:", err);
    } finally {
      setActionLoading(null);
    }
  }

  async function demoteToMember(memberOrId: Member | string) {
    const memberId = typeof memberOrId === "string" ? memberOrId : memberOrId.id;
    const targetMember = typeof memberOrId === "string" ? members.find((m) => m.id === memberId) : memberOrId;
    const memberName = targetMember?.name || memberId;
    const memberEmail = targetMember?.email || "";
    const oldRole = targetMember?.role || "admin";

    setActionLoading(memberId);
    try {
      const memberRef = doc(db, "circles", circleId, "members", memberId);
      await updateDoc(memberRef, { role: "member" });

      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: "member" } : m))
      );

      // Trigger Email Notification only when member has a valid email address
      if (memberEmail) {
        await sendRoleChangeEmailNotification({
          userId: memberId,
          userEmail: memberEmail,
          userName: memberName,
          circleId,
          newRole: "member",
          oldRole,
        });
      }
    } catch (err) {
      console.error("Failed to demote member:", err);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleSendAnnouncement(title: string, content: string) {
    if (!title.trim() || !content.trim()) return;

    setSendingAnnouncement(true);
    setAnnouncementStatus(null);

    try {
      const recipients = members
        .filter((m) => Boolean(m.email))
        .map((m) => ({
          userId: m.id,
          email: m.email!,
          name: m.name,
        }));

      await sendAnnouncementEmailNotification({
        circleId,
        title,
        content,
        recipients,
      });

      setAnnouncementStatus(`Announcement posted and email triggers dispatched to ${recipients.length} members!`);
      setAnnouncementTitle("");
      setAnnouncementContent("");
    } catch (err) {
      console.error("Failed to send announcement notification:", err);
      setAnnouncementStatus("Failed to send announcement email notifications.");
    } finally {
      setSendingAnnouncement(false);
    }
  }

  async function postAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    await handleSendAnnouncement(announcementTitle, announcementContent);
  }

  if (!circleId) {
    return (
      <div className="p-6 text-slate-300 bg-slate-900/80 rounded-xl m-4 border border-slate-800 text-sm">
        No circle selected. Choose a circle you administer from your dashboard.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6 text-slate-300 text-sm flex items-center justify-center min-h-[300px]">
        Loading Circle Admin Dashboard...
      </div>
    );
  }

  if (!roleInfo.isMember && !roleInfo.isCircleAdmin) {
    return (
      <div className="p-6 text-amber-400 bg-slate-900/80 rounded-xl m-4 border border-amber-500/30 text-sm">
        Not a member of this circle.
      </div>
    );
  }

  if (!roleInfo.isCircleAdmin) {
    return (
      <div className="p-6 text-amber-400 bg-slate-900/80 rounded-xl m-4 border border-amber-500/30 text-sm">
        Only circle admins can access this dashboard.
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <header className="flex justify-center pb-2">
        <Logo variant="stacked" size="lg" theme="dark" showTagline={true} />
      </header>

      {/* Post Circle Announcement with Email Notifications */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
        <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
          <span>📢</span> Send Circle Announcement & Email Notification
        </h2>
        
        <form onSubmit={postAnnouncement} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Announcement Title
            </label>
            <input
              type="text"
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
              placeholder="e.g. Next Payout Handout Date & Meeting"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Message Content
            </label>
            <textarea
              value={announcementContent}
              onChange={(e) => setAnnouncementContent(e.target.value)}
              placeholder="Enter details to be emailed to circle members..."
              rows={3}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={sendingAnnouncement}
            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 transition disabled:opacity-50 cursor-pointer"
          >
            {sendingAnnouncement ? "Broadcasting & Triggering Emails..." : "Broadcast & Trigger Email Notifications"}
          </button>

          {announcementStatus && (
            <p className="text-xs text-emerald-400 mt-2 font-medium">
              {announcementStatus}
            </p>
          )}
        </form>
      </section>

      {/* Invite Member Section */}
      <InviteMember circleId={circleId} onInviteSent={fetchMembersAndRoles} />

      {/* Circle Members & Role Management */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-100">
          Members in this circle
        </h2>

        <div className="space-y-2">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-lg bg-slate-900/60 px-3 py-2 text-xs text-slate-100 border border-slate-800"
            >
              <div className="flex flex-col">
                <span className="font-semibold">{member.name || member.id}</span>
                {member.email && <span className="text-[0.7rem] text-slate-400">{member.email}</span>}
                <span className="text-[0.7rem] uppercase tracking-wide text-emerald-300">
                  {member.role}
                </span>
              </div>

              <div className="flex gap-2">
                {member.role !== "admin" && (
                  <button
                    disabled={actionLoading === member.id}
                    className="rounded-full bg-emerald-500 hover:bg-emerald-400 px-3 py-1 text-[0.7rem] font-semibold text-slate-900 transition disabled:opacity-50 cursor-pointer"
                    onClick={() => promoteToAdmin(member)}
                  >
                    {actionLoading === member.id ? "Promoting & Notifying..." : "Promote to admin"}
                  </button>
                )}
                {member.role === "admin" && (
                  <button
                    disabled={actionLoading === member.id}
                    className="rounded-full bg-amber-500 hover:bg-amber-400 px-3 py-1 text-[0.7rem] font-semibold text-slate-900 transition disabled:opacity-50 cursor-pointer"
                    onClick={() => demoteToMember(member)}
                  >
                    {actionLoading === member.id ? "Demoting & Notifying..." : "Demote to member"}
                  </button>
                )}
              </div>
            </div>
          ))}

          {members.length === 0 && (
            <div className="text-[0.75rem] text-slate-400">
              No members found in this circle yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

