"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const num = new Intl.NumberFormat("fa-IR", { useGrouping: false });
const tick = { fontSize: 11, fill: "#64748b" };
const faDigits = (v) => (/^\d+$/.test(String(v)) ? num.format(Number(v)) : v);

// data: [{ name | year, count }]. recharts رنگ را به‌صورت attribute می‌گیرد، پس مقدار hex لازم است.
export default function BarChartCard({ data, xKey, color = "#0F2B48", unit = "", label, horizontal = false, height = 230 }) {
  return (
    <div dir="ltr" role="img" aria-label={label} className="w-full min-w-0" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={240}>
        <BarChart
          data={data}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ top: 8, right: 12, left: horizontal ? 8 : -12, bottom: 0 }}
        >
          <CartesianGrid stroke="#e9e6dd" vertical={horizontal} horizontal={!horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={tick} tickFormatter={faDigits} />
              <YAxis type="category" dataKey={xKey} width={130} tickLine={false} axisLine={false} tick={tick} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={tick} tickFormatter={faDigits} />
              <YAxis allowDecimals={false} width={34} tickLine={false} axisLine={false} tick={tick} tickFormatter={faDigits} />
            </>
          )}
          <Tooltip
            cursor={{ fill: "rgba(15,23,42,0.04)" }}
            formatter={(v) => [new Intl.NumberFormat("fa-IR").format(v), unit]}
            contentStyle={{ borderRadius: 12, fontSize: 12, direction: "rtl" }}
          />
          <Bar dataKey="count" fill={color} radius={horizontal ? [0, 8, 8, 0] : [8, 8, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}