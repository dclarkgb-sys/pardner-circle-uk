import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Upload, 
  CheckCircle2, 
  FileText, 
  Building, 
  Lock, 
  HelpCircle, 
  ArrowRight, 
  ArrowLeft, 
  AlertCircle, 
  Check, 
  Clock, 
  FileCheck, 
  UserCheck, 
  ExternalLink,
  Sparkles,
  Camera,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { KycBadge } from '../../components/kyc/KycBadge';
import { KYCDocumentType, KYCTier } from '../../types';
import { Link } from 'react-router-dom';

export const KycVerificationPage: React.FC = () => {
  const { userProfile, updateProfile } = useAuth();
  const { kycSubmissions, submitKyc } = useApp();

  const currentUserId = userProfile?.userId || 'user_member_1';
  const existingSubmission = kycSubmissions.find(s => s.userId === currentUserId);
  const currentStatus = userProfile?.kycStatus || existingSubmission?.status || 'not_started';
  const currentTier = userProfile?.kycTier || existingSubmission?.tier || 'unverified';

  // Multi-step form state
  const [step, setStep] = useState<number>(1);
  const [selectedTier, setSelectedTier] = useState<KYCTier>('tier2_verified');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);

  // Form Fields
  const [addressLine1, setAddressLine1] = useState(userProfile?.address?.split(',')[0] || '14 Brixton Hill');
  const [city, setCity] = useState('London');
  const [postcode, setPostcode] = useState(userProfile?.postcode || 'SW2 1RD');
  const [dob, setDob] = useState('1988-04-12');
  
  // Document Uploads
  const [idType, setIdType] = useState<KYCDocumentType>('passport');
  const [idNumber, setIdNumber] = useState('GB84920194');
  const [idExpiry, setIdExpiry] = useState('2031-08-15');
  const [idFileUploaded, setIdFileUploaded] = useState<boolean>(true);
  const [idFileName, setIdFileName] = useState<string>('UK_Passport_Scan.pdf');

  const [proofType, setProofType] = useState<KYCDocumentType>('council_tax');
  const [proofFileUploaded, setProofFileUploaded] = useState<boolean>(true);
  const [proofFileName, setProofFileName] = useState<string>('Lambeth_Council_Tax_Bill.pdf');

  // Bank Info
  const [bankAccountName, setBankAccountName] = useState(
    userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Marcus Campbell'
  );
  const [sortCode, setSortCode] = useState('20-00-00');
  const [accountNumber, setAccountNumber] = useState('98431209');

  // Charter Declaration
  const [agreedCharter, setAgreedCharter] = useState<boolean>(true);
  const [agreedNonCustodial, setAgreedNonCustodial] = useState<boolean>(true);
  const [agreedAccurateInfo, setAgreedAccurateInfo] = useState<boolean>(true);

  const handleFileUpload = (type: 'id' | 'proof', file: File | null) => {
    if (type === 'id') {
      setIdFileUploaded(true);
      setIdFileName(file ? file.name : `${idType.toUpperCase()}_Document.pdf`);
    } else {
      setProofFileUploaded(true);
      setProofFileName(file ? file.name : `${proofType.toUpperCase()}_Statement.pdf`);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await submitKyc({
        tier: selectedTier,
        idType,
        idNumberMasked: idNumber ? `${idNumber.slice(0, 2)}••••••${idNumber.slice(-3)}` : 'GB••••••892',
        idExpiryDate: idExpiry,
        proofOfAddressType: proofType,
        addressLine1,
        city,
        postcode,
        bankAccountName,
        sortCode,
        accountNumberMasked: accountNumber ? `••••${accountNumber.slice(-4)}` : '••••5432',
        charterSigned: true,
      });

      if (updateProfile) {
        await updateProfile({
          address: `${addressLine1}, ${city}, ${postcode}`,
          postcode,
          kycStatus: 'in_review',
          kycTier: selectedTier,
          ukResidencyConfirmed: true,
        });
      }

      setIsSubmitting(false);
      setSubmitSuccess(true);
      setStep(4);
    } catch (err) {
      console.error('Error submitting KYC:', err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm border border-emerald-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                Pardner Trust & Compliance
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              UK Identity & Community Verification
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Pardner Circle UK protects community savings circles through non-custodial peer-to-peer verification, ensuring all participants and organisers are verified UK residents.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 shrink-0 flex flex-col items-center sm:items-end text-center sm:text-right space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Current Status</span>
            <KycBadge status={currentStatus} tier={currentTier} size="lg" />
            <span className="text-[11px] text-slate-300">
              {currentStatus === 'verified' ? 'Fully certified for all UK circles' : 'Verification unlocks higher round limits'}
            </span>
          </div>
        </div>
      </div>

      {/* Tier Explanation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Tier 1 */}
        <div className={`p-5 rounded-3xl border transition-all ${
          selectedTier === 'tier1_basic'
            ? 'bg-emerald-50/50 border-emerald-500 shadow-sm ring-2 ring-emerald-500/20'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Tier 1</span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded-full">
              Up to £250/round
            </span>
          </div>
          <h3 className="text-base font-extrabold text-slate-900">Community Member</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Standard verification for small family and workplace savings groups.
          </p>
          <ul className="text-xs space-y-2 text-slate-700">
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Verified UK Mobile & Email</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Signed Community Charter</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>P2P Faster Payments Access</span>
            </li>
          </ul>
        </div>

        {/* Tier 2 */}
        <div className={`p-5 rounded-3xl border transition-all relative ${
          selectedTier === 'tier2_verified'
            ? 'bg-emerald-50/50 border-emerald-600 shadow-sm ring-2 ring-emerald-500/20'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}>
          <div className="absolute -top-3 right-4 bg-emerald-800 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs">
            RECOMMENDED
          </div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Tier 2</span>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-200/80 px-2 py-0.5 rounded-full">
              Up to £1,500/round
            </span>
          </div>
          <h3 className="text-base font-extrabold text-slate-900">Verified Saver</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Full photo ID & address verification for standard UK pardner rotations.
          </p>
          <ul className="text-xs space-y-2 text-slate-700">
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>UK Passport or Driving Licence</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>UK Proof of Address (Council/Utility)</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Verified Saver Trust Badge</span>
            </li>
          </ul>
        </div>

        {/* Tier 3 */}
        <div className={`p-5 rounded-3xl border transition-all ${
          selectedTier === 'tier3_organiser'
            ? 'bg-emerald-50/50 border-emerald-500 shadow-sm ring-2 ring-emerald-500/20'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Tier 3</span>
            <span className="text-xs font-bold text-purple-700 bg-purple-100/70 px-2 py-0.5 rounded-full">
              £5,000+ Unlimited
            </span>
          </div>
          <h3 className="text-base font-extrabold text-slate-900">Certified Organiser</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Authorisation to create, administer, and manage community pardner circles.
          </p>
          <ul className="text-xs space-y-2 text-slate-700">
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Enhanced Identity & Address Check</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Bank Name Match Verification</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Circle Creation & Governance Rights</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Main Verification Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        {/* Step Progress Bar */}
        <div className="bg-slate-50 border-b border-slate-100 p-4 sm:p-6">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {[
              { num: 1, label: 'Residency' },
              { num: 2, label: 'Photo ID' },
              { num: 3, label: 'Address & Bank' },
              { num: 4, label: 'Charter & Review' },
            ].map((s) => (
              <div key={s.num} className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={() => setStep(s.num)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition cursor-pointer ${
                    step === s.num
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : step > s.num
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {step > s.num ? <Check className="w-4 h-4" /> : s.num}
                </button>
                <span className={`text-xs font-bold hidden sm:inline ${
                  step === s.num ? 'text-slate-900' : 'text-slate-500'
                }`}>
                  {s.label}
                </span>
                {s.num < 4 && <div className="w-8 sm:w-16 h-0.5 bg-slate-200 mx-1 sm:mx-2" />}
              </div>
            ))}
          </div>
        </div>

        {/* Wizard Form Body */}
        <div className="p-6 sm:p-8">
          {/* STEP 1: Residency & Personal Details */}
          {step === 1 && (
            <div className="space-y-6 max-w-2xl mx-auto">
              <div className="space-y-1 text-center sm:text-left">
                <h2 className="text-lg font-extrabold text-slate-900">Step 1: UK Residency & Details</h2>
                <p className="text-xs text-slate-500">
                  Please confirm your official residential address within the United Kingdom.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      readOnly
                      value={bankAccountName}
                      className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Residential Address Line 1</label>
                  <input
                    type="text"
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder="e.g. 14 Brixton Hill"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Town / City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="London"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">UK Postcode</label>
                    <input
                      type="text"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                      placeholder="SW2 1RD"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium uppercase focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <p>
                    All identity checks are encrypted end-to-end and handled in strict accordance with UK GDPR and data protection principles.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue to Photo ID</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Photo ID Upload */}
          {step === 2 && (
            <div className="space-y-6 max-w-2xl mx-auto">
              <div className="space-y-1 text-center sm:text-left">
                <h2 className="text-lg font-extrabold text-slate-900">Step 2: UK Government Photo ID</h2>
                <p className="text-xs text-slate-500">
                  Upload a clear, valid government-issued photographic identity document.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Document Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'passport', label: 'UK Passport' },
                      { id: 'driving_licence', label: 'Driving Licence' },
                      { id: 'national_id', label: 'Biometric Card' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setIdType(item.id as KYCDocumentType)}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          idType === item.id
                            ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Document / Licence Number</label>
                    <input
                      type="text"
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      placeholder="e.g. GB90218491"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Expiry Date</label>
                    <input
                      type="date"
                      value={idExpiry}
                      onChange={(e) => setIdExpiry(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Upload Box */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Upload Photo / PDF Document</label>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-emerald-500 transition bg-slate-50/50">
                    <input
                      type="file"
                      id="idDocFile"
                      className="hidden"
                      accept="image/*,application/pdf"
                      onChange={(e) => handleFileUpload('id', e.target.files?.[0] || null)}
                    />
                    <label htmlFor="idDocFile" className="cursor-pointer block space-y-2">
                      <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-emerald-800 hover:underline">Click to browse</span>
                        <span className="text-xs text-slate-500"> or drag and drop your file</span>
                      </div>
                      <p className="text-[11px] text-slate-400">Supported formats: JPEG, PNG, PDF (Max 10MB)</p>
                    </label>
                  </div>

                  {idFileUploaded && (
                    <div className="mt-2.5 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-emerald-700" />
                        <span className="font-bold text-emerald-900 truncate">{idFileName}</span>
                      </div>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 bg-emerald-200/80 text-emerald-800 rounded-full">
                        Ready
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue to Address & Bank</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Proof of Address & P2P Bank Matching */}
          {step === 3 && (
            <div className="space-y-6 max-w-2xl mx-auto">
              <div className="space-y-1 text-center sm:text-left">
                <h2 className="text-lg font-extrabold text-slate-900">Step 3: Proof of Address & Bank Confirmation</h2>
                <p className="text-xs text-slate-500">
                  Verify your address and confirm your UK bank details for peer-to-peer hand payouts.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Proof of Address Document Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'council_tax', label: 'Council Tax Bill' },
                      { id: 'utility_bill', label: 'Utility Bill (< 3m)' },
                      { id: 'bank_statement', label: 'Bank Statement' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setProofType(item.id as KYCDocumentType)}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          proofType === item.id
                            ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Upload Proof */}
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-5 text-center bg-slate-50/50">
                  <input
                    type="file"
                    id="proofDocFile"
                    className="hidden"
                    accept="image/*,application/pdf"
                    onChange={(e) => handleFileUpload('proof', e.target.files?.[0] || null)}
                  />
                  <label htmlFor="proofDocFile" className="cursor-pointer block space-y-1.5">
                    <Upload className="w-5 h-5 text-emerald-800 mx-auto" />
                    <span className="text-xs font-bold text-emerald-800 block">Attach Address Document</span>
                    <span className="text-[11px] text-slate-400 block">{proofFileName}</span>
                  </label>
                </div>

                {/* Bank Account Details */}
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-emerald-700" />
                    <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                      UK P2P Faster Payments Bank Account
                    </h3>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      value={bankAccountName}
                      onChange={(e) => setBankAccountName(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Sort Code</label>
                      <input
                        type="text"
                        value={sortCode}
                        onChange={(e) => setSortCode(e.target.value)}
                        placeholder="20-00-00"
                        className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Account Number</label>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="8 digits"
                        className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue to Charter</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Community Charter & Final Submission */}
          {step === 4 && (
            <div className="space-y-6 max-w-2xl mx-auto">
              {submitSuccess ? (
                <div className="p-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl font-extrabold text-slate-900">Verification Submitted!</h2>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Your documents and signed charter have been received. Our compliance desk will audit your UK identity within 24 hours.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-1 text-left max-w-md mx-auto">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Target Tier:</span>
                      <span className="font-bold text-slate-900">Tier 2 Verified Saver</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Signed By:</span>
                      <span className="font-bold text-slate-900">{bankAccountName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Timestamp:</span>
                      <span className="font-mono text-slate-600">{new Date().toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-center gap-3">
                    <Link
                      to="/app"
                      className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-xs"
                    >
                      Return to Dashboard
                    </Link>
                    <Link
                      to="/app/circles"
                      className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
                    >
                      Explore Circles
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitVerification} className="space-y-6">
                  <div className="space-y-1 text-center sm:text-left">
                    <h2 className="text-lg font-extrabold text-slate-900">Step 4: Non-Custodial Community Charter</h2>
                    <p className="text-xs text-slate-500">
                      Read and confirm your commitment to the UK Pardner Community Savings Charter.
                    </p>
                  </div>

                  {/* Charter Box */}
                  <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-200 text-xs text-slate-800 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-950 font-extrabold">
                      <FileText className="w-4 h-4 text-emerald-700" />
                      <span>UK Community Savings Pledge</span>
                    </div>
                    <p className="leading-relaxed">
                      "I acknowledge that Pardner Circle UK is a peer-to-peer non-custodial coordination platform. I commit to fulfilling all scheduled contributions on time directly to fellow members, respecting rotation dates, and maintaining honest community standing."
                    </p>
                  </div>

                  {/* Declarations Checkboxes */}
                  <div className="space-y-3 text-xs">
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreedCharter}
                        onChange={(e) => setAgreedCharter(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded text-emerald-800 focus:ring-emerald-600 border-slate-300"
                        required
                      />
                      <span className="text-slate-700">
                        I confirm that I am a UK resident and have legally provided authentic identity documents.
                      </span>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreedNonCustodial}
                        onChange={(e) => setAgreedNonCustodial(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded text-emerald-800 focus:ring-emerald-600 border-slate-300"
                        required
                      />
                      <span className="text-slate-700">
                        I understand that funds are transferred directly via UK Faster Payments between members and are never held by the platform.
                      </span>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreedAccurateInfo}
                        onChange={(e) => setAgreedAccurateInfo(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded text-emerald-800 focus:ring-emerald-600 border-slate-300"
                        required
                      />
                      <span className="text-slate-700">
                        I agree to the Community Charter, Terms of Service, and Anti-Fraud Verification Standards.
                      </span>
                    </label>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || !agreedCharter || !agreedNonCustodial || !agreedAccurateInfo}
                      className="px-8 py-3 bg-emerald-800 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold rounded-xl transition flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Submitting Verification...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          <span>Complete & Submit KYC</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KycVerificationPage;
