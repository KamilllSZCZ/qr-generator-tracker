"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ScanTrendChart({
  data
}: {
  data: Array<{ date: string; scans: number; unique: number }>;
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer height="100%" width="100%">
        <AreaChart data={data} margin={{ bottom: 0, left: -18, right: 10, top: 12 }}>
          <defs>
            <linearGradient id="scanFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.36} />
              <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="uniqueFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(148,163,184,0.15)" strokeDasharray="3 3" vertical={false} />
          <XAxis axisLine={false} dataKey="date" fontSize={12} stroke="#94a3b8" tickLine={false} />
          <YAxis allowDecimals={false} axisLine={false} fontSize={12} stroke="#94a3b8" tickLine={false} />
          <Tooltip
            contentStyle={{
              background: "rgba(15,23,42,0.94)",
              border: "1px solid rgba(148,163,184,0.18)",
              borderRadius: 8,
              color: "#f8fafc"
            }}
          />
          <Area dataKey="scans" fill="url(#scanFill)" name="Skany" stroke="#2dd4bf" strokeWidth={2} type="monotone" />
          <Area dataKey="unique" fill="url(#uniqueFill)" name="Unikalne" stroke="#a78bfa" strokeWidth={2} type="monotone" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
