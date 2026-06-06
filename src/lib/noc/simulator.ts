import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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
  port: number;
  protocol: string;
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
  x: number;
  y: number;
  country: string;
  attack: AttackType;
  bornAt: number;
}

export interface ProtocolSlice {
  name: string;
  value: number;
  color: string;
}
export interface PortSlice {
  port: string;
  service: string;
  hits: number;
}

export interface Snapshot {
  t: number;
  metrics: Metrics;
  history: TrafficPoint[];
  intrusions: Intrusion[];
  alerts: Alert[];
  strikes: ThreatStrike[];
  insight: AIInsight;
  protocols: ProtocolSlice[];
  ports: PortSlice[];
  attackType: AttackType | null;
  intensity: number;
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

// Baseline protocol mix (percent)
const BASE_PROTOS: ProtocolSlice[] = [
  { name: "HTTPS", value: 48, color: "var(--neon)" },
  { name: "HTTP", value: 14, color: "var(--cyber-purple)" },
  { name: "DNS", value: 12, color: "var(--cyber-green)" },
  { name: "SSH", value: 8, color: "var(--cyber-amber)" },
  { name: "SMTP", value: 6, color: "#5eead4" },
  { name: "Other", value: 12, color: "#a78bfa" },
];

// Per-attack profile: protocol mix override + candidate target ports + source IP pattern
interface AttackProfile {
  protocolBias: Partial<Record<string, number>>; // additive % weights
  ports: { port: number; service: string }[];
  sourceIps: () => string[]; // generates pool of attacker IPs
  severity: (intensity: number) => Severity;
  badge: { msg: string; icon: string };
}

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function ipFromPrefix(prefix: string) {
  return `${prefix}.${Math.floor(rand(0, 255))}.${Math.floor(rand(1, 254))}`;
}
function randomIp() {
  return `${Math.floor(rand(11, 240))}.${Math.floor(rand(0, 255))}.${Math.floor(rand(0, 255))}.${Math.floor(rand(1, 254))}`;
}

// Botnet pool — many varied IPs across /16s, simulating a worldwide DDoS swarm
function botnetPool(n: number) {
  return Array.from({ length: n }).map(() =>
    `${pick([45, 91, 103, 185, 193, 196, 41, 5, 77])}.${Math.floor(rand(0, 255))}.${Math.floor(rand(0, 255))}.${Math.floor(rand(1, 254))}`,
  );
}

const PROFILES: Record<AttackType, AttackProfile> = {
  DDoS: {
    // amplification & flood: huge HTTP/UDP, very little SSH/SMTP
    protocolBias: { HTTP: 35, HTTPS: 15, DNS: 20, UDP: 25, Other: -5 },
    ports: [
      { port: 80, service: "HTTP" },
      { port: 443, service: "HTTPS" },
      { port: 53, service: "DNS" },
      { port: 123, service: "NTP" },
    ],
    sourceIps: () => botnetPool(40),
    severity: (i) => (i > 0.75 ? "Critical" : "High"),
    badge: { msg: "Critical DDoS Attack Detected on edge gateway", icon: "🚨" },
  },
  "Port Scan": {
    // recon: mostly TCP SYN to many ports, low volume
    protocolBias: { TCP: 30, ICMP: 10, HTTPS: -10, HTTP: -8 },
    ports: [
      { port: 21, service: "FTP" },
      { port: 22, service: "SSH" },
      { port: 23, service: "Telnet" },
      { port: 25, service: "SMTP" },
      { port: 80, service: "HTTP" },
      { port: 110, service: "POP3" },
      { port: 139, service: "NetBIOS" },
      { port: 443, service: "HTTPS" },
      { port: 445, service: "SMB" },
      { port: 3306, service: "MySQL" },
      { port: 3389, service: "RDP" },
      { port: 5432, service: "PostgreSQL" },
      { port: 8080, service: "HTTP-Alt" },
    ],
    sourceIps: () => Array.from({ length: 2 }).map(() => ipFromPrefix(`${pick([45, 196, 91])}`)),
    severity: () => "Medium",
    badge: { msg: "Port scan reconnaissance detected — multiple ports probed", icon: "🛰️" },
  },
  "Brute Force": {
    // repeated auth attempts on SSH/RDP from few IPs
    protocolBias: { SSH: 35, RDP: 15, HTTPS: -10 },
    ports: [
      { port: 22, service: "SSH" },
      { port: 3389, service: "RDP" },
      { port: 21, service: "FTP" },
    ],
    sourceIps: () => Array.from({ length: 3 }).map(() => ipFromPrefix(`${pick([5, 77, 185])}`)),
    severity: (i) => (i > 0.7 ? "High" : "Medium"),
    badge: { msg: "Multiple Failed Login Attempts on SSH (Brute Force)", icon: "🔐" },
  },
  Malware: {
    // C2 callbacks — high TCP egress on unusual ports
    protocolBias: { TCP: 20, DNS: 10, HTTPS: -5, HTTP: -10 },
    ports: [
      { port: 4444, service: "C2" },
      { port: 8443, service: "C2-TLS" },
      { port: 6667, service: "IRC" },
      { port: 31337, service: "Backdoor" },
      { port: 53, service: "DNS Tunnel" },
    ],
    sourceIps: () => Array.from({ length: 5 }).map(() => randomIp()),
    severity: () => "High",
    badge: { msg: "Malware C2 callback traffic observed — quarantine triggered", icon: "🦠" },
  },
  Anomaly: {
    protocolBias: { Other: 10 },
    ports: [
      { port: 443, service: "HTTPS" },
      { port: 80, service: "HTTP" },
      { port: 8080, service: "HTTP-Alt" },
    ],
    sourceIps: () => Array.from({ length: 4 }).map(() => randomIp()),
    severity: () => "Medium",
    badge: { msg: "Unusual Traffic Pattern Detected by anomaly engine", icon: "⚠️" },
  },
};

const PROTO_COLORS: Record<string, string> = {
  HTTPS: "var(--neon)",
  HTTP: "var(--cyber-purple)",
  DNS: "var(--cyber-green)",
  SSH: "var(--cyber-amber)",
  SMTP: "#5eead4",
  TCP: "#60a5fa",
  UDP: "#f472b6",
  ICMP: "#fbbf24",
  RDP: "#fb7185",
  Other: "#a78bfa",
};

function computeProtocols(attackType: AttackType | null, intensity: number): ProtocolSlice[] {
  const map = new Map<string, number>(BASE_PROTOS.map((p) => [p.name, p.value]));
  if (attackType && intensity > 0.05) {
    const bias = PROFILES[attackType].protocolBias;
    for (const [name, delta] of Object.entries(bias)) {
      map.set(name, (map.get(name) ?? 0) + (delta ?? 0) * intensity);
    }
  }
  // add small natural jitter
  for (const [k, v] of map) map.set(k, Math.max(0, v + rand(-1.2, 1.2)));
  const total = [...map.values()].reduce((a, b) => a + b, 0) || 1;
  return [...map.entries()]
    .map(([name, v]) => ({ name, value: Math.round((v / total) * 1000) / 10, color: PROTO_COLORS[name] ?? "#94a3b8" }))
    .filter((p) => p.value > 0.2)
    .sort((a, b) => b.value - a.value);
}

const BASE_PORTS: PortSlice[] = [
  { port: "443", service: "HTTPS", hits: 8420 },
  { port: "80", service: "HTTP", hits: 5230 },
  { port: "22", service: "SSH", hits: 1810 },
  { port: "3389", service: "RDP", hits: 940 },
  { port: "53", service: "DNS", hits: 612 },
];

function computePorts(attackType: AttackType | null, intensity: number, prev: PortSlice[]): PortSlice[] {
  const map = new Map(prev.map((p) => [p.port, { ...p }]));
  // natural decay/jitter
  for (const v of map.values()) v.hits = Math.max(0, v.hits + Math.floor(rand(-60, 90)));
  if (attackType && intensity > 0.1) {
    for (const p of PROFILES[attackType].ports) {
      const k = String(p.port);
      const inc = Math.floor(intensity * rand(400, 1200));
      const ex = map.get(k);
      if (ex) ex.hits += inc;
      else map.set(k, { port: k, service: p.service, hits: inc });
    }
  }
  return [...map.values()].sort((a, b) => b.hits - a.hits).slice(0, 6);
}

interface AttackState {
  type: AttackType | null;
  intensity: number;
  endsAt: number;
  decay: boolean;
  ipPool: string[];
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
  const [protocols, setProtocols] = useState<ProtocolSlice[]>(() => computeProtocols(null, 0));
  const [ports, setPorts] = useState<PortSlice[]>(BASE_PORTS);
  const [insight, setInsight] = useState<AIInsight>({
    message: "Network operating normally. No anomalies detected.",
    confidence: 96,
    severity: "Low",
  });
  const [demoMode, setDemoMode] = useState(false);

  const attackRef = useRef<AttackState>({ type: null, intensity: 0, endsAt: 0, decay: false, ipPool: [] });

  // recording / replay
  const [recording, setRecording] = useState(false);
  const recordRef = useRef<Snapshot[]>([]);
  const [recordedFrames, setRecordedFrames] = useState<Snapshot[]>([]);
  const [replayIndex, setReplayIndex] = useState(0);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [replayMode, setReplayMode] = useState(false);

  const pushAlert = useCallback((message: string, severity: Severity, icon = "⚠️") => {
    setAlerts((prev) =>
      [{ id: crypto.randomUUID(), message, severity, timestamp: Date.now(), icon }, ...prev].slice(0, 50),
    );
  }, []);

  const pushIntrusion = useCallback((attack: AttackType, severity: Severity) => {
    const c = pick(COUNTRIES);
    const profile = PROFILES[attack];
    const pool = attackRef.current.type === attack && attackRef.current.ipPool.length
      ? attackRef.current.ipPool
      : profile.sourceIps();
    const portObj = pick(profile.ports);
    setIntrusions((prev) =>
      [
        {
          id: crypto.randomUUID(),
          attack,
          severity,
          timestamp: Date.now(),
          sourceIp: pick(pool),
          port: portObj.port,
          protocol: portObj.service,
          country: c.name,
          countryCode: c.code,
          status: pick(["Blocked", "Investigating", "Mitigated"] as const),
        },
        ...prev,
      ].slice(0, 80),
    );
    const { x, y } = latLngToXY(c.lat + rand(-3, 3), c.lng + rand(-3, 3));
    setStrikes((prev) =>
      [...prev, { id: crypto.randomUUID(), x, y, country: c.name, attack, bornAt: Date.now() }].slice(-30),
    );
  }, []);

  const triggerAttack = useCallback(
    (type: AttackType, duration = 18000, intensity = 0.85) => {
      const profile = PROFILES[type];
      attackRef.current = {
        type,
        intensity,
        endsAt: Date.now() + duration,
        decay: false,
        ipPool: profile.sourceIps(),
      };
      const sev = profile.severity(intensity);
      pushAlert(profile.badge.msg, sev, profile.badge.icon);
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
    attackRef.current = { type: null, intensity: 0, endsAt: 0, decay: false, ipPool: [] };
    setDemoMode(false);
    setAlerts([]);
    setIntrusions([]);
    setStrikes([]);
    setPorts(BASE_PORTS);
    setProtocols(computeProtocols(null, 0));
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

  // recording controls
  const startRecording = useCallback(() => {
    recordRef.current = [];
    setRecordedFrames([]);
    setReplayMode(false);
    setReplayPlaying(false);
    setReplayIndex(0);
    setRecording(true);
  }, []);

  const stopRecording = useCallback(() => {
    setRecording(false);
    setRecordedFrames([...recordRef.current]);
    setReplayIndex(0);
  }, []);

  const clearRecording = useCallback(() => {
    recordRef.current = [];
    setRecordedFrames([]);
    setReplayMode(false);
    setReplayPlaying(false);
    setReplayIndex(0);
  }, []);

  const enterReplay = useCallback(() => {
    if (recordedFrames.length === 0) return;
    setReplayMode(true);
    setReplayIndex(0);
    setReplayPlaying(true);
  }, [recordedFrames.length]);

  const exitReplay = useCallback(() => {
    setReplayMode(false);
    setReplayPlaying(false);
  }, []);

  const seekReplay = useCallback(
    (i: number) => setReplayIndex(Math.max(0, Math.min(recordedFrames.length - 1, i))),
    [recordedFrames.length],
  );
  const stepReplay = useCallback(
    (delta: number) => setReplayIndex((i) => Math.max(0, Math.min(recordedFrames.length - 1, i + delta))),
    [recordedFrames.length],
  );

  // replay playback loop
  useEffect(() => {
    if (!replayMode || !replayPlaying || recordedFrames.length === 0) return;
    const id = setInterval(() => {
      setReplayIndex((i) => {
        if (i >= recordedFrames.length - 1) {
          setReplayPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, Math.max(60, 1000 / replaySpeed));
    return () => clearInterval(id);
  }, [replayMode, replayPlaying, replaySpeed, recordedFrames.length]);

  // tick loop — drives live simulation regardless of replay (replay just hides it)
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
        if (a.intensity < 0.05) {
          attackRef.current = { type: null, intensity: 0, endsAt: 0, decay: false, ipPool: [] };
        }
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
      const newHistory = ((prev: TrafficPoint[]) =>
        [...prev, { t: now, in: next.incoming, out: next.outgoing, attack: spike * 500 }].slice(-60));
      let snapshotHistory: TrafficPoint[] = [];
      setHistory((prev) => {
        const h = newHistory(prev);
        snapshotHistory = h;
        return h;
      });

      // attack-driven intrusion frequency
      if (a.type && intensity > 0.1) {
        const burst =
          a.type === "DDoS" ? 4 :
          a.type === "Port Scan" ? 3 :
          a.type === "Brute Force" ? 2 :
          a.type === "Malware" ? 1 : 1;
        const expected = burst * intensity;
        const n = Math.floor(expected) + (Math.random() < expected % 1 ? 1 : 0);
        for (let k = 0; k < n; k++) pushIntrusion(a.type, PROFILES[a.type].severity(intensity));
      } else if (Math.random() < 0.06) {
        pushIntrusion(pick(["Port Scan", "Brute Force", "Anomaly"]), pick(["Low", "Medium"]));
      }

      // protocol & port distributions
      const newProtos = computeProtocols(a.type, intensity);
      setProtocols(newProtos);
      let newPorts: PortSlice[] = [];
      setPorts((prev) => {
        const np = computePorts(a.type, intensity, prev);
        newPorts = np;
        return np;
      });

      // AI insight refresh
      let nextInsight: AIInsight | null = null;
      if (Math.random() < 0.18) {
        if (intensity > 0.6) {
          nextInsight = {
            message: `High bandwidth consumption observed (${next.bandwidth.toFixed(0)} Mbps) — ${a.type} signature matched.`,
            confidence: Math.round(rand(88, 99)),
            severity: "Critical",
          };
        } else if (intensity > 0.2) {
          nextInsight = {
            message: "Suspicious traffic pattern detected on perimeter sensors.",
            confidence: Math.round(rand(70, 86)),
            severity: "High",
          };
        } else if (Math.random() < 0.3) {
          nextInsight = {
            message: pick([
              "Network operating normally across all monitored segments.",
              "All authentication services nominal. No brute force attempts.",
              "Egress traffic within historical baselines.",
            ]),
            confidence: Math.round(rand(92, 99)),
            severity: "Low",
          };
        }
        if (nextInsight) setInsight(nextInsight);
      }

      // record snapshot (live values) if recording
      if (recording) {
        // we need a stable snapshot — use setters to read latest after update via flushSync-like pattern is overkill.
        // Capture via refs at next microtask using current React state isn't easy without selectors; use queueMicrotask:
        queueMicrotask(() => {
          recordRef.current.push({
            t: now,
            metrics: next,
            history: snapshotHistory,
            intrusions: latestRef.current.intrusions,
            alerts: latestRef.current.alerts,
            strikes: latestRef.current.strikes,
            insight: nextInsight ?? latestRef.current.insight,
            protocols: newProtos,
            ports: newPorts,
            attackType: a.type,
            intensity,
          });
          // cap at ~10 min
          if (recordRef.current.length > 600) recordRef.current.shift();
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [pushIntrusion, recording]);

  // keep a ref of latest state for snapshot capture
  const latestRef = useRef({ intrusions, alerts, strikes, insight });
  useEffect(() => {
    latestRef.current = { intrusions, alerts, strikes, insight };
  }, [intrusions, alerts, strikes, insight]);

  // GC strikes
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      setStrikes((prev) => prev.filter((s) => now - s.bornAt < 6000));
    }, 1500);
    return () => clearInterval(id);
  }, []);

  // Derived "view" — replay frame overrides live
  const view = useMemo(() => {
    if (replayMode && recordedFrames[replayIndex]) {
      const f = recordedFrames[replayIndex];
      return {
        metrics: f.metrics,
        history: f.history,
        intrusions: f.intrusions,
        alerts: f.alerts,
        strikes: f.strikes,
        insight: f.insight,
        protocols: f.protocols,
        ports: f.ports,
      };
    }
    return { metrics, history, intrusions, alerts, strikes, insight, protocols, ports };
  }, [replayMode, recordedFrames, replayIndex, metrics, history, intrusions, alerts, strikes, insight, protocols, ports]);

  return {
    ...view,
    demoMode,
    triggerAttack,
    reset,
    launchDemo,
    // recording / replay
    recording,
    startRecording,
    stopRecording,
    clearRecording,
    recordedFrames,
    replayMode,
    replayPlaying,
    replayIndex,
    replaySpeed,
    enterReplay,
    exitReplay,
    seekReplay,
    stepReplay,
    setReplayPlaying,
    setReplaySpeed,
  };
}

export const SEVERITY_COLOR: Record<Severity, string> = {
  Low: "text-cyber-green border-cyber-green/40 bg-cyber-green/10",
  Medium: "text-cyber-amber border-cyber-amber/40 bg-cyber-amber/10",
  High: "text-orange-400 border-orange-400/40 bg-orange-400/10",
  Critical: "text-cyber-red border-cyber-red/50 bg-cyber-red/15",
};
