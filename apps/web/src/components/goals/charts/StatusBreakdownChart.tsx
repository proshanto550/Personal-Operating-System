import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { GoalAnalyticsBucket, GoalStatus } from '@/modules/goals';

interface StatusBreakdownChartProps {
  data: Array<GoalAnalyticsBucket<GoalStatus, number>>;
  height?: number;
}

const COLORS: Record<GoalStatus, string> = {
  draft: '#94a3b8',
  active: '#0ea5e9',
  paused: '#f59e0b',
  completed: '#10b981',
  archived: '#64748b',
};

export function StatusBreakdownChart({ data, height = 260 }: StatusBreakdownChartProps) {
  const filtered = data.filter((d) => d.count > 0);
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={filtered}
            dataKey="count"
            nameKey="label"
            innerRadius={50}
            outerRadius={85}
            paddingAngle={2}
          >
            {filtered.map((d) => (
              <Cell key={d.key} fill={COLORS[d.key]} />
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
              return [`${n}`, label];
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}