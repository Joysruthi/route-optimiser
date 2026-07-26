'use client';
import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import type { DriverStat } from './analyticsData';

interface DriverPerformanceTableProps {
  data: DriverStat[];
}

type SortKey = 'driverLabel' | 'stopCount' | 'totalDistance' | 'estimatedTimeHrs' | 'efficiencyScore';
type SortDir = 'asc' | 'desc';

function EfficiencyBar({ score }: { score: number }) {
  const color =
    score >= 88 ? 'bg-positive' : score >= 78 ? 'bg-warning' : 'bg-danger';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-secondary/50 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="font-tabular text-xs font-semibold text-foreground w-8 text-right">
        {score}
      </span>
    </div>
  );
}

export default function DriverPerformanceTable({ data }: DriverPerformanceTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('totalDistance');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  const sorted = [...data].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === 'string' && typeof bv === 'string') {
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    }
    return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
  });

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ChevronUp size={12} className="text-muted-foreground/40" />;
    return sortDir === 'asc' ? (
      <ChevronUp size={12} className="text-primary" />
    ) : (
      <ChevronDown size={12} className="text-primary" />
    );
  }

  const headers: { key: SortKey; label: string; align?: string }[] = [
    { key: 'driverLabel', label: 'Driver' },
    { key: 'stopCount', label: 'Stops', align: 'right' },
    { key: 'totalDistance', label: 'Distance (km)', align: 'right' },
    { key: 'estimatedTimeHrs', label: 'Est. Time', align: 'right' },
    { key: 'efficiencyScore', label: 'Efficiency' },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-border scrollbar-thin">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/40 border-b border-border">
            {headers.map((h) => (
              <th
                key={`th-${h.key}`}
                onClick={() => toggleSort(h.key)}
                className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground cursor-pointer select-none hover:text-foreground transition-colors ${h.align === 'right' ? 'text-right' : 'text-left'}`}
              >
                <span className={`flex items-center gap-1.5 ${h.align === 'right' ? 'justify-end' : ''}`}>
                  {h.label}
                  <SortIcon col={h.key} />
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr
              key={`driver-row-${row.driverId}`}
              className="border-b border-border/50 table-row-hover"
            >
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ background: row.color }}
                  >
                    {row.driverLabel.replace('Driver ', '')[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{row.driverLabel}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">{row.driverId}</p>
                  </div>
                  {row.isLongest && (
                    <span className="ml-2 text-[10px] font-semibold bg-warning/15 text-warning border border-warning/20 px-1.5 py-0.5 rounded-full">
                      Longest
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3.5 text-right">
                <span className="font-tabular text-sm font-semibold text-foreground">{row.stopCount}</span>
              </td>
              <td className="px-4 py-3.5 text-right">
                <span className="font-tabular text-sm font-semibold text-foreground">{row.totalDistance.toFixed(1)}</span>
                <span className="text-xs text-muted-foreground ml-1">km</span>
              </td>
              <td className="px-4 py-3.5 text-right">
                <span className="font-tabular text-sm font-semibold text-foreground">{row.estimatedTimeHrs.toFixed(1)}</span>
                <span className="text-xs text-muted-foreground ml-1">hrs</span>
              </td>
              <td className="px-4 py-3.5 min-w-[140px]">
                <EfficiencyBar score={row.efficiencyScore} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}