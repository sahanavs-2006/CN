import { useCallback, useEffect, useRef, useState } from "react";

export type Severity = "Low" | "Medium" | "High" | "Critical";
export type AttackType = "DDoS" | "Port Scan" | "Brute Force" | "Malware" | "Anomaly";

export interface Metrics {
  bandwidth: number; // Mbps
  incoming: number;
  outgoing: number;
  cpu: number; // %
  memory: number;
  packetLoss: number;
  connections: number;
  latency: number; // ms
}

export interface Intrusion {
  id: string;
  attack: AttackType;
  severity: Severity;
  timestamp: number;
  sourceIp: string;
  country: string;
  countryCode: string;
  status: "Blocked" | "Investigating" | "Mitigated";
}

export interface Alert {
  id: string;
  message: string;
  severity: Severity;
  timestamp: number;
  icon: string;
}

export interface TrafficPoint {
  t: number;
  in: number;
  out: number;
  attack: number;
}

export interface AIInsight {
  message: string;
  confidence: number;
  severity: Severity;
}

export interface ThreatStrike {
  id: string;
  // normalized 0..1 on the world map (equirectangular projection)
  x: number;
  y: number;
  country: string;
  attack: AttackType;
  bornAt: number;
}

const COUNTRIES: { name: string; code: string; lat: number; lng: number }[] = [
  { name: "Russia", code: "RU", lat: 61, lng: 105 },
  { name: "China", code: "CN", lat: 35, lng: 104 },
  { name: "North Korea", code: "KP", lat: 40, lng: 127 },
  { name: "Iran", code: "IR", lat: 32, lng: 53 },
  { name: "Brazil", code: "BR", lat: -14, lng: -51 },
  { name: "USA", code: "US", lat: 37, lng: -95 },
  { name: "India", code: "IN", lat: 20, lng: 78 },
  { name: "Germany", code: "DE", lat: 51, lng: 10 },
  { name: "Ukraine", code: "UA", lat: 48, lng: 31 },
  { name: "Netherlands", code: "NL", lat: 52, lng: 5 },
  { name: "Vietnam", code: "VN", lat: 14, lng: 108 },
  { name: "Turkey", code: "TR", lat: 38, lng: 35 },
];

// monitored server target ~ Frankfurt
export const TARGET_LATLNG = { lat: 50, lng: 8 };

export function latLngToXY(lat: number, lng: number) {
  return { x: (lng + 180) / 360, y: (90 - lat) / 180 };
}

const BASELINE: Metrics = {
  bandwidth: 220,
  incoming: 95,
  outgoing: 80,
  cpu: 18,
  memory: 42,
  packetLoss: 0.2,
  connections: 1240,
  latency: 22,
};

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomIp() {
  return `${Math.floor(rand(11, 240))}.${Math.floor(rand(0, 255))}.${Math.floor(rand(0, 255))}.${Math.floor(rand(1, 254))}`;
}

interface AttackState {
  type: AttackType | null;
  intensity: number; // 0..1
  endsAt: number;
  decay: boolean;
}

export function useNetworkSimulator() {
  const [metrics, setMetrics] = useState<Metrics>(BASELINE);
  const [history, setHistory] = useState<TrafficPoint[]>(() => {
    const now = Date.now();
    return Array.from({ length: 40 }).map((_, i) => ({
      t: now - (40 - i) * 1000,
      in: BASELINE.incoming + rand(-10, 10),
      out: BASELINE.outgoing + rand(-8, 8),
      attack: 0,
    }));
  });
  const [intrusions, setIntrusions] = useState<Intrusion[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [strikes, setStrikes] = useState<ThreatStrike[]>([]);
  const [insight, setInsight] = useState<AIInsight>({
    message: "Network operating normally. No anomalies detected.",
    confidence: 96,
    severity: "Low",
  });
  const [demoMode, setDemoMode] = useState(false);

  const attackRef = useRef<AttackState>({ type: null, intensity: 0, endsAt: 0, decay: false });

  const pushAlert = useCallback((message: string, severity: Severity, icon = "⚠️") => {
    setAlerts((prev) =>
      [{ id: crypto.randomUUID(), message, severity, timestamp: Date.now(), icon }, ...prev].slice(0, 50),
    );
  }, []);

  const pushIntrusion = useCallback((attack: AttackType, severity: Severity) => {
    const c = pick(COUNTRIES);
    setIntrusions((prev) =>
      [
        {
          id: crypto.randomUUID(),
          attack,
          severity,
          timestamp: Date.now(),
          sourceIp: randomIp(),
          country: c.name,
          countryCode: c.code,
          status: pick(["Blocked", "Investigating", "Mitigated"] as const),
        },
        ...prev,
      ].slice(0, 60),
    );
    const { x, y } = latLngToXY(c.lat + rand(-3, 3), c.lng + rand(-3, 3));
    setStrikes((prev) =>
      [...prev, { id: crypto.randomUUID(), x, y, country: c.name, attack, bornAt: Date.now() }].slice(-30),
    );
  }, []);

  const triggerAttack = useCallback(
    (type: AttackType, duration = 18000, intensity = 0.85) => {
      attackRef.current = { type, intensity, endsAt: Date.now() + duration, decay: false };
      const sev: Severity = intensity > 0.8 ? "Critical" : intensity > 0.55 ? "High" : "Medium";
      const labels: Record<AttackType, { msg: string; icon: string }> = {
        DDoS: { msg: "Critical DDoS Attack Detected on edge gateway", icon: "🚨" },
        "Port Scan": { msg: "Port scan reconnaissance detected — multiple ports probed", icon: "🛰️" },
        "Brute Force": { msg: "Multiple Failed Login Attempts on SSH (Brute Force)", icon: "🔐" },
        Malware: { msg: "Malware C2 callback traffic observed — quarantine triggered", icon: "🦠" },
        Anomaly: { msg: "Unusual Traffic Pattern Detected by anomaly engine", icon: "⚠️" },
      };
      pushAlert(labels[type].msg, sev, labels[type].icon);
      pushIntrusion(type, sev);
      setInsight({
        message: `Possible ${type} attack detected — recommend immediate mitigation.`,
        confidence: Math.round(rand(82, 99)),
        severity: sev,
      });
    },
    [pushAlert, pushIntrusion],
  );

  const reset = useCallback(() => {
    attackRef.current = { type: null, intensity: 0, endsAt: 0, decay: false };
    setDemoMode(false);
    setAlerts([]);
    setIntrusions([]);
    setStrikes([]);
    setInsight({
      message: "Network operating normally. No anomalies detected.",
      confidence: 97,
      severity: "Low",
    });
    pushAlert("System reset — baseline restored", "Low", "✅");
  }, [pushAlert]);

  const launchDemo = useCallback(() => {
    setDemoMode(true);
    triggerAttack("DDoS", 28000, 1);
    setTimeout(() => triggerAttack("Brute Force", 18000, 0.7), 3000);
    setTimeout(() => triggerAttack("Port Scan", 12000, 0.6), 7000);
    setTimeout(() => triggerAttack("Malware", 16000, 0.75), 12000);
    setTimeout(() => setDemoMode(false), 30000);
  }, [triggerAttack]);

  // tick loop
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      const a = attackRef.current;
      let intensity = 0;
      if (a.type && now < a.endsAt) {
        intensity = a.intensity * (0.85 + Math.sin(now / 400) * 0.15);
      } else if (a.type && now >= a.endsAt) {
        a.decay = true;
        a.intensity *= 0.9;
        intensity = a.intensity;
        if (a.intensity < 0.05) attackRef.current = { type: null, intensity: 0, endsAt: 0, decay: false };
      }

      const spike = intensity;
      const next: Metrics = {
        bandwidth: BASELINE.bandwidth + rand(-20, 20) + spike * 780,
        incoming: BASELINE.incoming + rand(-10, 10) + spike * 420,
        outgoing: BASELINE.outgoing + rand(-8, 8) + spike * 180,
        cpu: Math.min(99, BASELINE.cpu + rand(-3, 5) + spike * 75),
        memory: Math.min(98, BASELINE.memory + rand(-2, 3) + spike * 45),
        packetLoss: Math.min(45, BASELINE.packetLoss + rand(-0.1, 0.2) + spike * 28),
        connections: Math.round(BASELINE.connections + rand(-80, 120) + spike * 18000),
        latency: BASELINE.latency + rand(-3, 3) + spike * 240,
      };
      setMetrics(next);
      setHistory((prev) =>
        [...prev, { t: now, in: next.incoming, out: next.outgoing, attack: spike * 500 }].slice(-60),
      );

      // periodic background anomalies for realism
      if (Math.random() < 0.06 && !a.type) {
        pushIntrusion(pick(["Port Scan", "Brute Force", "Anomaly"]), pick(["Low", "Medium"]));
      }

      // refresh AI insight
      if (Math.random() < 0.15) {
        if (intensity > 0.6) {
          setInsight({
            message: `High bandwidth consumption observed (${next.bandwidth.toFixed(0)} Mbps) — ${a.type} signature matched.`,
            confidence: Math.round(rand(88, 99)),
            severity: "Critical",
          });
        } else if (intensity > 0.2) {
          setInsight({
            message: "Suspicious traffic pattern detected on perimeter sensors.",
            confidence: Math.round(rand(70, 86)),
            severity: "High",
          });
        } else if (Math.random() < 0.3) {
          setInsight({
            message: pick([
              "Network operating normally across all monitored segments.",
              "All authentication services nominal. No brute force attempts.",
              "Egress traffic within historical baselines.",
            ]),
            confidence: Math.round(rand(92, 99)),
            severity: "Low",
          });
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [pushIntrusion]);

  // garbage collect old strikes
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      setStrikes((prev) => prev.filter((s) => now - s.bornAt < 6000));
    }, 1500);
    return () => clearInterval(id);
  }, []);

  return {
    metrics,
    history,
    intrusions,
    alerts,
    strikes,
    insight,
    demoMode,
    triggerAttack,
    reset,
    launchDemo,
  };
}

export const SEVERITY_COLOR: Record<Severity, string> = {
  Low: "text-cyber-green border-cyber-green/40 bg-cyber-green/10",
  Medium: "text-cyber-amber border-cyber-amber/40 bg-cyber-amber/10",
  High: "text-orange-400 border-orange-400/40 bg-orange-400/10",
  Critical: "text-cyber-red border-cyber-red/50 bg-cyber-red/15",
};
