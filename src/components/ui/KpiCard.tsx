import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

type Variant = 'default' | 'orange' | 'blue' | 'green' | 'warning' | 'danger';

interface KpiCardProps {
  label: string;
  value: string;
  unit?: string;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  variant?: Variant;
  icon?: React.ReactNode;
  loading?: boolean;
}

const variantClasses: Record<Variant, string> = {
  default: 'bg-card border-border',
  orange: 'bg-card border-primary/30 card-glow-orange',
  blue: 'bg-card border-info/30 card-glow-blue',
  green: 'bg-card border-positive/30 card-glow-green',
  warning: 'bg-card border-warning/30 card-glow-warning',
  danger: 'bg-card border-danger/30',
};

const variantIconBg: Record<Variant, string> = {
  default: 'bg-secondary/60',
  orange: 'bg-primary/15',
  blue: 'bg-info/15',
  green: 'bg-positive/15',
  warning: 'bg-warning/15',
  danger: 'bg-danger/15',
};

const variantIconColor: Record<Variant, string> = {
  default: 'text-muted-foreground',
  orange: 'text-primary',
  blue: 'text-info',
  green: 'text-positive',
  warning: 'text-warning',
  danger: 'text-danger',
};

export default function KpiCard({
  label,
  value,
  unit,
  subtext,
  trend,
  trendValue,
  variant = 'default',
  icon,
  loading = false,
}: KpiCardProps) {
  if (loading) {
    return (
      <div className="rounded-lg border bg-card border-border p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-3">
            <div className="skeleton h-3 w-24 rounded" />
            <div className="skeleton h-8 w-32 rounded" />
            <div className="skeleton h-3 w-20 rounded" />
          </div>
          <div className="skeleton h-10 w-10 rounded-lg" />
        </div>
      </div>
    );
  }

  const TrendIcon =
    trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor =
    trend === 'up' ?'text-positive'
      : trend === 'down' ?'text-danger' :'text-muted-foreground';

  return (
    <div
      className={`rounded-lg border p-5 fade-in ${variantClasses[variant]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-card-label text-muted-foreground uppercase tracking-wider mb-2">
            {label}
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="font-tabular text-[28px] font-bold leading-none text-foreground">
              {value}
            </span>
            {unit && (
              <span className="text-sm font-medium text-muted-foreground">
                {unit}
              </span>
            )}
          </div>
          {(subtext || (trend && trendValue)) && (
            <div className="flex items-center gap-2 mt-2">
              {trend && trendValue && (
                <span className={`flex items-center gap-1 text-xs font-medium ${trendColor}`}>
                  <TrendIcon size={12} />
                  {trendValue}
                </span>
              )}
              {subtext && (
                <span className="text-xs text-muted-foreground">{subtext}</span>
              )}
            </div>
          )}
        </div>
        {icon && (
          <div
            className={`flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center ${variantIconBg[variant]} ${variantIconColor[variant]}`}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}