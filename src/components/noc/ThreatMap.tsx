import { motion } from "framer-motion";
import { TARGET_LATLNG, latLngToXY, type ThreatStrike } from "@/lib/noc/simulator";

// Simple stylized world map using land polygons rendered as dot pattern via SVG.
// Equirectangular: x = (lng+180)/360 * W, y = (90-lat)/180 * H

const W = 1000;
const H = 500;

const target = latLngToXY(TARGET_LATLNG.lat, TARGET_LATLNG.lng);

export function ThreatMap({ strikes }: { strikes: ThreatStrike[] }) {
  const tx = target.x * W;
  const ty = target.y * H;

  return (
    <div className="glass-panel relative h-full overflow-hidden p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Global Threat Map</div>
          <h3 className="text-sm font-semibold">Attack Origins → Monitored Server</h3>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-cyber-red animate-pulse" /> Strike</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-neon" /> Asset</span>
        </div>
      </div>
      <div className="relative h-[calc(100%-2.5rem)] w-full overflow-hidden rounded-md border border-panel-border bg-[oklch(0.13_0.03_255)]">
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.7" fill="oklch(0.55 0.12 240 / 0.45)" />
            </pattern>
            <radialGradient id="targetGlow">
              <stop offset="0%" stopColor="var(--neon)" stopOpacity="0.6" />
              <stop offset="100%" stopColor="var(--neon)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="strikeLine" x1="0%" x2="100%">
              <stop offset="0%" stopColor="var(--cyber-red)" stopOpacity="0" />
              <stop offset="100%" stopColor="var(--cyber-red)" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* stylized continents via clipping rects with dot pattern */}
          <g opacity="0.9">
            {/* North America */}
            <path d="M120,110 Q170,80 230,95 L290,130 L300,200 L260,260 L200,270 L150,230 L110,180 Z" fill="url(#dots)" />
            {/* South America */}
            <path d="M260,290 Q300,280 320,320 L300,400 L270,440 L250,420 L240,360 Z" fill="url(#dots)" />
            {/* Europe */}
            <path d="M470,110 Q520,100 560,120 L570,160 L530,180 L490,170 Z" fill="url(#dots)" />
            {/* Africa */}
            <path d="M490,200 Q540,200 560,240 L560,330 L520,380 L490,360 L470,300 Z" fill="url(#dots)" />
            {/* Asia */}
            <path d="M580,90 Q700,80 820,110 L860,180 L820,240 L740,260 L640,220 L580,170 Z" fill="url(#dots)" />
            {/* India */}
            <path d="M700,230 L740,230 L730,290 L710,290 Z" fill="url(#dots)" />
            {/* SE Asia / Oceania */}
            <path d="M820,280 Q870,280 880,310 L860,360 L820,340 Z" fill="url(#dots)" />
            <path d="M820,380 Q870,375 890,400 L860,420 L830,410 Z" fill="url(#dots)" />
          </g>

          {/* lat/lng grid */}
          <g stroke="oklch(0.55 0.12 240 / 0.08)" strokeWidth="0.5">
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`h${i}`} x1="0" x2={W} y1={(i + 1) * (H / 10)} y2={(i + 1) * (H / 10)} />
            ))}
            {Array.from({ length: 19 }).map((_, i) => (
              <line key={`v${i}`} y1="0" y2={H} x1={(i + 1) * (W / 20)} x2={(i + 1) * (W / 20)} />
            ))}
          </g>

          {/* target asset */}
          <circle cx={tx} cy={ty} r="40" fill="url(#targetGlow)" />
          <circle cx={tx} cy={ty} r="4" fill="var(--neon)" />
          <circle cx={tx} cy={ty} r="6" fill="none" stroke="var(--neon)" strokeWidth="1">
            <animate attributeName="r" from="6" to="20" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="1" to="0" dur="2s" repeatCount="indefinite" />
          </circle>

          {/* strikes */}
          {strikes.map((s) => {
            const sx = s.x * W;
            const sy = s.y * H;
            const midX = (sx + tx) / 2;
            const midY = Math.min(sy, ty) - 80;
            const d = `M ${sx} ${sy} Q ${midX} ${midY} ${tx} ${ty}`;
            return (
              <g key={s.id}>
                <motion.path
                  d={d}
                  fill="none"
                  stroke="var(--cyber-red)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.9 }}
                  animate={{ pathLength: 1, opacity: 0 }}
                  transition={{ duration: 1.8, ease: "easeOut" }}
                  style={{ filter: "drop-shadow(0 0 4px var(--cyber-red))" }}
                />
                <circle cx={sx} cy={sy} r="3" fill="var(--cyber-red)">
                  <animate attributeName="r" from="3" to="10" dur="1.4s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="1" to="0" dur="1.4s" repeatCount="indefinite" />
                </circle>
                <circle cx={sx} cy={sy} r="2" fill="var(--cyber-red)" />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
