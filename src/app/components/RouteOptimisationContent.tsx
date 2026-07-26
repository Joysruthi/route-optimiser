'use client';
import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  Play,
  Download,
  FileText,
  RotateCcw,
  MapPin,
  Route,
  Clock,
  Gauge,
  Users,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import CSVUploadZone from './CSVUploadZone';
import AlgorithmSelector from './AlgorithmSelector';
import DriversSelector from './DriversSelector';
import StopsTable from './StopsTable';
import KpiCard from '@/components/ui/KpiCard';
import EmptyState from '@/components/ui/EmptyState';
import {
  runOptimization,
  SAMPLE_STOPS,
  type DeliveryStop,
  type OptimizationResult,
} from '@/lib/optimizer';
import { exportRoutesCSV, exportRoutesPDF } from '@/lib/exportUtils';
import { getStoredUser } from '@/lib/auth';

const RouteMap = dynamic(() => import('./RouteMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-muted/20 rounded-lg">
      <div className="flex flex-col items-center gap-3">
        <Loader2 size={28} className="text-primary animate-spin" />
        <p className="text-sm text-muted-foreground">Loading map…</p>
      </div>
    </div>
  ),
});

export default function RouteOptimisationContent() {
  const user = getStoredUser();
  const isAdmin = user?.role === 'admin';

  const [stops, setStops] = useState<DeliveryStop[]>([]);
  const [algorithm, setAlgorithm] = useState<'nearest-neighbour' | 'dijkstra'>('nearest-neighbour');
  const [numDrivers, setNumDrivers] = useState(3);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<'csv' | 'pdf' | null>(null);

  const handleStopsLoaded = useCallback((loaded: DeliveryStop[]) => {
    setStops(loaded);
    setResult(null);
    setError(null);
  }, []);

  const handleClear = useCallback(() => {
    setStops([]);
    setResult(null);
    setError(null);
  }, []);

  const handleLoadSample = useCallback(() => {
    setStops(SAMPLE_STOPS);
    setResult(null);
    setError(null);
  }, []);

  const handleOptimize = useCallback(async () => {
    if (stops.length === 0) {
      setError('Upload a CSV file or load the sample data before running optimisation.');
      return;
    }
    setIsOptimizing(true);
    setError(null);
    // Backend integration point: replace with POST /api/optimize
    await new Promise((r) => setTimeout(r, 1200));
    try {
      const res = runOptimization(stops, algorithm, numDrivers);
      setResult(res);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsOptimizing(false);
    }
  }, [stops, algorithm, numDrivers]);

  const handleExportCSV = useCallback(async () => {
    if (!result) return;
    setIsExporting('csv');
    await new Promise((r) => setTimeout(r, 400));
    exportRoutesCSV(result);
    setIsExporting(null);
  }, [result]);

  const handleExportPDF = useCallback(async () => {
    if (!result) return;
    setIsExporting('pdf');
    await new Promise((r) => setTimeout(r, 800));
    await exportRoutesPDF(result);
    setIsExporting(null);
  }, [result]);

  const estHours = result
    ? (result.estimatedCompletionMinutes / 60).toFixed(1)
    : '—';

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <div className="border-b border-border px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold text-foreground tracking-tight">
            Route Optimisation
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Upload delivery stops, select algorithm, and generate optimised driver routes
          </p>
        </div>
        {result && isAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              disabled={isExporting !== null}
              className="btn-secondary flex items-center gap-2 px-4 py-2 rounded-md text-sm"
            >
              {isExporting === 'csv' ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Download size={14} />
              )}
              Export CSV
            </button>
            <button
              onClick={handleExportPDF}
              disabled={isExporting !== null}
              className="btn-primary flex items-center gap-2 px-4 py-2 rounded-md text-sm"
            >
              {isExporting === 'pdf' ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <FileText size={14} />
              )}
              Export PDF
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-screen-2xl mx-auto w-full">
        <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr] gap-6">
          {/* Left Panel — Controls */}
          <div className="space-y-5">
            {/* Upload */}
            <div className="bg-card border border-border rounded-lg p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-semibold text-foreground">
                  Delivery Data
                </h2>
                {!stops.length && (
                  <button
                    onClick={handleLoadSample}
                    className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                  >
                    Load sample data
                  </button>
                )}
              </div>
              <CSVUploadZone
                onStopsLoaded={handleStopsLoaded}
                onClear={handleClear}
                hasData={stops.length > 0}
                stopCount={stops.length}
              />
            </div>

            {/* Algorithm */}
            <div className="bg-card border border-border rounded-lg p-5">
              <h2 className="text-[15px] font-semibold text-foreground mb-4">
                Optimisation Algorithm
              </h2>
              <AlgorithmSelector
                value={algorithm}
                onChange={setAlgorithm}
                disabled={isOptimizing}
              />
            </div>

            {/* Drivers */}
            <div className="bg-card border border-border rounded-lg p-5">
              <h2 className="text-[15px] font-semibold text-foreground mb-4">
                Driver Configuration
              </h2>
              <DriversSelector
                value={numDrivers}
                onChange={setNumDrivers}
                disabled={isOptimizing}
              />
              <p className="text-xs text-muted-foreground mt-3">
                Stops will be distributed evenly across {numDrivers} driver route{numDrivers > 1 ? 's' : ''}.
              </p>
            </div>

            {/* Run Button */}
            <button
              onClick={handleOptimize}
              disabled={isOptimizing || stops.length === 0}
              className="btn-primary w-full flex items-center justify-center gap-2.5 py-3 rounded-lg text-sm font-semibold"
            >
              {isOptimizing ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Optimising routes…
                </>
              ) : (
                <>
                  <Play size={16} />
                  Run Optimisation
                </>
              )}
            </button>

            {error && (
              <div className="flex items-start gap-2.5 rounded-lg bg-danger/10 border border-danger/20 p-3.5">
                <AlertCircle size={16} className="text-danger flex-shrink-0 mt-0.5" />
                <p className="text-sm text-danger leading-relaxed">{error}</p>
              </div>
            )}

            {result && (
              <button
                onClick={() => { setResult(null); setStops([]); setError(null); }}
                className="btn-secondary w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm"
              >
                <RotateCcw size={14} />
                Reset & Start Over
              </button>
            )}
          </div>

          {/* Right Panel — Results */}
          <div className="space-y-5">
            {/* KPI Cards */}
            {result ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                  label="Total Distance"
                  value={result.totalDistance.toFixed(1)}
                  unit="km"
                  variant="orange"
                  icon={<Gauge size={18} />}
                  subtext={`${result.algorithm === 'nearest-neighbour' ? 'Nearest Neighbour' : 'Dijkstra'}`}
                />
                <KpiCard
                  label="Routes Generated"
                  value={String(result.routes.length)}
                  variant="blue"
                  icon={<Route size={18} />}
                  subtext={`${numDrivers} drivers assigned`}
                />
                <KpiCard
                  label="Avg Stops / Route"
                  value={String(result.avgStopsPerRoute)}
                  variant="green"
                  icon={<MapPin size={18} />}
                  subtext={`${result.totalStops} total stops`}
                />
                <KpiCard
                  label="Est. Completion"
                  value={estHours}
                  unit="hrs"
                  variant={parseFloat(estHours) > 8 ? 'warning' : 'default'}
                  icon={<Clock size={18} />}
                  subtext="Longest driver route"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {['kpi-1', 'kpi-2', 'kpi-3', 'kpi-4'].map((k) => (
                  <KpiCard key={k} label="" value="" loading={isOptimizing} />
                ))}
              </div>
            )}

            {/* Map */}
            <div className="bg-card border border-border rounded-lg overflow-hidden" style={{ height: '460px' }}>
              {result ? (
                <RouteMap result={result} />
              ) : (
                <EmptyState
                  icon={<MapPin size={28} />}
                  title="No routes generated yet"
                  description="Upload delivery stop data, configure drivers and algorithm, then run optimisation to see routes plotted on the map."
                  action={
                    stops.length === 0 ? (
                      <button
                        onClick={handleLoadSample}
                        className="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2"
                      >
                        <MapPin size={15} />
                        Load Sample Data
                      </button>
                    ) : (
                      <button
                        onClick={handleOptimize}
                        disabled={isOptimizing}
                        className="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2"
                      >
                        {isOptimizing ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
                        {isOptimizing ? 'Optimising…' : 'Run Optimisation'}
                      </button>
                    )
                  }
                />
              )}
            </div>

            {/* Stops Table */}
            {result && (
              <div className="bg-card border border-border rounded-lg p-5 fade-in">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-[15px] font-semibold text-foreground">
                    Stop Assignments
                  </h2>
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {result.totalStops} stops across {result.routes.length} routes
                    </span>
                  </div>
                </div>
                <StopsTable routes={result.routes} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}