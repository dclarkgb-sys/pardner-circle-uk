import React, { useState } from 'react';
import { X, Search, Users, Calendar, PoundSterling, Check, AlertCircle } from 'lucide-react';
import { Circle } from '../../types';

interface Props {
  availableCircles: Circle[];
  onJoinRequest: (circleId: string) => void;
  onClose: () => void;
}

export const JoinCircleModal: React.FC<Props> = ({ availableCircles, onJoinRequest, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [invitedCode, setInvitedCode] = useState('');
  const [joinedCircleId, setJoinedCircleId] = useState<string | null>(null);

  const filtered = availableCircles.filter(c => 
    c.circleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleJoin = (id: string) => {
    onJoinRequest(id);
    setJoinedCircleId(id);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-100 max-h-[90vh] flex flex-col">
        
        <div className="bg-emerald-900 text-white p-6 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-serif font-bold text-xl text-amber-400">Join a Savings Circle</h3>
            <p className="text-emerald-200 text-xs mt-0.5">Browse community circles or enter an invitation code</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-emerald-800 rounded-lg text-emerald-100 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Invite Code Box */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
            <h4 className="font-semibold text-amber-950 text-xs uppercase tracking-wider">Have an Invite Code?</h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. CIRCLE-BRIXTON-01"
                value={invitedCode}
                onChange={(e) => setInvitedCode(e.target.value)}
                className="flex-1 px-3 py-2 bg-white text-xs rounded-xl border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono uppercase"
              />
              <button
                onClick={() => handleJoin(invitedCode.toLowerCase() || availableCircles[0]?.circleId || 'circle_brixton_01')}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition shadow-sm"
              >
                Submit Code
              </button>
            </div>
          </div>

          {/* Search Circles */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search open circles by name, city, or community..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div className="space-y-3 pt-2">
              {filtered.map((circle) => {
                const isRequested = joinedCircleId === circle.circleId;
                return (
                  <div
                    key={circle.circleId}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-600 transition bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-slate-900 text-sm">{circle.circleName}</h4>
                        <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          {circle.paymentFrequency.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs leading-relaxed max-w-md">
                        {circle.description}
                      </p>
                      <div className="flex items-center gap-4 text-slate-500 text-[11px] pt-1">
                        <span className="font-semibold text-slate-800">£{circle.contributionAmount} / period</span>
                        <span>•</span>
                        <span>{circle.currentMembers} / {circle.maximumMembers} Members</span>
                        <span>•</span>
                        <span>Organiser: {circle.administratorName || 'Aisha O.'}</span>
                      </div>
                    </div>

                    <button
                      disabled={isRequested}
                      onClick={() => handleJoin(circle.circleId)}
                      className={`shrink-0 px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
                        isRequested
                          ? 'bg-emerald-100 text-emerald-800 cursor-default'
                          : 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-sm'
                      }`}
                    >
                      {isRequested ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" /> Request Sent
                        </>
                      ) : (
                        'Request to Join'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
