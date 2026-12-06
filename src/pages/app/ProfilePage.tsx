import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  Clock, 
  Calendar,
  Save,
  Lock,
  Bell,
  EyeOff,
  CreditCard,
  Building,
  Key,
  Shield,
  Plus,
  ArrowRight,
  ExternalLink,
  FileCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { KycBadge } from '../../components/kyc/KycBadge';
import { formatDisplayDate } from '../../utils/dateUtils';
import { Link } from 'react-router-dom';

export const ProfilePage: React.FC = () => {
  const { userProfile, updateProfile } = useAuth();
  const { contributions } = useApp();

  const [activeSection, setActiveSection] = useState<'personal' | 'kyc' | 'security' | 'notifications' | 'privacy' | 'payment_methods'>('personal');

  // Personal state
  const [firstName, setFirstName] = useState(userProfile?.firstName || '');
  const [lastName, setLastName] = useState(userProfile?.lastName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [postcode, setPostcode] = useState(userProfile?.postcode || '');
  const [address, setAddress] = useState(userProfile?.address || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (userProfile) {
      if (userProfile.firstName) setFirstName(userProfile.firstName);
      if (userProfile.lastName) setLastName(userProfile.lastName);
      if (userProfile.phone) setPhone(userProfile.phone);
      if (userProfile.postcode) setPostcode(userProfile.postcode);
      if (userProfile.address) setAddress(userProfile.address);
    }
  }, [userProfile]);

  const settledCount = contributions.filter((c) => c.status === 'paid' || c.status === 'verified').length;
  const overdueCount = contributions.filter((c) => c.status === 'overdue' || c.status === 'late').length;
  const onTimePct = settledCount + overdueCount > 0 ? Math.round((settledCount / (settledCount + overdueCount)) * 100) : 0;
  const isKycVerified = userProfile?.kycStatus === 'verified';

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // Notification preferences
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(true);
  const [whatsappNotifs, setWhatsappNotifs] = useState(true);
  const [handReminders, setHandReminders] = useState(true);

  // Privacy preferences
  const [publicProfile, setPublicProfile] = useState(false);
  const [showBadges, setShowBadges] = useState(true);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (updateProfile) {
      await updateProfile({
        firstName,
        lastName,
        phone,
        postcode,
        address,
      });
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-3xl bg-emerald-800 text-amber-300 font-extrabold text-2xl flex items-center justify-center border-2 border-emerald-600 shadow-md">
            {firstName.charAt(0)}
          </div>

          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                {firstName || 'Member'} {lastName}
              </h1>
              <KycBadge
                status={userProfile?.kycStatus || 'not_started'}
                tier={userProfile?.kycTier || 'unverified'}
                size="sm"
              />
            </div>

            <p className="text-xs text-slate-500 font-medium flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              {userProfile?.email || 'Email not set'}
              <span className="mx-1">•</span>
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Joined {userProfile?.createdAt ? formatDisplayDate(userProfile.createdAt) : 'Date unavailable'}
            </p>
          </div>
        </div>

        {/* Commitment Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-center sm:text-left">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Circles Completed</span>
            <span className="text-xl font-extrabold text-slate-900">{userProfile?.circlesCompleted ?? 0} Cycles</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">On-Time Payment</span>
            <span className="text-xl font-extrabold text-emerald-700">{onTimePct}%</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Trust Standing</span>
            <span className="text-xl font-extrabold text-emerald-800">
              {isKycVerified ? 'Verified' : 'Pending KYC'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Reliability Score</span>
            <span className="text-xl font-extrabold text-slate-900">{userProfile?.healthScore ?? 0} / 100</span>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="pt-2">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
            Community Badges Earned
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {isKycVerified && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Identity Verified
              </span>
            )}
            {contributions.length > 0 && onTimePct === 100 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-full text-xs font-bold">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                Prompt Payer
              </span>
            )}
            {userProfile?.verified && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                Verified Email
              </span>
            )}
            {!isKycVerified && !userProfile?.verified && contributions.length === 0 && (
              <span className="text-xs text-slate-500">
                Complete email verification, KYC checks, and circle contributions to earn community trust badges.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Profile Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {[
          { key: 'personal', label: 'Personal Information', icon: User },
          { key: 'kyc', label: 'Identity & KYC', icon: ShieldCheck },
          { key: 'security', label: 'Security & 2FA', icon: Lock },
          { key: 'notifications', label: 'Notifications', icon: Bell },
          { key: 'privacy', label: 'Privacy', icon: EyeOff },
          { key: 'payment_methods', label: 'Payment Methods', icon: CreditCard },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveSection(tab.key as any)}
              className={`py-2 px-4 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSection === tab.key
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* KYC Section */}
      {activeSection === 'kyc' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Identity & UK KYC Standing</h3>
              <p className="text-xs text-slate-500">
                Non-custodial community verification status and UK residency audit records.
              </p>
            </div>
            <KycBadge
              status={userProfile?.kycStatus || 'not_started'}
              tier={userProfile?.kycTier || 'unverified'}
              size="md"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Tier</span>
              <p className="text-sm font-extrabold text-slate-900">
                {userProfile?.kycTier === 'tier3_organiser'
                  ? 'Tier 3 (Certified Organiser)'
                  : userProfile?.kycTier === 'tier2_verified'
                  ? 'Tier 2 (Verified Saver)'
                  : userProfile?.kycTier === 'tier1_basic'
                  ? 'Tier 1 (Community Member)'
                  : 'Unverified Account'}
              </p>
              <p className="text-xs text-emerald-700 font-semibold">
                {isKycVerified ? 'Verified participation limits active' : 'Complete KYC to unlock higher limits'}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Residency Audit</span>
              <p className="text-sm font-extrabold text-slate-900">
                {userProfile?.ukResidencyConfirmed ? 'United Kingdom Confirmed' : 'Pending Submission'}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {userProfile?.ukResidencyConfirmed ? 'UK residency proof on file' : 'Submit proof of address in KYC'}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Charter Agreement</span>
              <p className="text-sm font-extrabold text-emerald-800 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{isKycVerified ? 'Signed & Audited' : 'Pending Signature'}</span>
              </p>
              <p className="text-xs text-slate-500">Non-Custodial P2P Rules</p>
            </div>
          </div>

          <div className="p-5 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-emerald-950">Need to upgrade tier or re-verify documents?</h4>
              <p className="text-xs text-emerald-800">
                Visit the full verification portal to apply for Tier 3 Organiser status or update your proof of address.
              </p>
            </div>
            <Link
              to="/app/kyc"
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shrink-0 shadow-xs"
            >
              <span>Manage Verification</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Section 1: Personal Information */}
      {activeSection === 'personal' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">Personal Information</h3>
            <p className="text-xs text-slate-500">Update your contact details for official circle records</p>
          </div>

          {savedSuccess && (
            <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Profile information updated successfully.</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={userProfile?.email || ''}
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  UK Postcode
                </label>
                <input
                  type="text"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                  placeholder="Enter UK postcode"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none uppercase font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Residential Address (UK)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="py-2.5 px-6 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Section 2: Security */}
      {activeSection === 'security' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">Security & Authentication</h3>
            <p className="text-xs text-slate-500">Manage password and two-factor authentication security</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-slate-900 block">Two-Factor Authentication (2FA)</span>
                <span className="text-xs text-slate-500">Receive SMS or Authenticator verification codes at sign-in</span>
              </div>
              <button
                onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                className={`py-1.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                  twoFactorEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {twoFactorEnabled ? '✓ Enabled' : 'Disabled'}
              </button>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Change Password</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Notifications */}
      {activeSection === 'notifications' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
            <p className="text-xs text-slate-500">Configure how and when you receive reminders</p>
          </div>

          <div className="divide-y divide-slate-100">
            {[
              { label: 'Email Alerts for Contribution Due Dates', checked: emailNotifs, toggle: () => setEmailNotifs(!emailNotifs) },
              { label: 'SMS & WhatsApp Payment Reminders', checked: whatsappNotifs, toggle: () => setWhatsappNotifs(!whatsappNotifs) },
              { label: 'Hand Payout & Disbursement Notifications', checked: handReminders, toggle: () => setHandReminders(!handReminders) },
            ].map((pref, i) => (
              <div key={i} className="py-3.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">{pref.label}</span>
                <input
                  type="checkbox"
                  checked={pref.checked}
                  onChange={pref.toggle}
                  className="w-4 h-4 accent-emerald-800 rounded cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 4: Privacy */}
      {activeSection === 'privacy' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">Privacy & Visibility</h3>
            <p className="text-xs text-slate-500">Manage what other circle members can see on the shared ledger</p>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-slate-700 space-y-1">
            <span className="font-bold text-emerald-950 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-700" />
              Non-Custodial Privacy Guarantee
            </span>
            <p>
              Your personal bank account numbers and payment credentials are never displayed to other members. Only your first name, rotation position, and on-time completion status are visible to circle participants.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">Show Trust Badges in Circle Discovery</span>
                <span className="text-[11px] text-slate-500">Allows circle organisers to verify your on-time track record</span>
              </div>
              <input
                type="checkbox"
                checked={showBadges}
                onChange={() => setShowBadges(!showBadges)}
                className="w-4 h-4 accent-emerald-800 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Section 5: Banking & Payout Details */}
      {activeSection === 'payment_methods' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">Banking / Payout Details</h3>
              <p className="text-xs text-slate-500">
                Non-custodial: used for direct peer-to-peer settlement reference only. We never hold your funds.
              </p>
            </div>
            <Link
              to="/app/kyc"
              className="py-2 px-3.5 bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Update Details</span>
            </Link>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
            <span className="font-bold flex items-center gap-1.5 text-emerald-950">
              <Shield className="w-4 h-4 text-emerald-700" />
              Non-Custodial Direct Settlement
            </span>
            <p className="text-emerald-800 leading-relaxed">
              When it is your rotation turn to receive a hand payout, circle participants use these reference details to make direct bank transfers (Faster Payments) straight to your bank account.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Account Name</span>
              <p className="text-sm font-extrabold text-slate-900">
                {userProfile ? `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || userProfile.displayName || 'Account Holder' : 'Account Holder'}
              </p>
              <span className="text-[11px] text-slate-500">
                {userProfile?.bankDetailsConfirmed ? 'Matches verified ID' : 'Not yet verified'}
              </span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bank Verification</span>
              <p className="text-sm font-extrabold font-mono text-slate-900">
                {userProfile?.bankDetailsConfirmed ? 'Verified' : 'Not linked'}
              </p>
              <span className="text-[11px] text-slate-500">UK Faster Payments</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Account Status</span>
              <p className="text-sm font-extrabold font-mono text-slate-900">
                {userProfile?.bankDetailsConfirmed ? 'Confirmed' : 'Pending KYC'}
              </p>
              <span className="text-[11px] text-slate-500">Complete KYC to confirm bank details</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

