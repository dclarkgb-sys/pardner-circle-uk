import React, { useState, useEffect, useCallback } from "react";
import {
  UserPlus,
  Copy,
  Check,
  Mail,
  Send,
  Share2,
  RefreshCw,
  Sparkles,
  Clock,
  Trash2,
  ShieldAlert,
} from "lucide-react";
import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { db } from "../../firebase";
import { sendCircleInviteEmail } from "../../services/emailNotificationService";

interface InviteMemberProps {
  circleId: string;
  circleName?: string;
  adminName?: string;
  onInviteSent?: () => void;
}

interface PendingInvite {
  id: string;
  email: string;
  name?: string;
  role: string;
  inviteCode: string;
  inviteLink: string;
  createdAt: string;
  status: "pending" | "sent";
}

export const InviteMember: React.FC<InviteMemberProps> = ({
  circleId,
  circleName = "Pardner Circle",
  adminName = "Circle Admin",
  onInviteSent,
}) => {
  // Generate code function
  const generateCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "PCUK-";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const [inviteCode, setInviteCode] = useState<string>(generateCode());
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [selectedRole, setSelectedRole] = useState<"member" | "admin">("member");
  const [customMessage, setCustomMessage] = useState("");

  const [copySuccess, setCopySuccess] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [loadingInvites, setLoadingInvites] = useState(true);

  // Computed invite link
  const inviteLink = `${window.location.origin}/community?circleId=${encodeURIComponent(
    circleId
  )}&inviteCode=${inviteCode}`;

  // Fetch invitation history from Firestore
  const fetchInvitations = useCallback(async () => {
    if (!circleId) return;
    setLoadingInvites(true);
    try {
      const q = query(
        collection(db, "circles", circleId, "invitations"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const invitesList: PendingInvite[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          email: data.email || "Unknown Email",
          name: data.name || "",
          role: data.role || "member",
          inviteCode: data.inviteCode || "",
          inviteLink: data.inviteLink || "",
          createdAt: data.createdAt?.toDate?.()
            ? data.createdAt.toDate().toLocaleDateString()
            : new Date().toLocaleDateString(),
          status: data.status || "sent",
        };
      });
      setPendingInvites(invitesList);
    } catch (err) {
      console.warn("Could not fetch Firestore invitations list:", err);
    } finally {
      setLoadingInvites(false);
    }
  }, [circleId]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 3000);
  };

  const handleRegenerateCode = () => {
    setInviteCode(generateCode());
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmail.trim()) return;

    setSending(true);
    setStatusMessage(null);

    try {
      // 1. Dispatch Email Trigger Service
      const result = await sendCircleInviteEmail({
        recipientEmail: recipientEmail.trim(),
        recipientName: recipientName.trim() || undefined,
        circleId,
        circleName,
        invitedBy: adminName,
        inviteCode,
        inviteLink,
        customMessage: customMessage.trim() || undefined,
        role: selectedRole,
      });

      // 2. Persist Invitation in Firestore
      const newInviteDoc = await addDoc(collection(db, "circles", circleId, "invitations"), {
        email: recipientEmail.trim(),
        name: recipientName.trim() || "",
        role: selectedRole,
        inviteCode,
        inviteLink,
        createdAt: serverTimestamp(),
        status: "sent",
      });

      // Update local state
      setPendingInvites((prev) => [
        {
          id: newInviteDoc.id,
          email: recipientEmail.trim(),
          name: recipientName.trim(),
          role: selectedRole,
          inviteCode,
          inviteLink,
          createdAt: new Date().toLocaleDateString(),
          status: "sent",
        },
        ...prev,
      ]);

      setStatusMessage({
        text: `Invitation email dispatched to ${recipientEmail.trim()} (Method: ${result.method})`,
      });

      // Reset form & generate fresh code for next invite
      setRecipientEmail("");
      setRecipientName("");
      setCustomMessage("");
      setInviteCode(generateCode());

      if (onInviteSent) {
        onInviteSent();
      }
    } catch (err) {
      console.error("Failed to send circle invite:", err);
      setStatusMessage({
        text: err instanceof Error ? err.message : "Failed to send invitation email.",
        isError: true,
      });
    } finally {
      setSending(false);
    }
  };

  const handleRevokeInvite = async (inviteId: string) => {
    try {
      await deleteDoc(doc(db, "circles", circleId, "invitations", inviteId));
      setPendingInvites((prev) => prev.filter((i) => i.id !== inviteId));
    } catch (err) {
      console.error("Failed to revoke invitation:", err);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Invite Members to Circle
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full">
                Admin Control
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Generate a unique invitation link or send an automated invitation email directly.
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Link Generator + Direct Email Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Unique Invite Link Generator */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-xl p-4 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5" /> Unique Invitation Link
              </span>
              <button
                type="button"
                onClick={handleRegenerateCode}
                className="text-[11px] text-slate-400 hover:text-emerald-400 transition flex items-center gap-1 cursor-pointer"
                title="Generate new unique code"
              >
                <RefreshCw className="w-3 h-3" /> New Code
              </button>
            </div>

            {/* Invite Code Display */}
            <div className="flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-xs text-slate-400">Active Code:</span>
              <span className="font-mono text-sm font-bold tracking-widest text-emerald-400 bg-slate-950 px-2.5 py-1 rounded border border-emerald-500/30">
                {inviteCode}
              </span>
            </div>

            {/* Link Copy Box */}
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Shareable Joining Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteLink}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono focus:outline-none truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`px-3.5 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    copySuccess
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-amber-500 hover:bg-amber-400 text-slate-950"
                  }`}
                >
                  {copySuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/60">
              Anyone with this link and unique invite code can request to join{" "}
              <strong className="text-slate-200">{circleName}</strong>. You can approve or reject pending requests in your member roster.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            Direct emails automatically include your custom code & link.
          </div>
        </div>

        {/* Right Column: Direct Email Invitation Form */}
        <form
          onSubmit={handleSendInvite}
          className="bg-slate-950/70 border border-slate-800/90 rounded-xl p-4 space-y-3.5"
        >
          <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" /> Send Direct Email Invitation
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Recipient Email <span className="text-amber-400">*</span>
              </label>
              <input
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="newmember@example.co.uk"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Full Name (Optional)
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Grace Thomas"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Assign Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as "member" | "admin")}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="member">Regular Member</option>
                <option value="admin">Circle Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Official Platform Sender
              </label>
              <div className="w-full bg-slate-900/80 border border-emerald-900/40 rounded-lg px-3 py-2 text-xs text-emerald-300 font-mono flex items-center justify-between">
                <span>admin@pardnercircleuk.com</span>
                <span className="text-[10px] text-slate-400 font-sans">({adminName})</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-300 mb-1">
              Personal Note / Welcome Message
            </label>
            <textarea
              rows={2}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="e.g. Welcome to our monthly family savings circle! First contribution is due on the 1st."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={sending || !recipientEmail.trim()}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {sending ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Dispatching Email...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" /> Send Email Invitation
              </>
            )}
          </button>

          {statusMessage && (
            <div
              className={`p-2.5 rounded-lg text-xs font-medium border ${
                statusMessage.isError
                  ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                  : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </form>
      </div>

      {/* Invitation Log / History */}
      <div className="border-t border-slate-800 pt-4 space-y-3">
        <h3 className="text-xs font-semibold text-slate-200 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> Sent Invitations Log ({pendingInvites.length})
          </span>
          <button
            type="button"
            onClick={fetchInvitations}
            className="text-[10px] text-slate-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Refresh Log
          </button>
        </h3>

        {loadingInvites ? (
          <div className="text-xs text-slate-400 py-3 text-center">Loading invitations log...</div>
        ) : pendingInvites.length === 0 ? (
          <div className="text-xs text-slate-500 p-3 bg-slate-950/50 rounded-lg border border-slate-800/60 text-center">
            No pending invitations sent yet for this circle.
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {pendingInvites.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between bg-slate-950/60 border border-slate-800/80 px-3 py-2 rounded-lg text-xs"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-200">
                    {inv.name ? `${inv.name} (${inv.email})` : inv.email}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                    <span className="font-mono text-emerald-400 bg-slate-900 px-1.5 py-0.2 rounded border border-emerald-500/20">
                      {inv.inviteCode}
                    </span>
                    <span>• Role: <span className="uppercase text-slate-300">{inv.role}</span></span>
                    <span>• Sent: {inv.createdAt}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {inv.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRevokeInvite(inv.id)}
                    className="p-1 text-slate-500 hover:text-amber-400 transition cursor-pointer"
                    title="Revoke / Delete invitation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
