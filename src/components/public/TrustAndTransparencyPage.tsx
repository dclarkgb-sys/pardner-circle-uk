import React from 'react';
import { 
  ShieldCheck, 
  Activity, 
  CheckCircle2, 
  Award, 
  Clock, 
  Users, 
  Lock, 
  Sparkles, 
  AlertCircle, 
  HelpCircle,
  BarChart3,
  HeartHandshake,
  FolderLock,
  LifeBuoy
} from 'lucide-react';
import { CircleHealthBadge } from '../trust/CircleHealthBadge';
import { MemberReliabilityBadge } from '../trust/MemberReliabilityBadge';
import { OrganiserBadge } from '../trust/OrganiserBadge';
import { CommunityBadges } from '../trust/CommunityBadges';
import { DocumentVault } from '../trust/DocumentVault';
import { DisputeResolutionCentre } from '../trust/DisputeResolutionCentre';

export const TrustAndTransparencyPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-950 font-bold text-xs border border-emerald-300">
          <ShieldCheck className="w-4 h-4 text-emerald-800" /> Building the UK's Most Trusted Community Savings Platform
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight">
          Pardner Circle UK Trust Engine™
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Combining live circle health scoring, non-shaming reliability ratings, encrypted document storage, digital completion certificates, and mediator support for rotating savings circles.
        </p>
      </div>

      {/* Feature 1: Circle Health Score™ */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-3 bg-emerald-100 text-emerald-900 rounded-2xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900">1. Circle Health Score™</h2>
            <p className="text-xs text-slate-500">Calculated using 40% contribution completion, 25% punctuality, 15% participation, 10% organiser activity & 10% confirmations.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CircleHealthBadge score="excellent" showDetails={true} />
          <CircleHealthBadge score="healthy" showDetails={true} />
          <CircleHealthBadge score="needs_attention" showDetails={true} />
          <CircleHealthBadge score="action_required" showDetails={true} />
          <CircleHealthBadge score="critical" showDetails={true} />
        </div>
      </div>

      {/* Grid: Circle Progress & Timeline */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Feature 2: Progress Tracker */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <BarChart3 className="w-5 h-5 text-emerald-800" />
            <h3 className="font-serif font-bold text-base text-slate-900">2. Circle Progress Tracker</h3>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex justify-between text-xs font-bold text-slate-900">
              <span>Circle Progress</span>
              <span className="text-emerald-800">80% Complete</span>
            </div>
            <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden p-0.5">
              <div className="bg-emerald-800 h-2 rounded-full w-4/5" />
            </div>
            <div className="flex justify-between text-xs text-slate-600 font-semibold pt-1">
              <span>Week 8 of 10</span>
              <span>Current Hand 8 of 10</span>
            </div>
          </div>
        </div>

        {/* Feature 4: Circle Timeline */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Clock className="w-5 h-5 text-emerald-800" />
            <h3 className="font-serif font-bold text-base text-slate-900">4. Circle Timeline</h3>
          </div>

          <div className="flex items-center justify-between text-xs font-bold py-3 px-2 bg-slate-50 rounded-2xl border border-slate-200 overflow-x-auto">
            {['Draft', 'Open', 'Ready', 'Locked', 'Active', 'Completed', 'Archived'].map((stage, idx) => (
              <React.Fragment key={stage}>
                <span className={`px-2 py-1 rounded-lg ${idx === 4 ? 'bg-emerald-800 text-amber-300' : idx < 4 ? 'text-emerald-900 bg-emerald-100' : 'text-slate-400'}`}>
                  {stage}
                </span>
                {idx < 6 && <span className="text-slate-300 text-xs">↓</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

      </div>

      {/* Grid: Member Reliability & Organiser Badges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Feature 6: Member Reliability Score */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-serif font-bold text-lg">
            <Lock className="w-5 h-5 text-emerald-800" />
            <h2>6. Member Commitment Profile™</h2>
          </div>
          <MemberReliabilityBadge rating={5} onTimePercentage={100} completedCirclesCount={5} showBreakdown={true} />
        </div>

        {/* Feature 7: Organiser Reliability Badge */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-serif font-bold text-lg border-b border-slate-100 pb-3">
            <Award className="w-5 h-5 text-amber-500" />
            <h2>7. Organiser Reputation Badges</h2>
          </div>

          <p className="text-xs text-slate-600">Displayed on organiser profiles to verify administrative history and community feedback.</p>

          <div className="flex flex-wrap gap-2 pt-2">
            <OrganiserBadge tier="new" completedCircles={1} />
            <OrganiserBadge tier="trusted" completedCircles={3} />
            <OrganiserBadge tier="experienced" completedCircles={7} />
            <OrganiserBadge tier="community_leader" completedCircles={10} />
            <OrganiserBadge tier="elite" completedCircles={15} />
          </div>
        </div>

      </div>

      {/* Feature 10: Community Recognition */}
      <CommunityBadges />

      {/* Feature 14: Document Vault */}
      <DocumentVault />

      {/* Feature 15: Dispute Resolution Centre */}
      <DisputeResolutionCentre />

    </div>
  );
};

