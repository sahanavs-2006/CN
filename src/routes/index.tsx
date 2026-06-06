import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { AIInsights } from "@/components/noc/AIInsights";
import { AlertCenter } from "@/components/noc/AlertCenter";
import { AttackControls } from "@/components/noc/AttackControls";
import { IntrusionTable } from "@/components/noc/IntrusionTable";
import { MetricsGrid } from "@/components/noc/MetricsGrid";
import { NetworkTopology } from "@/components/noc/NetworkTopology";
import { ReplayControls } from "@/components/noc/ReplayControls";
import { SystemHealth } from "@/components/noc/SystemHealth";
import { ThreatMap } from "@/components/noc/ThreatMap";
import { TrafficAnalytics } from "@/components/noc/TrafficAnalytics";
import { useNetworkSimulator } from "@/lib/noc/simulator";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Enterprise NOC — Network Operations Center" },
      { name: "description", content: "Real-time network monitoring, intrusion detection and threat visualization dashboard for a simulated enterprise SOC/NOC." },
      { property: "og:title", content: "Enterprise NOC — Network Operations Center" },
      { property: "og:description", content: "Real-time network monitoring, intrusion detection and threat visualization dashboard." },
    ],
  }),
  component: NOCDashboard,
});

function NOCDashboard() {
  const sim = useNetworkSimulator();
  const intensity = Math.min(1, (sim.metrics.cpu - 18) / 75);

  return (
    <div className="min-h-screen px-4 pb-8 pt-4 md:px-6">
      <Header demoMode={sim.demoMode} replayMode={sim.replayMode} />

      <main className="mt-4 space-y-3">
        <MetricsGrid metrics={sim.metrics} />

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <AttackControls
            onAttack={(a) => sim.triggerAttack(a)}
            onReset={sim.reset}
            onDemo={sim.launchDemo}
            demoMode={sim.demoMode}
          />
          <ReplayControls
            recording={sim.recording}
            recordedFrames={sim.recordedFrames}
            replayMode={sim.replayMode}
            replayPlaying={sim.replayPlaying}
            replayIndex={sim.replayIndex}
            replaySpeed={sim.replaySpeed}
            onStartRecord={sim.startRecording}
            onStopRecord={sim.stopRecording}
            onClear={sim.clearRecording}
            onEnterReplay={sim.enterReplay}
            onExitReplay={sim.exitReplay}
            onSeek={sim.seekReplay}
            onStep={sim.stepReplay}
            onTogglePlay={() => sim.setReplayPlaying(!sim.replayPlaying)}
            onSetSpeed={sim.setReplaySpeed}
          />
        </div>

        <section className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="h-[420px]">
              <ThreatMap strikes={sim.strikes} />
            </div>
          </div>
          <div className="space-y-3 lg:col-span-4">
            <SystemHealth metrics={sim.metrics} alerts={sim.alerts} />
            <AIInsights insight={sim.insight} />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="h-[260px]">
              <NetworkTopology intensity={Math.max(0, intensity)} />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="h-[260px]">
              <AlertCenter alerts={sim.alerts} />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <TrafficAnalytics
              history={sim.history}
              intrusions={sim.intrusions}
              protocols={sim.protocols}
              ports={sim.ports}
            />
          </div>
          <div className="lg:col-span-5">
            <div className="h-[560px]">
              <IntrusionTable intrusions={sim.intrusions} />
            </div>
          </div>
        </section>

        <footer className="pt-2 text-center text-[10px] uppercase tracking-widest text-muted-foreground">
          Simulated telemetry · For demonstration only · Enterprise NOC build
        </footer>
      </main>
    </div>
  );
}

function Header({ demoMode, replayMode }: { demoMode: boolean; replayMode: boolean }) {
  const status = replayMode
    ? { cls: "border-cyber-purple/60 bg-cyber-purple/10 text-cyber-purple", dot: "bg-cyber-purple", label: "REPLAY MODE" }
    : demoMode
    ? { cls: "border-cyber-red/60 bg-cyber-red/10 text-cyber-red animate-flicker", dot: "bg-cyber-red", label: "INCIDENT MODE" }
    : { cls: "border-cyber-green/40 bg-cyber-green/10 text-cyber-green", dot: "bg-cyber-green", label: "LIVE · MONITORING" };
  return (
    <header className="glass-panel flex flex-col items-start justify-between gap-3 px-4 py-3 md:flex-row md:items-center">
      <div className="flex items-center gap-3">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-md border border-neon/40 bg-neon/10" style={{ boxShadow: "var(--shadow-glow)" }}>
          <ShieldCheck className="h-5 w-5 text-neon" />
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Enterprise NOC · v2.4</div>
          <h1 className="text-lg font-semibold tracking-tight">
            <span className="neon-text">Network Operations</span> &amp; Security Center
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-muted-foreground">
        <Stat label="Region" value="EU-CENTRAL-1" />
        <Stat label="Tenant" value="acme-corp" />
        <div className={`flex items-center gap-2 rounded border px-2 py-1 ${status.cls}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${status.dot} animate-pulse`} />
          {status.label}
        </div>
      </div>
    </header>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="hidden md:block">
      <div>{label}</div>
      <div className="font-mono text-foreground">{value}</div>
    </div>
  );
}
