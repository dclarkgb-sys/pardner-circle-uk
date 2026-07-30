import React, { useState } from 'react';
import { FileSpreadsheet, Download, FileText, CheckCircle } from 'lucide-react';
import { Circle, Contribution, Membership } from '../../types';

interface Props {
  circles: Circle[];
  contributions: Contribution[];
  memberships: Membership[];
}

export const ReportExporter: React.FC<Props> = ({ circles, contributions, memberships }) => {
  const [selectedReport, setSelectedReport] = useState<string>('contributions');
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  const generateCSV = (type: string) => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = `Pardner_Circle_Report_${type}_${new Date().toISOString().slice(0, 10)}.csv`;

    if (type === 'contributions') {
      headers = ['Contribution ID', 'Circle ID', 'Member ID', 'Member Name', 'Amount (£)', 'Due Date', 'Paid Date', 'Status', 'Reference'];
      rows = contributions.map(c => [
        c.contributionId,
        c.circleId,
        c.memberId,
        `"${c.memberName || 'Member'}"`,
        c.amount.toFixed(2),
        c.dueDate,
        c.paidDate || 'N/A',
        c.status,
        `"${c.paymentReference || ''}"`
      ]);
    } else if (type === 'circle_summary') {
      headers = ['Circle ID', 'Circle Name', 'Admin', 'Frequency', 'Contribution (£)', 'Members', 'Max Members', 'Status', 'Start Date'];
      rows = circles.map(c => [
        c.circleId,
        `"${c.circleName}"`,
        `"${c.administratorName || c.administratorId}"`,
        c.paymentFrequency,
        c.contributionAmount.toFixed(2),
        c.currentMembers.toString(),
        c.maximumMembers.toString(),
        c.status,
        c.startDate
      ]);
    } else if (type === 'outstanding') {
      headers = ['Contribution ID', 'Circle Name', 'Member Name', 'Amount Due (£)', 'Due Date', 'Status'];
      const overdue = contributions.filter(c => c.status === 'overdue' || c.status === 'pending');
      rows = overdue.map(c => {
        const circle = circles.find(cr => cr.circleId === c.circleId);
        return [
          c.contributionId,
          `"${circle?.circleName || c.circleId}"`,
          `"${c.memberName || c.memberId}"`,
          c.amount.toFixed(2),
          c.dueDate,
          c.status
        ];
      });
    } else if (type === 'member_statements') {
      headers = ['Circle ID', 'Member Name', 'Joined Date', 'Rotation Hand Position', 'Scheduled Hand Date', 'Status'];
      rows = memberships.map(m => [
        m.circleId,
        `"${m.userName || m.userId}"`,
        m.joinedDate,
        m.rotationPosition.toString(),
        m.handDate || 'TBD',
        m.status
      ]);
    }

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
          <FileSpreadsheet className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-serif font-bold text-slate-900 text-lg">Generate Circle Reports</h3>
          <p className="text-xs text-slate-500">Export audit-ready CSV records for your savings group</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
        {[
          { id: 'contributions', title: 'Contribution History', desc: 'All payment logs and status' },
          { id: 'circle_summary', title: 'Circle Summaries', desc: 'Active and completed circles' },
          { id: 'outstanding', title: 'Outstanding Due', desc: 'Pending and overdue payments' },
          { id: 'member_statements', title: 'Member Rotation List', desc: 'Hand dates & rotation numbers' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setSelectedReport(item.id)}
            className={`p-3.5 rounded-xl border text-left transition flex flex-col justify-between ${
              selectedReport === item.id
                ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div>
              <span className="font-semibold text-xs text-slate-900 block">{item.title}</span>
              <span className="text-[11px] text-slate-500 block mt-1">{item.desc}</span>
            </div>
            <FileText className={`w-4 h-4 mt-3 ${selectedReport === item.id ? 'text-emerald-700' : 'text-slate-400'}`} />
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <span className="text-xs text-slate-500">
          Format: Comma Separated Values (.CSV)
        </span>
        <button
          onClick={() => generateCSV(selectedReport)}
          className="py-2.5 px-5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-xl shadow-sm transition flex items-center gap-2"
        >
          {downloadSuccess ? (
            <>
              <CheckCircle className="w-4 h-4 text-amber-400" /> Exported CSV!
            </>
          ) : (
            <>
              <Download className="w-4 h-4" /> Export {selectedReport.replace('_', ' ').toUpperCase()} CSV
            </>
          )}
        </button>
      </div>
    </div>
  );
};
