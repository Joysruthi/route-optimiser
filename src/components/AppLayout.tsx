'use client';
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { getStoredUser } from '@/lib/auth';
import type { AuthUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';

interface AppLayoutProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function AppLayout({ children, requireAdmin = false }: AppLayoutProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checked, setChecked] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace('/sign-in');
      return;
    }
    if (requireAdmin && stored.role !== 'admin') {
      router.replace('/route-optimisation');
      return;
    }
    setUser(stored);
    setChecked(true);
  }, [router, requireAdmin]);

  if (!checked || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">Verifying session…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar user={user} />
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        {children}
      </main>
    </div>
  );
}