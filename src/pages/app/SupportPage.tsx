import React, { useState } from 'react';
import { 
  HelpCircle, 
  Mail, 
  Phone, 
  ShieldCheck, 
  Send, 
  CheckCircle2, 
  Clock, 
  FileQuestion 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export const SupportPage: React.FC = () => {
  const { submitSupportTicket } = useApp();
  const { userProfile } = useAuth();

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<'general' | 'dispute' | 'compliance' | 'payment_issue'>('general');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    await submitSupportTicket({
      subject: subject || 'Help Request',
      category,
      message,
    });

    setIsSubmitted(true);
    setSubject('');
    setMessage('');
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Help & Support Desk</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Dedicated assistance for circle organisers, members, and UK community savings governance.
        </p>
      </div>

      {/* Direct Contact Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-start gap-4">
          <div className="p-3 bg-amber-50 text-amber-900 rounded-2xl shrink-0">
            <Mail className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Support Email</span>
            <a
              href="mailto:admin@pardnercircleuk.com"
              className="text-sm font-extrabold text-emerald-800 hover:underline block"
            >
              admin@pardnercircleuk.com
            </a>
            <p className="text-[11px] text-slate-500">Response within 24 hours on business days</p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-start gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-2xl shrink-0">
            <Phone className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Direct UK Phone Line</span>
            <a
              href="tel:07303022024"
              className="text-sm font-extrabold text-slate-900 hover:underline block"
            >
              07303 022024
            </a>
            <p className="text-[11px] text-slate-500">Monday to Friday 9:00 AM – 5:30 PM GMT</p>
          </div>
        </div>
      </div>

      {/* Submit Support Ticket Form */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h3 className="text-base font-bold text-slate-900">Send an Enquiry / Ticket</h3>
          <p className="text-xs text-slate-500">
            Need assistance with a circle schedule, digital receipt dispute, or organiser controls?
          </p>
        </div>

        {isSubmitted && (
          <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Support request received. A ticket reference has been logged.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Schedule adjustment question"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none"
              >
                <option value="general">General Support</option>
                <option value="payment_issue">Contribution & Receipt Verification</option>
                <option value="dispute">Rotation Schedule Resolution</option>
                <option value="compliance">Governance & Non-custodial Rules</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Your Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Please provide details about your question or issue..."
              rows={4}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            className="py-2.5 px-6 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Submit Ticket</span>
          </button>
        </form>
      </div>
    </div>
  );
};
