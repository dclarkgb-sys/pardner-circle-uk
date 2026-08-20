import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Upload, 
  CheckCircle2, 
  FileText, 
  Building, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  RefreshCw,
  FileCheck,
  Lock,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { KYCDocumentType, KYCTier } from '../../types';

interface KYCVerificationProps {
  onComplete?: () => void;
  onSkip?: () => void;
  isRegistrationFlow?: boolean;
  initialTier?: KYCTier;
}

export const KYCVerification: React.FC<KYCVerificationProps> = ({
  onComplete,
  onSkip,
  isRegistrationFlow = false,
  initialTier = 'tier2_verified',
}) => {
  const { userProfile, updateProfile } = useAuth();
  const { submitKyc } = useApp();

  const [step, setStep] = useState<number>(1);
  const [selectedTier, setSelectedTier] = useState<KYCTier>(initialTier);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form Fields
  const [addressLine1, setAddressLine1] = useState(userProfile?.address?.split(',')[0] || '14 Brixton Hill');
  const [city, setCity] = useState('London');
  const [postcode, setPostcode] = useState(userProfile?.postcode || 'SW2 1RD');
  const [dob, setDob] = useState('1990-05-15');

  // ID Upload
  const [idType, setIdType] = useState<KYCDocumentType>('passport');
  const [idNumber, setIdNumber] = useState('GB77391024');
  const [idExpiry, setIdExpiry] = useState('2031-10-20');
  const [idFileUploaded, setIdFileUploaded] = useState<boolean>(true);
  const [idFileName, setIdFileName] = useState<string>('UK_Passport_Scan.pdf');

  // Proof of Address
  const [proofType, setProofType] = useState<KYCDocumentType>('council_tax');
  const [proofFileUploaded, setProofFileUploaded] = useState<boolean>(true);
  const [proofFileName, setProofFileName] = useState<string>('Lambeth_Council_Tax_Bill.pdf');

  // Bank Info
  const [bankAccountName, setBankAccountName] = useState(
    userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() : 'Marcus Campbell'
  );
  const [sortCode, setSortCode] = useState('20-00-00');
  const [accountNumber, setAccountNumber] = useState('98431209');

  // Charter Pledge
  const [agreedCharter, setAgreedCharter] = useState<boolean>(true);
  const [agreedNonCustodial, setAgreedNonCustodial] = useState<boolean>(true);

  const handleFileUpload = (type: 'id' | 'proof', file: File | null) => {
    if (type === 'id') {
      setIdFileUploaded(true);
      setIdFileName(file ? file.name : `${idType.toUpperCase()}_Document.pdf`);
    } else {
      setProofFileUploaded(true);
      setProofFileName(file ? file.name : `${proofType.toUpperCase()}_Statement.pdf`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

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
      if (onComplete) {
        onComplete();
      }
    } catch (err: any) {
      console.error('KYC submission error:', err);
      setErrorMessage(err.message || 'Failed to submit verification. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden max-w-2xl w-full mx-auto font-sans text-slate-900">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 relative overflow-hidden">
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-white">UK Identity & Residency Check</h2>
              <p className="text-xs text-slate-300">Non-custodial peer-to-peer trust verification</p>
            </div>
          </div>
          {isRegistrationFlow && onSkip && (
            <button
              onClick={onSkip}
              className="text-xs font-semibold text-slate-400 hover:text-white transition underline cursor-pointer"
            >
              Verify Later
            </button>
          )}
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-slate-50 border-b border-slate-100 px-6 py-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
          {[
            { n: 1, label: 'Residency' },
            { n: 2, label: 'Photo ID' },
            { n: 3, label: 'Address & Bank' },
            { n: 4, label: 'Pledge' },
          ].map((s) => (
            <div key={s.n} className="flex items-center gap-2">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold ${
                  step === s.n
                    ? 'bg-emerald-800 text-white'
                    : step > s.n
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {step > s.n ? '✓' : s.n}
              </span>
              <span className={step === s.n ? 'text-slate-900 font-extrabold' : 'hidden sm:inline'}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6">
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Step 1: UK Residential Details</h3>
              <p className="text-xs text-slate-500">Confirm your legal address for circle participation eligibility.</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Residential Address Line 1</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="14 Brixton Hill"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City / Town</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="London"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">UK Postcode</label>
                  <input
                    type="text"
                    required
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                    placeholder="SW2 1RD"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 uppercase focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <span>Continue to Photo ID</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Step 2: UK Government Photo ID</h3>
              <p className="text-xs text-slate-500">Upload your valid passport or UK photocard driving licence.</p>
            </div>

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
                  className={`py-2 px-2 text-center rounded-xl border text-xs font-bold transition cursor-pointer ${
                    idType === item.id
                      ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Document Number</label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="GB77391024"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={idExpiry}
                  onChange={(e) => setIdExpiry(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />
              </div>
            </div>

            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center bg-slate-50/50">
              <input
                type="file"
                id="kycIdDoc"
                className="hidden"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileUpload('id', e.target.files?.[0] || null)}
              />
              <label htmlFor="kycIdDoc" className="cursor-pointer block space-y-1">
                <Upload className="w-5 h-5 text-emerald-800 mx-auto" />
                <span className="text-xs font-bold text-emerald-800 block">Click to upload photo ID</span>
                <span className="text-[11px] text-slate-400 block">{idFileName}</span>
              </label>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <span>Continue to Address & Bank</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Step 3: Proof of Address & P2P Bank</h3>
              <p className="text-xs text-slate-500">Verify your UK bank details for peer-to-peer payout receipt.</p>
            </div>

            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-3.5 text-center bg-slate-50/50">
              <input
                type="file"
                id="kycProofDoc"
                className="hidden"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileUpload('proof', e.target.files?.[0] || null)}
              />
              <label htmlFor="kycProofDoc" className="cursor-pointer block space-y-1">
                <Upload className="w-4 h-4 text-emerald-800 mx-auto" />
                <span className="text-xs font-bold text-emerald-800 block">Attach Council Tax or Utility Bill</span>
                <span className="text-[11px] text-slate-400 block">{proofFileName}</span>
              </label>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Building className="w-3.5 h-3.5 text-emerald-700" />
                <span>UK Faster Payments Account</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Sort Code</label>
                  <input
                    type="text"
                    value={sortCode}
                    onChange={(e) => setSortCode(e.target.value)}
                    placeholder="20-00-00"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Account Number</label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="8 digits"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <span>Continue to Pledge</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Step 4: Non-Custodial Community Charter</h3>
              <p className="text-xs text-slate-500">Sign the peer-to-peer honesty and reliability pledge.</p>
            </div>

            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-xs text-emerald-950 space-y-2">
              <p className="font-semibold leading-relaxed">
                "I promise to make all rotation contributions on time directly to circle members via UK Faster Payments, maintaining transparency and trust within the Pardner community."
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedCharter}
                  onChange={(e) => setAgreedCharter(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-emerald-800 focus:ring-emerald-600"
                  required
                />
                <span className="text-slate-700">I confirm that all supplied UK identity details are authentic.</span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedNonCustodial}
                  onChange={(e) => setAgreedNonCustodial(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-emerald-800 focus:ring-emerald-600"
                  required
                />
                <span className="text-slate-700">I understand that Pardner Circle UK is non-custodial and funds are transferred peer-to-peer.</span>
              </label>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !agreedCharter || !agreedNonCustodial}
                className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold rounded-xl transition flex items-center gap-2 cursor-pointer shadow-md"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Complete Verification</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default KYCVerification;
