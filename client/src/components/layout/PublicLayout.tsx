import { Link, NavLink } from 'react-router-dom';
import { CalendarDays, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from './BrandLogo';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/auth.store';
import { cn } from '@/lib/utils';

const LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Loan Products', to: '/products' },
  { label: 'How It Works', to: '/#how-it-works', hash: true },
  { label: 'EMI Calculator', to: '/#calculator', hash: true },
  { label: 'FAQ', to: '/#faq', hash: true },
  { label: 'Contact', to: '/#contact', hash: true },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const customer = useAuthStore((s) => s.customer);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Finovest / Zinexa crisp white top navbar */}
      <header className="sticky top-0 z-40 h-[76px] bg-white/95 backdrop-blur border-b border-nsc-line/80">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {LINKS.map((link) =>
              link.hash ? (
                <a
                  key={link.label}
                  href={link.to}
                  className="text-[13px] font-medium text-nsc-muted hover:text-primary transition-colors"
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'text-[13px] font-medium transition-colors',
                      isActive ? 'text-primary font-semibold' : 'text-nsc-muted hover:text-primary'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="hidden sm:flex items-center gap-2.5">
            {customer ? (
              <Link to="/portal">
                <Button className="rounded-xl px-5 shadow-soft">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="text-nsc-heading font-semibold">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="rounded-xl px-5 shadow-soft">
                    <CalendarDays className="h-4 w-4" />
                    Apply Now
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-nsc-line text-nsc-heading"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-b border-nsc-line bg-white px-4 py-4 space-y-2 shadow-elevated">
            {LINKS.map((link) =>
              link.hash ? (
                <a
                  key={link.label}
                  href={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-nsc-heading hover:bg-primary-light"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-nsc-heading hover:bg-primary-light"
                >
                  {link.label}
                </Link>
              )
            )}
            <div className="pt-2 flex gap-2 border-t border-nsc-line">
              {customer ? (
                <Link to="/portal" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full rounded-xl">Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full rounded-xl">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full rounded-xl">Apply Now</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* WealthFront / Finovest Light Blue Footer */}
      <footer className="bg-[#EEF4FC] border-t border-blue-100 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <BrandLogo />
              <p className="mt-3 text-xs leading-relaxed text-nsc-muted max-w-md">
                Namah Siddham Corporation Private Limited (Bhopal, Madhya Pradesh, India) operates
                as a Multi-Lender DSA &amp; Loan Facilitation Platform. NSC is not a bank or NBFC.
                Final loan approval, interest rates, fees, and disbursement remain strictly with
                the respective authorized lending partner.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-nsc-heading mb-3">
                Platform
              </h4>
              <ul className="space-y-2 text-xs text-nsc-muted">
                <li>
                  <Link to="/products" className="hover:text-primary">
                    Loan Products
                  </Link>
                </li>
                <li>
                  <a href="/#how-it-works" className="hover:text-primary">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/#calculator" className="hover:text-primary">
                    EMI Calculator
                  </a>
                </li>
                <li>
                  <a href="/#faq" className="hover:text-primary">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-nsc-heading mb-3">
                Customer Portal
              </h4>
              <ul className="space-y-2 text-xs text-nsc-muted">
                <li>
                  <Link to="/login" className="hover:text-primary">
                    Customer Login
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-primary">
                    Register Account
                  </Link>
                </li>
                <li>
                  <a href="/#contact" className="hover:text-primary">
                    Contact Support
                  </a>
                </li>
                <li className="text-[11px] pt-1">Bhopal, Madhya Pradesh, India</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-5 border-t border-blue-200/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-nsc-muted">
            <p>© {new Date().getFullYear()} Namah Siddham Corporation Private Limited. All rights reserved.</p>
            <p>Preliminary calculations are indicative estimates only.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
