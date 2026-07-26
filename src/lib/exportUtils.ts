import type { OptimizationResult } from './optimizer';

export function exportRoutesCSV(result: OptimizationResult): void {
  // Backend integration point: replace with POST /api/export/csv and stream response
  const rows: string[] = [
    'Driver ID,Driver Label,Stop ID,Sequence,Latitude,Longitude,Demand,Cumulative Distance (km)',
  ];
  result.routes.forEach((route) => {
    let cumDist = 0;
    route.stops.forEach((stop, idx) => {
      if (idx > 0) {
        const prev = route.stops[idx - 1];
        const R = 6371;
        const dLat = ((stop.latitude - prev.latitude) * Math.PI) / 180;
        const dLon = ((stop.longitude - prev.longitude) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((prev.latitude * Math.PI) / 180) *
            Math.cos((stop.latitude * Math.PI) / 180) *
            Math.sin(dLon / 2) ** 2;
        cumDist += R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      }
      rows.push(
        [
          route.driverId,
          route.driverLabel,
          stop.stop_id,
          stop.sequence,
          stop.latitude.toFixed(6),
          stop.longitude.toFixed(6),
          stop.demand,
          cumDist.toFixed(2),
        ].join(',')
      );
    });
  });
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `routeoptimiser_export_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportRoutesPDF(result: OptimizationResult): Promise<void> {
  // Backend integration point: replace with POST /api/export/pdf and download blob
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(10, 22, 40);
  doc.rect(0, 0, pageW, 40, 'F');
  doc.setTextColor(249, 115, 22);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('RouteOptimiser', 14, 16);
  doc.setTextColor(168, 196, 232);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Last-Mile Delivery Route Report', 14, 24);
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' })}`,
    14,
    32
  );
  doc.text(
    `Algorithm: ${result.algorithm === 'nearest-neighbour' ? 'Nearest Neighbour' : 'Dijkstra Shortest Path'}`,
    pageW / 2,
    32
  );

  // KPI Summary
  doc.setTextColor(240, 244, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary KPIs', 14, 52);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(168, 196, 232);
  const kpis = [
    ['Total Distance', `${result.totalDistance} km`],
    ['Number of Routes', `${result.routes.length}`],
    ['Total Stops', `${result.totalStops}`],
    ['Avg Stops / Route', `${result.avgStopsPerRoute}`],
    ['Est. Completion', `${Math.round(result.estimatedCompletionMinutes / 60 * 10) / 10} hrs`],
  ];
  kpis.forEach(([label, val], i) => {
    const x = 14 + (i % 3) * 65;
    const y = 60 + Math.floor(i / 3) * 14;
    doc.setTextColor(168, 196, 232);
    doc.text(label, x, y);
    doc.setTextColor(249, 115, 22);
    doc.setFont('helvetica', 'bold');
    doc.text(val, x, y + 6);
    doc.setFont('helvetica', 'normal');
  });

  // Route Table
  doc.setTextColor(240, 244, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Route Summary', 14, 92);

  const tableRows = result.routes.map((r) => [
    r.driverId,
    r.driverLabel,
    r.stops.length,
    `${r.totalDistance} km`,
    `${Math.round(r.estimatedTimeMinutes / 60 * 10) / 10} hrs`,
    r.stops.map((s) => s.stop_id).join(' → '),
  ]);

  autoTable(doc, {
    startY: 96,
    head: [['Driver ID', 'Label', 'Stops', 'Distance', 'Est. Time', 'Route Order']],
    body: tableRows,
    styles: {
      fontSize: 8,
      cellPadding: 3,
      fillColor: [15, 32, 64],
      textColor: [240, 244, 255],
      lineColor: [30, 58, 95],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [10, 22, 40],
      textColor: [249, 115, 22],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [10, 22, 40],
    },
  });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(107, 143, 181);
  doc.text(
    'RouteOptimiser — Confidential Fleet Report',
    14,
    doc.internal.pageSize.getHeight() - 8
  );

  doc.save(`routeoptimiser_report_${new Date().toISOString().slice(0, 10)}.pdf`);
}