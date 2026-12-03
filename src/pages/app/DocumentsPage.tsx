import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Eye, 
  ShieldCheck, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock,
  Printer,
  Sparkles,
  Lock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { ReceiptModal } from '../../components/app/ui/ReceiptModal';
import { formatDisplayDate } from '../../utils/dateUtils';

export const DocumentsPage: React.FC = () => {
  const { documents } = useApp();
  const { userProfile } = useAuth();

  const [activeType, setActiveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  // Structured Documents required by Master Prompt Section 12:
  const standardDocuments: Array<{
    id: string;
    title: string;
    category: string;
    circleName: string;
    generatedDate: string;
    status: 'Signed' | 'Certified' | 'Stored';
    fileSize: string;
    docCode: string;
  }> = [
    {
      id: 'doc-1',
      title: 'Circle Charter & Governance Terms',
      category: 'Circle Charter',
      circleName: 'Brixton Community Pardner #12',
      generatedDate: '01 Aug 2026',
      status: 'Certified',
      fileSize: '240 KB',
      docCode: 'CHT-BRX12-001',
    },
    {
      id: 'doc-2',
      title: 'Payment Schedule & Cutoff Protocols',
      category: 'Payment Schedule',
      circleName: 'Brixton Community Pardner #12',
      generatedDate: '01 Aug 2026',
      status: 'Certified',
      fileSize: '180 KB',
      docCode: 'SCH-BRX12-002',
    },
    {
      id: 'doc-3',
      title: 'Hand Allocation & Draw Agreement',
      category: 'Hand Allocation Agreement',
      circleName: 'Brixton Community Pardner #12',
      generatedDate: '01 Aug 2026',
      status: 'Signed',
      fileSize: '310 KB',
      docCode: 'AGR-BRX12-003',
    },
    {
      id: 'doc-4',
      title: 'Member Non-Custodial Agreement',
      category: 'Member Agreement',
      circleName: 'Brixton Community Pardner #12',
      generatedDate: '01 Aug 2026',
      status: 'Signed',
      fileSize: '290 KB',
      docCode: 'MBR-BRX12-004',
    },
    {
      id: 'doc-5',
      title: 'Hand Settlement Statement (Round 4)',
      category: 'Hand Settlement Statements',
      circleName: 'Brixton Community Pardner #12',
      generatedDate: '15 Aug 2026',
      status: 'Stored',
      fileSize: '195 KB',
      docCode: 'STM-BRX12-005',
    },
    {
      id: 'doc-6',
      title: 'Non-Custodial Record-Keeping Declaration',
      category: 'Non-Custodial Declaration',
      circleName: 'Pardner Circle UK Network',
      generatedDate: '01 Jan 2026',
      status: 'Certified',
      fileSize: '150 KB',
      docCode: 'DEC-PCUK-2026',
    },
  ];

  const filteredDocs = standardDocuments.filter((doc) => {
    const matchesType = activeType === 'all' || doc.category.toLowerCase().includes(activeType.toLowerCase());
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.circleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.docCode.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleOpenDoc = (doc: any) => {
    setSelectedReceipt({
      receiptId: doc.docCode,
      circleName: doc.circleName,
      memberName: userProfile?.firstName ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim() : (userProfile?.displayName || 'Member'),
      amount: 2000,
      date: doc.generatedDate,
      reference: doc.docCode,
      status: doc.status,
      rotationPosition: 4,
    });
    setReceiptModalOpen(true);
  };

  const getStatusBadge = (status: 'Signed' | 'Certified' | 'Stored') => {
    switch (status) {
      case 'Certified':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Certified
          </span>
        );
      case 'Signed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
            <CheckCircle2 className="w-3 h-3 text-blue-600" />
            Signed
          </span>
        );
      case 'Stored':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            <Lock className="w-3 h-3 text-slate-500" />
            Stored
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Documents & Charters</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Non-custodial digital charters, rotation agreements, member declarations, and certified statements.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { key: 'all', label: 'All Documents (6)' },
            { key: 'Charter', label: '1. Circle Charter' },
            { key: 'Schedule', label: '2. Payment Schedule' },
            { key: 'Allocation', label: '3. Hand Allocation' },
            { key: 'Member', label: '4. Member Agreement' },
            { key: 'Statement', label: '5. Hand Statements' },
            { key: 'Declaration', label: '6. Non-Custodial Dec' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveType(tab.key)}
              className={`py-2 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                activeType === tab.key
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents or code..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>

      {/* Document Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-emerald-500/50 hover:shadow-xs transition flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
                  <FileText className="w-5 h-5" />
                </div>
                {getStatusBadge(doc.status)}
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{doc.title}</h3>
                <p className="text-xs text-slate-500 mt-1 font-medium">{doc.circleName}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Code: {doc.docCode}</span>
                <span>{formatDisplayDate(doc.generatedDate)}</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={() => handleOpenDoc(doc)}
                className="flex-1 py-2 px-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View</span>
              </button>

              <button
                onClick={() => {
                  setDownloadToast(`Prepared PDF download for ${doc.title} (${doc.docCode})`);
                  setTimeout(() => setDownloadToast(null), 3500);
                }}
                className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                title="Download PDF"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {downloadToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{downloadToast}</span>
        </div>
      )}

      {/* Non-Custodial Legal Notice Box */}
      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-slate-900 block">Immutable Record-Keeping & Compliance</span>
          <p className="leading-relaxed">
            Pardner Circle UK operates strictly as an administrative record-keeping system. All charters, allocation agreements, and member statements are generated for mutual transparency and direct member-to-member accountability.
          </p>
        </div>
      </div>

      {/* Modal for viewing structured document record */}
      <ReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        receiptData={selectedReceipt}
      />
    </div>
  );
};

export default DocumentsPage;
