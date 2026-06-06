import { motion } from "framer-motion";
import { Activity, Cpu, MemoryStick, Network, Radio, Signal, Waves, Wifi } from "lucide-react";
import type { Metrics } from "@/lib/noc/simulator";

interface Tile {
  key: keyof Metrics;
  label: string;
  unit: string;
  icon: React.ComponentType<{ className?: string }>;
  format: (n: number) => string;
  danger: (n: number) => boolean;
}

const TILES: Tile[] = [
  { key: "bandwidth", label: "Bandwidth", unit: "Mbps", icon: Waves, format: (n) => n.toFixed(0), danger: (n) => n > 600 },
  { key: "incoming", label: "Incoming", unit: "Mbps", icon: Network, format: (n) => n.toFixed(0), danger: (n) => n > 350 },
  { key: "outgoing", label: "Outgoing", unit: "Mbps", icon: Signal, format: (n) => n.toFixed(0), danger: (n) => n > 200 },
  { key: "cpu", label: "CPU Util", unit: "%", icon: Cpu, format: (n) => n.toFixed(1), danger: (n) => n > 75 },
  { key: "memory", label: "Memory", unit: "%", icon: MemoryStick, format: (n) => n.toFixed(1), danger: (n) => n > 80 },
  { key: "packetLoss", label: "Packet Loss", unit: "%", icon: Radio, format: (n) => n.toFixed(2), danger: (n) => n > 5 },
  { key: "connections", label: "Active Conn.", unit: "", icon: Wifi, format: (n) => n.toLocaleString(), danger: (n) => n > 8000 },
  { key: "latency", label: "Latency", unit: "ms", icon: Activity, format: (n) => n.toFixed(0), danger: (n) => n > 120 },
];

export function MetricsGrid({ metrics }: { metrics: Metrics }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
      {TILES.map((t) => {
        const value = metrics[t.key];
        const isDanger = t.danger(value);
        const Icon = t.icon;
        return (
          <div
            key={t.key}
            className={`glass-panel relative overflow-hidden p-3 transition-colors ${
              isDanger ? "border-cyber-red/60" : ""
            }`}
          >
            {isDanger && (
              <div className="pointer-events-none absolute inset-0 bg-cyber-red/5 animate-flicker" />
            )}
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-muted-foreground">
              <span>{t.label}</span>
              <Icon className={`h-3.5 w-3.5 ${isDanger ? "text-cyber-red" : "text-neon"}`} />
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <motion.span
                key={Math.round(value * 10)}
                initial={{ opacity: 0.5, y: -2 }}
                animate={{ opacity: 1, y: 0 }}
                className={`font-mono text-2xl font-semibold tabular-nums ${
                  isDanger ? "text-cyber-red" : "text-foreground"
                }`}
              >
                {t.format(value)}
              </motion.span>
              {t.unit && <span className="text-[10px] text-muted-foreground">{t.unit}</span>}
            </div>
            <SparkBar value={value} danger={isDanger} max={t.key === "connections" ? 20000 : t.key === "latency" ? 300 : t.key === "bandwidth" ? 1000 : 100} />
          </div>
        );
      })}
    </div>
  );
}

function SparkBar({ value, max, danger }: { value: number; max: number; danger: boolean }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/5">
      <motion.div
        className={`h-full rounded-full ${danger ? "bg-cyber-red" : "bg-neon"}`}
        style={{ boxShadow: danger ? "0 0 10px var(--cyber-red)" : "0 0 10px var(--neon)" }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6 }}
      />
    </div>
  );
}
