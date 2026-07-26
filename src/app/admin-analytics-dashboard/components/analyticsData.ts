export interface DriverStat {
  driverId: string;
  driverLabel: string;
  color: string;
  stopCount: number;
  totalDistance: number;
  estimatedTimeHrs: number;
  efficiencyScore: number;
  isLongest: boolean;
}

// Backend integration point: replace with GET /api/analytics/driver-stats
export const DRIVER_STATS: DriverStat[] = [
  {
    driverId: 'driver-001',
    driverLabel: 'Driver A',
    color: '#F97316',
    stopCount: 18,
    totalDistance: 42.7,
    estimatedTimeHrs: 5.2,
    efficiencyScore: 92,
    isLongest: true,
  },
  {
    driverId: 'driver-002',
    driverLabel: 'Driver B',
    color: '#3B82F6',
    stopCount: 15,
    totalDistance: 31.4,
    estimatedTimeHrs: 4.1,
    efficiencyScore: 87,
    isLongest: false,
  },
  {
    driverId: 'driver-003',
    driverLabel: 'Driver C',
    color: '#22C55E',
    stopCount: 14,
    totalDistance: 28.9,
    estimatedTimeHrs: 3.8,
    efficiencyScore: 84,
    isLongest: false,
  },
  {
    driverId: 'driver-004',
    driverLabel: 'Driver D',
    color: '#A855F7',
    stopCount: 16,
    totalDistance: 35.1,
    estimatedTimeHrs: 4.5,
    efficiencyScore: 79,
    isLongest: false,
  },
  {
    driverId: 'driver-005',
    driverLabel: 'Driver E',
    color: '#F43F5E',
    stopCount: 11,
    totalDistance: 19.8,
    estimatedTimeHrs: 2.9,
    efficiencyScore: 71,
    isLongest: false,
  },
];

export const SUMMARY_STATS = {
  totalDistance: DRIVER_STATS.reduce((s, d) => s + d.totalDistance, 0),
  totalStops: DRIVER_STATS.reduce((s, d) => s + d.stopCount, 0),
  routesGenerated: DRIVER_STATS.length,
  avgEfficiency: Math.round(
    DRIVER_STATS.reduce((s, d) => s + d.efficiencyScore, 0) / DRIVER_STATS.length
  ),
  lastRunAt: '2026-07-25T08:42:00.000Z',
};