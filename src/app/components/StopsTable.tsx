'use client';
import React, { useState } from 'react';
import { ChevronUp, ChevronDown, Search } from 'lucide-react';
import type { OptimizedRoute } from '@/lib/optimizer';

interface StopsTableProps {
  routes: OptimizedRoute[];
}

type SortKey = 'driverLabel' | 'stop_id' | 'sequence' | 'demand';
type SortDir = 'asc' | 'desc';

interface FlatRow {
  id: string;
  driverId: string;
  driverLabel: string;
  color: string;
  stop_id: string;
  sequence: number;
  latitude: number;
  longitude: number;
  demand: number;
}

export default function StopsTable({ routes }: StopsTableProps) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('driverLabel');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const flat: FlatRow[] = routes.flatMap((r) =>
    r.stops.map((s) => ({
      id: `${r.driverId}-${s.stop_id}`,
      driverId: r.driverId,
      driverLabel: r.driverLabel,
      color: r.color,
      stop_id: s.stop_id,
      sequence: s.sequence,
      latitude: s.latitude,
      longitude: s.longitude,
      demand: s.demand,
    }))
  );

  const filtered = flat.filter(
    (row) =>
      row.stop_id.toLowerCase().includes(search.toLowerCase()) ||
      row.driverLabel.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === 'string' && typeof bv === 'string') {
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    }
    return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
  });

  const totalPages = Math.ceil(sorted.length / pageSize);
  const pageData = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ChevronUp size={12} className="text-muted-foreground/40" />;
    return sortDir === 'asc' ? (
      <ChevronUp size={12} className="text-primary" />
    ) : (
      <ChevronDown size={12} className="text-primary" />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by stop ID or driver…"
          className="w-full pl-9 pr-4 py-2.5 rounded-md bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all"
          aria-label="Search stops"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-border scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/40 border-b border-border">
              <th
                className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground cursor-pointer select-none hover:text-foreground transition-colors"
                onClick={() => toggleSort('driverLabel')}
              >
                <span className="flex items-center gap-1.5">Driver <SortIcon col="driverLabel" /></span>
              </th>
              <th
                className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground cursor-pointer select-none hover:text-foreground transition-colors"
                onClick={() => toggleSort('stop_id')}
              >
                <span className="flex items-center gap-1.5">Stop ID <SortIcon col="stop_id" /></span>
              </th>
              <th
                className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground cursor-pointer select-none hover:text-foreground transition-colors"
                onClick={() => toggleSort('sequence')}
              >
                <span className="flex items-center gap-1.5">Seq <SortIcon col="sequence" /></span>
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Coordinates
              </th>
              <th
                className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground cursor-pointer select-none hover:text-foreground transition-colors"
                onClick={() => toggleSort('demand')}
              >
                <span className="flex items-center gap-1.5">Demand <SortIcon col="demand" /></span>
              </th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  No stops match your search.
                </td>
              </tr>
            ) : (
              pageData.map((row) => (
                <tr
                  key={`stop-row-${row.id}`}
                  className="border-b border-border/50 table-row-hover"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                        style={{ background: row.color }}
                      />
                      <span className="text-sm font-medium text-foreground">{row.driverLabel}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-secondary-foreground">{row.stop_id}</td>
                  <td className="px-4 py-3">
                    <span className="font-tabular text-sm text-foreground font-semibold">#{row.sequence}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {row.latitude.toFixed(4)}, {row.longitude.toFixed(4)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-tabular text-sm font-semibold text-foreground">{row.demand}</span>
                    <span className="text-xs text-muted-foreground ml-1">units</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of {sorted.length} stops
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-2.5 py-1.5 rounded border border-border hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={`page-${p}`}
                onClick={() => setPage(p)}
                className={`px-2.5 py-1.5 rounded border transition-colors ${
                  p === page
                    ? 'border-primary text-primary bg-primary/10' :'border-border hover:border-primary hover:text-primary'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-2.5 py-1.5 rounded border border-border hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}