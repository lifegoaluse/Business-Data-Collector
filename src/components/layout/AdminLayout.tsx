import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Bell,
  Building2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GitBranch,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Moon,
  Palette,
  Plug,
  Search,
  Send,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Overview', to: '/admin/overview', icon: Sparkles },
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Activity', to: '/admin/activity', icon: Activity },
    ],
  },
  {
    title: 'Data Collection',
    items: [
      { label: 'Companies & Clients', to: '/admin/companies', icon: Building2 },
      { label: 'Forms', to: '/admin/forms', icon: FileText },
      { label: 'Form Builder', to: '/admin/builder', icon: Wrench },
      { label: 'Form Templates', to: '/admin/templates', icon: FileSpreadsheet },
      { label: 'Collection Requests', to: '/admin/requests', icon: Send },
      { label: 'Shared Links', to: '/admin/links', icon: Link2 },
      { label: 'Submissions', to: '/admin/submissions', icon: CheckSquare },
    ],
  },
  {
    title: 'Data Management',
    items: [
      { label: 'Response Review', to: '/admin/review', icon: CheckSquare },
      { label: 'Missing Information', to: '/admin/missing-info', icon: AlertCircle },
      { label: 'Documents & Media', to: '/admin/media', icon: FolderOpen },
      { label: 'Data Registry', to: '/admin/registry', icon: Database },
      { label: 'JSON Schema Mapping', to: '/admin/mapping', icon: GitBranch },
      { label: 'Export Center', to: '/admin/export', icon: Download },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Users & Roles', to: '/admin/users', icon: Users },
      { label: 'Audit Logs', to: '/admin/audit', icon: Shield },
      { label: 'Notifications', to: '/admin/notifications', icon: Bell },
      { label: 'Integrations', to: '/admin/integrations', icon: Plug },
      { label: 'Application Branding', to: '/admin/branding', icon: Palette },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
];

export const AdminLayout: React.FC = () => {
  const { user, logout, theme, toggleTheme, settings, notifications, language, setLanguage } = useApp();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.label.toLowerCase().includes(navSearch.toLowerCase())),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static ${
          collapsed ? 'w-16' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-3 dark:border-slate-800">
          {!collapsed && (
            <Link to="/admin/dashboard" className="flex min-w-0 items-center gap-2.5 font-semibold text-slate-900 dark:text-white">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-xs font-bold text-white">
                BDC
              </div>
              <span className="truncate text-sm">{settings.appName}</span>
            </Link>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:block"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!collapsed && (
          <div className="p-2.5">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                placeholder="Search navigation..."
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-4">
          {filteredGroups.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <div className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.title}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-2.5 dark:border-slate-800">
          {!collapsed && user && (
            <div className="mb-2 flex items-center justify-between px-1">
              <div className="truncate">
                <div className="truncate text-xs font-medium text-slate-900 dark:text-white">{user.displayName}</div>
                <div className="truncate text-[11px] text-slate-500">{user.role.replace(/_/g, ' ')}</div>
              </div>
              <button
                onClick={logout}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${
                import.meta.env.VITE_DEMO_MODE === 'false'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
              }`}
            >
              {import.meta.env.VITE_DEMO_MODE === 'false' ? 'Production Workspace' : 'Demo Workspace Mode'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'mr')}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              aria-label="Language"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (HI)</option>
              <option value="mr">मराठी (MR)</option>
            </select>

            <Link
              to="/admin/notifications"
              className="relative rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <button
              onClick={toggleTheme}
              className="rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
