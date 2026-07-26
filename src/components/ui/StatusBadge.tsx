import React from 'react';

type BadgeVariant = 'active' | 'warning' | 'info' | 'danger' | 'neutral';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

const variantClass: Record<BadgeVariant, string> = {
  active: 'status-badge-active',
  warning: 'status-badge-warning',
  info: 'status-badge-info',
  danger: 'status-badge-danger',
  neutral: 'bg-secondary/40 text-secondary-foreground border border-secondary/30',
};

export default function StatusBadge({ label, variant = 'neutral', size = 'sm' }: StatusBadgeProps) {
  const sizeClass = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClass} ${variantClass[variant]}`}>
      {label}
    </span>
  );
}