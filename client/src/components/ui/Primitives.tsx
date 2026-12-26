import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl surface-3d',
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 pb-3 sm:p-6 sm:pb-3', className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('text-base font-bold tracking-tight text-nsc-heading', className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-xs sm:text-sm text-nsc-muted mt-0.5', className)} {...props} />;
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 pt-2 sm:p-6 sm:pt-2', className)} {...props} />;
}

export function Badge({
  variant = 'blue',
  className,
  children,
}: {
  variant?: 'blue' | 'success' | 'warning' | 'error' | 'neutral';
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    blue: 'bg-primary-light text-primary border-blue-100',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    warning: 'bg-amber-50 text-amber-700 border-amber-100',
    error: 'bg-red-50 text-red-600 border-red-100',
    neutral: 'bg-slate-100/80 text-nsc-muted border-slate-200/60',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function IconTile({
  accent = 'blue',
  size = 'md',
  className,
  children,
}: {
  accent?: 'blue' | 'teal' | 'amber' | 'rose' | 'indigo' | 'solidBlue';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
}) {
  const colors = {
    blue: 'bg-[#EBF3FF] text-[#2563EB]',
    solidBlue: 'bg-[#2563EB] text-white shadow-soft',
    teal: 'bg-[#E6F8F5] text-[#0D9488]',
    amber: 'bg-[#FFF5E0] text-[#D97706]',
    rose: 'bg-[#FEECEC] text-[#DC2626]',
    indigo: 'bg-[#EEF0FF] text-[#4F46E5]',
  };
  const sizes = {
    sm: 'h-9 w-9 rounded-xl',
    md: 'h-11 w-11 rounded-2xl',
    lg: 'h-12 w-12 rounded-2xl',
  };
  return (
    <div
      className={cn(
        'icon-3d inline-flex items-center justify-center shrink-0',
        colors[accent],
        sizes[size],
        className
      )}
    >
      {children}
    </div>
  );
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: Array<{ id: T; label: string; count?: number; dotColor?: string }>;
  value: T;
  onChange: (val: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-[#EDF3FC] p-1 border border-blue-100/80 shadow-[inset_0_1px_3px_rgba(23,37,84,0.06)]',
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap inline-flex items-center justify-center gap-1.5',
              active
                ? 'btn-3d text-white'
                : 'text-nsc-muted hover:text-nsc-heading hover:bg-white/70'
            )}
          >
            {tab.dotColor && (
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full shrink-0',
                  active ? 'bg-white' : tab.dotColor
                )}
              />
            )}
            {tab.label}
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none',
                  active ? 'bg-white/25 text-white' : 'bg-white text-nsc-muted'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Progress({
  value,
  color = 'blue',
  className,
}: {
  value: number;
  color?: 'blue' | 'teal' | 'amber' | 'indigo';
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fills = {
    blue: 'bg-primary',
    teal: 'bg-teal-500',
    amber: 'bg-amber-500',
    indigo: 'bg-indigo-500',
  };
  return (
    <div
      className={cn('progress-track-3d h-2.5 w-full overflow-hidden rounded-full bg-[#E9F1FC]', className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]', fills[color])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-slate-200/70', className)} />;
}
