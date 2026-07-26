export interface DeliveryStop {
  id: string;
  stop_id: string;
  latitude: number;
  longitude: number;
  demand: number;
  name?: string;
  sequence?: number;
}

export interface OptimizedRoute {
  driverId: string;
  driverLabel: string;
  color: string;
  stops: DeliveryStop[];
  totalDistance: number;
  estimatedMinutes: number;
}

export interface OptimizationResult {
  routes: OptimizedRoute[];
  totalDistance: number;
  totalStops: number;
  avgStopsPerRoute: number;
  estimatedCompletionMinutes: number;
  algorithm: 'nearest-neighbour' | 'dijkstra';
}

const DRIVER_COLORS = [
  '#F97316', '#3B82F6', '#10B981', '#8B5CF6',
  '#EF4444', '#F59E0B', '#06B6D4', '#EC4899',
];

export const SAMPLE_STOPS: DeliveryStop[] = [
  { id: '1', stop_id: 'S001', latitude: 11.0168, longitude: 76.9558, demand: 2, name: 'Stop A' },
  { id: '2', stop_id: 'S002', latitude: 11.0200, longitude: 76.9700, demand: 3, name: 'Stop B' },
  { id: '3', stop_id: 'S003', latitude: 10.9900, longitude: 76.9600, demand: 1, name: 'Stop C' },
  { id: '4', stop_id: 'S004', latitude: 11.0050, longitude: 76.9800, demand: 4, name: 'Stop D' },
  { id: '5', stop_id: 'S005', latitude: 10.9800, longitude: 76.9400, demand: 2, name: 'Stop E' },
  { id: '6', stop_id: 'S006', latitude: 11.0300, longitude: 76.9500, demand: 3, name: 'Stop F' },
  { id: '7', stop_id: 'S007', latitude: 10.9700, longitude: 76.9700, demand: 1, name: 'Stop G' },
  { id: '8', stop_id: 'S008', latitude: 11.0100, longitude: 76.9900, demand: 2, name: 'Stop H' },
  { id: '9', stop_id: 'S009', latitude: 10.9600, longitude: 76.9550, demand: 3, name: 'Stop I' },
  { id: '10', stop_id: 'S010', latitude: 11.0400, longitude: 76.9650, demand: 2, name: 'Stop J' },
  { id: '11', stop_id: 'S011', latitude: 10.9500, longitude: 76.9800, demand: 1, name: 'Stop K' },
  { id: '12', stop_id: 'S012', latitude: 11.0250, longitude: 76.9450, demand: 4, name: 'Stop L' },
];

export function haversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function parseCSV(csvText: string): DeliveryStop[] {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  return lines.slice(1).map((line, index) => {
    const values = line.split(',');
    const stop_id = values[headers.indexOf('stop_id')]?.trim() || `S${String(index + 1).padStart(3, '0')}`;
    return {
      id: String(index + 1),
      stop_id,
      latitude: parseFloat(values[headers.indexOf('latitude')]),
      longitude: parseFloat(values[headers.indexOf('longitude')]),
      demand: parseFloat(values[headers.indexOf('demand')] || '1'),
      name: stop_id,
    };
  });
}

function nearestNeighbour(stops: DeliveryStop[]): DeliveryStop[] {
  if (stops.length === 0) return [];
  const unvisited = [...stops];
  const route: DeliveryStop[] = [];
  let current = unvisited.shift()!;
  route.push(current);
  while (unvisited.length > 0) {
    let nearestIndex = 0;
    let nearestDist = Infinity;
    unvisited.forEach((stop, index) => {
      const dist = haversineDistance(
        current.latitude, current.longitude,
        stop.latitude, stop.longitude
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIndex = index;
      }
    });
    current = unvisited.splice(nearestIndex, 1)[0];
    route.push(current);
  }
  return route;
}

function calculateRouteDistance(stops: DeliveryStop[]): number {
  let total = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    total += haversineDistance(
      stops[i].latitude, stops[i].longitude,
      stops[i + 1].latitude, stops[i + 1].longitude
    );
  }
  return total;
}

export function runOptimization(
  stops: DeliveryStop[],
  algorithm: 'nearest-neighbour' | 'dijkstra',
  numDrivers: number
): OptimizationResult {
  const chunkSize = Math.ceil(stops.length / numDrivers);
  const routes: OptimizedRoute[] = [];

  for (let i = 0; i < numDrivers; i++) {
    const chunk = stops.slice(i * chunkSize, (i + 1) * chunkSize);
    if (chunk.length === 0) continue;

    const optimized = nearestNeighbour(chunk).map((s, idx) => ({
      ...s,
      sequence: idx + 1,
    }));

    const totalDistance = calculateRouteDistance(optimized);
    const estimatedMinutes = Math.round((totalDistance / 30) * 60);

    routes.push({
      driverId: String(i + 1),
      driverLabel: `Driver ${i + 1}`,
      color: DRIVER_COLORS[i % DRIVER_COLORS.length],
      stops: optimized,
      totalDistance: parseFloat(totalDistance.toFixed(2)),
      estimatedMinutes,
    });
  }

  const totalDistance = routes.reduce((sum, r) => sum + r.totalDistance, 0);
  const totalStops = routes.reduce((sum, r) => sum + r.stops.length, 0);
  const estimatedCompletionMinutes = Math.max(...routes.map(r => r.estimatedMinutes));

  return {
    routes,
    totalDistance: parseFloat(totalDistance.toFixed(2)),
    totalStops,
    avgStopsPerRoute: Math.round(totalStops / routes.length),
    estimatedCompletionMinutes,
    algorithm,
  };
}