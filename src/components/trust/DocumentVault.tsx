import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Eye, 
  ShieldCheck, 
  Award, 
  Receipt, 
  CheckCircle2, 
  Lock, 
  Folder, 
  Search, 
  Filter 
} from 'lucide-react';
import { DocumentVaultItem, DocumentType } from '../../types';
import { DocumentViewerModal } from './DocumentViewerModal';

interface Props {
  documents?: DocumentVaultItem[];
  onViewDocument?: (doc: DocumentVaultItem) => void;
}

export const DEFAULT_VAULT_DOCUMENTS: DocumentVaultItem[] = [
  {
    documentId: 'doc_overview',
    title: 'Pardner Circle UK - Overview & Guide',
    type: 'terms_and_conditions',
    userId: 'user_member_1',
    createdDate: '2026-01-10',
    fileSizeBytes: 320000
  },
  {
    documentId: 'doc_agreement',
    title: 'Pardner Circle UK - Member Agreement',
    type: 'circle_agreement',
    circleId: 'circle_1',
    circleName: 'London Entrepreneurs Pot',
    userId: 'user_member_1',
    createdDate: '2026-01-15',
    fileSizeBytes: 450000
  },
  {
    documentId: 'doc_welcome_deck',
    title: 'Pardner Circle UK - New Member Welcome Deck',
    type: 'circle_agreement',
    circleId: 'circle_1',
    circleName: 'London Entrepreneurs Pot',
    userId: 'user_member_1',
    createdDate: '2026-02-01',
    fileSizeBytes: 850000
  },
  {
    documentId: 'doc_rules_terms',
    title: 'Pardner Circle UK - Official Rules & Terms',
    type: 'terms_and_conditions',
    userId: 'user_member_1',
    createdDate: '2026-01-01',
    fileSizeBytes: 410000
  },
  {
    documentId: 'doc_cert',
    title: 'Circle Completion Certificate - NHS Heroes Circle',
    type: 'completion_certificate',
    circleId: 'circle_comp_1',
    circleName: 'NHS Heroes Circle',
    userId: 'user_member_1',
    createdDate: '2026-04-20',
    fileSizeBytes: 520000
  },
  {
    documentId: 'doc_receipt',
    title: 'Contribution Receipt #REC-2026-0811',
    type: 'payment_receipt',
    circleId: 'circle_1',
    circleName: 'London Entrepreneurs Pot',
    userId: 'user_member_1',
    createdDate: '2026-07-20',
    fileSizeBytes: 110000
  }
];

export const DocumentVault: React.FC<Props> = ({ 
  documents = DEFAULT_VAULT_DOCUMENTS, 
  onViewDocument 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeViewingDoc, setActiveViewingDoc] = useState<DocumentVaultItem | null>(null);

  const filteredDocs = documents.filter(doc => {
    const matchesCat = selectedCategory === 'all' || doc.type === selectedCategory;
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (doc.circleName && doc.circleName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const getDocIcon = (type: DocumentType) => {
    switch (type) {
      case 'completion_certificate':
        return <Award className="w-5 h-5 text-amber-500" />;
      case 'payment_receipt':
        return <Receipt className="w-5 h-5 text-emerald-800" />;
      case 'circle_agreement':
        return <FileText className="w-5 h-5 text-blue-700" />;
      default:
        return <Folder className="w-5 h-5 text-slate-600" />;
    }
  };

  const handleDocumentClick = (doc: DocumentVaultItem) => {
    if (onViewDocument) onViewDocument(doc);
    setActiveViewingDoc(doc);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
      
      {/* Vault Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-800" />
            <h3 className="font-serif font-bold text-lg text-slate-900">Secure Document Vault</h3>
          </div>
          <p className="text-xs text-slate-500">Firebase Encrypted Storage for Agreements, Official Platform Rules, Welcome Decks, Certificates, and Receipts</p>
        </div>
        <span className="px-3 py-1 bg-emerald-50 text-emerald-950 border border-emerald-200 rounded-full text-xs font-bold self-start sm:self-auto">
          {filteredDocs.length} Protected Documents
        </span>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search documents by title or circle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-800 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Docs' },
            { id: 'circle_agreement', label: 'Agreements & Decks' },
            { id: 'terms_and_conditions', label: 'Rules & Guides' },
            { id: 'completion_certificate', label: 'Certificates' },
            { id: 'payment_receipt', label: 'Receipts' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-emerald-800 text-amber-300 font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Document Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDocs.map((doc) => (
          <div
            key={doc.documentId}
            className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 hover:border-emerald-300 transition flex items-start justify-between gap-3 group"
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs group-hover:scale-105 transition">
                {getDocIcon(doc.type)}
              </div>
              <div className="space-y-1">
                <h4 
                  onClick={() => handleDocumentClick(doc)}
                  className="font-serif font-bold text-xs text-slate-900 group-hover:text-emerald-950 cursor-pointer hover:underline"
                >
                  {doc.title}
                </h4>
                {doc.circleName && (
                  <span className="text-[10px] text-slate-500 block font-medium">
                    Circle: {doc.circleName}
                  </span>
                )}
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span>Date: {doc.createdDate}</span>
                  <span>•</span>
                  <span>{Math.round((doc.fileSizeBytes || 200000) / 1024)} KB</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => handleDocumentClick(doc)}
                className="p-2 text-slate-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                title="View & Download Document"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDocumentClick(doc)}
                className="p-2 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                title="Download / Print Document"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Document Viewer & Downloader Modal */}
      {activeViewingDoc && (
        <DocumentViewerModal
          document={activeViewingDoc}
          onClose={() => setActiveViewingDoc(null)}
        />
      )}

    </div>
  );
};

