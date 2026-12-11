"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { DailyStat } from "@/types/api";

type TrendChartProps = {
  /** 차트 제목 */
  title: string;
  /** 일별 데이터 (date는 서버에서 표시용 라벨로 변환해 전달) */
  data: (DailyStat & { label: string })[];
  /** 툴팁 단위 (예: 개, 명) */
  unit: string;
};

// 일별 추이 라인 차트 (F015). 색은 테마 토큰(--chart-1)을 따라 다크모드에서도 읽힌다.
export function TrendChart({ title, data, unit }: TrendChartProps) {
  return (
    <section className="rounded-xl bg-card p-6 text-card-foreground shadow-sm">
      <h2 className="mb-4 font-semibold">{title}</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              axisLine={false}
              minTickGap={16}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              formatter={(value) => [`${value}${unit}`, title]}
              labelFormatter={(label) => String(label)}
              contentStyle={{
                background: "hsl(var(--popover))",
                color: "hsl(var(--popover-foreground))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 8,
                boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
              }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              dot={data.length <= 31}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
