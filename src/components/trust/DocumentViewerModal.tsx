import React from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  X, 
  ShieldCheck, 
  Award, 
  Receipt, 
  CheckCircle2, 
  HelpCircle, 
  BookOpen, 
  Sliders, 
  Lock 
} from 'lucide-react';
import { DocumentVaultItem } from '../../types';

interface Props {
  document: DocumentVaultItem;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<Props> = ({ document, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  const handleDownloadText = () => {
    let fileContent = `==================================================\n`;
    fileContent += `${document.title.toUpperCase()}\n`;
    fileContent += `Pardner Circle UK - Official Platform Document\n`;
    fileContent += `Platform Owner: Pardner Circle UK (admin@pardnercircleuk.com)\n`;
    fileContent += `Date: ${document.createdDate}\n`;
    fileContent += `==================================================\n\n`;

    if (document.documentId === 'doc_overview' || document.title.includes('Overview')) {
      fileContent += `PARDNER CIRCLE UK\nTraditional Savings. Stronger Communities.\n\n`;
      fileContent += `BUILDING FUTURES, ONE HAND AT A TIME.\n`;
      fileContent += `A modern way to organise community savings circles inspired by traditional Jamaican Pardner/Pardna.\n\n`;
      fileContent += `WHAT IS PARDNER CIRCLE?\n`;
      fileContent += `For generations, communities have used Pardner savings circles to support each other, save together, and achieve important goals.\n`;
      fileContent += `Pardner Circle UK brings this trusted tradition into the digital age with:\n`;
      fileContent += `- Clear contribution tracking\n- Digital records\n- Scheduled Hand payments\n- Member communication\n- Simple circle management\n\n`;
      fileContent += `HOW IT WORKS:\n`;
      fileContent += `1. Create or Join a Circle: Choose contribution, frequency, members, and duration.\n`;
      fileContent += `2. Contribute Together: Regular payments with live progress tracking.\n`;
      fileContent += `3. Receive Your Hand: Collective contribution paid on agreed schedule.\n\n`;
      fileContent += `WHY PARDNER CIRCLE UK?\n- Community Built\n- Simple & Transparent\n- Goal Focused\n- Built Around Trust\n\n`;
      fileContent += `MISSION: To preserve a powerful community tradition while using technology to make savings circles easier, clearer, and more accessible.`;
    } else if (document.documentId === 'doc_agreement' || document.title.includes('Agreement')) {
      fileContent += `PARDNER CIRCLE UK - MEMBER AGREEMENT\n\n`;
      fileContent += `1. INTRODUCTION\nSets out terms and conditions for participation in a Pardner Circle UK savings circle.\n\n`;
      fileContent += `2. MEMBER DETAILS & CONTRIBUTION AGREEMENT\nCircle Name: ${document.circleName || 'Community Savings Circle'}\nContribution Schedule: Assigned per Circle Charter\n\n`;
      fileContent += `3. THE HAND PAYMENT & ROTATION ORDER\nReceiving a Hand does not remove responsibility to continue making future contributions until the Circle completes.\n\n`;
      fileContent += `4. MEMBER RESPONSIBILITIES\n- Make payments on time\n- Provide accurate information\n- Communicate payment difficulties promptly\n- Maintain confidentiality\n\n`;
      fileContent += `5. LATE OR MISSED PAYMENTS\nMust notify Circle Administrator/Banker immediately. Member remains responsible for outstanding contributions.\n\n`;
      fileContent += `6. DATA PROTECTION & ACCEPTANCE\nMember confirms understanding of Pardner operation, contribution commitment, and rotation schedule.`;
    } else if (document.documentId === 'doc_welcome_deck' || document.title.includes('Welcome Deck')) {
      fileContent += `PARDNER CIRCLE UK - NEW MEMBER WELCOME DECK\n\n`;
      fileContent += `SLIDE 01: Welcome to Pardner Circle UK - Traditional Savings. Stronger Communities.\n`;
      fileContent += `SLIDE 02: What is a Pardner? Traditional community savings circle with digital convenience.\n`;
      fileContent += `SLIDE 03: Why Join? Save with discipline, clarity, and automated payment receipts.\n`;
      fileContent += `SLIDE 04: How It Works: Create Account -> Join Circle -> Contribute -> Receive Hand -> Complete.\n`;
      fileContent += `SLIDE 05: What Can I Save For? Business, Education, Weddings, Home Goals, Emergency Fund.\n`;
      fileContent += `SLIDE 06: Platform Features & Member Dashboard oversight.\n`;
      fileContent += `SLIDE 07: Trust & Shared Responsibility commitments.`;
    } else if (document.documentId === 'doc_rules_terms' || document.title.includes('Rules')) {
      fileContent += `PARDNER CIRCLE UK - OFFICIAL RULES & TERMS (v1.0)\n\n`;
      fileContent += `1. PURPOSE: Community-based rotating savings arrangement operating on trust and transparency.\n`;
      fileContent += `2. DEFINITIONS: Circle, Member, Banker/Administrator, Contribution, Hand, Rotation.\n`;
      fileContent += `3. ELIGIBILITY: Members must be at least 18 and commit to full Circle duration.\n`;
      fileContent += `4. CONTRIBUTION RULES: Due on agreed schedule via approved methods.\n`;
      fileContent += `5. OBLIGATION AFTER RECEIVING HAND: Contributions continue until Circle completes.\n`;
      fileContent += `6. NATURE OF ARRANGEMENT: Community savings circle, not a bank account or investment scheme.\n`;
      fileContent += `7. DISPUTE RESOLUTION: Resolved informally, then reviewed by Banker / Platform Mediator.`;
    } else {
      fileContent += `DOCUMENT TITLE: ${document.title}\n`;
      fileContent += `Circle: ${document.circleName || 'Pardner Circle UK'}\n`;
      fileContent += `Status: Verified & Protected in Vault.`;
    }

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = `${document.title.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Controls Bar */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-serif font-bold text-sm text-amber-300">{document.title}</h3>
              <p className="text-[10px] text-slate-400">Pardner Circle UK • Official Encrypted Document</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {document.fileUrl && (
              <a
                href={document.fileUrl}
                download={`${document.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5" /> Download PDF File
              </a>
            )}
            <button
              onClick={handleDownloadText}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" /> Export Text
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Content View */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-6 text-slate-800 bg-slate-50/60 print:bg-white print:p-0">
          
          <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 shadow-sm space-y-8 max-w-3xl mx-auto print:border-none print:shadow-none print:p-0">
            
            {/* Header branding */}
            <div className="border-b-2 border-emerald-900 pb-6 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-emerald-950">
                  <div className="w-7 h-7 bg-emerald-900 text-amber-400 rounded-full flex items-center justify-center font-serif font-bold text-sm">P</div>
                  <span className="font-serif font-bold text-sm tracking-wider uppercase">Pardner Circle UK</span>
                </div>
                <p className="text-xs text-emerald-800 font-medium italic mt-0.5">Traditional Savings. Stronger Communities.</p>
              </div>

              <div className="text-right text-[10px] text-slate-400 space-y-0.5">
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-900 rounded-full font-bold border border-emerald-200 inline-block mb-1">
                  Verified Vault Document
                </span>
                <p className="font-semibold text-slate-700">Platform Owner: Pardner Circle UK (<a href="mailto:admin@pardnercircleuk.com" className="text-emerald-700 hover:underline">admin@pardnercircleuk.com</a>)</p>
                <p>Created: {document.createdDate}</p>
                <p>Doc ID: {document.documentId}</p>
              </div>
            </div>

            {/* Document Specific Content Rendering */}

            {/* 1. OVERVIEW & GUIDE */}
            {(document.documentId === 'doc_overview' || document.title.includes('Overview')) && (
              <div className="space-y-6 text-xs text-slate-700 leading-relaxed">
                <div className="p-6 bg-emerald-900 text-white rounded-2xl text-center space-y-2 shadow-xs">
                  <h2 className="text-2xl font-serif font-bold text-amber-300">Building futures, one hand at a time.</h2>
                  <p className="text-emerald-100 text-xs max-w-xl mx-auto">
                    A modern way to organise community savings circles inspired by the traditional Jamaican Pardner/Pardna. Bring people together, contribute regularly, and manage your savings circle with clear records and digital tools.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    What is Pardner Circle?
                  </h3>
                  <p>
                    For generations, communities have used Pardner savings circles to support each other, save together, and achieve important goals. Pardner Circle UK brings this trusted tradition into the digital age with clear contribution tracking, digital records, scheduled Hand payments, member communication, and simple circle management.
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    How It Works
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <strong className="text-emerald-900 block font-serif">1. Create or Join</strong>
                      <p className="text-[11px] text-slate-600">Start your own Pardner Circle or join a trusted community circle. Choose amount, frequency, and duration.</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <strong className="text-emerald-900 block font-serif">2. Contribute Together</strong>
                      <p className="text-[11px] text-slate-600">Members make agreed contributions on a regular schedule. Track payments and progress in real time.</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <strong className="text-emerald-900 block font-serif">3. Receive Your Hand</strong>
                      <p className="text-[11px] text-slate-600">Each member receives the collective contribution according to the agreed rotation schedule.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    Platform Features For Everyone
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-2">
                      <strong className="text-emerald-950 font-serif block">For Members</strong>
                      <ul className="list-disc list-inside text-[11px] text-slate-700 space-y-1">
                        <li>View circle details & track contributions</li>
                        <li>See upcoming Hand dates & countdowns</li>
                        <li>Receive reminders & access payment records</li>
                      </ul>
                    </div>
                    <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 space-y-2">
                      <strong className="text-amber-950 font-serif block">For Circle Organisers</strong>
                      <ul className="list-disc list-inside text-[11px] text-slate-700 space-y-1">
                        <li>Create circles & manage members</li>
                        <li>Track contributions & monitor progress</li>
                        <li>Send updates & keep accurate records</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 text-white rounded-2xl text-center space-y-1">
                  <h4 className="font-serif font-bold text-amber-300">Pardner Circle UK Mission</h4>
                  <p className="text-[11px] text-slate-300">
                    "To preserve a powerful community tradition while using technology to make savings circles easier, clearer, and more accessible. Together we save. Together we grow."
                  </p>
                </div>
              </div>
            )}

            {/* 2. MEMBER AGREEMENT */}
            {(document.documentId === 'doc_agreement' || document.title.includes('Agreement')) && (
              <div className="space-y-6 text-xs text-slate-700 leading-relaxed">
                <div className="text-center space-y-1">
                  <h2 className="text-2xl font-serif font-bold text-slate-900">MEMBER AGREEMENT</h2>
                  <p className="text-slate-500 text-[11px]">Official terms and conditions for community savings circle participation</p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    1. INTRODUCTION
                  </h3>
                  <p>
                    This Member Agreement sets out the terms and conditions for participation in a Pardner Circle UK savings circle ("the Circle"). The purpose of Pardner Circle UK is to provide members with a structured community savings arrangement where members contribute agreed amounts regularly and receive a scheduled lump-sum payment known as a "Hand".
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    2. MEMBER & CIRCLE DETAILS
                  </h3>
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px]">
                    <div><span>Circle Name:</span> <strong className="text-slate-900">{document.circleName || 'Community Savings Circle'}</strong></div>
                    <div><span>Contribution Amount:</span> <strong className="text-emerald-800 font-bold">Assigned per Circle Charter</strong></div>
                    <div><span>Hand Amount:</span> <strong className="text-amber-700 font-bold">Calculated per Rotation</strong></div>
                    <div><span>Payment Schedule:</span> <strong className="text-slate-900">Per Circle Schedule</strong></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    3. THE HAND PAYMENT & ROTATION OBLIGATION
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>The Hand depends on the total contributions received from all members.</li>
                    <li>The Hand is paid according to the agreed rotation schedule.</li>
                    <li>Receiving a Hand does not remove the member's responsibility to continue making future contributions until the Circle completes.</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    4. MEMBER RESPONSIBILITIES & CONDUCT
                  </h3>
                  <p>
                    Each member agrees to: make payments on time, provide accurate personal information, communicate any payment difficulties as soon as possible, respect other members, follow Circle rules, and maintain confidentiality regarding other members' information.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    5. LATE OR MISSED PAYMENTS
                  </h3>
                  <p>
                    If a member misses a payment, they must notify the Circle Administrator/Banker immediately. The member remains responsible for the outstanding contribution. Repeated missed payments may result in removal from future Circles.
                  </p>
                </div>

                {/* Signature box */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] space-y-2">
                    <span className="font-bold text-slate-700 block">Member Signature</span>
                    <div className="h-8 border-b border-dashed border-slate-400 font-serif italic text-slate-800 flex items-end pb-1">
                      {document.userName ? `${document.userName} (Digitally Signed)` : 'Verified Member (Digitally Signed)'}
                    </div>
                    <span className="text-[10px] text-slate-400">Date: {document.createdDate}</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] space-y-2">
                    <span className="font-bold text-slate-700 block">Platform Owner & Governance Signature</span>
                    <div className="h-8 border-b border-dashed border-slate-400 font-serif italic text-emerald-900 flex items-end pb-1">
                      Pardner Circle UK (Platform Owner)
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">admin@pardnercircleuk.com</span>
                  </div>
                </div>
              </div>
            )}

            {/* 3. WELCOME DECK */}
            {(document.documentId === 'doc_welcome_deck' || document.title.includes('Welcome Deck')) && (
              <div className="space-y-6 text-xs text-slate-700 leading-relaxed">
                <div className="bg-emerald-950 text-white p-6 rounded-2xl text-center space-y-2">
                  <div className="inline-block p-2 bg-amber-400 text-slate-950 rounded-full font-serif font-bold text-lg mb-1">P</div>
                  <h2 className="text-2xl font-serif font-bold text-amber-300">NEW MEMBER WELCOME DECK</h2>
                  <p className="text-emerald-200 text-xs">Traditional Savings. Stronger Communities.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-bold text-[10px] rounded-md">Slide 02</span>
                    <h3 className="font-serif font-bold text-sm text-slate-900">What is a Pardner?</h3>
                    <p className="text-[11px] text-slate-600">
                      A time-honoured community savings circle where members contribute regularly and take turns receiving the collective savings amount known as a Hand.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-bold text-[10px] rounded-md">Slide 03</span>
                    <h3 className="font-serif font-bold text-sm text-slate-900">Why Join?</h3>
                    <p className="text-[11px] text-slate-600">
                      Save with discipline, clarity, and community support. Get automated payment reminders, transparent digital receipts, and clear payout schedules.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 sm:col-span-2">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-bold text-[10px] rounded-md">Slide 04</span>
                    <h3 className="font-serif font-bold text-sm text-slate-900">How It Works in 5 Simple Steps</h3>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1">
                      <span className="px-2.5 py-1 bg-white border rounded-lg font-bold">1. Create Account</span>
                      <span>→</span>
                      <span className="px-2.5 py-1 bg-white border rounded-lg font-bold">2. Join Circle</span>
                      <span>→</span>
                      <span className="px-2.5 py-1 bg-white border rounded-lg font-bold">3. Contribute</span>
                      <span>→</span>
                      <span className="px-2.5 py-1 bg-white border rounded-lg font-bold">4. Receive Hand</span>
                      <span>→</span>
                      <span className="px-2.5 py-1 bg-emerald-800 text-amber-300 rounded-lg font-bold">5. Complete</span>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-2 sm:col-span-2">
                    <span className="px-2 py-0.5 bg-amber-200 text-amber-950 font-bold text-[10px] rounded-md">Slide 05</span>
                    <h3 className="font-serif font-bold text-sm text-slate-900">What Can I Save For?</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                      <span className="p-2 bg-white rounded-lg border text-center font-bold">🚀 Starting a Business</span>
                      <span className="p-2 bg-white rounded-lg border text-center font-bold">🎓 Education & Tuition</span>
                      <span className="p-2 bg-white rounded-lg border text-center font-bold">🏡 Home Improvements</span>
                      <span className="p-2 bg-white rounded-lg border text-center font-bold">💍 Weddings & Events</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. OFFICIAL RULES & TERMS */}
            {(document.documentId === 'doc_rules_terms' || document.title.includes('Rules')) && (
              <div className="space-y-6 text-xs text-slate-700 leading-relaxed">
                <div className="text-center space-y-1">
                  <h2 className="text-2xl font-serif font-bold text-slate-900">OFFICIAL RULES & TERMS</h2>
                  <p className="text-slate-500 text-[11px]">Platform Terms of Service & Circle Operations Code (Version 1.0)</p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    1. PURPOSE & DEFINITIONS
                  </h3>
                  <p>
                    Pardner Circle UK is a community-based rotating savings arrangement designed to help members save collectively and receive a scheduled lump-sum payment known as a Hand. Operates on trust, transparency, and shared responsibility.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    2. MEMBERSHIP ELIGIBILITY & CONTRIBUTION RULES
                  </h3>
                  <p>
                    Members must be at least 18 years old, provide accurate verification information, agree to the platform rules, and commit to the full Circle duration. Contributions are due on the agreed schedule via approved methods.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-sm text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1">
                    3. BANKER RESPONSIBILITIES & TRANSPARENCY
                  </h3>
                  <p>
                    Circle Organisers (Bankers) must maintain accurate records, communicate clearly, distribute Hands according to the agreed schedule, and never use Circle funds for personal purposes.
                  </p>
                </div>

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-300 space-y-1 text-amber-950">
                  <strong className="font-bold block">14. NATURE OF THE ARRANGEMENT</strong>
                  <p className="text-[11px] leading-relaxed">
                    <strong>Important Notice:</strong> Pardner Circle UK is a non‑custodial community savings platform. We do not hold or safeguard customer funds. All contributions and payouts are processed securely through regulated third‑party payment providers (e.g., Stripe) and transferred directly between circle members or organisers. Pardner Circle UK is not a bank, e‑money institution, or investment service, and does not offer loans, credit, or financial returns. Our software provides transparent tracking, automated schedules, digital receipts, and compliance‑ready records for UK rotating savings circles.
                  </p>
                </div>
              </div>
            )}

            {/* Generic Document View if non-matching */}
            {document.documentId !== 'doc_overview' && 
             document.documentId !== 'doc_agreement' && 
             document.documentId !== 'doc_welcome_deck' && 
             document.documentId !== 'doc_rules_terms' && 
             !document.title.includes('Overview') && 
             !document.title.includes('Agreement') && 
             !document.title.includes('Welcome Deck') && 
             !document.title.includes('Rules') && (
              <div className="space-y-6 text-xs text-slate-700 leading-relaxed">
                <div className="text-center space-y-1">
                  <h2 className="text-2xl font-serif font-bold text-slate-900">{document.title}</h2>
                  <p className="text-slate-500 text-[11px]">Official Verified Vault Document</p>
                </div>

                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-800 mx-auto" />
                  <h3 className="font-serif font-bold text-base text-slate-900">Document Verified & Authenticated</h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    This document is encrypted and stored in the Firebase Document Vault under user token reference <code>{document.userId}</code>.
                  </p>
                </div>
              </div>
            )}

            {/* Document Footer */}
            <div className="border-t border-slate-200 pt-6 flex items-center justify-between text-[10px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" />
                <span>Encrypted & Verified by Pardner Circle UK Trust Engine™</span>
              </div>
              <span>Page 1 of 1</span>
            </div>

          </div>

        </div>

        {/* Footer Close */}
        <div className="bg-white p-4 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
          >
            Close Viewer
          </button>
        </div>

      </div>
    </div>
  );
};
