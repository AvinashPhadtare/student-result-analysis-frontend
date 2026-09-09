import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const axis = { fill: "var(--muted-foreground)", fontSize: 12 };
const tooltipStyle = {
  borderRadius: 6,
  border: "1px solid var(--border)",
  backgroundColor: "var(--card)",
  color: "var(--foreground)",
};

export function SimpleBarChart({
  data,
  xKey = "name",
  yKey = "value",
  color = "var(--primary)",
  height = 260,
  activeName,
}: {
  data: Array<Record<string, unknown>>;
  xKey?: string;
  yKey?: string;
  color?: string;
  height?: number;
  activeName?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey={yKey} radius={[4, 4, 0, 0]} fill={color} maxBarSize={56}>
          {data.map((entry, index) => (
            <Cell
              key={index}
              fill={activeName && entry[xKey] !== activeName ? "var(--chart-muted)" : color}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data,
  nameKey = "name",
  valueKey = "value",
  innerRadius = 60,
  colors = CHART_COLORS,
  height = 260,
}: {
  data: Array<Record<string, unknown>>;
  nameKey?: string;
  valueKey?: string;
  innerRadius?: number;
  colors?: string[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey={valueKey}
          nameKey={nameKey}
          innerRadius={innerRadius}
          outerRadius={95}
          paddingAngle={2}
          stroke="none"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={colors[i % colors.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "var(--muted-foreground)" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SubjectRadar({
  data,
  height = 280,
}: {
  data: Array<{ subject: string; marks: number }>;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--border)" />
        <PolarAngleAxis dataKey="subject" tick={axis} />
        <PolarRadiusAxis domain={[0, 100]} tick={{ ...axis, fontSize: 10 }} />
        <Radar dataKey="marks" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.24} />
        <Tooltip contentStyle={tooltipStyle} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
