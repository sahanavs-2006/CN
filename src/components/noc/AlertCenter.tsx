import { AnimatePresence, motion } from "framer-motion";
import { SEVERITY_COLOR, type Alert } from "@/lib/noc/simulator";

export function AlertCenter({ alerts }: { alerts: Alert[] }) {
  return (
    <div className="glass-panel flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Security Alert Center</div>
          <h3 className="text-sm font-semibold">Live Alerts</h3>
        </div>
        <span className="rounded border border-cyber-red/40 bg-cyber-red/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyber-red">
          {alerts.filter((a) => a.severity === "Critical" || a.severity === "High").length} Active
        </span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {alerts.map((a) => (
            <motion.div
              key={a.id}
              layout
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className={`flex items-start gap-2 rounded-md border p-2 text-xs ${SEVERITY_COLOR[a.severity]}`}
            >
              <span className="text-base leading-none">{a.icon}</span>
              <div className="flex-1">
                <div className="font-medium text-foreground">{a.message}</div>
                <div className="mt-0.5 flex items-center justify-between text-[10px] text-muted-foreground">
                  <span className="uppercase tracking-wider">{a.severity}</span>
                  <span className="font-mono">
                    {new Date(a.timestamp).toLocaleTimeString([], { hour12: false })}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {alerts.length === 0 && (
          <div className="py-6 text-center text-xs text-muted-foreground">All clear. No alerts.</div>
        )}
      </div>
    </div>
  );
}
