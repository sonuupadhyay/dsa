import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, FileCheck2, ArrowLeft } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Tilt3D } from '@/components/ui/Tilt3D';

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen dashboard-canvas flex flex-col lg:flex-row">
      {/* Left Royal-Blue & Light-Blue Fintech Showcase Panel */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[44%] flex-col justify-between member-card-bg text-white p-8 xl:p-10 relative overflow-hidden">
        {/* Subtle holographic shimmer & concentric depth rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none member-sheen absolute inset-y-0 w-40 opacity-60"
        />
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-[420px] w-[420px] opacity-15"
          viewBox="0 0 200 200"
          fill="none"
        >
          <circle cx="100" cy="100" r="95" stroke="white" strokeWidth="1" />
          <circle cx="100" cy="100" r="72" stroke="white" strokeWidth="1" />
          <circle cx="100" cy="100" r="48" stroke="white" strokeWidth="1" />
        </svg>

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 border border-white/30 backdrop-blur-md text-white font-extrabold text-sm tracking-tight shadow-inner">
                NS
              </div>
              <div className="leading-tight">
                <div className="text-sm font-bold tracking-tight text-white">NSC Portal</div>
                <div className="text-[11px] font-medium text-blue-100">
                  Namah Siddham Corporation
                </div>
              </div>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>

          <div className="mt-10 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-semibold backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Multi-Lender DSA Platform · Bhopal, MP
            </span>
            <h1 className="mt-4 text-3xl xl:text-[34px] font-extrabold tracking-tight leading-[1.15] drop-shadow-sm">
              Find the Right Loan for Your Financial Needs
            </h1>
            <p className="mt-3 text-xs xl:text-sm leading-relaxed text-blue-100">
              One secure customer portal to manage your profile, verification, consent history,
              and loan inquiries across authorized lending partners.
            </p>
          </div>

          {/* Mini 3D Loan Artwork Strip */}
          <div className="mt-6 grid grid-cols-3 gap-3 max-w-md">
            {[
              { img: '/images/loans/property-finance.jpg', label: 'Property' },
              { img: '/images/loans/business-finance.jpg', label: 'Business' },
              { img: '/images/loans/personal-loan.jpg', label: 'Personal' },
            ].map((item) => (
              <Tilt3D key={item.label} maxTilt={10} scale={1.04} glare={false} className="rounded-xl">
                <div className="rounded-xl bg-white p-1.5 shadow-[0_14px_30px_-10px_rgba(15,23,42,0.38)] border border-white">
                  <div className="h-16 w-full rounded-lg overflow-hidden bg-[#F2F7FF]">
                    <img
                      src={item.img}
                      alt={item.label}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] font-bold text-[#0F1E46] text-center mt-1.5 mb-0.5 leading-none">
                    {item.label}
                  </p>
                </div>
              </Tilt3D>
            ))}
          </div>

          {/* Glass Trust Feature Cards */}
          <div className="mt-6 space-y-2.5 max-w-md">
            {[
              {
                icon: <ShieldCheck className="h-4 w-4" />,
                title: 'Consent-First Data Sharing',
                desc: 'Details are shared only after your explicit consent with authorized lenders.',
              },
              {
                icon: <Lock className="h-4 w-4" />,
                title: 'Rotating HttpOnly Sessions',
                desc: 'Protected with rate limiting, lockout protection, and device management.',
              },
              {
                icon: <FileCheck2 className="h-4 w-4" />,
                title: 'Transparent Loan Facilitation',
                desc: 'NSC is a DSA facilitator, not a bank or NBFC. Final approval rests with lenders.',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="flex items-start gap-3 rounded-xl bg-white/15 border border-white/25 backdrop-blur-md p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 text-white">
                  {feat.icon}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{feat.title}</p>
                  <p className="text-[11px] text-blue-100/95 mt-0.5 leading-snug">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-[11px] text-blue-100/80 pt-6">
          © {new Date().getFullYear()} Namah Siddham Corporation Private Limited. Bhopal, Madhya
          Pradesh, India.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-center px-4 py-8 sm:px-8 lg:px-12 relative">
        <div className="w-full max-w-[460px] mx-auto">
          <div className="lg:hidden mb-6 flex items-center justify-between">
            <Link to="/">
              <BrandLogo />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-full border border-nsc-line bg-white px-3 py-1.5 text-xs font-semibold text-nsc-muted hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>

          <div className="surface-3d rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#60A5FA] via-[#2563EB] to-[#1D4ED8]"
            />
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold tracking-tight text-nsc-heading">{title}</h2>
              <p className="text-xs sm:text-sm text-nsc-muted mt-1">{subtitle}</p>
            </div>
            {children}
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-nsc-muted">
            <Lock className="h-3 w-3 text-primary/75" />
            Protected with rotating HttpOnly sessions · NSC Bhopal
          </p>
        </div>
      </div>
    </div>
  );
}
