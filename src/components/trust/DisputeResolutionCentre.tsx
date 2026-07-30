import React, { useState } from 'react';
import { 
  LifeBuoy, 
  Send, 
  Paperclip, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ShieldAlert, 
  X, 
  MessageSquare, 
  FileCheck 
} from 'lucide-react';
import { SupportTicket, SupportTicketCategory } from '../../types';

interface Props {
  userEmail?: string;
  userName?: string;
}

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    ticketId: 'TICK-9081',
    userId: 'user_member_1',
    userName: 'Aisha Member',
    userEmail: 'aisha@example.com',
    subject: 'Verification query for payment reference #PAY-9921',
    category: 'payment_issue',
    message: 'Submitted payment reference on Friday, waiting for organiser confirmation.',
    status: 'in_progress',
    createdAt: '2026-07-26 14:30',
    circleName: 'London Entrepreneurs Pot'
  },
  {
    ticketId: 'TICK-8120',
    userId: 'user_member_1',
    userName: 'Aisha Member',
    userEmail: 'aisha@example.com',
    subject: 'Request to update preferred payment frequency',
    category: 'general',
    message: 'Wanted to check if I can switch to fortnightly on my next Circle.',
    status: 'resolved',
    createdAt: '2026-06-10 10:15'
  }
];

export const DisputeResolutionCentre: React.FC<Props> = ({ userEmail = 'member@example.com', userName = 'Valued Member' }) => {
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Form State
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportTicketCategory>('payment_issue');
  const [message, setMessage] = useState('');
  const [circleName, setCircleName] = useState('London Entrepreneurs Pot');
  const [evidenceFileName, setEvidenceFileName] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message) return;

    const newTicket: SupportTicket = {
      ticketId: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: 'user_member_1',
      userName,
      userEmail,
      subject,
      category,
      message,
      status: 'open',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      circleName,
      evidenceUrl: evidenceFileName ? `https://storage.pardnercircle.uk/evidence/${evidenceFileName}` : undefined
    };

    setTickets([newTicket, ...tickets]);
    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false);
      setShowCreateModal(false);
      setSubject('');
      setMessage('');
      setEvidenceFileName(null);
    }, 1500);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">Open</span>;
      case 'in_progress':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300">In Progress</span>;
      case 'resolved':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">Resolved</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">Closed</span>;
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-emerald-800" />
            <h3 className="font-serif font-bold text-lg text-slate-900">Dispute Resolution & Support Centre</h3>
          </div>
          <p className="text-xs text-slate-500">Structured mediator support for payment queries, organiser issues, and member communication</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold text-xs rounded-xl shadow transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Send className="w-4 h-4" /> Open Support Ticket
        </button>
      </div>

      {/* Existing Tickets List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Your Active & Historical Tickets</h4>
        
        {tickets.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs border border-dashed rounded-2xl">
            No support tickets submitted yet.
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div key={t.ticketId} className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 hover:border-slate-300 transition space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">{t.ticketId}</span>
                    <span className="text-xs font-bold text-slate-900">{t.subject}</span>
                  </div>
                  {getStatusBadge(t.status)}
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">{t.message}</p>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <span>Category: <strong className="text-slate-700 capitalize">{t.category.replace('_', ' ')}</strong></span>
                    {t.circleName && <span>Circle: <strong className="text-slate-700">{t.circleName}</strong></span>}
                  </div>
                  <span>Submitted: {t.createdAt}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ticket Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <div className="bg-emerald-900 text-white px-6 py-4 flex items-center justify-between border-b border-emerald-800">
              <div className="flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-amber-400" />
                <h3 className="font-serif font-bold text-sm text-amber-300">Submit Resolution Request</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-emerald-200 hover:text-white rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedSuccess ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto animate-bounce" />
                <h4 className="font-serif font-bold text-lg text-slate-900">Ticket Submitted Successfully</h4>
                <p className="text-xs text-slate-500">Our platform mediator will review your request and update you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
                
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-emerald-800 focus:outline-none font-medium"
                  >
                    <option value="payment_issue">Payment Issue / Reference Query</option>
                    <option value="organiser_issue">Organiser Administration Issue</option>
                    <option value="member_communication">Member Communication Dispute</option>
                    <option value="technical_problem">Technical Problem / App Error</option>
                    <option value="general">General Support Enquiry</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Subject Summary</label>
                  <input
                    type="text"
                    required
                    placeholder="Brief title of your enquiry..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-800 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Related Circle</label>
                  <input
                    type="text"
                    value={circleName}
                    onChange={(e) => setCircleName(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-800 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Detailed Message</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Provide details, dates, or payment references..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-800 focus:outline-none resize-none"
                  />
                </div>

                {/* Simulated File Upload */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Attach Evidence / Screenshot (Optional)</label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl border border-slate-300 font-bold text-slate-700 transition flex items-center gap-1.5 cursor-pointer">
                      <Paperclip className="w-4 h-4 text-slate-500" />
                      <span>{evidenceFileName || 'Choose File'}</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setEvidenceFileName(e.target.files[0].name);
                          }
                        }}
                      />
                    </label>
                    {evidenceFileName && (
                      <button
                        type="button"
                        onClick={() => setEvidenceFileName(null)}
                        className="text-slate-400 hover:text-rose-600 text-xs"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold rounded-xl shadow transition"
                  >
                    Submit Ticket
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
