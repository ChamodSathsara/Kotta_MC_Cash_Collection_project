'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  Receipt,
  CalendarDays,
  BarChart3,
  Users,
  Settings,
  LogOut,
  FolderTree,
  FileText,
  Building2,
  TrendingUp,
  ClipboardList,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Nav items per role ─────────────────────────────────────────────────────

const CASHIER_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'New Receipt', href: '/receipts/new', icon: Receipt },
  { name: 'Receipts', href: '/receipts', icon: ClipboardList },
  { name: 'Day Management', href: '/day-management', icon: CalendarDays },
];

const MANAGER_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Receipts', href: '/receipts', icon: ClipboardList },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
];

const ADMIN_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Receipts', href: '/receipts', icon: ClipboardList },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Categories', href: '/admin/categories', icon: FolderTree },
  { name: 'Audit Logs', href: '/admin/audit-logs', icon: FileText },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

// ─── Role theme configs ──────────────────────────────────────────────────────

const ROLE_CONFIG: Record<string, { label: string; accent: string; bg: string; activeBg: string; badgeColor: string; icon: React.ElementType }> = {
  CASHIER: {
    label: 'Cashier',
    accent: 'text-emerald-400',
    bg: 'bg-slate-900',
    activeBg: 'bg-emerald-600',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-700',
    icon: Receipt,
  },
  MANAGER: {
    label: 'Manager',
    accent: 'text-blue-400',
    bg: 'bg-slate-900',
    activeBg: 'bg-blue-600',
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-700',
    icon: TrendingUp,
  },
  ADMIN: {
    label: 'Administrator',
    accent: 'text-purple-400',
    bg: 'bg-slate-900',
    activeBg: 'bg-purple-600',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-700',
    icon: ShieldCheck,
  },
};

function getNavItems(role: string) {
  if (role === 'CASHIER') return CASHIER_ITEMS;
  if (role === 'MANAGER') return MANAGER_ITEMS;
  return ADMIN_ITEMS;
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const role = user.role;
  const config = ROLE_CONFIG[role] ?? ROLE_CONFIG.ADMIN;
  const navItems = getNavItems(role);
  const RoleIcon = config.icon;

  return (
    <div className={cn('flex flex-col w-64 text-white h-screen', config.bg)}>
      {/* Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-slate-800">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight">Kotte MCS</h1>
            <p className="text-xs text-slate-400">Payment System</p>
          </div>
        </div>

        {/* Role Badge */}
        <div className={cn('flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium', config.badgeColor)}>
          <RoleIcon className="w-3.5 h-3.5" />
          {config.label} Panel
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm',
                isActive
                  ? cn(config.activeBg, 'text-white font-medium')
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-slate-800">
        <div className="px-3 py-2 mb-1 rounded-md bg-slate-800/50">
          <p className="text-sm font-medium truncate">{user.fullName}</p>
          <p className={cn('text-xs', config.accent)}>{user.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 w-full text-left text-slate-300 hover:bg-slate-800 hover:text-white rounded-md transition-colors text-sm"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}
