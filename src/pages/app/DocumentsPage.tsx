import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Eye, 
  ShieldCheck, 
  Search, 
  Filter, 
  FileCheck, 
  Clock,
  Printer
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { ReceiptModal } from '../../components/app/ui/ReceiptModal';
import { DocumentVaultItem } from '../../types';

export const DocumentsPage: React.FC = () => {
  const { documents } = useApp();
  const { userProfile } = useAuth();

  const [activeType, setActiveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);

  const filteredDocs = documents.filter((doc) => {
    const matchesType = activeType === 'all' || doc.type === activeType;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.circleName && doc.circleName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const handleOpenDoc = (doc: DocumentVaultItem) => {
    setSelectedReceipt({
      receiptId: `DOC-${doc.documentId.slice(-6).toUpperCase()}`,
      circleName: doc.circleName || 'Brixton Community Pardner #12',
      memberName: doc.userName || (userProfile?.firstName ? `${userProfile.firstName} ${userProfile.lastName}` : 'Marcus Campbell'),
      amount: 200,
      date: doc.createdDate,
      reference: `PCUK-${doc.documentId.slice(-6).toUpperCase()}`,
      status: 'Verified',
      rotationPosition: 4,
    });
    setReceiptModalOpen(true);
  };

  const getDocBadge = (type: string) => {
    switch (type) {
      case 'payment_receipt':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Receipt</span>;
      case 'circle_agreement':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">Agreement</span>;
      case 'completion_certificate':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">Certificate</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Document</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Document Vault & Records</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Immutable digital receipts, agreements, and completion certificates.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { key: 'all', label: 'All Documents' },
            { key: 'payment_receipt', label: 'Receipts' },
            { key: 'circle_agreement', label: 'Agreements' },
            { key: 'completion_certificate', label: 'Certificates' },
            { key: 'statement', label: 'Statements' },
            { key: 'circle_charter', label: 'Circle Documents' },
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
            placeholder="Search documents..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>

      {/* Document Grid / Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filteredDocs.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500">No documents found in vault.</div>
          ) : (
            filteredDocs.map((doc) => (
              <div
                key={doc.documentId}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900">{doc.title}</span>
                      {getDocBadge(doc.type)}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {doc.circleName && `${doc.circleName} • `}Date: {doc.createdDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleOpenDoc(doc)}
                    className="py-1.5 px-3 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                    <span>View</span>
                  </button>

                  <button
                    onClick={() => handleOpenDoc(doc)}
                    className="py-1.5 px-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        receiptData={selectedReceipt}
      />
    </div>
  );
};
