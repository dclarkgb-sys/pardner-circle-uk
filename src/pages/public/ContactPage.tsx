import React, { useState } from 'react';
import { PublicNavbar } from '../../components/public/PublicNavbar';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export const ContactPage: React.FC = () => {
  const { submitSupportTicket } = useApp();
  const { currentUser } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setErrorMsg(null);
    if (!currentUser) {
      setErrorMsg('Please sign in to submit an authenticated support ticket, or email admin@pardnercircleuk.com directly.');
      return;
    }
    try {
      await submitSupportTicket({
        subject: `Public Enquiry from ${name || email}`,
        category: 'general',
        message: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      });
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
      setTimeout(() => setSent(false), 4000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit ticket. Please email admin@pardnercircleuk.com.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <PublicNavbar />

      <main className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center space-y-3">
            <span className="px-3 py-1 bg-emerald-900/60 text-emerald-300 text-xs font-bold rounded-full border border-emerald-700">
              Get in Touch
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Contact Pardner Circle UK</h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
              Have questions about setting up your circle or community governance? We are here to support you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Contact info cards */}
            <div className="space-y-4">
              <div className="p-6 bg-slate-800 rounded-3xl border border-slate-700 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-900 text-emerald-300 rounded-xl">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Telephone Support</span>
                    <a href="tel:07303022024" className="text-base font-extrabold text-white hover:text-amber-400 transition">
                      07303 022024
                    </a>
                  </div>
                </div>
                <p className="text-xs text-slate-400 pl-11">Monday – Friday: 9:00 AM – 5:30 PM GMT</p>
              </div>

              <div className="p-6 bg-slate-800 rounded-3xl border border-slate-700 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-950 text-amber-300 rounded-xl">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Email Inquiries</span>
                    <a href="mailto:admin@pardnercircleuk.com" className="text-base font-extrabold text-white hover:text-amber-400 transition">
                      admin@pardnercircleuk.com
                    </a>
                  </div>
                </div>
                <p className="text-xs text-slate-400 pl-11">We respond to all tickets within 24 business hours</p>
              </div>

              <div className="p-6 bg-slate-800 rounded-3xl border border-slate-700 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-950 text-blue-300 rounded-xl">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">UK Community Hub</span>
                    <span className="text-sm font-bold text-white block">London, United Kingdom</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="p-6 sm:p-8 bg-slate-800 rounded-3xl border border-slate-700 space-y-4">
              <h3 className="text-lg font-bold text-white">Send Us a Message</h3>

              {errorMsg && (
                <div className="p-3.5 bg-rose-950/70 rounded-xl border border-rose-700 text-rose-200 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {sent && (
                <div className="p-3.5 bg-emerald-950/80 rounded-xl border border-emerald-700 text-emerald-200 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Thank you! Your message has been sent to our UK team.</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@domain.co.uk"
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={4}
                    placeholder="How can we help your circle?"
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
