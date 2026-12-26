import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle,
  ShieldCheck,
  FileLock2,
  LogOut,
  Search,
  Settings,
  Compass,
  CheckCircle2,
  AlertCircle,
  Calculator,
  Bell,
  ArrowRight,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BrandLogo } from './BrandLogo';
import { cn, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
import { profileService } from '@/services/profile.service';

const NAV_ITEMS = [
  { to: '/portal', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/portal/profile', label: 'My Profile', icon: UserCircle },
  { to: '/products', label: 'Loan Products', icon: Compass },
  { to: '/#calculator', label: 'EMI Calculator', icon: Calculator, externalHash: true },
  { to: '/portal/security', label: 'Security', icon: ShieldCheck },
  { to: '/portal/privacy', label: 'Privacy & Consent', icon: FileLock2 },
];

const MOBILE_NAV = [
  { to: '/portal', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/portal/profile', label: 'Profile', icon: UserCircle },
  { to: '/products', label: 'Loans', icon: Compass },
  { to: '/portal/security', label: 'Security', icon: ShieldCheck },
];

export function PortalLayout() {
  const customer = useAuthStore((s) => s.customer);
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement | null>(null);

  const profileQuery = useQuery({
    queryKey: ['customer-profile'],
    queryFn: profileService.getProfile,
    staleTime: 60_000,
  });

  const actionItems = profileQuery.data?.completion.missingItems ?? [];

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const pageTitle = (() => {
    if (location.pathname.includes('/profile')) return 'My Profile';
    if (location.pathname.includes('/security')) return 'Security & Sessions';
    if (location.pathname.includes('/privacy')) return 'Privacy & Consent';
    return 'Dashboard';
  })();

  const handleLogout = async () => {
    try {
      await authService.logout();
    } finally {
      clearSession();
      queryClient.clear();
      navigate('/login', { replace: true });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen dashboard-canvas flex">
      {/* Desktop Sidebar — Ezi Loan / Fazztrack / LoanBB crisp white style */}
      <aside className="hidden md:flex md:w-64 flex-col border-r border-nsc-line bg-white shrink-0 sticky top-0 h-screen">
        <div className="h-[72px] flex items-center px-6 border-b border-nsc-line/70">
          <Link to="/">
            <BrandLogo />
          </Link>
        </div>

        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Menu
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, externalHash }) =>
            externalHash ? (
              <a
                key={to}
                href={to}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-nsc-muted hover:bg-primary-light/70 hover:text-primary transition-colors"
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{label}</span>
              </a>
            ) : (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-all',
                    isActive
                      ? 'btn-3d text-white'
                      : 'text-nsc-muted hover:bg-primary-light/70 hover:text-primary'
                  )
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{label}</span>
              </NavLink>
            )
          )}
        </nav>

        <div className="p-4 border-t border-nsc-line/80 space-y-2.5">
          <div className="flex items-center gap-3 rounded-2xl bg-primary-surface border border-nsc-line p-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white text-xs font-bold shadow-sm">
              {getInitials(customer?.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-nsc-heading truncate capitalize">
                {customer?.fullName}
              </p>
              <p className="text-[11px] text-nsc-muted truncate tabular-nums">
                {customer?.customerId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        {/* Crisp Top Header — Ezi Loan / FundSure / Fazztrack style */}
        <header className="sticky top-0 z-20 h-[66px] bg-white/90 backdrop-blur-md border-b border-nsc-line/90 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="md:hidden">
              <BrandLogo compact />
            </Link>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-nsc-heading truncate">
              {pageTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <form onSubmit={handleSearch} className="hidden lg:flex items-center relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search loan products..."
                className="h-10 w-60 rounded-full bg-[#F3F6FB] border border-transparent focus:border-primary/40 focus:bg-white pl-10 pr-4 text-xs text-nsc-text placeholder:text-slate-400 outline-none transition-all"
              />
            </form>

            {customer?.isMobileVerified ? (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified
              </span>
            ) : (
              <Link
                to="/verify-otp"
                state={{
                  identifier: customer?.mobile,
                  purpose: 'MOBILE_VERIFY',
                }}
                className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-1.5 text-[11px] font-semibold text-amber-700 hover:bg-amber-100 transition-colors"
              >
                <AlertCircle className="h-3.5 w-3.5" />
                Verify
              </Link>
            )}

            {/* Real-Data Action Bell Popover */}
            <div ref={bellRef} className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((v) => !v)}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F6FB] text-nsc-muted hover:text-primary hover:bg-primary-light transition-colors"
                aria-label="Pending account actions"
              >
                <Bell className="h-4 w-4" />
                {actionItems.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center px-1 shadow-sm tabular-nums ring-2 ring-white">
                    {actionItems.length > 9 ? '9+' : actionItems.length}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-nsc-line shadow-elevated p-3 z-50">
                  <div className="flex items-center justify-between px-2 pb-2 border-b border-nsc-line">
                    <p className="text-xs font-bold text-nsc-heading">Pending Actions</p>
                    <span className="text-[11px] font-semibold text-primary tabular-nums">
                      {actionItems.length} open
                    </span>
                  </div>
                  {actionItems.length === 0 ? (
                    <p className="text-xs text-nsc-muted px-2 py-4 text-center">
                      All core profile &amp; verification steps are complete.
                    </p>
                  ) : (
                    <ul className="max-h-60 overflow-y-auto divide-y divide-nsc-line/60 mt-1">
                      {actionItems.slice(0, 6).map((item) => (
                        <li key={item.key}>
                          <Link
                            to={item.section === 'verification' ? '/verify-otp' : '/portal/profile'}
                            state={
                              item.section === 'verification'
                                ? {
                                    identifier:
                                      item.key === 'emailVerified'
                                        ? customer?.email
                                        : customer?.mobile,
                                    purpose:
                                      item.key === 'emailVerified'
                                        ? 'EMAIL_VERIFY'
                                        : 'MOBILE_VERIFY',
                                  }
                                : undefined
                            }
                            onClick={() => setBellOpen(false)}
                            className="flex items-center justify-between gap-2 px-2 py-2.5 rounded-xl hover:bg-primary-light/60 transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-nsc-heading truncate">
                                {item.label}
                              </p>
                              <p className="text-[10px] text-nsc-muted capitalize">
                                {item.section} section
                              </p>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 text-primary shrink-0" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <Link
              to="/portal/security"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F6FB] text-nsc-muted hover:text-primary hover:bg-primary-light transition-colors"
              aria-label="Security settings"
            >
              <Settings className="h-4 w-4" />
            </Link>

            <Link
              to="/portal/profile"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white text-xs font-bold shadow-sm hover:bg-primary-hover transition-colors"
              title={customer?.fullName}
            >
              {getInitials(customer?.fullName)}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#F3F6FB] text-nsc-muted hover:text-red-600 hover:bg-red-50"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-5 lg:p-6 max-w-[1240px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 backdrop-blur border-t border-nsc-line grid grid-cols-4"
        aria-label="Mobile navigation"
      >
        {MOBILE_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                isActive ? 'text-primary' : 'text-nsc-muted'
              )
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
