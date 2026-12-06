import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare, AlertCircle } from 'lucide-react';
import { db, collection, addDoc } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';

export const Contact: React.FC = () => {
  const { userProfile, currentUser } = useAuth();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('General Query');
  const [message, setMessage] = useState('');
  const [name, setName] = useState(userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : '');
  const [email, setEmail] = useState(userProfile?.email || '');
  
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!currentUser) {
      setErrorMsg('Please sign in to submit an in-app support ticket, or contact admin@pardnercircleuk.com / 07303 022024 directly.');
      return;
    }
    setLoading(true);
    try {
      await addDoc(collection(db, 'supportTickets'), {
        ticketId: `tkt_${Date.now()}`,
        userId: currentUser.uid,
        userName: name,
        userEmail: email,
        subject,
        category,
        message,
        status: 'open',
        createdAt: new Date().toISOString()
      });
      setSubmitted(true);
      setSubject('');
      setMessage('');
    } catch (err: any) {
      console.warn('Support ticket creation error:', err);
      setErrorMsg(err?.message || 'Unable to submit support ticket. Please email admin@pardnercircleuk.com.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16 bg-slate-50 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100/70 px-3 py-1 rounded-full">
            Support & Enquiries
          </span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">
            Get in Touch with Our Team
          </h2>
          <p className="text-slate-600 text-sm">
            Have a question about managing your circle or need assistance? We are here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          
          {/* Contact Details */}
          <div className="bg-emerald-900 text-white rounded-3xl p-8 space-y-6 shadow-lg flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="font-serif font-bold text-xl text-amber-400">
                Pardner Circle UK Support
              </h3>
              <p className="text-emerald-100 text-xs leading-relaxed">
                Our support team is dedicated to helping community leaders and circle members across the UK.
              </p>

              <div className="space-y-3 pt-4 text-xs text-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-800 rounded-lg text-amber-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-semibold text-emerald-300">Email Contact</span>
                    <a href="mailto:admin@pardnercircleuk.com" className="hover:underline font-mono">admin@pardnercircleuk.com</a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-800 rounded-lg text-amber-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-semibold text-emerald-300">Direct Phone Line</span>
                    <a href="tel:07303022024" className="hover:underline font-mono">07303 022024</a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-800 rounded-lg text-amber-400">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-semibold text-emerald-300">Platform Owner</span>
                    <span className="font-semibold text-white">Pardner Circle UK</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-800 rounded-lg text-amber-400">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span>London & Manchester Hubs, UK</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-950/80 rounded-2xl border border-emerald-800 text-[11px] text-emerald-200">
              Average response time: Under 4 hours during UK business hours.
            </div>
          </div>

          {/* Ticket Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-serif font-bold text-xl text-slate-900">Message Received!</h3>
                <p className="text-slate-600 text-xs max-w-md mx-auto">
                  Thank you for reaching out. A support ticket has been created and sent to our community team.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 bg-emerald-800 text-white font-bold text-xs rounded-xl hover:bg-emerald-900 transition"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-serif font-bold text-lg text-slate-900">Send Support Ticket</h3>

                {errorMsg && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.co.uk"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    >
                      <option value="General Query">General Query</option>
                      <option value="Circle Setup">Circle Setup Help</option>
                      <option value="Account">Account & Profile</option>
                      <option value="Technical Bug">Technical Bug</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., Rotation order re-assignment question"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how we can help your circle..."
                    className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="py-3 px-6 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2"
                >
                  <Send className="w-4 h-4 text-amber-400" />
                  {loading ? 'Submitting...' : 'Submit Support Ticket'}
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
