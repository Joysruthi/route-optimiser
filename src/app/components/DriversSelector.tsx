'use client';
import React from 'react';
import { Users } from 'lucide-react';

interface DriversSelectorProps {
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}

export default function DriversSelector({ value, onChange, disabled = false }: DriversSelectorProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Users size={15} />
        <label htmlFor="driver-count" className="text-sm font-medium text-muted-foreground">
          Number of Drivers
        </label>
      </div>
      <div className="flex items-center gap-2 ml-auto">
        <button
          type="button"
          disabled={disabled || value <= 1}
          onClick={() => onChange(value - 1)}
          className="h-8 w-8 rounded-md border border-border bg-muted/40 text-foreground font-bold hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
          aria-label="Decrease drivers"
        >
          −
        </button>
        <span
          id="driver-count"
          className="font-tabular text-lg font-bold text-foreground w-8 text-center"
        >
          {value}
        </span>
        <button
          type="button"
          disabled={disabled || value >= 8}
          onClick={() => onChange(value + 1)}
          className="h-8 w-8 rounded-md border border-border bg-muted/40 text-foreground font-bold hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
          aria-label="Increase drivers"
        >
          +
        </button>
      </div>
    </div>
  );
}