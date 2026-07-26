'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import {
  Map,
  BarChart3,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Route,
  Shield,
} from 'lucide-react';
import { clearUser } from '@/lib/auth';
import type { AuthUser } from '@/lib/auth';

interface SidebarProps {
  user: AuthUser;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Route Optimisation',
    href: '/route-optimisation',
    icon: <Route size={18} />,
  },
  {
    label: 'Analytics Dashboard',
    href: '/admin-analytics-dashboard',
    icon: <BarChart3 size={18} />,
    adminOnly: true,
  },
];

export default function Sidebar({ user }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || user.role === 'admin'
  );

  function handleLogout() {
    clearUser();
    router.push('/sign-in');
  }

  return (
    <aside
      className={`relative flex flex-col bg-card border-r border-border sidebar-transition flex-shrink-0 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center border-b border-border h-16 px-4 gap-3 overflow-hidden`}
      >
        <div className="flex-shrink-0">
          <AppLogo size={32} />
        </div>
        {!collapsed && (
          <span className="font-semibold text-foreground text-[15px] tracking-tight whitespace-nowrap overflow-hidden">
            RouteOptimiser
          </span>
        )}
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="absolute -right-3 top-[72px] z-10 flex h-6 w-6 items-center justify-center rounded-full bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Nav Section */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {!collapsed && (
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Navigation
          </p>
        )}
        {visibleItems.map((item) => {
          const isActive = pathname === item.href || (item.href === '/route-optimisation' && pathname === '/');
          return (
            <Link
              key={`nav-${item.href}`}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all nav-item-hover ${
                isActive
                  ? 'nav-item-active' :'text-muted-foreground'
              }`}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!collapsed && (
                <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                  {item.label}
                </span>
              )}
              {!collapsed && item.badge && (
                <span className="ml-auto text-[11px] font-semibold bg-primary/20 text-primary rounded-full px-2 py-0.5">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="border-t border-border p-3">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="flex-shrink-0 h-8 w-8 rounded-full gradient-orange flex items-center justify-center text-white text-xs font-bold">
            {user.avatarInitials}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                {user.role === 'admin' ? (
                  <Shield size={10} className="text-primary flex-shrink-0" />
                ) : (
                  <Map size={10} className="text-info flex-shrink-0" />
                )}
                <p className="text-[11px] text-muted-foreground capitalize">{user.role === 'admin' ? 'Administrator' : 'Standard User'}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title="Sign out"
            className="flex-shrink-0 p-1.5 rounded-md text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
            aria-label="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}