import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Copy,
  Check,
  Wallet,
  ShieldCheck,
  Laptop,
  UserCheck,
  Plus,
  Sparkles,
  Share2,
} from 'lucide-react';
import { profileService } from '@/services/profile.service';
import { authService } from '@/services/auth.service';
import { publicService } from '@/services/public.service';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Badge,
  Skeleton,
  IconTile,
  SegmentedTabs,
} from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Tilt3D } from '@/components/ui/Tilt3D';
import { formatDate, formatDateTime, formatINR } from '@/lib/utils';
import { getLoanCategoryImage } from '@/lib/loanImages';

type OverviewTab = 'checklist' | 'activity' | 'categories';

function RadialCompletionRing({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const size = 84;
  const strokeWidth = 8.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-full bg-white shadow-[inset_0_2px_6px_rgba(23,37,84,0.06),0_10px_22px_-10px_rgba(37,99,235,0.28)]">
      <svg
        className="h-[84px] w-[84px] -rotate-90 overflow-visible"
        viewBox={`-4 -4 ${size + 8} ${size + 8}`}
      >
        <defs>
          <linearGradient id="nscRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2ECFB"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#nscRingGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ filter: 'drop-shadow(0 2px 6px rgba(37,99,235,0.38))' }}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-base font-extrabold text-nsc-heading tabular-nums">{clamped}%</span>
        <span className="text-[8.5px] font-bold uppercase tracking-wider text-primary/80 mt-0.5">
          Ready
        </span>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const [activeTab, setActiveTab] = useState<OverviewTab>('checklist');

  const profileQuery = useQuery({
    queryKey: ['customer-profile'],
    queryFn: profileService.getProfile,
  });

  const sessionsQuery = useQuery({
    queryKey: ['customer-sessions'],
    queryFn: authService.getSessions,
  });

  const historyQuery = useQuery({
    queryKey: ['customer-login-history'],
    queryFn: () => authService.getLoginHistory(8),
  });

  const categoriesQuery = useQuery({
    queryKey: ['public-categories'],
    queryFn: publicService.getCategories,
  });

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="h-56 lg:col-span-2" />
          <Skeleton className="h-56" />
        </div>
      </div>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <Alert variant="error" title="Could not load account summary">
        Please refresh the page or try signing in again.
      </Alert>
    );
  }

  const { customer, completion, employment, financial } = profileQuery.data;
  const activeSessionCount = sessionsQuery.data?.length ?? 0;
  const monthlyIncome = financial?.monthlyIncome ?? employment?.monthlyIncome ?? null;
  const firstName = customer.fullName.trim().split(/\s+/)[0] || customer.fullName;

  const copyText = async (text: string, kind: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const referralUrl = `${window.location.origin}/register?ref=${customer.referralCode}`;

  const readinessBars = [
    {
      label: 'Personal',
      pct: completion.sections.personal,
      gradient: 'from-blue-400 to-blue-600',
      textColor: 'text-blue-600',
      to: '/portal/profile',
    },
    {
      label: 'OTP Verify',
      pct: completion.sections.verification,
      gradient: 'from-teal-400 to-emerald-500',
      textColor: 'text-teal-600',
      to: '/verify-otp',
    },
    {
      label: 'Address',
      pct: completion.sections.address,
      gradient: 'from-indigo-400 to-indigo-600',
      textColor: 'text-indigo-600',
      to: '/portal/profile',
    },
    {
      label: 'Employment',
      pct: completion.sections.employment,
      gradient: 'from-amber-400 to-orange-500',
      textColor: 'text-amber-600',
      to: '/portal/profile',
    },
    {
      label: 'Financial',
      pct: completion.sections.financial,
      gradient: 'from-rose-400 to-rose-500',
      textColor: 'text-rose-600',
      to: '/portal/profile',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Greeting Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-[24px] font-extrabold tracking-tight text-nsc-heading leading-tight">
              Hi, <span className="capitalize">{firstName}</span>! Welcome Back.
            </h1>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-white border border-nsc-line px-2.5 py-0.5 text-[10px] font-semibold text-nsc-muted shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {customer.customerId}
            </span>
          </div>
          <p className="text-xs text-nsc-muted mt-0.5">
            Track your profile readiness, security status, and explore active loan categories.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/portal/profile">
            <Button variant="outline" size="sm" className="rounded-xl h-9 px-4 bg-white">
              Complete Profile
            </Button>
          </Link>
          <Link to="/products">
            <Button size="sm" className="rounded-xl h-9 px-4">
              <Plus className="h-4 w-4" />
              Explore Loans
            </Button>
          </Link>
        </div>
      </div>

      {/* 4-Column 3D KPI Strip with Crisp Color Accent Top Hairline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Tilt3D maxTilt={6} scale={1.02} className="rounded-2xl">
          <Link to="/portal/profile" className="block h-full">
            <Card className="px-4 py-3.5 flex items-center gap-3.5 h-full preserve-3d border-t-2 border-t-blue-500/70">
              <IconTile accent="blue" size="md">
                <UserCheck className="h-5 w-5" />
              </IconTile>
              <div className="min-w-0" style={{ transform: 'translateZ(14px)' }}>
                <p className="text-[11px] font-semibold text-nsc-muted">Profile Completion</p>
                <p className="text-xl font-extrabold text-nsc-heading tabular-nums leading-tight mt-0.5">
                  {completion.percentage}%
                </p>
                <p className="text-[10px] font-medium text-primary">
                  {completion.missingItems.length === 0
                    ? 'All set for review'
                    : `${completion.missingItems.length} item(s) pending`}
                </p>
              </div>
            </Card>
          </Link>
        </Tilt3D>

        <Tilt3D maxTilt={6} scale={1.02} className="rounded-2xl">
          <Link
            to={
              customer.isMobileVerified && customer.isEmailVerified
                ? '/portal/security'
                : '/verify-otp'
            }
            state={{
              identifier: !customer.isMobileVerified ? customer.mobile : customer.email,
              purpose: !customer.isMobileVerified ? 'MOBILE_VERIFY' : 'EMAIL_VERIFY',
            }}
            className="block h-full"
          >
            <Card className="px-4 py-3.5 flex items-center gap-3.5 h-full preserve-3d border-t-2 border-t-teal-500/70">
              <IconTile accent={customer.isMobileVerified ? 'teal' : 'amber'} size="md">
                <ShieldCheck className="h-5 w-5" />
              </IconTile>
              <div className="min-w-0" style={{ transform: 'translateZ(14px)' }}>
                <p className="text-[11px] font-semibold text-nsc-muted">Mobile Verification</p>
                <p className="text-lg font-extrabold text-nsc-heading leading-tight mt-0.5">
                  {customer.isMobileVerified ? 'Verified' : 'Pending'}
                </p>
                <p className="text-[10px] font-medium text-nsc-muted">
                  {customer.isEmailVerified ? 'Email also verified' : 'Email OTP pending'}
                </p>
              </div>
            </Card>
          </Link>
        </Tilt3D>

        <Tilt3D maxTilt={6} scale={1.02} className="rounded-2xl">
          <Link to="/portal/security" className="block h-full">
            <Card className="px-4 py-3.5 flex items-center gap-3.5 h-full preserve-3d border-t-2 border-t-indigo-500/70">
              <IconTile accent="indigo" size="md">
                <Laptop className="h-5 w-5" />
              </IconTile>
              <div className="min-w-0" style={{ transform: 'translateZ(14px)' }}>
                <p className="text-[11px] font-semibold text-nsc-muted">Active Devices</p>
                <p className="text-xl font-extrabold text-nsc-heading tabular-nums leading-tight mt-0.5">
                  {activeSessionCount}
                </p>
                <p className="text-[10px] font-medium text-nsc-muted">Protected session</p>
              </div>
            </Card>
          </Link>
        </Tilt3D>

        <Tilt3D maxTilt={6} scale={1.02} className="rounded-2xl">
          <Link to="/portal/profile" className="block h-full">
            <Card className="px-4 py-3.5 flex items-center gap-3.5 h-full preserve-3d border-t-2 border-t-rose-400/70">
              <IconTile accent="rose" size="md">
                <Wallet className="h-5 w-5" />
              </IconTile>
              <div className="min-w-0" style={{ transform: 'translateZ(14px)' }}>
                <p className="text-[11px] font-semibold text-nsc-muted">Monthly Income</p>
                <p className="text-lg font-extrabold text-nsc-heading tabular-nums leading-tight mt-0.5 truncate">
                  {monthlyIncome ? formatINR(monthlyIncome) : 'Add income'}
                </p>
                <p className="text-[10px] font-medium text-primary">
                  {monthlyIncome ? 'Saved in profile' : 'Tap to update →'}
                </p>
              </div>
            </Card>
          </Link>
        </Tilt3D>
      </div>

      {/* Main Bento Row: 5-Section 3D Readiness Bar Chart + Holographic NSC Member Pass */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 p-5 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-nsc-line/80">
            <div className="flex items-center gap-3.5">
              <RadialCompletionRing value={completion.percentage} />
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-primary-light px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                  <Sparkles className="h-3 w-3" /> Readiness Breakdown
                </div>
                <h3 className="text-base font-bold tracking-tight text-nsc-heading mt-1">
                  Profile Completion Analytics
                </h3>
                <p className="text-xs text-nsc-muted">
                  Click any bar below to finish that section faster.
                </p>
              </div>
            </div>
            <Link
              to="/portal/profile"
              className="self-start sm:self-center inline-flex items-center gap-1 rounded-full bg-primary-light border border-blue-100 px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-blue-100 transition-colors shrink-0"
            >
              Update <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 3D Vertical Glossy Bar Chart (100% Real Backend Percentages!) */}
          <div className="grid grid-cols-5 gap-3 sm:gap-5 pt-4 items-end">
            {readinessBars.map((bar) => (
              <Link
                key={bar.label}
                to={bar.to}
                state={
                  bar.to === '/verify-otp'
                    ? {
                        identifier: customer.isMobileVerified ? customer.email : customer.mobile,
                        purpose: customer.isMobileVerified ? 'EMAIL_VERIFY' : 'MOBILE_VERIFY',
                      }
                    : undefined
                }
                className="group flex flex-col items-center gap-1.5"
              >
                <span
                  className={`text-[11px] font-extrabold tabular-nums ${bar.textColor} transition-transform group-hover:-translate-y-0.5`}
                >
                  {bar.pct}%
                </span>
                <div className="bar-track-3d w-full max-w-[46px] h-[94px] rounded-2xl p-1 flex items-end overflow-hidden">
                  <div
                    className={`bar-fill-3d w-full rounded-xl bg-gradient-to-t ${bar.gradient} transition-all duration-700 ease-out group-hover:brightness-110`}
                    style={{
                      height: `${Math.max(bar.pct, 6)}%`,
                      opacity: bar.pct === 0 ? 0.25 : 1,
                    }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-nsc-muted group-hover:text-nsc-heading text-center truncate w-full transition-colors">
                  {bar.label}
                </span>
              </Link>
            ))}
          </div>
        </Card>

        {/* Holographic 3D NSC Digital Member Pass */}
        <Tilt3D
          maxTilt={12}
          scale={1.03}
          glareColor="rgba(255, 255, 255, 0.4)"
          className="rounded-2xl"
        >
          <div className="member-card-bg preserve-3d rounded-2xl p-5 text-white flex flex-col justify-between min-h-[240px] h-full relative overflow-hidden">
            {/* Subtle shimmer sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none member-sheen absolute inset-y-0 w-28"
            />
            {/* Geometric rings */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-12 h-52 w-52 opacity-15"
              viewBox="0 0 200 200"
              fill="none"
            >
              <circle cx="100" cy="100" r="90" stroke="white" strokeWidth="1.5" />
              <circle cx="100" cy="100" r="65" stroke="white" strokeWidth="1.5" />
              <circle cx="100" cy="100" r="40" stroke="white" strokeWidth="1.5" />
            </svg>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent" />

            <div
              className="relative flex items-start justify-between gap-2"
              style={{ transform: 'translateZ(26px)' }}
            >
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-white/20 border border-white/30 backdrop-blur-sm flex items-center justify-center font-extrabold text-xs tracking-tight shadow-inner">
                  NS
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-100">
                    NSC Member Pass
                  </p>
                  <p className="text-[11px] text-blue-100/90">
                    Since {formatDate(customer.createdAt, 'MMM yyyy')}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 border border-white/30 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                {customer.status === 'ACTIVE' ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" /> Active
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3" /> Pending
                  </>
                )}
              </span>
            </div>

            <div className="relative my-4" style={{ transform: 'translateZ(22px)' }}>
              <p className="text-[10px] uppercase tracking-[0.14em] text-blue-100">
                Customer ID
              </p>
              <p className="text-[19px] font-extrabold tracking-wide tabular-nums mt-0.5 drop-shadow-sm">
                {customer.customerId}
              </p>
            </div>

            <div
              className="relative flex items-end justify-between gap-2 pt-3 border-t border-white/20"
              style={{ transform: 'translateZ(18px)' }}
            >
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-blue-100">
                  Account Holder
                </p>
                <p className="text-sm font-bold truncate capitalize">{customer.fullName}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void copyText(customer.referralCode, 'code')}
                  title={`Copy referral code ${customer.referralCode}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/20 hover:bg-white/30 border border-white/25 px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-md transition-colors"
                >
                  {copied === 'code' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span className="tabular-nums">
                    {copied === 'code' ? 'Copied' : customer.referralCode}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void copyText(referralUrl, 'link')}
                  title="Copy referral invite link"
                  aria-label="Copy referral invite link"
                  className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-white/20 hover:bg-white/30 border border-white/25 backdrop-blur-md transition-colors"
                >
                  {copied === 'link' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </Tilt3D>
      </div>

      {/* Bottom Actionable Overview (Compact 2-Col Checklist Grid Visible Above the Fold!) */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-5 border-b border-nsc-line/80">
          <div>
            <CardTitle className="text-[15px]">Account Overview</CardTitle>
            <CardDescription className="text-xs">
              Live status synced securely with your NSC account.
            </CardDescription>
          </div>
          <SegmentedTabs
            value={activeTab}
            onChange={setActiveTab}
            tabs={[
              {
                id: 'checklist',
                label: 'Checklist',
                count: completion.missingItems.length,
              },
              {
                id: 'activity',
                label: 'Login Activity',
              },
              {
                id: 'categories',
                label: 'Loan Categories',
                count: categoriesQuery.data?.length,
              },
            ]}
          />
        </CardHeader>

        <CardContent className="p-4 sm:p-5">
          {activeTab === 'checklist' &&
            (completion.missingItems.length === 0 ? (
              <Alert variant="success">
                Your core customer profile is 100% complete and ready for loan eligibility checks.
              </Alert>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {completion.missingItems.slice(0, 6).map((item) => (
                  <Link
                    key={item.key}
                    to={item.section === 'verification' ? '/verify-otp' : '/portal/profile'}
                    state={
                      item.section === 'verification'
                        ? {
                            identifier:
                              item.key === 'emailVerified' ? customer.email : customer.mobile,
                            purpose:
                              item.key === 'emailVerified' ? 'EMAIL_VERIFY' : 'MOBILE_VERIFY',
                          }
                        : undefined
                    }
                    className="group flex items-center justify-between gap-3 rounded-xl border border-nsc-line bg-[#FAFDFE] hover:bg-white hover:border-primary/40 hover:shadow-card px-4 py-3 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shrink-0 ring-4 ring-amber-50" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-nsc-heading truncate group-hover:text-primary transition-colors">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-nsc-muted capitalize">
                          {item.section} section
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-light border border-blue-100 px-2.5 py-1 text-[11px] font-bold text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                      Finish <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
                {completion.missingItems.length > 6 && (
                  <Link
                    to="/portal/profile"
                    className="md:col-span-2 text-center text-xs font-bold text-primary hover:underline pt-1"
                  >
                    View all {completion.missingItems.length} pending items →
                  </Link>
                )}
              </div>
            ))}

          {activeTab === 'activity' && (
            <div className="overflow-x-auto -mx-4 sm:-mx-5 -my-4 sm:-my-5">
              <table className="w-full text-left text-xs min-w-[540px]">
                <thead className="border-b border-nsc-line bg-[#F8FAFE] text-[10px] font-bold uppercase tracking-wider text-nsc-muted">
                  <tr>
                    <th className="py-2.5 px-5">Event</th>
                    <th className="py-2.5 px-4">Device</th>
                    <th className="py-2.5 px-4">IP Address</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-5">Date &amp; Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nsc-line/80">
                  {(historyQuery.data || []).map((row) => (
                    <tr key={row._id} className="hover:bg-primary-light/40 transition-colors">
                      <td className="py-3 px-5 font-semibold text-nsc-heading">
                        {row.event.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-4 text-nsc-muted">{row.deviceLabel || '—'}</td>
                      <td className="py-3 px-4 text-nsc-muted tabular-nums">
                        {row.ipAddress || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={row.success ? 'success' : 'error'}>
                          {row.success ? 'Success' : 'Failed'}
                        </Badge>
                      </td>
                      <td className="py-3 px-5 text-nsc-muted tabular-nums">
                        {formatDateTime(row.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(categoriesQuery.data || []).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat.slug}`}
                  className="group rounded-2xl border border-nsc-line bg-[#FAFDFE] p-3.5 hover:bg-white hover:border-primary/40 hover:shadow-card transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl overflow-hidden bg-[#F2F7FF] ring-1 ring-blue-100 shadow-sm shrink-0">
                      <img
                        src={getLoanCategoryImage(cat.slug)}
                        alt={cat.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-nsc-heading group-hover:text-primary transition-colors">
                        {cat.name}
                      </p>
                      <p className="text-xs text-nsc-muted line-clamp-1">{cat.description}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
