import React from 'react';
import { Navigate, Outlet, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { LoadingState } from '../app/ui/LoadingState';

// Standard administrative roles permitted in admin portal
export const ADMIN_ROLES: (UserRole | string)[] = [
  'superadmin',
  'Platform Administrator',
  'Circle Administrator',
  'circle_admin',
];

export interface RoleGuardProps {
  allowedRoles?: (UserRole | string)[];
  children?: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles = ADMIN_ROLES,
  children,
  fallback,
  redirectTo = '/app',
}) => {
  const { userProfile, activeRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingState message="Verifying administrative permissions..." />
      </div>
    );
  }

  // Determine current effective role
  const currentRole = userProfile?.role || activeRole || 'Guest';

  // Check if role matches allowed list or is superadmin
  const isSuperAdmin = currentRole === 'superadmin' || currentRole === 'Platform Administrator';
  const hasPermission = isSuperAdmin || allowedRoles.includes(currentRole as UserRole);

  if (!hasPermission) {
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }

    if (fallback) {
      return <>{fallback}</>;
    }

    // Default friendly restricted view
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">Access Restricted</h3>
            <p className="text-xs text-slate-500">
              This administrative area requires elevated permissions ({allowedRoles.join(', ')}). Your current role is{' '}
              <span className="font-semibold text-slate-700">{currentRole}</span>.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Member Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children ? <>{children}</> : <Outlet />;
};

export default RoleGuard;
