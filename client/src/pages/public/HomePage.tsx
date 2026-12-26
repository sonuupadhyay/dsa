import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Wallet,
  ChevronDown,
  ShieldCheck,
  FileSearch,
  CheckCircle2,
  Send,
  Phone,
  MapPin,
  Mail,
  Layers,
  Lock,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { publicService } from '@/services/public.service';
import { Button } from '@/components/ui/Button';
import { Card, IconTile, Skeleton } from '@/components/ui/Primitives';
import { Tilt3D } from '@/components/ui/Tilt3D';
import { Input, Label } from '@/components/ui/FormControls';
import { Alert } from '@/components/ui/Alert';
import { cn, extractErrorMessage, formatINR } from '@/lib/utils';
import { getLoanCategoryImage } from '@/lib/loanImages';

const ACCENT_LINK: Record<string, string> = {
  blue: 'text-[#2563EB]',
  teal: 'text-[#0D9488]',
  amber: 'text-[#D97706]',
  rose: 'text-[#DC2626]',
  indigo: 'text-[#4F46E5]',
};

// Static navigation showcase using bespoke local 3D artwork (links to real catalog routes)
const HERO_SHOWCASE = [
  {
    slug: 'vehicle-finance',
    label: 'Vehicle Finance',
    image: '/images/loans/vehicle-finance.jpg',
    heightClass: 'h-28 sm:h-32 lg:h-[132px]',
    offsetClass: 'lg:translate-y-2',
    accent: 'text-rose-600',
  },
  {
    slug: 'business-finance',
    label: 'Business & MSME',
    image: '/images/loans/business-finance.jpg',
    heightClass: 'h-32 sm:h-36 lg:h-[150px]',
    offsetClass: 'lg:translate-y-0.5',
    accent: 'text-teal-600',
  },
  {
    slug: 'property-finance',
    label: 'Home & Property',
    image: '/images/loans/property-finance.jpg',
    heightClass: 'h-36 sm:h-40 lg:h-[168px]',
    offsetClass: 'lg:-translate-y-1',
    accent: 'text-primary',
    featured: true,
  },
  {
    slug: 'personal-finance',
    label: 'Personal Loan',
    image: '/images/loans/personal-loan.jpg',
    heightClass: 'h-32 sm:h-36 lg:h-[150px]',
    offsetClass: 'lg:translate-y-0.5',
    accent: 'text-blue-600',
  },
  {
    slug: 'other-finance',
    label: 'Education & Gold',
    image: '/images/loans/other-finance.jpg',
    heightClass: 'h-28 sm:h-32 lg:h-[132px]',
    offsetClass: 'lg:translate-y-2',
    accent: 'text-indigo-600',
  },
];

export function HomePage() {
  const categoriesQuery = useQuery({
    queryKey: ['public-categories'],
    queryFn: publicService.getCategories,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  const productsQuery = useQuery({
    queryKey: ['public-products', 'all'],
    queryFn: () => publicService.getProducts(),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  const faqsQuery = useQuery({
    queryKey: ['public-faqs'],
    queryFn: publicService.getFaqs,
    staleTime: 60_000,
  });

  // Live EMI calculator state (exact formula: EMI = P * R * (1+R)^N / ((1+R)^N - 1))
  const [principal, setPrincipal] = useState(500000);
  const [annualRate, setAnnualRate] = useState(10.5);
  const [tenureMonths, setTenureMonths] = useState(60);

  const emiStats = useMemo(() => {
    const r = annualRate / 12 / 100;
    const n = tenureMonths;
    const emi =
      r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
    const totalPayment = emi * n;
    const totalInterest = Math.max(0, totalPayment - principal);
    const principalShare = Math.round((principal / totalPayment) * 100);
    return {
      emi: Math.round(emi),
      totalPayment: Math.round(totalPayment),
      totalInterest: Math.round(totalInterest),
      principalShare,
    };
  }, [principal, annualRate, tenureMonths]);

  const [openFaq, setOpenFaq] = useState<string | null>(null);

  // Contact form
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [contactMsg, setContactMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const contactMutation = useMutation({
    mutationFn: () =>
      publicService.submitContact({ fullName, mobile, email, subject, message }),
    onSuccess: (res) => {
      setFullName('');
      setMobile('');
      setEmail('');
      setSubject('');
      setMessage('');
      setContactMsg({ type: 'success', text: res.message || 'Inquiry submitted.' });
    },
    onError: (err) => setContactMsg({ type: 'error', text: extractErrorMessage(err) }),
  });

  const featuredCategories = (categoriesQuery.data || []).slice(0, 4);

  return (
    <PublicLayout>
      {/* Zinexa / Finovest Light-Blue Wave Hero + 5-Card 3D Visual Showcase */}
      <section className="hero-wave-bg border-b border-blue-100/80 relative overflow-hidden">
        {/* Soft ambient radial glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[680px] rounded-full bg-blue-300/20 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-8 sm:pt-8 sm:pb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-blue-200/80 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-primary shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Multi-Lender DSA Platform · Bhopal, MP
          </span>

          <h1 className="mt-3 text-3xl sm:text-5xl lg:text-[48px] font-extrabold tracking-tight text-nsc-heading max-w-3xl mx-auto leading-[1.09]">
            Find the{' '}
            <span className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] bg-clip-text text-transparent">
              Right Loan
            </span>{' '}
            for Your Financial Needs
          </h1>

          <p className="mt-3 text-sm sm:text-[14.5px] text-nsc-muted max-w-xl mx-auto leading-relaxed">
            Explore loan options from multiple lending partners through one convenient platform
            operated by Namah Siddham Corporation Private Limited.
          </p>

          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/products">
              <Button size="lg" className="rounded-full px-7 h-10 text-sm w-full sm:w-auto">
                Explore Loan Products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#calculator">
              <Button
                variant="outline"
                size="lg"
                className="rounded-full px-7 h-10 text-sm bg-white/95 w-full sm:w-auto"
              >
                Check Eligibility / EMI
              </Button>
            </a>
          </div>

          {/* Crisp centered trust strip */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11.5px] font-semibold text-nsc-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              Consent-First Data Sharing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-teal-600" />
              5 Categories · 24 Loan Types
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-indigo-600" />
              Secure Rotating Sessions
            </span>
          </div>

          {/* Zinexa-Inspired 5-Card 3D Visual Showcase Strip (fits cleanly above fold!) */}
          <div className="mt-6 sm:mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-end max-w-6xl mx-auto pb-2">
            {HERO_SHOWCASE.map((item, idx) => (
              <Tilt3D
                key={item.slug}
                maxTilt={9}
                scale={1.04}
                glare={false}
                className={cn(
                  'rounded-2xl',
                  item.offsetClass,
                  idx === 4 && 'hidden lg:block',
                  idx === 3 && 'hidden sm:block'
                )}
              >
                <Link
                  to={`/products?category=${item.slug}`}
                  className={cn(
                    'group relative block rounded-2xl bg-white p-2 border transition-all preserve-3d',
                    item.featured
                      ? 'border-blue-200 shadow-[0_22px_44px_-16px_rgba(37,99,235,0.34)] ring-2 ring-blue-100/80'
                      : 'border-blue-100/70 shadow-[0_16px_32px_-14px_rgba(23,37,84,0.16)] hover:border-blue-200'
                  )}
                >
                  {item.featured && (
                    <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center rounded-full bg-primary text-white text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 shadow-sm">
                      Popular
                    </span>
                  )}
                  <div
                    className={cn(
                      'w-full rounded-xl overflow-hidden bg-[#F2F7FF] border border-blue-100/60',
                      item.heightClass
                    )}
                  >
                    <img
                      src={item.image}
                      alt={item.label}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-2 pt-2.5 pb-1 flex items-center justify-between gap-1">
                    <span className="text-[12px] font-bold text-[#0F1E46] truncate">
                      {item.label}
                    </span>
                    <ArrowRight
                      className={cn(
                        'h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5',
                        item.accent
                      )}
                    />
                  </div>
                </Link>
              </Tilt3D>
            ))}
          </div>
        </div>
      </section>

      {/* Finovest-style 4-Card Services / Loan Categories Grid (Dynamic from Backend) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            Loan Categories
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-nsc-heading">
            Comprehensive Financial Solutions
          </h2>
          <p className="mt-2.5 text-sm text-nsc-muted">
            Explore active financing categories across our authorized partner lending network.
          </p>
        </div>

        {categoriesQuery.isLoading ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Skeleton className="h-60" />
            <Skeleton className="h-60" />
            <Skeleton className="h-60" />
            <Skeleton className="h-60" />
          </div>
        ) : categoriesQuery.isError ? (
          <Card className="mt-10 p-8 text-center max-w-xl mx-auto">
            <p className="text-sm font-bold text-nsc-heading">
              Catalog is temporarily unreachable
            </p>
            <p className="text-xs text-nsc-muted mt-1">
              {extractErrorMessage(
                categoriesQuery.error,
                'Could not reach the backend API. Please try again.'
              )}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4 rounded-xl"
              onClick={() => {
                void categoriesQuery.refetch();
                void productsQuery.refetch();
              }}
            >
              Retry
            </Button>
          </Card>
        ) : featuredCategories.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCategories.map((cat) => (
              <Tilt3D key={cat._id} maxTilt={8} scale={1.03} className="rounded-2xl">
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="group surface-3d preserve-3d rounded-2xl p-5 flex flex-col justify-between h-full"
                >
                  <div>
                    <div
                      className="h-36 w-full rounded-xl overflow-hidden bg-[#F2F7FF] ring-1 ring-blue-100/80 shadow-inner"
                      style={{ transform: 'translateZ(16px)' }}
                    >
                      <img
                        src={getLoanCategoryImage(cat.slug)}
                        alt={cat.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h3
                      className="mt-4 text-base font-bold text-nsc-heading"
                      style={{ transform: 'translateZ(14px)' }}
                    >
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-nsc-muted">
                      {cat.description}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'mt-5 inline-flex items-center gap-1.5 text-xs font-bold',
                      ACCENT_LINK[cat.accent] || 'text-primary'
                    )}
                    style={{ transform: 'translateZ(10px)' }}
                  >
                    Learn More
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Tilt3D>
            ))}
          </div>
        ) : (
          <Card className="mt-10 p-8 text-center max-w-xl mx-auto">
            <p className="text-sm font-semibold text-nsc-heading">
              No loan categories are currently published.
            </p>
            <p className="text-xs text-nsc-muted mt-1">
              Please check back shortly once categories are published.
            </p>
          </Card>
        )}

        <div className="mt-9 text-center">
          <Link to="/products">
            <Button variant="secondary" className="rounded-full px-6">
              {productsQuery.data && productsQuery.data.length > 0
                ? `View All ${productsQuery.data.length} Loan Products`
                : 'View Loan Products'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="dashboard-canvas border-y border-nsc-line py-14 sm:py-18"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              Simple Process
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-nsc-heading">
              How NSC Works
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: '01',
                title: 'Create Account',
                desc: 'Register once with OTP verification and complete your financial profile.',
                icon: <CheckCircle2 className="h-5 w-5" />,
                accent: 'blue' as const,
                border: 'border-t-2 border-t-blue-500/80',
              },
              {
                step: '02',
                title: 'Explore Products',
                desc: 'Browse active loan products and estimate monthly EMI before applying.',
                icon: <FileSearch className="h-5 w-5" />,
                accent: 'teal' as const,
                border: 'border-t-2 border-t-teal-500/80',
              },
              {
                step: '03',
                title: 'Explicit Consent',
                desc: 'Your data is shared only after you approve lender-specific consent.',
                icon: <ShieldCheck className="h-5 w-5" />,
                accent: 'amber' as const,
                border: 'border-t-2 border-t-amber-500/80',
              },
              {
                step: '04',
                title: 'Lender Review',
                desc: 'Authorized partner lenders evaluate eligibility and issue formal decisions.',
                icon: <Wallet className="h-5 w-5" />,
                accent: 'indigo' as const,
                border: 'border-t-2 border-t-indigo-500/80',
              },
            ].map((item) => (
              <Tilt3D key={item.step} maxTilt={6} scale={1.02} className="rounded-2xl">
                <Card className={cn('p-6 h-full preserve-3d', item.border)}>
                  <div className="flex items-center justify-between">
                    <IconTile accent={item.accent} size="md">
                      {item.icon}
                    </IconTile>
                    <span className="text-sm font-extrabold text-slate-300 tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-nsc-heading">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-nsc-muted">{item.desc}</p>
                </Card>
              </Tilt3D>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive EMI Calculator */}
      <section id="calculator" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="text-center max-w-2xl mx-auto mb-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            Planning Tool
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-nsc-heading">
            Indicative EMI Calculator
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-nsc-muted">
            Adjust loan amount, illustrative interest rate, and tenure. Estimates are indicative only.
          </p>
        </div>

        <Card className="p-6 sm:p-8 shadow-elevated max-w-5xl mx-auto border-t-2 border-t-primary/75">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
            <div className="lg:col-span-3 space-y-6">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-nsc-muted">Loan Amount</span>
                  <span className="text-nsc-heading tabular-nums text-sm">
                    {formatINR(principal)}
                  </span>
                </div>
                <input
                  type="range"
                  min={50000}
                  max={10000000}
                  step={50000}
                  value={principal}
                  onChange={(e) => setPrincipal(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
                  <span>₹50K</span>
                  <span>₹1 Cr</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-nsc-muted">Indicative Interest Rate (p.a.)</span>
                  <span className="text-nsc-heading tabular-nums text-sm">
                    {annualRate.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={24}
                  step={0.5}
                  value={annualRate}
                  onChange={(e) => setAnnualRate(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
                  <span>6%</span>
                  <span>24%</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-nsc-muted">Loan Tenure</span>
                  <span className="text-nsc-heading tabular-nums text-sm">
                    {tenureMonths} Months ({(tenureMonths / 12).toFixed(1)} yrs)
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={360}
                  step={6}
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
                  <span>6 Months</span>
                  <span>30 Years</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 rounded-2xl bg-primary-surface border border-blue-100 p-6 space-y-5 shadow-inner">
              <div>
                <p className="text-xs font-medium text-nsc-muted">Estimated Monthly EMI</p>
                <p className="text-3xl font-extrabold text-primary tabular-nums mt-1">
                  {formatINR(emiStats.emi)}
                </p>
              </div>

              <div className="space-y-2">
                <div className="progress-track-3d h-3 w-full rounded-full overflow-hidden bg-blue-100 flex">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${emiStats.principalShare}%` }}
                  />
                  <div
                    className="h-full bg-sky-300 transition-all duration-300"
                    style={{ width: `${100 - emiStats.principalShare}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold">
                  <span className="text-primary">Principal ({emiStats.principalShare}%)</span>
                  <span className="text-sky-600">
                    Interest ({100 - emiStats.principalShare}%)
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-blue-100">
                <div className="flex justify-between">
                  <span className="text-nsc-muted">Principal Amount</span>
                  <span className="font-bold text-nsc-heading tabular-nums">
                    {formatINR(principal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-nsc-muted">Total Interest</span>
                  <span className="font-bold text-nsc-heading tabular-nums">
                    {formatINR(emiStats.totalInterest)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-blue-100">
                  <span className="font-semibold text-nsc-heading">Total Repayment</span>
                  <span className="font-extrabold text-nsc-heading tabular-nums">
                    {formatINR(emiStats.totalPayment)}
                  </span>
                </div>
              </div>

              <Link to="/register" className="block">
                <Button className="w-full rounded-xl">Apply for Loan</Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>

      {/* Dynamic FAQ */}
      <section id="faq" className="dashboard-canvas border-y border-nsc-line py-14 sm:py-18">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-9">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              FAQ
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-nsc-heading">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {(faqsQuery.data || []).map((faq) => {
              const isOpen = openFaq === faq._id;
              return (
                <div
                  key={faq._id}
                  className="surface-3d rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq._id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-bold text-nsc-heading hover:bg-primary-surface/50 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 text-nsc-muted shrink-0 transition-transform',
                        isOpen && 'rotate-180 text-primary'
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm leading-relaxed text-nsc-muted border-t border-nsc-line/60 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <Card className="overflow-hidden grid grid-cols-1 lg:grid-cols-5 shadow-elevated">
          <div className="lg:col-span-2 member-card-bg p-8 text-white flex flex-col justify-between relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none member-sheen absolute inset-y-0 w-28"
            />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-100">
                Contact Us
              </p>
              <h3 className="mt-2 text-2xl font-extrabold leading-snug">
                Have a question about loan options?
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-blue-100">
                Reach out to Namah Siddham Corporation Private Limited. Our team will review your
                inquiry and respond promptly.
              </p>
            </div>
            <div className="relative mt-8 space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center">
                  <MapPin className="h-4 w-4" />
                </div>
                <span>Bhopal, Madhya Pradesh, India</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center">
                  <Phone className="h-4 w-4" />
                </div>
                <span>Configured via Admin Settings</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center">
                  <Mail className="h-4 w-4" />
                </div>
                <span>Configured via Admin Settings</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 p-6 sm:p-8 bg-white">
            {contactMsg && (
              <Alert variant={contactMsg.type === 'success' ? 'success' : 'error'} className="mb-4">
                {contactMsg.text}
              </Alert>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="c-name" required>
                  Full Name
                </Label>
                <Input
                  id="c-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div>
                <Label htmlFor="c-mobile" required>
                  Mobile Number
                </Label>
                <Input
                  id="c-mobile"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                />
              </div>
              <div>
                <Label htmlFor="c-email" required>
                  Email Address
                </Label>
                <Input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <Label htmlFor="c-subject" required>
                  Subject
                </Label>
                <Input
                  id="c-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Home Loan inquiry"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="c-msg" required>
                  Message
                </Label>
                <textarea
                  id="c-msg"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can assist you..."
                  className="w-full rounded-lg border border-nsc-border bg-white px-3.5 py-2.5 text-sm text-nsc-text placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>
            </div>
            <Button
              className="mt-5 rounded-xl px-6"
              isLoading={contactMutation.isPending}
              onClick={() => contactMutation.mutate()}
            >
              <Send className="h-4 w-4" />
              Submit Inquiry
            </Button>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
}
