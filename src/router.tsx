import React from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary, RouteErrorFallback } from './components/common/ErrorBoundary';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ExplorePage } from './pages/public/ExplorePage';
import { TrustPage } from './pages/public/TrustPage';
import { AboutPage } from './pages/public/AboutPage';
import { FaqsPage } from './pages/public/FaqsPage';
import { PricingPage } from './pages/public/PricingPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// Authenticated Layout & Pages
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { RoleGuard } from './components/auth/RoleGuard';
import { DashboardPage } from './pages/app/DashboardPage';
import { CirclesPage } from './pages/app/CirclesPage';
import { CircleDetailPage } from './pages/app/CircleDetailPage';
import { ExploreCirclesPage } from './pages/app/ExploreCirclesPage';
import { CreateCirclePage } from './pages/app/CreateCirclePage';
import { ContributionsPage } from './pages/app/ContributionsPage';
import { HandSchedulePage } from './pages/app/HandSchedulePage';
import { NotificationsPage } from './pages/app/NotificationsPage';
import { DocumentsPage } from './pages/app/DocumentsPage';
import { PaymentHistoryPage } from './pages/app/PaymentHistoryPage';
import { ProfilePage } from './pages/app/ProfilePage';
import { SettingsPage } from './pages/app/SettingsPage';
import { SupportPage as AppSupportPage } from './pages/app/SupportPage';
import { AdminDashboardPage } from './pages/app/AdminDashboardPage';
import { KycVerificationPage } from './pages/app/KycVerificationPage';
import { ReportsPage } from './pages/app/ReportsPage';

function RootLayout() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Outlet />
      </AppProvider>
    </ErrorBoundary>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      // Public Marketing & Informational Routes
      { path: '/', element: <LandingPage /> },
      { path: '/how-it-works', element: <HowItWorksPage /> },
      { path: '/explore', element: <ExplorePage /> },
      { path: '/trust', element: <TrustPage /> },
      { path: '/transparency', element: <TrustPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/faqs', element: <FaqsPage /> },
      { path: '/pricing', element: <PricingPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/auth/sign-in', element: <LoginPage /> },
      { path: '/auth/register', element: <RegisterPage /> },
      { path: '/terms', element: <TrustPage /> },
      { path: '/privacy', element: <TrustPage /> },
      { path: '/regulatory-notice', element: <TrustPage /> },
      { path: '/support', element: <ContactPage /> },

      // Legacy direct shortcuts redirected to /app
      { path: '/dashboard', element: <Navigate to="/app" replace /> },
      { path: '/circles', element: <Navigate to="/app/circles" replace /> },
      { path: '/create-circle', element: <Navigate to="/app/create" replace /> },
      { path: '/circle/create', element: <Navigate to="/app/create" replace /> },
      { path: '/circle/:circleId', element: <Navigate to="/app/circles/:circleId" replace /> },

      // Authenticated SaaS Dashboard Routes
      {
        element: <ProtectedRoute />,
        errorElement: <RouteErrorFallback />,
        children: [
          {
            path: '/app',
            element: <AppLayout />,
            errorElement: <RouteErrorFallback />,
            children: [
              { index: true, element: <DashboardPage /> },
              { path: 'circles', element: <CirclesPage /> },
              { path: 'circles/:circleId', element: <CircleDetailPage /> },
              { path: 'join', element: <ExploreCirclesPage /> },
              { path: 'create', element: <CreateCirclePage /> },
              { path: 'contributions', element: <ContributionsPage /> },
              { path: 'hands', element: <HandSchedulePage /> },
              { path: 'notifications', element: <NotificationsPage /> },
              { path: 'documents', element: <DocumentsPage /> },
              { path: 'payments', element: <PaymentHistoryPage /> },
              { path: 'reports', element: <ReportsPage /> },
              { path: 'profile', element: <ProfilePage /> },
              { path: 'kyc', element: <KycVerificationPage /> },
              { path: 'verification', element: <KycVerificationPage /> },
              { path: 'settings', element: <SettingsPage /> },
              { path: 'support', element: <AppSupportPage /> },
              {
                path: 'admin',
                element: <RoleGuard redirectTo="/app" />,
                children: [
                  { index: true, element: <AdminDashboardPage /> },
                  { path: '*', element: <AdminDashboardPage /> },
                ],
              },
            ],
          },
        ],
      },

      // Fallback
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
