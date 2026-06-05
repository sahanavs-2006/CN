import { motion } from "framer-motion";
import { BrainCircuit } from "lucide-react";
import { SEVERITY_COLOR, type AIInsight } from "@/lib/noc/simulator";

export function AIInsights({ insight }: { insight: AIInsight }) {
  return (
    <div className="glass-panel p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-4 w-4 text-cyber-purple" />
          <div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">AI Anomaly Detection</div>
            <h3 className="text-sm font-semibold">Neural Insight Engine</h3>
          </div>
        </div>
        <span className={`rounded border px-2 py-0.5 text-[10px] uppercase tracking-wider ${SEVERITY_COLOR[insight.severity]}`}>
          {insight.severity}
        </span>
      </div>
      <motion.div
        key={insight.message}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm text-foreground"
      >
        {insight.message}
      </motion.div>
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
          <span>Model Confidence</span>
          <span className="font-mono text-neon">{insight.confidence}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-cyber-purple via-neon to-cyber-green"
            animate={{ width: `${insight.confidence}%` }}
            transition={{ duration: 0.6 }}
            style={{ boxShadow: "0 0 10px var(--neon)" }}
          />
        </div>
      </div>
    </div>
  );
}
