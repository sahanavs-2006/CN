import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Intrusion, TrafficPoint } from "@/lib/noc/simulator";

const PROTOCOLS = [
  { name: "HTTPS", value: 48, color: "var(--neon)" },
  { name: "HTTP", value: 14, color: "var(--cyber-purple)" },
  { name: "DNS", value: 12, color: "var(--cyber-green)" },
  { name: "SSH", value: 8, color: "var(--cyber-amber)" },
  { name: "SMTP", value: 6, color: "#5eead4" },
  { name: "Other", value: 12, color: "#a78bfa" },
];

export function TrafficAnalytics({
  history,
  intrusions,
}: {
  history: TrafficPoint[];
  intrusions: Intrusion[];
}) {
  const chartData = useMemo(
    () =>
      history.map((p) => ({
        t: new Date(p.t).toLocaleTimeString([], { minute: "2-digit", second: "2-digit", hour12: false }),
        in: Math.round(p.in),
        out: Math.round(p.out),
        attack: Math.round(p.attack),
      })),
    [history],
  );

  const topIps = useMemo(() => {
    const map = new Map<string, number>();
    intrusions.forEach((i) => map.set(i.sourceIp, (map.get(i.sourceIp) ?? 0) + 1));
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([ip, count]) => ({ ip, count }));
  }, [intrusions]);

  const attackFreq = useMemo(() => {
    const map = new Map<string, number>();
    intrusions.forEach((i) => map.set(i.attack, (map.get(i.attack) ?? 0) + 1));
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [intrusions]);

  const topPorts = [
    { port: "443", hits: 8420 },
    { port: "80", hits: 5230 },
    { port: "22", hits: 1810 },
    { port: "3389", hits: 940 },
    { port: "53", hits: 612 },
  ];

  return (
    <div className="grid h-full grid-cols-1 gap-3 lg:grid-cols-3">
      <div className="glass-panel col-span-1 p-4 lg:col-span-2">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Traffic Analytics</div>
            <h3 className="text-sm font-semibold">Traffic over time (Mbps)</h3>
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ left: -20, right: 8, top: 6, bottom: 0 }}>
              <defs>
                <linearGradient id="gIn" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--neon)" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="var(--neon)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gOut" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--cyber-purple)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--cyber-purple)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gAtk" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--cyber-red)" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="var(--cyber-red)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="oklch(0.55 0.12 240 / 0.12)" strokeDasharray="3 3" />
              <XAxis dataKey="t" stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} minTickGap={32} />
              <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.18 0.03 250 / 0.95)",
                  border: "1px solid var(--panel-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="in" stroke="var(--neon)" fill="url(#gIn)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="out" stroke="var(--cyber-purple)" fill="url(#gOut)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="attack" stroke="var(--cyber-red)" fill="url(#gAtk)" strokeWidth={1.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-panel p-4">
        <div className="mb-2">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Protocol Distribution</div>
          <h3 className="text-sm font-semibold">Top L7 Protocols</h3>
        </div>
        <div className="flex h-56 items-center">
          <div className="h-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={PROTOCOLS} dataKey="value" innerRadius={42} outerRadius={70} stroke="none">
                  {PROTOCOLS.map((p) => (
                    <Cell key={p.name} fill={p.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.18 0.03 250 / 0.95)",
                    border: "1px solid var(--panel-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="flex-1 space-y-1 text-xs">
            {PROTOCOLS.map((p) => (
              <li key={p.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-sm" style={{ background: p.color }} />
                  {p.name}
                </span>
                <span className="font-mono text-muted-foreground">{p.value}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="glass-panel p-4">
        <div className="mb-2">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Top Source IPs</div>
          <h3 className="text-sm font-semibold">Talkers</h3>
        </div>
        {topIps.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">No data yet.</p>
        ) : (
          <ul className="space-y-2 text-xs font-mono">
            {topIps.map((r) => (
              <li key={r.ip} className="flex items-center justify-between">
                <span className="text-neon">{r.ip}</span>
                <span className="text-muted-foreground">{r.count} hits</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="glass-panel p-4">
        <div className="mb-2">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Top Destination Ports</div>
          <h3 className="text-sm font-semibold">Service Traffic</h3>
        </div>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topPorts} margin={{ left: -20, right: 8, top: 6, bottom: 0 }}>
              <CartesianGrid stroke="oklch(0.55 0.12 240 / 0.12)" strokeDasharray="3 3" />
              <XAxis dataKey="port" stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} />
              <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.18 0.03 250 / 0.95)",
                  border: "1px solid var(--panel-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="hits" fill="var(--neon)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-panel p-4">
        <div className="mb-2">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Attack Frequency</div>
          <h3 className="text-sm font-semibold">By Type</h3>
        </div>
        {attackFreq.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">No attacks recorded.</p>
        ) : (
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attackFreq} margin={{ left: -20, right: 8, top: 6, bottom: 0 }}>
                <CartesianGrid stroke="oklch(0.55 0.12 240 / 0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} />
                <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.18 0.03 250 / 0.95)",
                    border: "1px solid var(--panel-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" fill="var(--cyber-red)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
