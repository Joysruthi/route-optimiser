'use client';
import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { DriverStat } from './analyticsData';

interface StopDistributionPieChartProps {
  data: DriverStat[];
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number; payload: DriverStat }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="tooltip-dark">
      <p className="font-semibold text-foreground mb-1">{d.name}</p>
      <p className="font-tabular" style={{ color: d.payload.color }}>
        {d.value} stops
      </p>
      <p className="text-muted-foreground text-xs mt-0.5">
        {d.payload.totalDistance.toFixed(1)} km · {d.payload.estimatedTimeHrs.toFixed(1)} hrs
      </p>
    </div>
  );
}

export default function StopDistributionPieChart({ data }: StopDistributionPieChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={data}
          dataKey="stopCount"
          nameKey="driverLabel"
          cx="50%"
          cy="45%"
          outerRadius={85}
          innerRadius={48}
          paddingAngle={3}
          onMouseEnter={(_, index) => setActiveIdx(index)}
          onMouseLeave={() => setActiveIdx(null)}
        >
          {data.map((entry, index) => (
            <Cell
              key={`pie-cell-${entry.driverId}`}
              fill={entry.color}
              opacity={activeIdx === null || activeIdx === index ? 1 : 0.5}
              stroke="var(--card)"
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value: string) => (
            <span style={{ color: 'var(--muted-foreground)', fontSize: '12px' }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}