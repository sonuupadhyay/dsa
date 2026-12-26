import { ShieldCheck, Lock, FileCheck2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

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
    <div className="min-h-screen bg-primary-surface flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-[44%] xl:w-[42%] flex-col justify-between bg-white border-r border-nsc-border p-10 xl:p-14">
        <div>
          <BrandLogo />
          <div className="mt-12 max-w-md">
            <span className="inline-flex items-center rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary border border-blue-200/70">
              Multi-Lender DSA Platform · Bhopal, MP
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-nsc-text leading-snug">
              Find the Right Loan for Your Financial Needs
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-nsc-muted">
              Explore loan options from multiple lending partners through one convenient,
              secure customer portal operated by Namah Siddham Corporation Private Limited.
            </p>
          </div>

          <div className="mt-10 space-y-4 max-w-md">
            <div className="flex items-start gap-3 rounded-xl border border-nsc-border bg-primary-surface p-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-nsc-text">
                  Consent-First Data Sharing
                </p>
                <p className="text-xs text-nsc-muted mt-0.5">
                  Your details are shared only after your explicit consent with authorized lenders.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-nsc-border bg-primary-surface p-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-nsc-text">
                  Secure Session Protection
                </p>
                <p className="text-xs text-nsc-muted mt-0.5">
                  Protected with rotating HttpOnly sessions, rate limiting, and active device control.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-nsc-border bg-primary-surface p-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <FileCheck2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-nsc-text">
                  Transparent Facilitation
                </p>
                <p className="text-xs text-nsc-muted mt-0.5">
                  NSC is a loan facilitator / DSA platform, not a bank or NBFC. Final approval rests with the lender.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-nsc-muted pt-8">
          © {new Date().getFullYear()} Namah Siddham Corporation Private Limited. Bhopal, Madhya Pradesh, India.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-center px-4 py-8 sm:px-8 lg:px-12">
        <div className="w-full max-w-lg mx-auto">
          <div className="lg:hidden mb-6 flex justify-center">
            <BrandLogo />
          </div>
          <div className="rounded-xl border border-nsc-border bg-white p-6 sm:p-8 shadow-card">
            <div className="mb-6">
              <h2 className="text-xl font-bold tracking-tight text-nsc-text">{title}</h2>
              <p className="text-sm text-nsc-muted mt-1">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
