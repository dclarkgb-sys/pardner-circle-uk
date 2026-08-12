import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle, 
  Download, 
  Search, 
  HelpCircle, 
  Sparkles, 
  ArrowRight,
  FileText,
  RotateCcw,
  Check,
  ShieldCheck
} from 'lucide-react';
import { Contribution, ContributionStatus } from '../../types';

interface ImportContributionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  circleId: string;
  circleName: string;
  onImportSuccess: (imported: Contribution[], mode: 'append' | 'replace') => void;
}

interface ParsedRow {
  index: number;
  contributionId: string;
  circleId: string;
  memberId: string;
  memberName: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: ContributionStatus;
  paymentReference?: string;
  notes?: string;
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export const ImportContributionsModal: React.FC<ImportContributionsModalProps> = ({
  isOpen,
  onClose,
  circleId,
  circleName,
  onImportSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [pastedText, setPastedText] = useState('');
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'valid' | 'invalid'>('all');
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Helper to parse CSV format safely
  const parseCSVContent = (text: string) => {
    const lines = text.split(/\r\n|\n/).map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) {
      setParsedRows([]);
      return;
    }

    // Smart CSV Line Splitter handling quotes
    const splitCSVLine = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim().replace(/^["']|["']$/g, ''));
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim().replace(/^["']|["']$/g, ''));
      return result;
    };

    const headerRow = splitCSVLine(lines[0]).map(h => h.toLowerCase().trim());

    // Header index mapping helper
    const getHeaderIndex = (aliases: string[]) => {
      return headerRow.findIndex(h => aliases.some(alias => h.includes(alias)));
    };

    const idxContribId = getHeaderIndex(['contribution id', 'contrib_id', 'id']);
    const idxCircleId = getHeaderIndex(['circle id', 'circle_id']);
    const idxMemberName = getHeaderIndex(['member name', 'member', 'name']);
    const idxMemberId = getHeaderIndex(['member id', 'user id', 'user_id', 'member_id']);
    const idxAmount = getHeaderIndex(['amount', 'sum', 'value', '£']);
    const idxDueDate = getHeaderIndex(['due date', 'due_date', 'date due', 'duedate']);
    const idxPaidDate = getHeaderIndex(['paid date', 'paid_date', 'date paid', 'paiddate']);
    const idxStatus = getHeaderIndex(['status', 'state']);
    const idxRef = getHeaderIndex(['payment reference', 'reference', 'ref', 'tx', 'txn']);
    const idxNotes = getHeaderIndex(['notes', 'note', 'comment', 'memo']);

    const validStatuses: ContributionStatus[] = ['pending', 'paid', 'late', 'verified', 'overdue'];

    const newParsedRows: ParsedRow[] = [];

    lines.slice(1).forEach((line, rowIdx) => {
      const cols = splitCSVLine(line);
      if (cols.length === 0 || cols.every(c => !c)) return;

      const errors: string[] = [];
      const warnings: string[] = [];

      // Raw Values
      const rawContribId = idxContribId !== -1 ? cols[idxContribId] : '';
      const rawCircleId = idxCircleId !== -1 ? cols[idxCircleId] : '';
      const rawMemberName = idxMemberName !== -1 ? cols[idxMemberName] : (cols[0] || '');
      const rawMemberId = idxMemberId !== -1 ? cols[idxMemberId] : '';
      const rawAmountStr = idxAmount !== -1 ? cols[idxAmount] : '';
      const rawDueDate = idxDueDate !== -1 ? cols[idxDueDate] : '';
      const rawPaidDate = idxPaidDate !== -1 ? cols[idxPaidDate] : '';
      const rawStatusStr = idxStatus !== -1 ? cols[idxStatus] : '';
      const rawRef = idxRef !== -1 ? cols[idxRef] : '';
      const rawNotes = idxNotes !== -1 ? cols[idxNotes] : '';

      // Member Name Validation
      let memberName = rawMemberName.trim();
      if (!memberName) {
        errors.push('Missing member name');
        memberName = `Member #${rowIdx + 1}`;
      }

      // Member ID Normalization
      let memberId = rawMemberId.trim();
      if (!memberId) {
        memberId = `mem_${memberName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
        warnings.push('Auto-assigned member ID');
      }

      // Contribution ID Normalization
      let contributionId = rawContribId.trim();
      if (!contributionId) {
        contributionId = `cnt_csv_${Date.now()}_${rowIdx + 1}`;
      }

      // Circle ID Normalization
      const targetCircleId = rawCircleId.trim() || circleId;

      // Amount Validation
      let cleanedAmountStr = rawAmountStr.replace(/[£,\s]/g, '');
      let amount = parseFloat(cleanedAmountStr);
      if (isNaN(amount) || amount <= 0) {
        errors.push('Amount must be a valid positive number');
        amount = 0;
      }

      // Date Validation
      let dueDate = rawDueDate.trim();
      if (!dueDate) {
        errors.push('Missing due date (YYYY-MM-DD required)');
      } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        // Attempt to reformat common UK date formats (DD/MM/YYYY)
        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dueDate)) {
          const parts = dueDate.split('/');
          const day = parts[0].padStart(2, '0');
          const month = parts[1].padStart(2, '0');
          const year = parts[2];
          dueDate = `${year}-${month}-${day}`;
          warnings.push('Converted UK date format DD/MM/YYYY to ISO YYYY-MM-DD');
        } else {
          warnings.push('Non-standard date format. Recommended format: YYYY-MM-DD');
        }
      }

      let paidDate = rawPaidDate.trim();
      if (paidDate && !/^\d{4}-\d{2}-\d{2}$/.test(paidDate)) {
        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(paidDate)) {
          const parts = paidDate.split('/');
          const day = parts[0].padStart(2, '0');
          const month = parts[1].padStart(2, '0');
          const year = parts[2];
          paidDate = `${year}-${month}-${day}`;
        }
      }

      // Status Normalization
      let status: ContributionStatus = 'pending';
      const normStatus = rawStatusStr.toLowerCase().trim();
      if (validStatuses.includes(normStatus as ContributionStatus)) {
        status = normStatus as ContributionStatus;
      } else if (paidDate) {
        status = 'verified';
        warnings.push(`Defaulted status to 'verified' based on paid date (${paidDate})`);
      } else if (normStatus.includes('paid') || normStatus.includes('cleared')) {
        status = 'paid';
      } else if (normStatus.includes('late')) {
        status = 'late';
      } else if (normStatus.includes('overdue')) {
        status = 'overdue';
      } else {
        status = 'pending';
        if (rawStatusStr) {
          warnings.push(`Unknown status '${rawStatusStr}'. Defaulted to 'pending'`);
        }
      }

      const isValid = errors.length === 0;

      newParsedRows.push({
        index: rowIdx + 1,
        contributionId,
        circleId: targetCircleId,
        memberId,
        memberName,
        amount,
        dueDate,
        paidDate: paidDate || undefined,
        status,
        paymentReference: rawRef || undefined,
        notes: rawNotes || undefined,
        isValid,
        errors,
        warnings,
      });
    });

    setParsedRows(newParsedRows);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      parseCSVContent(content);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv') && !file.type.includes('csv') && !file.type.includes('text')) {
      alert('Please upload a valid CSV (.csv) spreadsheet file.');
      return;
    }

    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      parseCSVContent(content);
    };
    reader.readAsText(file);
  };

  const handlePasteProcess = () => {
    if (!pastedText.trim()) return;
    setUploadedFileName('Pasted_CSV_Text.csv');
    parseCSVContent(pastedText);
  };

  const handleDownloadSampleTemplate = () => {
    const csvHeader = 'Contribution ID,Circle ID,Member Name,Member ID,Amount (£),Due Date,Paid Date,Status,Payment Reference,Notes\n';
    const sampleRows = [
      `cnt_imp_101,${circleId},Marcus Campbell,mem_marcus_01,200,2026-07-01,2026-06-28,verified,STRIPE-CH-883921,Verified via Stripe Auto-Debit`,
      `cnt_imp_102,${circleId},Amara Okafor,mem_amara_02,200,2026-07-01,2026-07-01,paid,BANK-TXN-99120,Paid via Standing Order`,
      `cnt_imp_103,${circleId},Kofi Mensah,mem_kofi_03,200,2026-07-01,2026-07-03,late,BANK-TXN-44210,Paid 2 days late via Faster Payments`,
      `cnt_imp_104,${circleId},Siobhan Davies,mem_siobhan_04,200,2026-08-01,,pending,,Upcoming contribution round`
    ].join('\n');

    const fullBlob = csvHeader + sampleRows;
    const blob = new Blob([fullBlob], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${circleName.replace(/[^a-zA-Z0-9]/g, '_')}_Contributions_Import_Template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const validRows = parsedRows.filter(r => r.isValid);
  const invalidRows = parsedRows.filter(r => !r.isValid);
  const totalImportVolume = validRows.reduce((sum, r) => sum + r.amount, 0);

  const filteredPreviewRows = parsedRows.filter(row => {
    if (filterMode === 'valid' && !row.isValid) return false;
    if (filterMode === 'invalid' && row.isValid) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      row.memberName.toLowerCase().includes(q) ||
      row.contributionId.toLowerCase().includes(q) ||
      row.amount.toString().includes(q) ||
      row.dueDate.includes(q) ||
      (row.paymentReference && row.paymentReference.toLowerCase().includes(q))
    );
  });

  const handleConfirmImport = () => {
    if (validRows.length === 0) return;

    const finalContributions: Contribution[] = validRows.map(r => ({
      contributionId: r.contributionId,
      circleId: r.circleId,
      memberId: r.memberId,
      memberName: r.memberName,
      amount: r.amount,
      dueDate: r.dueDate,
      paidDate: r.paidDate,
      status: r.status,
      paymentReference: r.paymentReference,
      notes: r.notes,
    }));

    onImportSuccess(finalContributions, importMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Import Contributions from CSV</span>
                <span className="text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-full">
                  Admin Audit Tool
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Bulk upload historical payment ledgers and bank deposits into <strong className="text-amber-300">{circleName}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-xl transition cursor-pointer"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Quick Guidance Banner & Template Download */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-900 space-y-0.5">
                <strong className="font-bold text-emerald-950 block">Audit-Ready Schema Requirements</strong>
                <p className="text-emerald-800 leading-relaxed">
                  Expected headers: <code className="bg-emerald-100 font-mono px-1 py-0.5 rounded text-[11px]">Member Name</code>, <code className="bg-emerald-100 font-mono px-1 py-0.5 rounded text-[11px]">Amount (£)</code>, <code className="bg-emerald-100 font-mono px-1 py-0.5 rounded text-[11px]">Due Date (YYYY-MM-DD)</code>, <code className="bg-emerald-100 font-mono px-1 py-0.5 rounded text-[11px]">Paid Date</code>, <code className="bg-emerald-100 font-mono px-1 py-0.5 rounded text-[11px]">Status</code>, <code className="bg-emerald-100 font-mono px-1 py-0.5 rounded text-[11px]">Payment Reference</code>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadSampleTemplate}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-emerald-100/60 text-emerald-900 border border-emerald-300 font-bold text-xs px-3.5 py-2 rounded-xl transition shrink-0 cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4 text-emerald-700" />
              <span>Download Sample CSV Template</span>
            </button>
          </div>

          {/* File Upload / Paste Toggle */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer ${
                  activeTab === 'upload'
                    ? 'bg-slate-900 text-amber-400 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Upload CSV File</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('paste')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer ${
                  activeTab === 'paste'
                    ? 'bg-slate-900 text-amber-400 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Paste CSV Raw Text</span>
              </button>
            </div>

            {/* Tab 1: Drag & Drop File Upload */}
            {activeTab === 'upload' && (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition cursor-pointer flex flex-col items-center justify-center space-y-3 ${
                  isDragOver
                    ? 'border-emerald-500 bg-emerald-50/50 scale-[0.99]'
                    : uploadedFileName
                    ? 'border-emerald-400 bg-emerald-50/20'
                    : 'border-slate-300 bg-slate-50 hover:bg-slate-100/80 hover:border-slate-400'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="p-3.5 bg-white shadow-xs border border-slate-200 rounded-2xl text-emerald-600">
                  <UploadCloud className="w-8 h-8" />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-800">
                    {uploadedFileName ? (
                      <span className="text-emerald-700 flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Loaded File: {uploadedFileName}
                      </span>
                    ) : (
                      'Click to browse or drag & drop CSV file here'
                    )}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Supports comma-separated values (.csv) exported from Excel, Google Sheets, or Bank Statements
                  </p>
                </div>
              </div>
            )}

            {/* Tab 2: Paste CSV Text */}
            {activeTab === 'paste' && (
              <div className="space-y-3">
                <textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={`Contribution ID, Member Name, Amount, Due Date, Paid Date, Status, Reference\n101, Kofi Mensah, 500, 2026-07-01, 2026-07-01, verified, BANK-REF-992\n102, Amara Okafor, 500, 2026-07-01, 2026-07-02, paid, BANK-REF-993`}
                  rows={5}
                  className="w-full p-3 font-mono text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none text-slate-800 bg-slate-50 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={handlePasteProcess}
                  disabled={!pastedText.trim()}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Parse CSV Text</span>
                </button>
              </div>
            )}
          </div>

          {/* Validation & Preview Section */}
          {parsedRows.length > 0 && (
            <div className="space-y-4 pt-2 border-t border-slate-200">
              {/* Summary Stats Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 block">Total Parsed Rows</span>
                  <span className="text-xl font-bold font-mono text-slate-900">{parsedRows.length}</span>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                  <span className="text-[11px] font-semibold text-emerald-800 block flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Valid Records
                  </span>
                  <span className="text-xl font-bold font-mono text-emerald-700">{validRows.length}</span>
                </div>

                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                  <span className="text-[11px] font-semibold text-amber-800 block flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> With Warnings/Errors
                  </span>
                  <span className="text-xl font-bold font-mono text-amber-800">{invalidRows.length}</span>
                </div>

                <div className="p-3 bg-slate-900 text-white border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[11px] font-semibold text-amber-300 block">Total Volume (£)</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">£{totalImportVolume.toLocaleString('en-GB')}</span>
                </div>
              </div>

              {/* Filter Controls & Search */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-100 p-2 rounded-xl">
                <div className="flex items-center gap-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setFilterMode('all')}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      filterMode === 'all' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All ({parsedRows.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterMode('valid')}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
                      filterMode === 'valid' ? 'bg-white text-emerald-800 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Valid ({validRows.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterMode('invalid')}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
                      filterMode === 'invalid' ? 'bg-white text-amber-800 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Issues ({invalidRows.length})
                  </button>
                </div>

                <div className="relative flex-1 max-w-xs">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search parsed records..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-800"
                  />
                </div>
              </div>

              {/* Data Preview Table */}
              <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-60">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0 border-b border-slate-200 z-10">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Validation</th>
                      <th className="py-2.5 px-3">Member Name</th>
                      <th className="py-2.5 px-3">Amount (£)</th>
                      <th className="py-2.5 px-3">Due Date</th>
                      <th className="py-2.5 px-3">Paid Date</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Payment Ref</th>
                      <th className="py-2.5 px-3">Validation Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {filteredPreviewRows.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-slate-500">
                          No matching records found for filter.
                        </td>
                      </tr>
                    ) : (
                      filteredPreviewRows.map((row) => (
                        <tr 
                          key={row.index} 
                          className={!row.isValid ? 'bg-amber-50/40 hover:bg-amber-50' : 'hover:bg-slate-50'}
                        >
                          <td className="py-2 px-3 font-mono text-slate-400">{row.index}</td>
                          <td className="py-2 px-3">
                            {row.isValid ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                                <Check className="w-3 h-3 text-emerald-600" /> Valid
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-[10px]">
                                <AlertCircle className="w-3 h-3 text-amber-600" /> Invalid
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-900">{row.memberName}</td>
                          <td className="py-2 px-3 font-bold font-mono text-emerald-700">£{row.amount}</td>
                          <td className="py-2 px-3 font-mono text-slate-600">{row.dueDate || '—'}</td>
                          <td className="py-2 px-3 font-mono text-slate-600">{row.paidDate || '—'}</td>
                          <td className="py-2 px-3">
                            <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                              row.status === 'verified' ? 'bg-emerald-100 text-emerald-800' :
                              row.status === 'paid' ? 'bg-blue-100 text-blue-800' :
                              row.status === 'late' ? 'bg-amber-100 text-amber-800' :
                              row.status === 'overdue' ? 'bg-rose-100 text-rose-800' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {row.status}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-mono text-slate-500 text-[11px]">
                            {row.paymentReference || 'N/A'}
                          </td>
                          <td className="py-2 px-3 text-[11px]">
                            {row.errors.length > 0 && (
                              <span className="text-rose-600 font-semibold block">{row.errors.join('; ')}</span>
                            )}
                            {row.warnings.length > 0 && (
                              <span className="text-amber-700 block">{row.warnings.join('; ')}</span>
                            )}
                            {row.errors.length === 0 && row.warnings.length === 0 && (
                              <span className="text-slate-400">Ready for ledger</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mode Options */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">Import Mode Option:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={`p-3 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                    importMode === 'append'
                      ? 'bg-white border-emerald-600 ring-2 ring-emerald-600/20'
                      : 'bg-slate-100/60 border-slate-200 hover:bg-white'
                  }`}>
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      className="mt-0.5 text-emerald-600 focus:ring-emerald-600"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Append to Existing Records</span>
                      <span className="text-[11px] text-slate-500 block leading-normal mt-0.5">
                        Add valid CSV contributions onto this circle&apos;s current payment ledger history.
                      </span>
                    </div>
                  </label>

                  <label className={`p-3 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                    importMode === 'replace'
                      ? 'bg-white border-amber-600 ring-2 ring-amber-600/20'
                      : 'bg-slate-100/60 border-slate-200 hover:bg-white'
                  }`}>
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="mt-0.5 text-amber-600 focus:ring-amber-600"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Replace Circle Ledger</span>
                      <span className="text-[11px] text-slate-500 block leading-normal mt-0.5">
                        Overwrite and replace all current contribution records for this circle with this CSV dataset.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirmImport}
            disabled={validRows.length === 0}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-200" />
            <span>
              Import {validRows.length} Valid Records (£{totalImportVolume.toLocaleString('en-GB')})
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
