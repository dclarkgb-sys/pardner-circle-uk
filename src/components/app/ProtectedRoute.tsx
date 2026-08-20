import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingState } from './ui/LoadingState';

export const ProtectedRoute: React.FC = () => {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingState message="Securing your community session..." />
      </div>
    );
  }

  // If unauthenticated, redirect to login
  if (!currentUser && !userProfile) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
