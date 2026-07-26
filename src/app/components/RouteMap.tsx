'use client';
import React, { useState, useMemo } from 'react';
import type { OptimizationResult } from '@/lib/optimizer';

interface RouteMapProps {
  result: OptimizationResult;
}

const SVG_WIDTH = 800;
const SVG_HEIGHT = 500;
const PADDING = 48;

function normalizeCoords(
  lat: number,
  lon: number,
  minLat: number,
  maxLat: number,
  minLon: number,
  maxLon: number
): { x: number; y: number } {
  const latRange = maxLat - minLat || 0.01;
  const lonRange = maxLon - minLon || 0.01;
  const x = PADDING + ((lon - minLon) / lonRange) * (SVG_WIDTH - PADDING * 2);
  const y = SVG_HEIGHT - PADDING - ((lat - minLat) / latRange) * (SVG_HEIGHT - PADDING * 2);
  return { x, y };
}

export default function RouteMap({ result }: RouteMapProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    stop_id: string;
    driver: string;
    sequence: number;
    demand: number;
    lat: number;
    lon: number;
    color: string;
  } | null>(null);

  const allStops = useMemo(() => result.routes.flatMap((r) => r.stops), [result]);

  const bounds = useMemo(() => {
    const lats = allStops.map((s) => s.latitude);
    const lons = allStops.map((s) => s.longitude);
    return {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLon: Math.min(...lons),
      maxLon: Math.max(...lons),
    };
  }, [allStops]);

  const depotCoords = useMemo(() => {
    const avgLat = allStops.reduce((s, st) => s + st.latitude, 0) / allStops.length;
    const avgLon = allStops.reduce((s, st) => s + st.longitude, 0) / allStops.length;
    return normalizeCoords(avgLat, avgLon, bounds.minLat, bounds.maxLat, bounds.minLon, bounds.maxLon);
  }, [allStops, bounds]);

  // Grid lines for city-map feel
  const gridLines = useMemo(() => {
    const lines = [];
    for (let i = 0; i <= 8; i++) {
      const x = PADDING + (i / 8) * (SVG_WIDTH - PADDING * 2);
      lines.push(<line key={`vl-${i}`} x1={x} y1={PADDING} x2={x} y2={SVG_HEIGHT - PADDING} stroke="#1E3A5F" strokeWidth="0.5" />);
    }
    for (let i = 0; i <= 5; i++) {
      const y = PADDING + (i / 5) * (SVG_HEIGHT - PADDING * 2);
      lines.push(<line key={`hl-${i}`} x1={PADDING} y1={y} x2={SVG_WIDTH - PADDING} y2={y} stroke="#1E3A5F" strokeWidth="0.5" />);
    }
    return lines;
  }, []);

  return (
    <div className="relative w-full h-full bg-[#0A1628] rounded-xl overflow-hidden">
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="w-full h-full"
        style={{ display: 'block' }}
        onMouseLeave={() => setTooltip(null)}
      >
        <defs>
          {result.routes.map((route) => (
            <linearGradient key={`grad-${route.driverId}`} id={`grad-${route.driverId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={route.color} stopOpacity="0.6" />
              <stop offset="100%" stopColor={route.color} stopOpacity="1" />
            </linearGradient>
          ))}
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="shadow">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="rgba(0,0,0,0.5)" />
          </filter>
        </defs>

        {/* Background */}
        <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill="#0A1628" />

        {/* Grid */}
        {gridLines}

        {/* Map border */}
        <rect x={PADDING} y={PADDING} width={SVG_WIDTH - PADDING * 2} height={SVG_HEIGHT - PADDING * 2}
          fill="none" stroke="#1E3A5F" strokeWidth="1" rx="4" />

        {/* Route polylines */}
        {result.routes.map((route) => {
          const points = route.stops.map((s) =>
            normalizeCoords(s.latitude, s.longitude, bounds.minLat, bounds.maxLat, bounds.minLon, bounds.maxLon)
          );
          if (points.length < 2) return null;
          const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
          return (
            <g key={`route-${route.driverId}`}>
              {/* Glow effect */}
              <path d={d} fill="none" stroke={route.color} strokeWidth="6" strokeOpacity="0.2" strokeLinecap="round" strokeLinejoin="round" />
              {/* Main line */}
              <path d={d} fill="none" stroke={route.color} strokeWidth="2.5" strokeOpacity="0.9" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />
              {/* Direction arrows */}
              {points.slice(0, -1).map((p, i) => {
                const next = points[i + 1];
                const mx = (p.x + next.x) / 2;
                const my = (p.y + next.y) / 2;
                const angle = Math.atan2(next.y - p.y, next.x - p.x) * (180 / Math.PI);
                return (
                  <polygon
                    key={`arrow-${i}`}
                    points="-5,-3 5,0 -5,3"
                    fill={route.color}
                    fillOpacity="0.7"
                    transform={`translate(${mx},${my}) rotate(${angle})`}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Depot marker */}
        <g transform={`translate(${depotCoords.x},${depotCoords.y})`} filter="url(#shadow)">
          <circle r="14" fill="#FF6B35" stroke="white" strokeWidth="2" />
          <text textAnchor="middle" dominantBaseline="central" fontSize="14" fill="white">🏠</text>
        </g>

        {/* Stop markers */}
        {result.routes.map((route) =>
          route.stops.map((stop) => {
            const { x, y } = normalizeCoords(stop.latitude, stop.longitude, bounds.minLat, bounds.maxLat, bounds.minLon, bounds.maxLon);
            return (
              <g
                key={`stop-${stop.stop_id}`}
                transform={`translate(${x},${y})`}
                style={{ cursor: 'pointer' }}
                filter="url(#shadow)"
                onMouseEnter={() =>
                  setTooltip({
                    x,
                    y,
                    stop_id: stop.stop_id,
                    driver: route.driverLabel,
                    sequence: stop.sequence,
                    demand: stop.demand,
                    lat: stop.latitude,
                    lon: stop.longitude,
                    color: route.color,
                  })
                }
              >
                <circle r="13" fill={route.color} stroke="white" strokeWidth="2" />
                <text textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="700" fill="white" fontFamily="sans-serif">
                  {stop.sequence}
                </text>
              </g>
            );
          })
        )}

        {/* Tooltip */}
        {tooltip && (() => {
          const tx = tooltip.x + 20 > SVG_WIDTH - 160 ? tooltip.x - 175 : tooltip.x + 20;
          const ty = tooltip.y - 10 < 0 ? tooltip.y + 10 : tooltip.y - 10;
          return (
            <g>
              <rect x={tx} y={ty} width="160" height="80" rx="8" fill="#0D1F3C" stroke={tooltip.color} strokeWidth="1.5" />
              <text x={tx + 10} y={ty + 18} fontSize="12" fontWeight="700" fill={tooltip.color} fontFamily="sans-serif">{tooltip.stop_id}</text>
              <text x={tx + 10} y={ty + 34} fontSize="10" fill="#A8C4E8" fontFamily="sans-serif">{tooltip.driver} — Stop #{tooltip.sequence}</text>
              <text x={tx + 10} y={ty + 50} fontSize="10" fill="#6B8FB5" fontFamily="sans-serif">Demand: {tooltip.demand} units</text>
              <text x={tx + 10} y={ty + 66} fontSize="9" fill="#6B8FB5" fontFamily="sans-serif">{tooltip.lat.toFixed(4)}, {tooltip.lon.toFixed(4)}</text>
            </g>
          );
        })()}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 bg-[#0D1F3C]/90 backdrop-blur-sm border border-[#1E3A5F] rounded-lg p-3 max-w-[200px]">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8892A4] mb-2">Route Legend</p>
        <div className="space-y-1.5">
          {result.routes.map((route) => (
            <div key={`legend-${route.driverId}`} className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full flex-shrink-0" style={{ background: route.color }} />
              <span className="text-[11px] text-white font-medium truncate">{route.driverLabel}</span>
              <span className="text-[10px] text-[#8892A4] ml-auto">{route.stops.length} stops</span>
            </div>
          ))}
        </div>
      </div>

      {/* Depot label */}
      <div className="absolute top-3 right-3 bg-[#0D1F3C]/90 border border-[#1E3A5F] rounded-lg px-3 py-1.5 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-[#FF6B35]" />
        <span className="text-[11px] text-white font-medium">Depot</span>
      </div>
    </div>
  );
}