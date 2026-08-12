import React from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import LandingPage from '../app/page';
import SignInPage from '../app/auth/sign-in/page';
import RegisterPage from '../app/auth/register/page';
import MemberDashboardPage from '../app/dashboard/page';
import OrganiserAdminPage from '../app/admin/page';
import CircleCreationPage from '../app/circle/create/page';
import CircleOverviewPage from '../app/circle/[circleId]/page';
import CircleApprovalsPage from '../app/circle/[circleId]/admin/approvals/page';
import CircleRotationPage from '../app/circle/[circleId]/admin/rotation/page';
import CircleDisbursePage from '../app/circle/[circleId]/admin/disburse/page';
import CircleReceiptsPage from '../app/circle/[circleId]/admin/receipts/page';
import CircleCompliancePage from '../app/circle/[circleId]/admin/compliance/page';
import CircleSettingsPage from '../app/circle/[circleId]/admin/settings/page';
import CircleReportsPage from '../app/circle/[circleId]/admin/reports/page';
import TermsPage from '../app/terms/page';
import PrivacyPage from '../app/privacy/page';
import SupportPage from '../app/support/page';

function RootLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/auth/sign-in', element: <SignInPage /> },
      { path: '/auth/register', element: <RegisterPage /> },
      { path: '/dashboard', element: <MemberDashboardPage /> },
      { path: '/admin', element: <OrganiserAdminPage /> },
      { path: '/circle/create', element: <CircleCreationPage /> },
      { path: '/create-circle', element: <CircleCreationPage /> },
      { path: '/circle/:circleId', element: <CircleOverviewPage /> },
      { path: '/circle/:circleId/admin', element: <OrganiserAdminPage /> },
      { path: '/circle/:circleId/admin/approvals', element: <CircleApprovalsPage /> },
      { path: '/circle/:circleId/admin/rotation', element: <CircleRotationPage /> },
      { path: '/circle/:circleId/admin/disburse', element: <CircleDisbursePage /> },
      { path: '/circle/:circleId/admin/receipts', element: <CircleReceiptsPage /> },
      { path: '/circle/:circleId/admin/compliance', element: <CircleCompliancePage /> },
      { path: '/compliance', element: <CircleCompliancePage /> },
      { path: '/circle/:circleId/admin/settings', element: <CircleSettingsPage /> },
      { path: '/circle/:circleId/admin/reports', element: <CircleReportsPage /> },
      { path: '/terms', element: <TermsPage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      { path: '/support', element: <SupportPage /> },
      { path: '*', element: <LandingPage /> },
    ],
  },
]);


