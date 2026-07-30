import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Users, 
  Calendar, 
  PoundSterling, 
  ShieldCheck, 
  MessageSquare, 
  Send, 
  LogOut, 
  CheckCircle2, 
  Clock, 
  Award, 
  Info,
  Check,
  Activity
} from 'lucide-react';
import { Circle, Membership, Contribution, Message } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { TrustDashboard } from '../trust/TrustDashboard';
import { CompletionCertificateModal } from '../common/CompletionCertificateModal';

interface Props {
  circle: Circle;
  memberships: Membership[];
  contributions: Contribution[];
  messages: Message[];
  onSendMessage: (circleId: string, content: string) => void;
  onRequestLeave: (circleId: string) => void;
  onBack: () => void;
}

export const CircleDetailsView: React.FC<Props> = ({
  circle,
  memberships,
  contributions,
  messages,
  onSendMessage,
  onRequestLeave,
  onBack,
}) => {
  const { userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'trust' | 'roster' | 'chat' | 'history'>('trust');
  const [chatInput, setChatInput] = useState('');
  const [leaveRequested, setLeaveRequested] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  const myMembership = memberships.find(m => m.userId === userProfile?.userId || m.userEmail === userProfile?.email);
  const circleMembers = memberships.filter(m => m.circleId === circle.circleId);
  const circleContributions = contributions.filter(c => c.circleId === circle.circleId);
  const circleMessages = messages.filter(m => m.circleId === circle.circleId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendMessage(circle.circleId, chatInput);
    setChatInput('');
  };

  const handleLeave = () => {
    onRequestLeave(circle.circleId);
    setLeaveRequested(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Back Button & Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <div className="flex items-center gap-2">
          {circle.status === 'completed' && (
            <button
              onClick={() => setShowCertificate(true)}
              className="px-3.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-full shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" /> Certificate
            </button>
          )}
          <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-3 py-1 rounded-full border border-emerald-200 uppercase">
            Status: {circle.status}
          </span>
        </div>
      </div>

      {/* Circle Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="space-y-3 relative z-10 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-emerald-800/80 px-3 py-1 rounded-full">
            {circle.paymentFrequency.toUpperCase()} ROTATION
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            {circle.circleName}
          </h2>
          <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
            {circle.description}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-emerald-800/80 text-xs text-emerald-200">
            <div>
              <span className="text-[10px] text-emerald-400 block uppercase font-bold">Contribution</span>
              <span className="text-lg font-bold text-white">£{circle.contributionAmount}</span>
            </div>
            <div>
              <span className="text-[10px] text-emerald-400 block uppercase font-bold">Total Pot Value</span>
              <span className="text-lg font-bold text-amber-400">
                £{(circle.contributionAmount * circle.currentMembers).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-emerald-400 block uppercase font-bold">Members</span>
              <span className="text-lg font-bold text-white">{circle.currentMembers} / {circle.maximumMembers}</span>
            </div>
            <div>
              <span className="text-[10px] text-emerald-400 block uppercase font-bold">Your Hand Date</span>
              <span className="text-sm font-bold text-amber-300">{myMembership?.handDate || '1st March 2026'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 text-xs font-semibold gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('trust')}
          className={`pb-3 transition flex items-center gap-2 shrink-0 ${
            activeTab === 'trust' 
              ? 'border-b-2 border-emerald-700 text-emerald-900 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-800" /> Trust & Transparency
        </button>
        <button
          onClick={() => setActiveTab('roster')}
          className={`pb-3 transition flex items-center gap-2 shrink-0 ${
            activeTab === 'roster' 
              ? 'border-b-2 border-emerald-700 text-emerald-900 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" /> Rotation Schedule & Roster ({circleMembers.length})
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`pb-3 transition flex items-center gap-2 shrink-0 ${
            activeTab === 'chat' 
              ? 'border-b-2 border-emerald-700 text-emerald-900 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Circle Group Board ({circleMessages.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 transition flex items-center gap-2 shrink-0 ${
            activeTab === 'history' 
              ? 'border-b-2 border-emerald-700 text-emerald-900 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" /> Payment Logs ({circleContributions.length})
        </button>
      </div>

      {/* Tab Content: Trust Dashboard */}
      {activeTab === 'trust' && (
        <TrustDashboard
          circle={circle}
          membership={myMembership}
          contributions={contributions}
          userProfile={userProfile}
          onOpenCertificate={() => setShowCertificate(true)}
        />
      )}

      {/* Tab Content: Roster */}
      {activeTab === 'roster' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-base">Rotation Schedule</h3>
              <p className="text-xs text-slate-500">Order in which each member receives the full collected pot</p>
            </div>
            {leaveRequested ? (
              <span className="text-xs bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-semibold">
                Leave Request Pending Organiser Review
              </span>
            ) : (
              <button
                onClick={handleLeave}
                className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-xl transition"
              >
                <LogOut className="w-3.5 h-3.5" /> Leave Circle
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden text-xs">
            {circleMembers.map((m) => {
              const isMe = m.userId === userProfile?.userId || m.userEmail === userProfile?.email;
              return (
                <div 
                  key={m.userId || m.userEmail}
                  className={`p-3.5 flex items-center justify-between transition ${
                    isMe ? 'bg-amber-50/70 border-l-4 border-l-amber-500' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-800 text-amber-400 font-bold text-xs flex items-center justify-center shrink-0">
                      #{m.rotationPosition}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 block">
                        {m.userName || m.userEmail} {isMe && <span className="text-[10px] text-amber-800 bg-amber-200 px-1.5 py-0.5 rounded font-bold ml-1">YOU</span>}
                      </span>
                      <span className="text-[11px] text-slate-500">Joined: {m.joinedDate}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Scheduled Hand Date</span>
                    <span className="font-bold text-emerald-800">{m.handDate || 'TBD'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab Content: Group Board / Chat */}
      {activeTab === 'chat' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-serif font-bold text-slate-900 text-base">Circle Message Board</h3>
            <p className="text-xs text-slate-500">Post updates, announcements, or messages for circle members</p>
          </div>

          <div className="max-h-80 overflow-y-auto space-y-3 p-2 bg-slate-50 rounded-2xl border border-slate-200/60">
            {circleMessages.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                No messages yet. Post the first message to your circle!
              </div>
            ) : (
              circleMessages.map((msg) => (
                <div key={msg.messageId} className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs space-y-1 text-xs">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-emerald-800">{msg.senderName}</span>
                    <span className="text-slate-400">
                      {new Date(msg.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-800 leading-relaxed">{msg.content}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 pt-2">
            <input
              type="text"
              placeholder="Type a message to the circle..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5 text-amber-400" /> Send
            </button>
          </form>
        </div>
      )}

      {/* Tab Content: Payment Logs */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-slate-900 text-base">Payment & Contribution Log</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="p-3">Member</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {circleContributions.map((c) => (
                  <tr key={c.contributionId} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-900">{c.memberName || 'Member'}</td>
                    <td className="p-3 font-bold text-slate-900">£{c.amount}</td>
                    <td className="p-3 text-slate-600">{c.dueDate}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        c.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-500 text-[11px]">{c.paymentReference || 'Direct Bank Transfer'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Completion Certificate Modal */}
      {showCertificate && (
        <CompletionCertificateModal
          circle={circle}
          userProfile={userProfile}
          onClose={() => setShowCertificate(false)}
        />
      )}

    </div>
  );
};
