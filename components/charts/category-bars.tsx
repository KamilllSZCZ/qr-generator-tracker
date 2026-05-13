"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function CategoryBars({
  data,
  color = "#2dd4bf"
}: {
  data: Array<{ name: string; value: number }>;
  color?: string;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer height="100%" width="100%">
        <BarChart data={data} layout="vertical" margin={{ bottom: 0, left: 10, right: 18, top: 8 }}>
          <CartesianGrid horizontal={false} stroke="rgba(148,163,184,0.14)" strokeDasharray="3 3" />
          <XAxis allowDecimals={false} axisLine={false} fontSize={12} stroke="#94a3b8" tickLine={false} type="number" />
          <YAxis
            axisLine={false}
            dataKey="name"
            fontSize={12}
            stroke="#94a3b8"
            tickLine={false}
            type="category"
            width={92}
          />
          <Tooltip
            cursor={{ fill: "rgba(148,163,184,0.08)" }}
            contentStyle={{
              background: "rgba(15,23,42,0.94)",
              border: "1px solid rgba(148,163,184,0.18)",
              borderRadius: 8,
              color: "#f8fafc"
            }}
          />
          <Bar dataKey="value" fill={color} name="Skany" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
