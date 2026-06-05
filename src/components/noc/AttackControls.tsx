import { Bug, Crosshair, KeyRound, RotateCcw, Skull, Zap } from "lucide-react";
import type { AttackType } from "@/lib/noc/simulator";

interface Props {
  onAttack: (a: AttackType) => void;
  onReset: () => void;
  onDemo: () => void;
  demoMode: boolean;
}

const BUTTONS: { type: AttackType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: "DDoS", label: "DDoS Attack", icon: Zap },
  { type: "Port Scan", label: "Port Scan", icon: Crosshair },
  { type: "Brute Force", label: "Brute Force", icon: KeyRound },
  { type: "Malware", label: "Malware Traffic", icon: Bug },
];

export function AttackControls({ onAttack, onReset, onDemo, demoMode }: Props) {
  return (
    <div className="glass-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Attack Simulation Engine</div>
          <h3 className="text-sm font-semibold text-foreground">Red Team Console</h3>
        </div>
        <button
          onClick={onDemo}
          disabled={demoMode}
          className="group relative inline-flex items-center gap-2 overflow-hidden rounded-md border border-cyber-red/60 bg-cyber-red/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyber-red transition hover:bg-cyber-red/25 disabled:opacity-60"
          style={{ boxShadow: "var(--shadow-glow-red)" }}
        >
          <Skull className="h-3.5 w-3.5" />
          {demoMode ? "Simulation Running…" : "Launch Cyber Attack Simulation"}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
        {BUTTONS.map((b) => {
          const Icon = b.icon;
          return (
            <button
              key={b.type}
              onClick={() => onAttack(b.type)}
              className="group flex items-center gap-2 rounded-md border border-panel-border bg-white/[0.03] px-3 py-2 text-xs font-medium text-foreground transition hover:border-neon/60 hover:bg-neon/10 hover:text-neon"
            >
              <Icon className="h-4 w-4 text-neon group-hover:scale-110 transition" />
              <span>Simulate {b.label}</span>
            </button>
          );
        })}
        <button
          onClick={onReset}
          className="flex items-center gap-2 rounded-md border border-panel-border bg-white/[0.03] px-3 py-2 text-xs font-medium text-muted-foreground transition hover:border-cyber-green/60 hover:bg-cyber-green/10 hover:text-cyber-green"
        >
          <RotateCcw className="h-4 w-4" />
          Reset System
        </button>
      </div>
    </div>
  );
}
