import { NavLink, Outlet, useNavigate, useOutletContext, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  CheckCircle2,
  Flag,
  MessageSquare,
  BarChart3,
  LogOut,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { adminService } from '../services/api';

const sidebarLinks = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/pending', label: 'Pending Confessions', icon: Clock },
  { to: '/admin/published', label: 'Published Confessions', icon: CheckCircle2 },
  { to: '/admin/reports', label: 'Reports', icon: Flag },
  { to: '/admin/comments', label: 'Comments', icon: MessageSquare },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { admin } = useOutletContext() || {};

  async function handleLogout() {
    try {
      await adminService.logout();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  }

  return (
    <div className="min-h-screen bg-[#07050c] text-zinc-100 lg:flex">
      {/* Sidebar */}
      <aside className="border-b border-purple-500/15 bg-[#0b0813] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col justify-between p-4">
          <div>
            <div className="flex items-center justify-between px-2 py-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-600">
                  <ShieldCheck className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-white">UNSAID Admin</p>
                  <p className="text-[11px] text-zinc-400">{admin?.name || 'Moderator'}</p>
                </div>
              </div>
            </div>

            <nav className="mt-5 flex flex-wrap gap-1 lg:flex-col" aria-label="Admin sections">
              {sidebarLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-purple-600/20 text-purple-200 ring-1 ring-purple-500/30'
                          : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 space-y-2 border-t border-white/5 pt-4">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet context={{ admin }} />
      </main>
    </div>
  );
}
