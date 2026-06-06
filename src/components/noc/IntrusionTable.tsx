import { ShieldAlert } from "lucide-react";
import { SEVERITY_COLOR, type Intrusion } from "@/lib/noc/simulator";

export function IntrusionTable({ intrusions }: { intrusions: Intrusion[] }) {
  return (
    <div className="glass-panel flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Intrusion Detection</div>
          <h3 className="text-sm font-semibold">Live Threat Feed</h3>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-cyber-green">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyber-green opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyber-green" />
          </span>
          IDS Active
        </div>
      </div>
      <div className="-mx-2 flex-1 overflow-y-auto">
        <table className="w-full border-separate border-spacing-y-1 px-2 text-xs">
          <thead className="text-[10px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-2 py-1 text-left">Attack</th>
              <th className="px-2 py-1 text-left">Severity</th>
              <th className="px-2 py-1 text-left">Source IP</th>
              <th className="px-2 py-1 text-left">Port</th>
              <th className="px-2 py-1 text-left">Origin</th>
              <th className="px-2 py-1 text-left">Time</th>
              <th className="px-2 py-1 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {intrusions.length === 0 && (
              <tr>
                <td colSpan={7} className="px-2 py-6 text-center text-muted-foreground">
                  <ShieldAlert className="mx-auto mb-1 h-4 w-4" />
                  No intrusions detected
                </td>
              </tr>
            )}
            {intrusions.map((i) => (
              <tr key={i.id} className="bg-white/[0.02] hover:bg-white/[0.05]">
                <td className="rounded-l-md px-2 py-1.5">{i.attack}</td>
                <td className="px-2 py-1.5">
                  <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${SEVERITY_COLOR[i.severity]}`}>
                    {i.severity}
                  </span>
                </td>
                <td className="px-2 py-1.5 text-neon">{i.sourceIp}</td>
                <td className="px-2 py-1.5">
                  <span className="text-foreground">{i.port}</span>
                  <span className="ml-1 text-[10px] text-muted-foreground">{i.protocol}</span>
                </td>
                <td className="px-2 py-1.5">
                  <span className="text-foreground">{i.countryCode}</span>
                  <span className="ml-1 text-muted-foreground">{i.country}</span>
                </td>
                <td className="px-2 py-1.5 text-muted-foreground">
                  {new Date(i.timestamp).toLocaleTimeString([], { hour12: false })}
                </td>
                <td className="rounded-r-md px-2 py-1.5">
                  <span
                    className={`text-[10px] uppercase tracking-wider ${
                      i.status === "Blocked"
                        ? "text-cyber-green"
                        : i.status === "Investigating"
                        ? "text-cyber-amber"
                        : "text-neon"
                    }`}
                  >
                    {i.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
