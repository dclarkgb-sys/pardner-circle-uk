import React, { useState, useEffect } from "react";
import { useCircleRole } from "../hooks/useCircleRole";

interface LayoutProps {
  circleId?: string;
  children?: React.ReactNode;
}

export default function Layout({ circleId = "", children }: LayoutProps) {
  const [roles, setRoles] = useState<{
    isCircleAdmin: boolean;
    isGlobalAdmin: boolean;
    isMember: boolean;
  }>({
    isCircleAdmin: false,
    isGlobalAdmin: false,
    isMember: false,
  });

  useEffect(() => {
    let isMounted = true;
    if (circleId) {
      useCircleRole(circleId).then((res) => {
        if (isMounted && res) {
          setRoles(res);
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [circleId]);

  const { isCircleAdmin, isGlobalAdmin } = roles;

  return (
    <div>
      {/* Global admin UI */}
      {isGlobalAdmin && (
        <nav className="bg-slate-900 text-white px-4 py-2 text-sm flex gap-4">
          <a href="/admin" className="hover:underline font-semibold">
            Global Admin
          </a>
        </nav>
      )}

      {/* Circle admin UI */}
      {isCircleAdmin && (
        <nav className="bg-emerald-800 text-white px-4 py-2 text-sm flex gap-4">
          <a href={`/circle/${circleId}/admin`} className="hover:underline font-semibold">
            Circle Admin
          </a>
        </nav>
      )}

      {children}
    </div>
  );
}
