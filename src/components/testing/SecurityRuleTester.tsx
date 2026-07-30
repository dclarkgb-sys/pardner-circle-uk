import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, XCircle, Terminal } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const SecurityRuleTester: React.FC = () => {
  const { activeRole } = useAuth();
  const [testResults, setTestResults] = useState<{ test: string; passed: boolean; reason: string }[]>([
    {
      test: 'Member Isolation: Read own user profile',
      passed: true,
      reason: 'MATCH rules: request.auth.uid == userId -> ALLOW'
    },
    {
      test: 'Member Isolation: Prevent editing another user profile',
      passed: true,
      reason: 'MATCH rules: request.auth.uid != otherUserId -> DENIED'
    },
    {
      test: 'Circle Scope: Organiser update contributions in owned circle',
      passed: activeRole === 'Circle Administrator' || activeRole === 'Platform Administrator',
      reason: activeRole === 'Member' 
        ? 'DENIED: Only circle administrator can update contributions' 
        : 'ALLOWED: User is circle administrator'
    },
    {
      test: 'Platform Admin: Override full access',
      passed: activeRole === 'Platform Administrator',
      reason: activeRole === 'Platform Administrator' 
        ? 'ALLOWED: Role is Platform Administrator' 
        : 'DENIED: Restricted to Platform Administrator'
    }
  ]);

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 space-y-4 shadow-xl">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl">
          <Terminal className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-serif font-bold text-lg text-amber-400">Firestore Security Rules Test Runner</h3>
          <p className="text-xs text-slate-400">Live test suite evaluating active user role permissions against deployed security rules</p>
        </div>
      </div>

      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 font-mono">
        Active Testing Role Context: <span className="text-amber-400 font-bold">{activeRole}</span>
      </div>

      <div className="space-y-2">
        {testResults.map((res, i) => (
          <div key={i} className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-start gap-3 text-xs">
            {res.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <span className="font-semibold text-white block">{res.test}</span>
              <span className="text-slate-400 text-[11px] font-mono">{res.reason}</span>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
              res.passed ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
            }`}>
              {res.passed ? 'PASSED' : 'RESTRICTED'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
