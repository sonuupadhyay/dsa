import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  ArrowRight,
  CheckCircle2,
  FileText,
  X,
  ShieldCheck,
  LayoutGrid,
  List,
  Sparkles,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import {
  publicService,
  type LoanCategory,
  type LoanProduct,
} from '@/services/public.service';
import {
  Card,
  Badge,
  SegmentedTabs,
  Skeleton,
} from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Button';
import { Tilt3D } from '@/components/ui/Tilt3D';
import { useAuthStore } from '@/stores/auth.store';
import { getLoanProductImage } from '@/lib/loanImages';
import { cn, extractErrorMessage, formatINR } from '@/lib/utils';

const CATEGORY_TOP_BORDER: Record<LoanCategory['accent'], string> = {
  blue: 'border-t-2 border-t-blue-500/80',
  teal: 'border-t-2 border-t-teal-500/80',
  amber: 'border-t-2 border-t-amber-500/80',
  rose: 'border-t-2 border-t-rose-400/80',
  indigo: 'border-t-2 border-t-indigo-500/80',
};

const CATEGORY_WASH: Record<LoanCategory['accent'], string> = {
  blue: 'from-blue-50/90 via-transparent to-transparent',
  teal: 'from-teal-50/90 via-transparent to-transparent',
  amber: 'from-amber-50/90 via-transparent to-transparent',
  rose: 'from-rose-50/90 via-transparent to-transparent',
  indigo: 'from-indigo-50/90 via-transparent to-transparent',
};

const CATEGORY_DOT: Record<LoanCategory['accent'], string> = {
  blue: 'bg-blue-500',
  teal: 'bg-teal-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-400',
  indigo: 'bg-indigo-500',
};

const QUICK_FILTERS = ['Home Loan', 'Personal Loan', 'MSME', 'Car Loan', 'Education'];

export function ProductsPage() {
  const customer = useAuthStore((s) => s.customer);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState<'order' | 'name_asc' | 'name_desc'>('order');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedProduct, setSelectedProduct] = useState<LoanProduct | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ['public-categories'],
    queryFn: publicService.getCategories,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  const allProductsQuery = useQuery({
    queryKey: ['public-products', 'all'],
    queryFn: () => publicService.getProducts(),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  const hasApiError = allProductsQuery.isError || categoriesQuery.isError;

  const categoryMap = useMemo(() => {
    const map = new Map<string, LoanCategory>();
    for (const c of categoriesQuery.data || []) map.set(c.slug, c);
    return map;
  }, [categoriesQuery.data]);

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of allProductsQuery.data || []) {
      counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1;
    }
    return counts;
  }, [allProductsQuery.data]);

  const filteredProducts = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const list = (allProductsQuery.data || []).filter((p) => {
      if (activeCategory !== 'all' && p.categorySlug !== activeCategory) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query) ||
        p.categorySlug.replace(/-/g, ' ').includes(query)
      );
    });
    if (sortBy === 'name_asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'name_desc') {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    return list;
  }, [allProductsQuery.data, activeCategory, searchText, sortBy]);

  const categoryTabs = [
    { id: 'all', label: 'All Products', count: allProductsQuery.data?.length },
    ...(categoriesQuery.data || []).map((c) => ({
      id: c.slug,
      label: c.name,
      count: countsByCategory[c.slug] || 0,
      dotColor: CATEGORY_DOT[c.accent],
    })),
  ];

  const handleCategoryChange = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  const applyDestination = customer ? '/portal' : '/register';

  return (
    <PublicLayout>
      {/* Compact, Balanced Hero — brings full cards & CTAs above the fold */}
      <section className="hero-wave-bg border-b border-blue-100/80 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden xl:flex pointer-events-none float-3d absolute left-10 top-1/2 -translate-y-1/2 items-center gap-2.5 rounded-2xl bg-white/85 backdrop-blur-md border border-white px-4 py-3 shadow-[0_20px_40px_-14px_rgba(37,99,235,0.22)]"
        >
          <div className="icon-3d h-8 w-8 rounded-xl bg-[#EBF3FF] text-primary flex items-center justify-center">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="text-left">
            <p className="text-[11px] font-bold text-nsc-heading">Consent-First</p>
            <p className="text-[10px] text-nsc-muted">Safe partner matching</p>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden xl:flex pointer-events-none float-3d-delayed absolute right-10 top-1/2 -translate-y-1/2 items-center gap-2.5 rounded-2xl bg-white/85 backdrop-blur-md border border-white px-4 py-3 shadow-[0_20px_40px_-14px_rgba(37,99,235,0.22)]"
        >
          <div className="icon-3d h-8 w-8 rounded-xl bg-[#E6F8F5] text-teal-600 flex items-center justify-center">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="text-left">
            <p className="text-[11px] font-bold text-nsc-heading">
              {allProductsQuery.data?.length ?? '—'} Active Options
            </p>
            <p className="text-[10px] text-nsc-muted">Lender-configured terms</p>
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-blue-200/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary shadow-sm">
            <span>Loan Product Catalog</span>
            {categoriesQuery.data && (
              <span className="rounded-full bg-primary-light px-2 py-0.5 text-[10px] tabular-nums">
                {categoriesQuery.data.length} Categories
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-nsc-heading">
            Explore Loan Products
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-nsc-muted max-w-xl mx-auto">
            Compare active financing options across our partner network. Actual rates &amp; terms
            are determined by authorized lenders.
          </p>

          <div className="mt-5 max-w-lg mx-auto relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search Home Loan, MSME, Car Loan, Education..."
              className="w-full h-11 rounded-full border border-blue-100 bg-white pl-11 pr-11 text-sm text-nsc-text shadow-[inset_0_1px_2px_rgba(23,37,84,0.03),0_12px_26px_-12px_rgba(37,99,235,0.22)] focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-nsc-muted"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Quick search suggestion pills */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-[11px] font-medium text-nsc-muted mr-1">Popular:</span>
            {QUICK_FILTERS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  handleCategoryChange('all');
                  setSearchText(term);
                }}
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all',
                  searchText.toLowerCase() === term.toLowerCase()
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white/90 text-nsc-muted border-nsc-line hover:border-primary/40 hover:text-primary'
                )}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Catalog Workspace */}
      <div className="dashboard-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          {/* Controls Bar: Category Pills + Result Count + Grid/List Toggle */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="overflow-x-auto pb-1">
              <SegmentedTabs
                value={activeCategory}
                onChange={handleCategoryChange}
                tabs={categoryTabs}
              />
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
              {!hasApiError && !allProductsQuery.isLoading && (
                <p className="text-xs font-semibold text-nsc-muted tabular-nums">
                  Showing <span className="text-nsc-heading">{filteredProducts.length}</span>{' '}
                  {filteredProducts.length === 1 ? 'product' : 'products'}
                </p>
              )}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'order' | 'name_asc' | 'name_desc')}
                aria-label="Sort loan products"
                className="h-9 rounded-xl border border-nsc-line bg-white px-3 text-xs font-semibold text-nsc-heading shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
              >
                <option value="order">Featured Order</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
              </select>

              <div className="inline-flex items-center rounded-xl border border-nsc-line bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'h-7 w-7 rounded-lg flex items-center justify-center transition-colors',
                    viewMode === 'grid'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-nsc-muted hover:text-nsc-heading'
                  )}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'h-7 w-7 rounded-lg flex items-center justify-center transition-colors',
                    viewMode === 'list'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-nsc-muted hover:text-nsc-heading'
                  )}
                  aria-label="List view"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {allProductsQuery.isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-52" />
              ))}
            </div>
          ) : hasApiError ? (
            <Card className="p-10 text-center max-w-xl mx-auto">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-nsc-error border border-red-100">
                <AlertCircle className="h-6 w-6" />
              </div>
              <p className="mt-4 text-base font-bold text-nsc-heading">
                Unable to load loan products
              </p>
              <p className="text-xs text-nsc-muted mt-1.5 leading-relaxed">
                {extractErrorMessage(
                  allProductsQuery.error || categoriesQuery.error,
                  'Could not reach the loan catalogue API. Please check your connection and retry.'
                )}
              </p>
              <Button
                className="mt-5 rounded-xl"
                size="sm"
                onClick={() => {
                  void categoriesQuery.refetch();
                  void allProductsQuery.refetch();
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </Card>
          ) : (allProductsQuery.data || []).length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-base font-bold text-nsc-heading">
                No loan products published yet
              </p>
              <p className="text-xs text-nsc-muted mt-1.5">
                Active loan products will appear here once published by the NSC administrator.
              </p>
            </Card>
          ) : filteredProducts.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-base font-bold text-nsc-heading">No matching products found</p>
              <p className="text-xs text-nsc-muted mt-1.5">
                Try clearing your search term or selecting another category pill above.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 rounded-xl"
                onClick={() => {
                  setSearchText('');
                  handleCategoryChange('all');
                  setSortBy('order');
                }}
              >
                Reset filters
              </Button>
            </Card>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((product) => {
                const cat = categoryMap.get(product.categorySlug);
                const accent = cat?.accent || 'blue';
                return (
                  <Tilt3D key={product._id} maxTilt={6} scale={1.02} className="group rounded-2xl">
                    <Card
                      className={cn(
                        'p-5 flex flex-col justify-between h-full preserve-3d relative overflow-hidden',
                        CATEGORY_TOP_BORDER[accent]
                      )}
                    >
                      {/* Delicate radial corner tint */}
                      <div
                        aria-hidden="true"
                        className={cn(
                          'pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-gradient-to-br opacity-80',
                          CATEGORY_WASH[accent]
                        )}
                      />

                      <div className="relative">
                        <div className="flex items-start justify-between gap-3">
                          <div
                            className="h-16 w-16 rounded-2xl overflow-hidden bg-[#F2F7FF] ring-1 ring-blue-100/90 shadow-[0_8px_18px_-8px_rgba(37,99,235,0.28)] shrink-0"
                            style={{ transform: 'translateZ(18px)' }}
                          >
                            <img
                              src={getLoanProductImage(product.slug, product.categorySlug)}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <Badge variant="neutral" className="capitalize bg-white/90">
                            <span className={cn('h-1.5 w-1.5 rounded-full', CATEGORY_DOT[accent])} />
                            {cat?.name || product.categorySlug.replace(/-/g, ' ')}
                          </Badge>
                        </div>

                        <div style={{ transform: 'translateZ(12px)' }} className="mt-3.5">
                          <h3 className="text-[15px] font-bold text-nsc-heading">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-nsc-muted line-clamp-2">
                            {product.shortDescription}
                          </p>
                        </div>

                        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[11px] text-nsc-muted">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F5F8FD] border border-nsc-line px-2 py-0.5 font-medium">
                            <FileText className="h-3 w-3 text-primary" />
                            {product.requiredDocuments.length} docs
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F5F8FD] border border-nsc-line px-2 py-0.5 font-medium">
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            {product.eligibilityCriteria.length} checks
                          </span>
                          {product.minAmount && product.maxAmount && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-primary-light border border-blue-100 px-2 py-0.5 font-semibold text-primary tabular-nums">
                              {formatINR(product.minAmount)} – {formatINR(product.maxAmount)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="relative mt-4 -mx-5 -mb-5 px-5 py-3 bg-[#F6F9FE] border-t border-nsc-line/90 flex items-center justify-between gap-2 rounded-b-2xl">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                        >
                          View Details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <Link to={applyDestination}>
                          <Button size="sm" className="rounded-xl h-8 px-4 text-xs">
                            {customer ? 'Proceed' : 'Apply'}
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  </Tilt3D>
                );
              })}
            </div>
          ) : (
            <Card className="overflow-hidden">
              <div className="divide-y divide-nsc-line/80">
                {filteredProducts.map((product) => {
                  const cat = categoryMap.get(product.categorySlug);
                  return (
                    <div
                      key={product._id}
                      className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-primary-light/35 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="h-14 w-14 rounded-2xl overflow-hidden bg-[#F2F7FF] ring-1 ring-blue-100/80 shadow-sm shrink-0">
                          <img
                            src={getLoanProductImage(product.slug, product.categorySlug)}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-nsc-heading">{product.name}</h3>
                            <Badge variant="neutral" className="capitalize">
                              {cat?.name || product.categorySlug.replace(/-/g, ' ')}
                            </Badge>
                          </div>
                          <p className="text-xs text-nsc-muted mt-0.5 line-clamp-1">
                            {product.shortDescription}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl"
                          onClick={() => setSelectedProduct(product)}
                        >
                          Details
                        </Button>
                        <Link to={applyDestination}>
                          <Button size="sm" className="rounded-xl px-4">
                            {customer ? 'Proceed' : 'Apply'}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (() => {
        const cat = categoryMap.get(selectedProduct.categorySlug);
        return (
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[3px] flex items-center justify-center p-4"
            onClick={() => setSelectedProduct(null)}
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-white border border-nsc-line shadow-elevated p-6 sm:p-7 space-y-5 max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="h-16 w-16 rounded-2xl overflow-hidden bg-[#F2F7FF] ring-1 ring-blue-100 shadow-md shrink-0">
                    <img
                      src={getLoanProductImage(selectedProduct.slug, selectedProduct.categorySlug)}
                      alt={selectedProduct.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <Badge variant="blue" className="capitalize">
                      {cat?.name || selectedProduct.categorySlug.replace(/-/g, ' ')}
                    </Badge>
                    <h2 className="mt-1.5 text-xl font-extrabold text-nsc-heading">
                      {selectedProduct.name}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-nsc-muted shrink-0"
                  aria-label="Close details"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-sm text-nsc-muted leading-relaxed">
                {selectedProduct.description}
              </p>

              <div className="rounded-2xl bg-[#F8FAFE] border border-nsc-line p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-nsc-heading mb-2.5 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Indicative Eligibility
                </h4>
                <ul className="space-y-1.5 text-xs text-nsc-muted">
                  {selectedProduct.eligibilityCriteria.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#F8FAFE] border border-nsc-line p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-nsc-heading mb-2.5 flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-primary" /> Typical Required Documents
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.requiredDocuments.map((doc) => (
                    <Badge key={doc} variant="neutral" className="bg-white">
                      {doc}
                    </Badge>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-slate-500 bg-primary-light/60 rounded-xl p-3 border border-blue-100">
                Disclaimer: Actual interest rates, processing fees, tenure, and loan approval are
                decided strictly by the authorized lending partner.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <a
                  href="/#calculator"
                  className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                >
                  Estimate EMI <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <div className="flex gap-2.5">
                  <Button variant="outline" onClick={() => setSelectedProduct(null)}>
                    Close
                  </Button>
                  <Link to={applyDestination}>
                    <Button>
                      {customer ? 'Open Dashboard' : 'Register & Proceed'}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </PublicLayout>
  );
}
