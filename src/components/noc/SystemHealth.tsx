import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { Alert, Metrics } from "@/lib/noc/simulator";

interface Props {
  metrics: Metrics;
  alerts: Alert[];
}

export function SystemHealth({ metrics, alerts }: Props) {
  const [uptime, setUptime] = useState(0);
  useEffect(() => {
    const start = Date.now() - 1000 * 60 * 60 * 17 - 1000 * 60 * 42; // fake 17h42m baseline
    const id = setInterval(() => setUptime(Date.now() - start), 1000);
    return () => clearInterval(id);
  }, []);

  // health: weighted score 0..100
  const health = Math.max(
    0,
    Math.round(
      100 -
        metrics.cpu * 0.35 -
        metrics.packetLoss * 1.5 -
        Math.min(100, metrics.latency / 3) * 0.25 -
        Math.min(100, metrics.bandwidth / 12) * 0.15,
    ),
  );
  const security = Math.max(
    0,
    Math.round(100 - alerts.filter((a) => a.severity === "Critical").length * 15 - alerts.filter((a) => a.severity === "High").length * 6),
  );
  const status =
    health > 75 ? { label: "OPERATIONAL", color: "text-cyber-green", dot: "bg-cyber-green" } :
    health > 45 ? { label: "DEGRADED", color: "text-cyber-amber", dot: "bg-cyber-amber" } :
    { label: "CRITICAL", color: "text-cyber-red", dot: "bg-cyber-red" };

  const active = alerts.filter((a) => a.severity === "High" || a.severity === "Critical").length;

  const h = Math.floor(uptime / 3600000);
  const m = Math.floor((uptime % 3600000) / 60000);
  const s = Math.floor((uptime % 60000) / 1000);

  return (
    <div className="glass-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">System Health</div>
          <h3 className="text-sm font-semibold">Overall Posture</h3>
        </div>
        <div className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider ${status.color}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${status.dot} animate-pulse`} />
          {status.label}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Gauge label="Health Score" value={health} color={health > 75 ? "var(--cyber-green)" : health > 45 ? "var(--cyber-amber)" : "var(--cyber-red)"} />
        <Gauge label="Security Score" value={security} color="var(--neon)" />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-md border border-panel-border bg-white/[0.02] p-2">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Uptime</dt>
          <dd className="font-mono text-foreground">{h}h {m.toString().padStart(2, "0")}m {s.toString().padStart(2, "0")}s</dd>
        </div>
        <div className="rounded-md border border-panel-border bg-white/[0.02] p-2">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Active Alerts</dt>
          <dd className={`font-mono ${active > 0 ? "text-cyber-red" : "text-cyber-green"}`}>{active}</dd>
        </div>
      </dl>
    </div>
  );
}

function Gauge({ label, value, color }: { label: string; value: number; color: string }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value)) / 100;
  return (
    <div className="flex flex-col items-center rounded-md border border-panel-border bg-white/[0.02] p-2">
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={r} stroke="oklch(0.55 0.12 240 / 0.15)" strokeWidth="8" fill="none" />
        <motion.circle
          cx="48"
          cy="48"
          r={r}
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 0.6 }}
          transform="rotate(-90 48 48)"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
        <text x="48" y="52" textAnchor="middle" fill="currentColor" fontSize="18" fontFamily="ui-monospace,monospace" fontWeight="600">
          {Math.round(value)}
        </text>
      </svg>
      <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
