import { Circle, FastForward, Pause, Play, Rewind, Square, StepBack, StepForward, Trash2, Video } from "lucide-react";
import type { Snapshot } from "@/lib/noc/simulator";

interface Props {
  recording: boolean;
  recordedFrames: Snapshot[];
  replayMode: boolean;
  replayPlaying: boolean;
  replayIndex: number;
  replaySpeed: number;
  onStartRecord: () => void;
  onStopRecord: () => void;
  onClear: () => void;
  onEnterReplay: () => void;
  onExitReplay: () => void;
  onSeek: (i: number) => void;
  onStep: (delta: number) => void;
  onTogglePlay: () => void;
  onSetSpeed: (s: number) => void;
}

export function ReplayControls(p: Props) {
  const total = p.recordedFrames.length;
  const current = p.replayMode ? p.replayIndex : Math.max(0, total - 1);
  const frame = p.recordedFrames[current];
  const startT = p.recordedFrames[0]?.t;
  const offsetSec = frame && startT ? Math.round((frame.t - startT) / 1000) : 0;
  const durationSec = total > 1 ? Math.round((p.recordedFrames[total - 1].t - startT!) / 1000) : 0;

  return (
    <div className="glass-panel p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Video className="h-4 w-4 text-cyber-purple" />
          <div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Session Recorder</div>
            <h3 className="text-sm font-semibold">Demo Replay Console</h3>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider">
          {p.recording && (
            <span className="flex items-center gap-1 rounded border border-cyber-red/60 bg-cyber-red/10 px-2 py-0.5 text-cyber-red">
              <Circle className="h-2.5 w-2.5 animate-pulse fill-current" /> Recording {total}f
            </span>
          )}
          {p.replayMode && (
            <span className="rounded border border-cyber-purple/60 bg-cyber-purple/10 px-2 py-0.5 text-cyber-purple">
              Replaying
            </span>
          )}
          {!p.recording && !p.replayMode && total > 0 && (
            <span className="rounded border border-cyber-green/40 bg-cyber-green/10 px-2 py-0.5 text-cyber-green">
              {total} frames captured
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {!p.recording ? (
          <button
            onClick={p.onStartRecord}
            disabled={p.replayMode}
            className="flex items-center gap-1.5 rounded-md border border-cyber-red/50 bg-cyber-red/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyber-red transition hover:bg-cyber-red/20 disabled:opacity-50"
          >
            <Circle className="h-3 w-3 fill-current" /> Record
          </button>
        ) : (
          <button
            onClick={p.onStopRecord}
            className="flex items-center gap-1.5 rounded-md border border-cyber-amber/50 bg-cyber-amber/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyber-amber transition hover:bg-cyber-amber/20"
          >
            <Square className="h-3 w-3 fill-current" /> Stop
          </button>
        )}

        {!p.replayMode ? (
          <button
            onClick={p.onEnterReplay}
            disabled={total === 0 || p.recording}
            className="flex items-center gap-1.5 rounded-md border border-cyber-purple/50 bg-cyber-purple/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyber-purple transition hover:bg-cyber-purple/20 disabled:opacity-40"
          >
            <Play className="h-3 w-3 fill-current" /> Replay Session
          </button>
        ) : (
          <button
            onClick={p.onExitReplay}
            className="flex items-center gap-1.5 rounded-md border border-neon/50 bg-neon/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-neon transition hover:bg-neon/20"
          >
            Return to Live
          </button>
        )}

        <button
          onClick={p.onClear}
          disabled={total === 0 || p.recording}
          className="flex items-center gap-1.5 rounded-md border border-panel-border bg-white/[0.03] px-3 py-1.5 text-xs uppercase tracking-wider text-muted-foreground transition hover:border-cyber-red/40 hover:text-cyber-red disabled:opacity-40"
        >
          <Trash2 className="h-3 w-3" /> Clear
        </button>

        <div className="ml-auto flex items-center gap-1 rounded-md border border-panel-border bg-white/[0.02] px-1 py-0.5">
          {[0.5, 1, 2, 4].map((s) => (
            <button
              key={s}
              onClick={() => p.onSetSpeed(s)}
              className={`rounded px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider transition ${
                p.replaySpeed === s ? "bg-cyber-purple/20 text-cyber-purple" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          <span>
            T+{offsetSec.toString().padStart(2, "0")}s
            {frame?.attackType && (
              <span className="ml-2 rounded border border-cyber-red/40 bg-cyber-red/10 px-1.5 py-0.5 text-cyber-red">
                {frame.attackType} · {Math.round(frame.intensity * 100)}%
              </span>
            )}
          </span>
          <span>{durationSec}s total · frame {current + 1}/{Math.max(total, 1)}</span>
        </div>
        <div className="relative h-8 rounded-md border border-panel-border bg-white/[0.02] px-1">
          {/* attack intensity heatmap */}
          <div className="absolute inset-x-1 inset-y-1 flex gap-px overflow-hidden rounded-sm">
            {p.recordedFrames.map((f, i) => (
              <div
                key={i}
                className="h-full flex-1"
                style={{
                  background: f.attackType
                    ? `color-mix(in oklab, var(--cyber-red) ${Math.round(f.intensity * 90)}%, transparent)`
                    : "color-mix(in oklab, var(--neon) 12%, transparent)",
                }}
              />
            ))}
            {total === 0 && (
              <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wider text-muted-foreground">
                No recording yet — press Record to capture a session
              </div>
            )}
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(0, total - 1)}
            value={current}
            disabled={!p.replayMode || total === 0}
            onChange={(e) => p.onSeek(parseInt(e.target.value, 10))}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent accent-cyber-purple disabled:cursor-not-allowed [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-1.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-sm [&::-webkit-slider-thumb]:bg-cyber-purple"
          />
        </div>

        {p.replayMode && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <button
              onClick={() => p.onSeek(0)}
              className="rounded border border-panel-border bg-white/[0.03] p-1.5 text-muted-foreground hover:text-foreground"
              title="Restart"
            >
              <Rewind className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => p.onStep(-1)}
              className="rounded border border-panel-border bg-white/[0.03] p-1.5 text-muted-foreground hover:text-foreground"
              title="Previous frame"
            >
              <StepBack className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={p.onTogglePlay}
              className="rounded border border-cyber-purple/50 bg-cyber-purple/10 p-2 text-cyber-purple hover:bg-cyber-purple/20"
            >
              {p.replayPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
            </button>
            <button
              onClick={() => p.onStep(1)}
              className="rounded border border-panel-border bg-white/[0.03] p-1.5 text-muted-foreground hover:text-foreground"
              title="Next frame"
            >
              <StepForward className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => p.onSeek(total - 1)}
              className="rounded border border-panel-border bg-white/[0.03] p-1.5 text-muted-foreground hover:text-foreground"
              title="Skip to end"
            >
              <FastForward className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
