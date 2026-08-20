import React, { useState } from 'react';
import { 
  Bell, 
  ShieldCheck, 
  Lock, 
  Smartphone, 
  Mail, 
  Download, 
  CheckCircle2, 
  Save 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const SettingsPage: React.FC = () => {
  const { userProfile } = useAuth();

  const [emailReminders, setEmailReminders] = useState(true);
  const [smsReminders, setSmsReminders] = useState(true);
  const [receiptAutoEmail, setReceiptAutoEmail] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Account Settings</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Manage reminder notifications, security credentials, and privacy controls.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Settings saved successfully.</span>
        </div>
      )}

      {/* 1. Notifications & Reminders */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
            <p className="text-xs text-slate-500">Choose how and when you want to receive contribution reminders</p>
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer">
            <div>
              <span className="font-bold text-xs sm:text-sm text-slate-900 block">48-Hour Payment Head-Up</span>
              <span className="text-[11px] text-slate-500">Receive automated reminder 2 days before contribution due date</span>
            </div>
            <input
              type="checkbox"
              checked={emailReminders}
              onChange={(e) => setEmailReminders(e.target.checked)}
              className="w-4 h-4 accent-emerald-700 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer">
            <div>
              <span className="font-bold text-xs sm:text-sm text-slate-900 block">SMS Payment Confirmations</span>
              <span className="text-[11px] text-slate-500">Text message receipt reference immediately upon recording payment</span>
            </div>
            <input
              type="checkbox"
              checked={smsReminders}
              onChange={(e) => setSmsReminders(e.target.checked)}
              className="w-4 h-4 accent-emerald-700 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer">
            <div>
              <span className="font-bold text-xs sm:text-sm text-slate-900 block">Instant Digital Receipts via Email</span>
              <span className="text-[11px] text-slate-500">Auto-send PDF copy of each contribution receipt</span>
            </div>
            <input
              type="checkbox"
              checked={receiptAutoEmail}
              onChange={(e) => setReceiptAutoEmail(e.target.checked)}
              className="w-4 h-4 accent-emerald-700 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* 2. Security */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-900 rounded-xl">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Security & Credentials</h3>
            <p className="text-xs text-slate-500">Manage password and account protection</p>
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div>
              <span className="font-bold text-xs sm:text-sm text-slate-900 block">Account Password</span>
              <span className="text-[11px] text-slate-500">Last updated 3 months ago</span>
            </div>
            <button
              onClick={() => alert('Password reset link sent to your registered email address.')}
              className="py-1.5 px-3.5 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition cursor-pointer"
            >
              Change Password
            </button>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div>
              <span className="font-bold text-xs sm:text-sm text-slate-900 block">Two-Factor Authentication (2FA)</span>
              <span className="text-[11px] text-slate-500">Protect account with SMS / Authenticator app codes</span>
            </div>
            <button
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className={`py-1.5 px-3.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                twoFactorEnabled
                  ? 'bg-emerald-800 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {twoFactorEnabled ? 'Enabled' : 'Enable 2FA'}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Data & Export */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Data & Privacy</h3>
          <p className="text-xs text-slate-500">Download a full JSON archive of all your contributions and circle agreements</p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => alert('Exporting all your verified circle records... Download will begin shortly.')}
            className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            <span>Export Financial Records (CSV / JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
