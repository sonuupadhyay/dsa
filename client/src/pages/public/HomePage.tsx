import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Wallet,
  Layers,
  ChevronDown,
  ShieldCheck,
  FileSearch,
  CheckCircle2,
  Send,
  Phone,
  MapPin,
  Mail,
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

export function HomePage() {
  const categoriesQuery = useQuery({
    queryKey: ['public-categories'],
    queryFn: publicService.getCategories,
  });

  const faqsQuery = useQuery({
    queryKey: ['public-faqs'],
    queryFn: publicService.getFaqs,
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
      {/* Zinexa / Burj / Finovest Soft Light-Blue Hero with Subtle 3D Glass Floating Depth */}
      <section className="hero-wave-bg border-b border-blue-100/70 relative overflow-hidden">
        {/* Decorative floating 3D glass depth cards (desktop only, subtle pure CSS) */}
        <div
          aria-hidden="true"
          className="hidden xl:block pointer-events-none float-3d absolute left-10 top-28 w-44 rounded-2xl bg-white/75 backdrop-blur-md border border-white p-4 shadow-[0_24px_48px_-16px_rgba(37,99,235,0.22)]"
        >
          <div className="flex items-center gap-2.5">
            <div className="icon-3d h-8 w-8 rounded-xl bg-[#EBF3FF] text-primary flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="text-left">
              <p className="text-[11px] font-bold text-nsc-heading">Consent-First</p>
              <p className="text-[10px] text-nsc-muted">Zero hidden sharing</p>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden xl:block pointer-events-none float-3d-delayed absolute right-10 bottom-16 w-48 rounded-2xl bg-white/75 backdrop-blur-md border border-white p-4 shadow-[0_24px_48px_-16px_rgba(37,99,235,0.22)]"
        >
          <div className="flex items-center gap-2.5">
            <div className="icon-3d h-8 w-8 rounded-xl bg-[#E6F8F5] text-teal-600 flex items-center justify-center">
              <Layers className="h-4 w-4" />
            </div>
            <div className="text-left">
              <p className="text-[11px] font-bold text-nsc-heading">24 Loan Products</p>
              <p className="text-[10px] text-nsc-muted">Across 5 categories</p>
            </div>
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-blue-200/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary shadow-sm">
            Multi-Lender DSA Platform · Bhopal, MP
          </span>

          <h1 className="mt-6 text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-nsc-heading max-w-3xl mx-auto leading-[1.12]">
            Find the Right Loan for Your Financial Needs
          </h1>

          <p className="mt-5 text-sm sm:text-base text-nsc-muted max-w-xl mx-auto leading-relaxed">
            Explore loan options from multiple lending partners through one convenient platform
            operated by Namah Siddham Corporation Private Limited.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/products">
              <Button size="lg" className="rounded-full px-7 shadow-soft w-full sm:w-auto">
                Explore Loan Products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#calculator">
              <Button
                variant="outline"
                size="lg"
                className="rounded-full px-7 bg-white w-full sm:w-auto"
              >
                Check Eligibility / EMI
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Finovest-style 4-Card Services / Loan Categories Grid (Dynamic from MongoDB!) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            Loan Categories
          </p>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-tight text-nsc-heading">
            Comprehensive Financial Solutions
          </h2>
          <p className="mt-3 text-sm text-nsc-muted">
            Explore active financing categories across our authorized partner lending network.
          </p>
        </div>

        {categoriesQuery.isLoading ? (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Skeleton className="h-52" />
            <Skeleton className="h-52" />
            <Skeleton className="h-52" />
            <Skeleton className="h-52" />
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCategories.map((cat) => (
              <Tilt3D key={cat._id} maxTilt={8} scale={1.03} className="rounded-2xl">
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="group surface-3d preserve-3d rounded-2xl p-7 flex flex-col justify-between h-full"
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
                      className="mt-5 text-base font-bold text-nsc-heading"
                      style={{ transform: 'translateZ(14px)' }}
                    >
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-nsc-muted">
                      {cat.description}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'mt-6 inline-flex items-center gap-1.5 text-xs font-bold',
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
        )}

        <div className="mt-8 text-center">
          <Link to="/products">
            <Button variant="secondary" className="rounded-full px-6">
              View All 24 Loan Products
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-primary-surface border-y border-nsc-line py-16 sm:py-20">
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
              },
              {
                step: '02',
                title: 'Explore Products',
                desc: 'Browse active loan products and estimate monthly EMI before applying.',
                icon: <FileSearch className="h-5 w-5" />,
                accent: 'teal' as const,
              },
              {
                step: '03',
                title: 'Explicit Consent',
                desc: 'Your data is shared only after you approve lender-specific consent.',
                icon: <ShieldCheck className="h-5 w-5" />,
                accent: 'amber' as const,
              },
              {
                step: '04',
                title: 'Lender Review',
                desc: 'Authorized partner lenders evaluate eligibility and issue formal decisions.',
                icon: <Wallet className="h-5 w-5" />,
                accent: 'indigo' as const,
              },
            ].map((item) => (
              <Card key={item.step} className="p-6">
                <div className="flex items-center justify-between">
                  <IconTile accent={item.accent} size="md">
                    {item.icon}
                  </IconTile>
                  <span className="text-xs font-extrabold text-slate-300 tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-bold text-nsc-heading">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-nsc-muted">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive EMI Calculator (Spotcap / LoanBB visual clarity) */}
      <section id="calculator" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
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

        <Card className="p-6 sm:p-8 shadow-elevated max-w-5xl mx-auto">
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
              </div>
            </div>

            <div className="lg:col-span-2 rounded-2xl bg-primary-surface border border-blue-100 p-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-nsc-muted">Estimated Monthly EMI</p>
                <p className="text-3xl font-extrabold text-primary tabular-nums mt-1">
                  {formatINR(emiStats.emi)}
                </p>
              </div>

              <div className="space-y-2">
                <div className="h-3 w-full rounded-full overflow-hidden bg-blue-100 flex">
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
                <Button className="w-full rounded-xl shadow-soft">
                  Apply for Loan
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>

      {/* Dynamic FAQ (from MongoDB) */}
      <section id="faq" className="bg-primary-surface border-y border-nsc-line py-16 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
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
                  className="rounded-2xl border border-nsc-line bg-white overflow-hidden shadow-card"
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

      {/* Contact Section (WealthFront style blue-accented block, backed by MongoDB!) */}
      <section id="contact" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <Card className="overflow-hidden grid grid-cols-1 lg:grid-cols-5 shadow-elevated">
          <div className="lg:col-span-2 member-card-bg p-8 text-white flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-100">
                Contact Us
              </p>
              <h3 className="mt-2 text-2xl font-extrabold leading-snug">
                Have a question about loan options?
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-blue-100">
                Reach out to Namah Siddham Corporation Private Limited. Your inquiry is stored
                securely in our backend CRM queue.
              </p>
            </div>
            <div className="mt-8 space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center">
                  <MapPin className="h-4 w-4" />
                </div>
                <span>Bhopal, Madhya Pradesh, India</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center">
                  <Phone className="h-4 w-4" />
                </div>
                <span>Configured via Admin Settings</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center">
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
              className="mt-5 rounded-xl px-6 shadow-soft"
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
