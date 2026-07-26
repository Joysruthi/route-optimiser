'use client';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Gauge,
  MapPin,
  Route,
  TrendingUp,
  Download,
  FileText,
  RefreshCw,
  Loader2,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import KpiCard from '@/components/ui/KpiCard';
import DriverPerformanceTable from './DriverPerformanceTable';
import { DRIVER_STATS, SUMMARY_STATS } from './analyticsData';
import { exportRoutesCSV, exportRoutesPDF } from '@/lib/exportUtils';
import { runOptimization, SAMPLE_STOPS } from '@/lib/optimizer';

const DistanceBarChart = dynamic(() => import('./DistanceBarChart'), {
  ssr: false,
  loading: () => <div className="skeleton h-60 w-full rounded-lg" />,
});

const StopDistributionPieChart = dynamic(() => import('./StopDistributionPieChart'), {
  ssr: false,
  loading: () => <div className="skeleton h-60 w-full rounded-lg" />,
});

export default function AnalyticsDashboardContent() {
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleExportCSV() {
    setIsExportingCSV(true);
    await new Promise((r) => setTimeout(r, 500));
    // Backend integration point: replace with GET /api/analytics/export/csv
    const mockResult = runOptimization(SAMPLE_STOPS, 'nearest-neighbour', 5);
    exportRoutesCSV(mockResult);
    setIsExportingCSV(false);
  }

  async function handleExportPDF() {
    setIsExportingPDF(true);
    await new Promise((r) => setTimeout(r, 800));
    // Backend integration point: replace with GET /api/analytics/export/pdf
    const mockResult = runOptimization(SAMPLE_STOPS, 'nearest-neighbour', 5);
    await exportRoutesPDF(mockResult);
    setIsExportingPDF(false);
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    await new Promise((r) => setTimeout(r, 1200));
    setIsRefreshing(false);
  }

  // Format last run time statically to avoid hydration mismatch
  const lastRunFormatted = '25 Jul 2026, 08:42';

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <div className="border-b border-border px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold text-foreground tracking-tight">
            Analytics Dashboard
          </h1>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-sm text-muted-foreground">
              Driver performance and route efficiency metrics
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar size={11} />
              <span>Last run: {lastRunFormatted}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="btn-secondary flex items-center gap-2 px-3.5 py-2 rounded-md text-sm"
            title="Refresh analytics data"
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
            {isRefreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          <button
            onClick={handleExportCSV}
            disabled={isExportingCSV || isExportingPDF}
            className="btn-secondary flex items-center gap-2 px-3.5 py-2 rounded-md text-sm"
          >
            {isExportingCSV ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            disabled={isExportingCSV || isExportingPDF}
            className="btn-primary flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold"
          >
            {isExportingPDF ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
            Export PDF Report
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 max-w-screen-2xl mx-auto w-full space-y-6">
        {/* Warning Banner — longest route alert */}
        <div className="flex items-start gap-3 rounded-lg bg-warning/8 border border-warning/25 px-4 py-3">
          <AlertTriangle size={16} className="text-warning flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-warning">Driver A route exceeds average by 36%</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Consider redistributing 2–3 stops from Driver A to Driver E to balance workload. Current gap: 22.9 km.
            </p>
          </div>
        </div>

        {/* KPI Row — 4 cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="Total Fleet Distance"
            value={SUMMARY_STATS?.totalDistance?.toFixed(1)}
            unit="km"
            variant="orange"
            icon={<Gauge size={18} />}
            trend="down"
            trendValue="8.2% vs yesterday"
            subtext="All drivers combined"
          />
          <KpiCard
            label="Total Stops Covered"
            value={String(SUMMARY_STATS?.totalStops)}
            variant="blue"
            icon={<MapPin size={18} />}
            trend="up"
            trendValue="3 more than avg"
            subtext="Today's delivery run"
          />
          <KpiCard
            label="Routes Generated"
            value={String(SUMMARY_STATS?.routesGenerated)}
            variant="green"
            icon={<Route size={18} />}
            subtext="Active driver routes"
          />
          <KpiCard
            label="Avg Efficiency Score"
            value={String(SUMMARY_STATS?.avgEfficiency)}
            unit="%"
            variant={SUMMARY_STATS?.avgEfficiency < 80 ? 'warning' : 'green'}
            icon={<TrendingUp size={18} />}
            trend={SUMMARY_STATS?.avgEfficiency >= 80 ? 'up' : 'down'}
            trendValue={SUMMARY_STATS?.avgEfficiency >= 80 ? 'On target' : 'Below 80% threshold'}
            subtext="Stops per km ratio"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-5">
          {/* Bar Chart */}
          <div className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[15px] font-semibold text-foreground">
                Distance Covered per Driver
              </h2>
              <span className="text-xs text-muted-foreground">km · today</span>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Highlighted bar indicates longest route — potential redistribution candidate
            </p>
            <DistanceBarChart data={DRIVER_STATS} />
          </div>

          {/* Pie Chart */}
          <div className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[15px] font-semibold text-foreground">
                Stop Distribution
              </h2>
              <span className="text-xs text-muted-foreground">by driver</span>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Ideal distribution: each driver within ±15% of average
            </p>
            <StopDistributionPieChart data={DRIVER_STATS} />
          </div>
        </div>

        {/* Driver Performance Table */}
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">
                Driver Performance Breakdown
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Click column headers to sort. Efficiency = stops per km, normalised to 100.
              </p>
            </div>
            <span className="text-xs text-muted-foreground bg-muted/50 border border-border px-2.5 py-1 rounded-md">
              {DRIVER_STATS?.length} drivers
            </span>
          </div>
          <DriverPerformanceTable data={DRIVER_STATS} />
        </div>
      </div>
    </div>
  );
}