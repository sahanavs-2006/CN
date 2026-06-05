import { Globe, HardDrive, Network, Router, Server, Shield } from "lucide-react";

interface Props {
  intensity: number; // 0..1
}

const NODES = [
  { id: "internet", label: "Internet", icon: Globe },
  { id: "firewall", label: "Firewall", icon: Shield },
  { id: "router", label: "Router", icon: Router },
  { id: "switch", label: "Switch", icon: Network },
  { id: "servers", label: "Servers", icon: Server },
];

export function NetworkTopology({ intensity }: Props) {
  const hot = intensity > 0.4;
  const speed = hot ? "1.2s" : "3s";
  const stroke = hot ? "var(--cyber-red)" : "var(--neon)";

  return (
    <div className="glass-panel h-full p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Network Topology</div>
          <h3 className="text-sm font-semibold">Live Traffic Flow</h3>
        </div>
        <span className={`rounded border px-2 py-0.5 text-[10px] uppercase tracking-wider ${hot ? "border-cyber-red/50 bg-cyber-red/10 text-cyber-red" : "border-neon/40 bg-neon/10 text-neon"}`}>
          {hot ? "Under Load" : "Nominal"}
        </span>
      </div>
      <div className="relative flex h-[calc(100%-2.5rem)] items-center justify-between gap-2">
        <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <line x1="10%" y1="50%" x2="90%" y2="50%" stroke={stroke} strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="6 8">
            <animate attributeName="stroke-dashoffset" from="0" to="-28" dur={speed} repeatCount="indefinite" />
          </line>
        </svg>
        {NODES.map((n, i) => {
          const Icon = n.icon;
          const last = i === NODES.length - 1;
          return (
            <div key={n.id} className="relative z-10 flex flex-1 flex-col items-center">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-lg border ${
                  hot ? "border-cyber-red/60 bg-cyber-red/10" : "border-neon/40 bg-neon/10"
                } backdrop-blur-sm`}
                style={{
                  boxShadow: hot
                    ? "0 0 16px color-mix(in oklab, var(--cyber-red) 50%, transparent)"
                    : "0 0 12px color-mix(in oklab, var(--neon) 35%, transparent)",
                }}
              >
                <Icon className={`h-6 w-6 ${hot ? "text-cyber-red" : "text-neon"}`} />
                {hot && (
                  <span className="pointer-events-none absolute inset-0 rounded-lg border border-cyber-red/60 animate-pulse-ring" />
                )}
              </div>
              <div className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground">{n.label}</div>
              {!last && i === 2 && (
                <div className="absolute -top-1 left-1/2 hidden text-[10px] text-cyber-green md:block">
                  <HardDrive className="h-3 w-3" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
