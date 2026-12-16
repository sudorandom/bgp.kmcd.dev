import { useMemo, useState } from 'react';
import { RotateCcw, Zap } from 'lucide-react';

const SUPPRESS_THRESHOLD = 2000;
const REUSE_THRESHOLD = 750;
const MAX_PENALTY = 4000;

interface TimelinePoint {
  minute: number;
  penalty: number;
  suppressed: boolean;
  flap: boolean;
}

function buildFlapTimeline(flapMinutes: number[]): TimelinePoint[] {
  const points: TimelinePoint[] = [];
  let penalty = 0;
  let suppressed = false;
  const halfLifeMin = 15;
  const decayFactor = Math.pow(0.5, 1 / halfLifeMin);

  for (let m = 0; m <= 60; m++) {
    if (m > 0) {
      penalty = penalty * decayFactor;
    }
    const isFlap = flapMinutes.includes(m);
    if (isFlap) {
      penalty = Math.min(MAX_PENALTY, penalty + 1000);
    }
    if (penalty >= SUPPRESS_THRESHOLD) {
      suppressed = true;
    } else if (suppressed && penalty <= REUSE_THRESHOLD) {
      suppressed = false;
    }
    points.push({ minute: m, penalty, suppressed, flap: isFlap });
  }
  return points;
}

const DEFAULT_FLAPS = [4, 7, 10];

export function FlapDampingVisualizer() {
  const [flaps, setFlaps] = useState<number[]>(DEFAULT_FLAPS);

  const timeline = useMemo(() => buildFlapTimeline(flaps), [flaps]);

  const width = 560;
  const height = 210;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (m: number) => padL + (m / 60) * plotW;
  const toY = (p: number) => padT + plotH - (Math.min(MAX_PENALTY, p) / MAX_PENALTY) * plotH;

  const linePath = timeline
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.minute).toFixed(1)} ${toY(pt.penalty).toFixed(1)}`)
    .join(' ');

  const suppressedSpan = timeline.filter((pt) => pt.suppressed);
  const suppressStart = suppressedSpan[0]?.minute;
  const suppressEnd = suppressedSpan[suppressedSpan.length - 1]?.minute;

  const triggerFlapBurst = () => {
    setFlaps((prev) => {
      const last = prev[prev.length - 1] ?? 2;
      const next = Math.min(48, last + 4);
      if (prev.includes(next)) return prev;
      return [...prev, next].sort((a, b) => a - b);
    });
  };

  return (
    <div className="hud-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-subtle)]">
        <div className="flex items-center gap-2 font-mono-num text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--signal-amber)]">FLAPS: {flaps.length}</span>
          <span className="text-[var(--text-muted)]">·</span>
          <span>
            {suppressedSpan.length > 0
              ? `Suppressed for ${suppressedSpan.length} min (min ${suppressStart} to ${suppressEnd})`
              : 'Prefix stays active (below 2000 penalty)'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={triggerFlapBurst} className="btn btn-primary text-xs py-1.5 px-3">
            <Zap size={13} aria-hidden="true" />
            <span>Inject Link Flap (+1000)</span>
          </button>
          <button
            type="button"
            onClick={() => setFlaps([4])}
            className="btn btn-ghost text-xs"
          >
            Single Flap
          </button>
          <button
            type="button"
            onClick={() => setFlaps(DEFAULT_FLAPS)}
            className="btn btn-ghost text-xs"
            aria-label="Reset flap simulation"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 bg-[var(--surface-diagram)]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Route flap damping penalty curve over 60 minutes"
        >
          {/* Suppressed zone highlight */}
          {suppressStart !== undefined && suppressEnd !== undefined && (
            <rect
              x={toX(suppressStart)}
              y={padT}
              width={Math.max(4, toX(suppressEnd) - toX(suppressStart))}
              height={plotH}
              fill="var(--signal-red-soft)"
            />
          )}

          {/* Threshold lines */}
          <line
            x1={padL}
            y1={toY(SUPPRESS_THRESHOLD)}
            x2={width - padR}
            y2={toY(SUPPRESS_THRESHOLD)}
            stroke="var(--signal-red)"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          <rect
            x={width - padR - 98}
            y={toY(SUPPRESS_THRESHOLD) - 18}
            width="96"
            height="15"
            rx="3"
            fill="var(--surface-diagram)"
          />
          <text
            x={width - padR - 4}
            y={toY(SUPPRESS_THRESHOLD) - 7}
            textAnchor="end"
            fill="var(--signal-red)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fontWeight="600"
          >
            SUPPRESS (2000)
          </text>

          <line
            x1={padL}
            y1={toY(REUSE_THRESHOLD)}
            x2={width - padR}
            y2={toY(REUSE_THRESHOLD)}
            stroke="var(--signal-live)"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          <rect
            x={width - padR - 74}
            y={toY(REUSE_THRESHOLD) - 18}
            width="72"
            height="15"
            rx="3"
            fill="var(--surface-diagram)"
          />
          <text
            x={width - padR - 4}
            y={toY(REUSE_THRESHOLD) - 7}
            textAnchor="end"
            fill="var(--signal-live)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fontWeight="600"
          >
            REUSE (750)
          </text>

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="var(--diag-edge)" strokeWidth="1" />
          <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke="var(--diag-edge)" strokeWidth="1" />

          {[0, 15, 30, 45, 60].map((m) => (
            <text
              key={m}
              x={toX(m)}
              y={height - 10}
              textAnchor="middle"
              fill="var(--diag-sublabel)"
              fontSize="9.5"
              fontFamily="var(--font-mono)"
            >
              {m}m
            </text>
          ))}
          {[0, 2000, 4000].map((v) => (
            <text
              key={v}
              x={padL - 7}
              y={toY(v) + 3}
              textAnchor="end"
              fill="var(--diag-sublabel)"
              fontSize="9"
              fontFamily="var(--font-mono)"
            >
              {v}
            </text>
          ))}

          {/* Penalty curve */}
          <path
            d={linePath}
            fill="none"
            stroke="var(--signal-amber)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Flap spike markers */}
          {timeline
            .filter((pt) => pt.flap)
            .map((pt) => (
              <circle
                key={pt.minute}
                cx={toX(pt.minute)}
                cy={toY(pt.penalty)}
                r="4"
                fill="var(--signal-amber)"
                stroke="var(--diag-node-bg)"
                strokeWidth="1.5"
              />
            ))}
        </svg>
      </div>

      <div className="px-4 py-3 border-t border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text-secondary)] leading-relaxed">
        Each withdrawal adds 1,000 penalty points that decay with a 15-minute half-life (RFC 2439).
        Crossing 2,000 suppresses the route until stability returns below 750. Modern guidelines
        (RIPE-753) warn that aggressive damping can accidentally silence innocent prefixes during
        path hunting, so many carriers raise suppress thresholds to 6,000 or higher.
      </div>
    </div>
  );
}
