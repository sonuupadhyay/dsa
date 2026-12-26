import { cn } from '@/lib/utils';

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div className="btn-3d flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white font-extrabold text-sm tracking-tight">
        NS
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-sm font-bold tracking-tight text-nsc-text">NSC Portal</div>
          <div className="text-[11px] font-medium text-nsc-muted">
            Namah Siddham Corporation
          </div>
        </div>
      )}
    </div>
  );
}
