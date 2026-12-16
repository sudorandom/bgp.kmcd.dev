import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface CandidateRoute {
  id: 'ixp' | 'transitA' | 'transitB';
  label: string;
  via: string;
  localPref: number;
  asHops: number;
  med: number;
  color: string;
}

const PRESETS: Record<string, { label: string; routes: CandidateRoute[] }> = {
  peering: {
    label: 'Prefer Free IXP Peer',
    routes: [
      { id: 'ixp', label: 'IXP Peer', via: 'AS64520 (DE-CIX)', localPref: 150, asHops: 3, med: 20, color: 'var(--signal-live)' },
      { id: 'transitA', label: 'Transit A', via: 'AS3356 (Tier-1)', localPref: 100, asHops: 2, med: 10, color: 'var(--signal-cyan)' },
      { id: 'transitB', label: 'Transit B', via: 'AS2914 (Tier-1)', localPref: 100, asHops: 2, med: 30, color: 'var(--signal-purple)' },
    ],
  },
  aspath: {
    label: 'Equal Policy (AS Path Wins)',
    routes: [
      { id: 'ixp', label: 'IXP Peer', via: 'AS64520 (DE-CIX)', localPref: 100, asHops: 4, med: 20, color: 'var(--signal-live)' },
      { id: 'transitA', label: 'Transit A', via: 'AS3356 (Tier-1)', localPref: 100, asHops: 2, med: 25, color: 'var(--signal-cyan)' },
      { id: 'transitB', label: 'Transit B', via: 'AS2914 (Tier-1)', localPref: 100, asHops: 3, med: 10, color: 'var(--signal-purple)' },
    ],
  },
  med: {
    label: 'Same Hops (MED Tie-Break)',
    routes: [
      { id: 'ixp', label: 'IXP Peer', via: 'AS64520 (DE-CIX)', localPref: 100, asHops: 2, med: 40, color: 'var(--signal-live)' },
      { id: 'transitA', label: 'Transit A', via: 'AS3356 (Tier-1)', localPref: 100, asHops: 2, med: 30, color: 'var(--signal-cyan)' },
      { id: 'transitB', label: 'Transit B', via: 'AS2914 (Tier-1)', localPref: 100, asHops: 2, med: 10, color: 'var(--signal-purple)' },
    ],
  },
};

function evaluateBestRoute(routes: CandidateRoute[]) {
  // 1. Highest LOCAL_PREF
  const maxLp = Math.max(...routes.map((r) => r.localPref));
  const lpWinners = routes.filter((r) => r.localPref === maxLp);
  if (lpWinners.length === 1) {
    return {
      winner: lpWinners[0],
      reasonStep: 'Step 01: LOCAL_PREF',
      explanation: `${lpWinners[0].label} won immediately with LOCAL_PREF ${lpWinners[0].localPref} (highest policy score beats shorter AS paths).`,
    };
  }

  // 2. Shortest AS_PATH
  const minHops = Math.min(...lpWinners.map((r) => r.asHops));
  const hopWinners = lpWinners.filter((r) => r.asHops === minHops);
  if (hopWinners.length === 1) {
    return {
      winner: hopWinners[0],
      reasonStep: 'Step 02: AS_PATH Length',
      explanation: `LOCAL_PREF tied at ${maxLp}. ${hopWinners[0].label} won with the shortest AS_PATH (${hopWinners[0].asHops} hops).`,
    };
  }

  // 3. Lowest MED
  const minMed = Math.min(...hopWinners.map((r) => r.med));
  const medWinners = hopWinners.filter((r) => r.med === minMed);
  if (medWinners.length === 1) {
    return {
      winner: medWinners[0],
      reasonStep: 'Step 04: Lowest MED',
      explanation: `LOCAL_PREF (${maxLp}) and AS_PATH (${minHops} hops) tied. ${medWinners[0].label} won with the lowest MED (${medWinners[0].med}).`,
    };
  }

  return {
    winner: medWinners[0],
    reasonStep: 'Step 06: Lowest Router ID',
    explanation: `All primary metrics tied across ${medWinners.map((w) => w.label).join(' and ')}. BGP falls back to the lowest peer BGP Router ID.`,
  };
}

export function PathSelectionLab() {
  const [routes, setRoutes] = useState<CandidateRoute[]>(PRESETS.peering.routes);

  const decision = useMemo(() => evaluateBestRoute(routes), [routes]);

  const updateRoute = (id: CandidateRoute['id'], field: 'localPref' | 'asHops' | 'med', value: number) => {
    setRoutes((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  return (
    <div className="hud-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-subtle)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {Object.entries(PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRoutes(preset.routes)}
              className="btn btn-ghost text-xs"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRoutes(PRESETS.peering.routes)}
          className="btn btn-ghost text-xs"
          aria-label="Reset path selection simulator"
        >
          <RotateCcw size={13} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* SVG Topology */}
        <div className="lg:col-span-6 p-4 sm:p-5 bg-[var(--surface-diagram)] border-b lg:border-b-0 lg:border-r border-[var(--border)] flex flex-col justify-between gap-4">
          <svg
            viewBox="0 0 540 280"
            className="w-full h-auto block"
            role="img"
            aria-label={`BGP path selection graph showing ${decision.winner.label} selected as best path`}
          >
            {/* Candidate edges */}
            {[
              { id: 'ixp', y: 56, path: 'M 104 140 Q 152 56 196 56 L 344 56 Q 388 56 436 140' },
              { id: 'transitA', y: 140, path: 'M 104 140 L 436 140' },
              { id: 'transitB', y: 224, path: 'M 104 140 Q 152 224 196 224 L 344 224 Q 388 224 436 140' },
            ].map((edge) => {
              const route = routes.find((r) => r.id === edge.id)!;
              const isWinner = decision.winner.id === edge.id;
              return (
                <g key={edge.id}>
                  <path
                    d={edge.path}
                    fill="none"
                    stroke={isWinner ? route.color : 'var(--diag-edge)'}
                    strokeWidth={isWinner ? 3 : 1.5}
                    strokeDasharray={isWinner ? '8 5' : '4 4'}
                    opacity={isWinner ? 1 : 0.5}
                    className={isWinner ? 'svg-flow' : ''}
                  />
                  {/* Mid-node box */}
                  <rect
                    x="196"
                    y={edge.y - 23}
                    width="148"
                    height="46"
                    rx="6"
                    fill="var(--diag-node-bg)"
                    stroke={isWinner ? route.color : 'var(--diag-node-stroke)'}
                    strokeWidth={isWinner ? 2 : 1.2}
                  />
                  <text
                    x="270"
                    y={edge.y - 4}
                    textAnchor="middle"
                    fill={isWinner ? route.color : 'var(--diag-label)'}
                    fontSize="11.5"
                    fontFamily="var(--font-display)"
                    fontWeight="700"
                    letterSpacing="0.04em"
                  >
                    {route.label.toUpperCase()}
                  </text>
                  <text
                    x="270"
                    y={edge.y + 13}
                    textAnchor="middle"
                    fill="var(--diag-sublabel)"
                    fontSize="9.8"
                    fontFamily="var(--font-mono)"
                  >
                    LP:{route.localPref} · {route.asHops}h · MED:{route.med}
                  </text>
                </g>
              );
            })}

            {/* Source router */}
            <g>
              <rect
                x="12"
                y="116"
                width="92"
                height="48"
                rx="6"
                fill="var(--diag-node-bg)"
                stroke="var(--signal-cyan)"
                strokeWidth="2"
              />
              <text
                x="58"
                y="137"
                textAnchor="middle"
                fill="var(--diag-label)"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                LOCAL AS
              </text>
              <text
                x="58"
                y="152"
                textAnchor="middle"
                fill="var(--diag-sublabel)"
                fontSize="9.2"
                fontFamily="var(--font-mono)"
              >
                AS64500
              </text>
            </g>

            {/* Destination */}
            <g>
              <rect
                x="436"
                y="116"
                width="92"
                height="48"
                rx="6"
                fill="var(--diag-node-bg)"
                stroke={decision.winner.color}
                strokeWidth="2"
              />
              <text
                x="482"
                y="137"
                textAnchor="middle"
                fill="var(--diag-label)"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                DEST
              </text>
              <text
                x="482"
                y="152"
                textAnchor="middle"
                fill="var(--diag-sublabel)"
                fontSize="8.8"
                fontFamily="var(--font-mono)"
              >
                203.0.113/24
              </text>
            </g>
          </svg>

          {/* Decision banner */}
          <div
            className="p-3.5 rounded-[6px] border text-sm space-y-1"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: decision.winner.color,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="font-mono-num text-xs font-bold uppercase tracking-[0.06em]"
                style={{ color: decision.winner.color }}
              >
                Selected Best Path: {decision.winner.label}
              </span>
              <span className="font-mono-num text-[0.72rem] text-[var(--text-muted)]">
                {decision.reasonStep}
              </span>
            </div>
            <p className="m-0 text-xs text-[var(--text-secondary)] leading-relaxed">
              {decision.explanation}
            </p>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="lg:col-span-6 p-4 sm:p-5 bg-[var(--surface)] space-y-3">
          <div className="text-xs font-mono-num uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Adjust Candidate Path Attributes
          </div>

          <div className="space-y-3">
            {routes.map((route) => {
              const isWinner = decision.winner.id === route.id;
              return (
                <div
                  key={route.id}
                  className="p-3.5 rounded-[6px] border transition-colors"
                  style={{
                    backgroundColor: isWinner ? 'var(--surface-elevated)' : 'var(--surface-subtle)',
                    borderColor: isWinner ? route.color : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: route.color }}
                        aria-hidden="true"
                      />
                      <span className="font-display font-bold uppercase tracking-[0.04em] text-base text-[var(--text-primary)]">
                        {route.label}
                      </span>
                      <span className="font-mono-num text-xs text-[var(--text-muted)]">
                        {route.via}
                      </span>
                    </div>
                    {isWinner && (
                      <span
                        className="font-mono-num text-[0.68rem] font-bold uppercase px-2 py-0.5 rounded-[4px]"
                        style={{ backgroundColor: route.color, color: '#03060c' }}
                      >
                        BEST
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="flex justify-between font-mono-num text-[0.7rem] text-[var(--text-muted)]">
                        <span>LOCAL_PREF</span>
                        <strong className="text-[var(--text-primary)]">{route.localPref}</strong>
                      </span>
                      <input
                        type="range"
                        min={50}
                        max={200}
                        step={10}
                        value={route.localPref}
                        onChange={(e) => updateRoute(route.id, 'localPref', Number(e.target.value))}
                        className="w-full accent-[var(--signal-cyan)] cursor-pointer"
                      />
                    </label>

                    <label className="space-y-1">
                      <span className="flex justify-between font-mono-num text-[0.7rem] text-[var(--text-muted)]">
                        <span>AS HOPS</span>
                        <strong className="text-[var(--text-primary)]">{route.asHops}</strong>
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={6}
                        step={1}
                        value={route.asHops}
                        onChange={(e) => updateRoute(route.id, 'asHops', Number(e.target.value))}
                        className="w-full accent-[var(--signal-cyan)] cursor-pointer"
                      />
                    </label>

                    <label className="space-y-1">
                      <span className="flex justify-between font-mono-num text-[0.7rem] text-[var(--text-muted)]">
                        <span>MED</span>
                        <strong className="text-[var(--text-primary)]">{route.med}</strong>
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={50}
                        step={5}
                        value={route.med}
                        onChange={(e) => updateRoute(route.id, 'med', Number(e.target.value))}
                        className="w-full accent-[var(--signal-cyan)] cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
