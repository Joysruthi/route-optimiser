'use client';
import React from 'react';
import { GitBranch, Zap } from 'lucide-react';

type Algorithm = 'nearest-neighbour' | 'dijkstra';

interface AlgorithmSelectorProps {
  value: Algorithm;
  onChange: (val: Algorithm) => void;
  disabled?: boolean;
}

const options: { value: Algorithm; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'nearest-neighbour',
    label: 'Nearest Neighbour',
    description: 'Fast greedy heuristic — best for real-time dispatch',
    icon: <Zap size={16} />,
  },
  {
    value: 'dijkstra',
    label: 'Dijkstra Shortest Path',
    description: 'Graph-based optimum — best for dense urban routes',
    icon: <GitBranch size={16} />,
  },
];

export default function AlgorithmSelector({ value, onChange, disabled = false }: AlgorithmSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <button
            key={`algo-${opt.value}`}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`text-left p-4 rounded-lg border transition-all ${
              isSelected
                ? 'border-primary bg-primary/8 shadow-orange'
                : 'border-border bg-muted/30 hover:border-secondary hover:bg-muted/50'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className={isSelected ? 'text-primary' : 'text-muted-foreground'}>
                {opt.icon}
              </span>
              <span className={`text-sm font-semibold ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                {opt.label}
              </span>
              {isSelected && (
                <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/15 px-2 py-0.5 rounded-full">
                  Selected
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{opt.description}</p>
          </button>
        );
      })}
    </div>
  );
}