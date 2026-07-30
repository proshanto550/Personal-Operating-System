import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { GoalAnalyticsPriorityBucket } from '@/modules/goals';

interface PriorityDistributionChartProps {
  data: GoalAnalyticsPriorityBucket[];
  height?: number;
}

const COLORS: Record<string, string> = {
  low: '#94a3b8',
  medium: '#f59e0b',
  high: '#f43f5e',
};

export function PriorityDistributionChart({ data, height = 260 }: PriorityDistributionChartProps) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="label"
            innerRadius={50}
            outerRadius={85}
            paddingAngle={2}
          >
            {data.map((d) => (
              <Cell key={d.priority} fill={COLORS[d.priority] ?? '#94a3b8'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 12,
            }}
            formatter={(value, _name, item) => {
              const n = Number(value) || 0;
              const label = (item?.payload?.label as string | undefined) ?? '';
              const active = (item?.payload?.active as number | undefined) ?? 0;
              return [`${n}`, `${label} (${active} active)`];
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}