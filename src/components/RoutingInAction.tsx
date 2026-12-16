import { useState } from 'react';
import { ChevronLeft, ChevronRight, Play, RotateCcw } from 'lucide-react';

interface ActionScenario {
  id: string;
  title: string;
  subtitle: string;
  actionLabel: string;
  beforeSummary: string;
  afterSummary: string;
  ribBefore: string[];
  ribAfter: string[];
}

const SCENARIOS: ActionScenario[] = [
  {
    id: 'announcing',
    title: 'Announcing',
    subtitle: 'Propagating prefix reachability',
    actionLabel: 'Announce Prefix',
    beforeSummary: 'Origin AS64512 holds 203.0.113.0/24, but upstream routers have not learned the route yet.',
    afterSummary: 'AS64512 broadcasts UPDATE to both neighbors, which append their ASNs and propagate the route up to the User ISP.',
    ribBefore: ['User ISP: no route to 203.0.113.0/24'],
    ribAfter: [
      'User ISP: 203.0.113.0/24 via AS200 [200, 64512]',
      'User ISP: 203.0.113.0/24 via AS300 [300, 64512]',
    ],
  },
  {
    id: 'routing',
    title: 'Shortest Path',
    subtitle: 'AS hop count tie-breaking',
    actionLabel: 'Route Traffic',
    beforeSummary: 'Two valid paths exist: a direct 2-hop link through AS200 and a longer 3-hop detour through AS300 and AS400.',
    afterSummary: 'With equal Local Preference, BGP installs the 2-hop path via AS200 into the forwarding table and ignores the longer route.',
    ribBefore: [
      'Candidate A: [200, 64512] (2 hops)',
      'Candidate B: [300, 400, 64512] (3 hops)',
    ],
    ribAfter: [
      'ACTIVE -> [200, 64512] (2 hops, shortest AS_PATH)',
      'BACKUP -> [300, 400, 64512]',
    ],
  },
  {
    id: 'withdrawals',
    title: 'Withdrawals & Failover',
    subtitle: 'Recovering from a cut link',
    actionLabel: 'Cut Primary Link',
    beforeSummary: 'Traffic flows cleanly across the primary path through AS200 while AS300 stands by as a backup route.',
    afterSummary: 'Fiber cut drops AS200. A BGP WITHDRAW sweeps upward, flushing the dead entry and shifting traffic onto backup AS300.',
    ribBefore: ['ACTIVE -> [200, 64512] via Primary Link'],
    ribAfter: [
      'WITHDRAWN: [200, 64512] (link down)',
      'ACTIVE -> [300, 64512] (reconverged)',
    ],
  },
  {
    id: 'asymmetry',
    title: 'Asymmetric Routing',
    subtitle: 'Different outbound and return paths',
    actionLabel: 'Send Request & Reply',
    beforeSummary: 'Each Autonomous System independently picks its cheapest outbound exit. Paths rarely match in both directions.',
    afterSummary: 'Requests leave via AS200 (cyan), while replies return through AS300 (purple) because Origin AS64512 sets higher Local Preference on AS300.',
    ribBefore: ['Policy is local to each AS; symmetry is not guaranteed.'],
    ribAfter: [
      'Outbound (User -> Origin): via AS200',
      'Return   (Origin -> User): via AS300',
    ],
  },
  {
    id: 'multipath',
    title: 'ECMP Multipath',
    subtitle: 'Parallel load balancing',
    actionLabel: 'Enable BGP Multipath',
    beforeSummary: 'By default BGP installs only one best route even when two paths tie on Local Preference, AS Path, Origin, and MED.',
    afterSummary: 'With BGP Multipath enabled, the router hashes flows across both equal-cost paths simultaneously, doubling usable capacity.',
    ribBefore: ['Single best path installed (AS200 only).'],
    ribAfter: [
      'ECMP Flow Hash A -> via AS200 [200, 64512]',
      'ECMP Flow Hash B -> via AS300 [300, 64512]',
    ],
  },
  {
    id: 'anycast',
    title: 'Anycast Failover',
    subtitle: 'One IP prefix, multiple cities',
    actionLabel: 'Fail Frankfurt PoP',
    beforeSummary: 'Both Frankfurt and Tokyo announce the exact same IP prefix (1.1.1.0/24). European users reach Frankfurt in 1 hop.',
    afterSummary: 'Frankfurt goes offline and withdraws 1.1.1.0/24. BGP automatically routes the user to Tokyo without changing a single DNS record.',
    ribBefore: ['ACTIVE -> 1.1.1.0/24 via Frankfurt PoP (1 hop)'],
    ribAfter: [
      'WITHDRAWN: Frankfurt PoP (offline)',
      'ACTIVE -> 1.1.1.0/24 via Tokyo PoP (2 hops)',
    ],
  },
];

export function RoutingInAction() {
  const [index, setIndex] = useState(0);
  const [triggered, setTriggered] = useState(false);

  const scenario = SCENARIOS[index];

  const selectScenario = (nextIdx: number) => {
    setIndex(nextIdx);
    setTriggered(false);
  };

  return (
    <div className="hud-panel overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Scenario Picker Rail */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-[var(--surface-subtle)] p-3 flex lg:flex-col gap-1.5 overflow-x-auto">
          {SCENARIOS.map((sc, i) => {
            const active = i === index;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => selectScenario(i)}
                aria-pressed={active}
                className="text-left px-3.5 py-2.5 rounded-[6px] border transition-colors shrink-0 lg:shrink cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--surface)' : 'transparent',
                  borderColor: active ? 'var(--signal-cyan-border)' : 'transparent',
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono-num text-[0.7rem] font-bold"
                    style={{ color: active ? 'var(--signal-cyan)' : 'var(--text-muted)' }}
                  >
                    0{i + 1}
                  </span>
                  <span className="font-display font-bold uppercase tracking-[0.04em] text-[1.02rem] text-[var(--text-primary)]">
                    {sc.title}
                  </span>
                </div>
                <div className="hidden lg:block text-xs text-[var(--text-muted)] mt-0.5 pl-6">
                  {sc.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Simulation Stage */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-[var(--surface)]">
          <div className="px-5 pt-4 pb-3 border-b border-[var(--border-subtle)] flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-xl">
              <h3 className="m-0 font-display font-bold uppercase tracking-[0.04em] text-xl text-[var(--text-primary)]">
                {scenario.title}
              </h3>
              <p className="m-0 text-sm text-[var(--text-secondary)] leading-snug">
                {triggered ? scenario.afterSummary : scenario.beforeSummary}
              </p>
            </div>
            <span
              className="font-mono-num text-[0.7rem] font-bold uppercase px-2 py-1 rounded-[4px] border shrink-0"
              style={{
                color: triggered ? 'var(--signal-live)' : 'var(--text-muted)',
                borderColor: triggered ? 'var(--signal-live-border)' : 'var(--border)',
                backgroundColor: triggered ? 'var(--signal-live-soft)' : 'var(--surface-subtle)',
              }}
            >
              {triggered ? 'CONVERGED' : 'READY'}
            </span>
          </div>

          {/* Diagram Canvas */}
          <div className="p-4 sm:p-5 bg-[var(--surface-diagram)]">
            <ScenarioSvg id={scenario.id} triggered={triggered} />

            {/* Live RIB Readout */}
            <div className="mt-3 p-3 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface)] font-mono-num text-xs space-y-1">
              <div className="text-[0.68rem] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Router Forwarding State (RIB)
              </div>
              {(triggered ? scenario.ribAfter : scenario.ribBefore).map((line) => (
                <div key={line} className="text-[var(--text-primary)]">
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="px-5 py-3.5 border-t border-[var(--border)] bg-[var(--surface)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectScenario(Math.max(0, index - 1))}
                disabled={index === 0}
                className="btn btn-ghost"
                aria-label="Previous scenario"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => selectScenario(Math.min(SCENARIOS.length - 1, index + 1))}
                disabled={index === SCENARIOS.length - 1}
                className="btn btn-ghost"
                aria-label="Next scenario"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTriggered(false)}
                disabled={!triggered}
                className="btn btn-ghost"
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setTriggered(true)}
                disabled={triggered}
                className="btn btn-primary"
              >
                <Play size={14} aria-hidden="true" />
                <span>{scenario.actionLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DiagramNode({
  x,
  y,
  label,
  sub,
  stroke = 'var(--diag-node-stroke)',
  offline = false,
  width = 116,
}: {
  x: number;
  y: number;
  label: string;
  sub?: string;
  stroke?: string;
  offline?: boolean;
  width?: number;
}) {
  return (
    <g opacity={offline ? 0.52 : 1}>
      <rect
        x={x - width / 2}
        y={y - 22}
        width={width}
        height="44"
        rx="6"
        fill="var(--diag-node-bg)"
        stroke={offline ? 'var(--signal-red)' : stroke}
        strokeWidth="1.8"
        strokeDasharray={offline ? '4 3' : 'none'}
      />
      <text
        x={x}
        y={sub ? y - 3 : y + 4}
        textAnchor="middle"
        fill="var(--diag-label)"
        fontSize="11"
        fontFamily="var(--font-mono)"
        fontWeight="700"
      >
        {label}
      </text>
      {sub && (
        <text
          x={x}
          y={y + 13}
          textAnchor="middle"
          fill={offline ? 'var(--signal-red)' : 'var(--diag-sublabel)'}
          fontSize="9.2"
          fontFamily="var(--font-sans)"
          fontWeight="600"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

function ScenarioSvg({ id, triggered }: { id: string; triggered: boolean }) {
  if (id === 'anycast') {
    return (
      <svg viewBox="0 0 600 264" className="w-full h-auto block" role="img" aria-label="Anycast routing failover diagram">
        <line
          x1="124"
          y1="132"
          x2="188"
          y2="132"
          stroke="var(--signal-cyan)"
          strokeWidth="2.5"
          strokeDasharray="7 5"
          className="svg-flow"
        />
        <line
          x1="304"
          y1="120"
          x2="452"
          y2="70"
          stroke={triggered ? 'var(--signal-red)' : 'var(--signal-live)'}
          strokeWidth={triggered ? 1.8 : 2.8}
          strokeDasharray={triggered ? '4 4' : '8 5'}
          className={triggered ? '' : 'svg-flow'}
          opacity={triggered ? 0.6 : 1}
        />
        <line
          x1="304"
          y1="144"
          x2="452"
          y2="194"
          stroke={triggered ? 'var(--signal-live)' : 'var(--diag-edge)'}
          strokeWidth={triggered ? 2.8 : 1.6}
          strokeDasharray={triggered ? '8 5' : '4 4'}
          className={triggered ? 'svg-flow' : ''}
        />

        {triggered && (
          <g>
            <rect
              x="312"
              y="26"
              width="92"
              height="22"
              rx="4"
              fill="var(--diag-node-bg)"
              stroke="var(--signal-red)"
              strokeWidth="1.1"
            />
            <text
              x="358"
              y="41"
              textAnchor="middle"
              fill="var(--signal-red)"
              fontSize="9.8"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              WITHDRAWN
            </text>
          </g>
        )}

        <DiagramNode x={66} y={132} label="EU USER" sub="Client" stroke="var(--signal-cyan)" />
        <DiagramNode x={246} y={132} label="ISP EDGE" sub="AS64500" stroke="var(--signal-cyan)" />
        <DiagramNode
          x={520}
          y={70}
          width={136}
          label="1.1.1.0/24"
          sub={triggered ? 'Frankfurt (OFFLINE)' : 'Frankfurt PoP (1 hop)'}
          stroke="var(--signal-live)"
          offline={triggered}
        />
        <DiagramNode
          x={520}
          y={194}
          width={136}
          label="1.1.1.0/24"
          sub={triggered ? 'Tokyo PoP (ACTIVE)' : 'Tokyo PoP (2 hops)'}
          stroke={triggered ? 'var(--signal-live)' : 'var(--diag-node-stroke)'}
        />
      </svg>
    );
  }

  if (id === 'routing') {
    return (
      <svg viewBox="0 0 600 264" className="w-full h-auto block" role="img" aria-label="BGP shortest path selection diagram">
        <path
          d="M 124 132 L 300 66 L 476 132"
          fill="none"
          stroke={triggered ? 'var(--signal-live)' : 'var(--diag-edge)'}
          strokeWidth={triggered ? 3 : 1.6}
          strokeDasharray={triggered ? '8 5' : '4 4'}
          className={triggered ? 'svg-flow' : ''}
        />
        <path
          d="M 124 132 L 222 198 L 378 198 L 476 132"
          fill="none"
          stroke="var(--diag-edge)"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          opacity={triggered ? 0.45 : 0.85}
        />

        <DiagramNode x={66} y={132} label="USER ISP" sub="AS64500" stroke="var(--signal-cyan)" />
        <DiagramNode
          x={300}
          y={66}
          label="AS200"
          sub="2-hop path"
          stroke={triggered ? 'var(--signal-live)' : 'var(--diag-node-stroke)'}
        />
        <DiagramNode x={222} y={198} label="AS300" sub="3-hop path" />
        <DiagramNode x={378} y={198} label="AS400" sub="Transit" />
        <DiagramNode x={534} y={132} label="AS64512" sub="203.0.113/24" stroke="var(--signal-live)" />
      </svg>
    );
  }

  // Diamond topology for Announcing, Withdrawals, Asymmetry, Multipath
  const topActive =
    (id === 'announcing' && triggered) ||
    (id === 'withdrawals' && !triggered) ||
    (id === 'asymmetry' && triggered) ||
    (id === 'multipath' && triggered);

  const bottomActive =
    (id === 'announcing' && triggered) ||
    (id === 'withdrawals' && triggered) ||
    (id === 'asymmetry' && triggered) ||
    (id === 'multipath' && triggered);

  const topColor =
    id === 'withdrawals' && triggered
      ? 'var(--signal-red)'
      : id === 'announcing'
        ? 'var(--signal-cyan)'
        : id === 'asymmetry'
          ? 'var(--signal-cyan)'
          : 'var(--signal-live)';

  const bottomColor =
    id === 'asymmetry'
      ? 'var(--signal-purple)'
      : id === 'announcing'
        ? 'var(--signal-cyan)'
        : 'var(--signal-live)';

  return (
    <svg viewBox="0 0 600 276" className="w-full h-auto block" role="img" aria-label={`BGP ${id} simulation diagram`}>
      {/* Top path: User <-> AS200 <-> Origin */}
      <path
        d="M 124 138 L 300 74 L 476 138"
        fill="none"
        stroke={
          id === 'withdrawals' && triggered
            ? 'var(--signal-red)'
            : topActive
              ? topColor
              : 'var(--diag-edge)'
        }
        strokeWidth={topActive ? 2.8 : 1.6}
        strokeDasharray={
          id === 'withdrawals' && triggered ? '4 5' : topActive ? '8 5' : '4 4'
        }
        opacity={id === 'withdrawals' && triggered ? 0.55 : 1}
        className={
          topActive
            ? id === 'announcing'
              ? 'svg-flow-reverse'
              : 'svg-flow'
            : ''
        }
      />

      {/* Bottom path: User <-> AS300 <-> Origin */}
      <path
        d="M 124 138 L 300 202 L 476 138"
        fill="none"
        stroke={bottomActive ? bottomColor : 'var(--diag-edge)'}
        strokeWidth={bottomActive ? 2.8 : 1.6}
        strokeDasharray={bottomActive ? '8 5' : '4 4'}
        className={
          bottomActive
            ? id === 'announcing' || id === 'asymmetry'
              ? 'svg-flow-reverse'
              : 'svg-flow'
            : ''
        }
      />

      {/* Contextual link badges placed clear of every edge */}
      {id === 'withdrawals' && triggered && (
        <g>
          <rect
            x="398"
            y="40"
            width="142"
            height="22"
            rx="4"
            fill="var(--diag-node-bg)"
            stroke="var(--signal-red)"
            strokeWidth="1.1"
          />
          <text
            x="469"
            y="55"
            textAnchor="middle"
            fill="var(--signal-red)"
            fontSize="9.8"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            LINK CUT / WITHDRAW
          </text>
        </g>
      )}
      {id === 'asymmetry' && triggered && (
        <>
          <g>
            <rect
              x="182"
              y="12"
              width="236"
              height="22"
              rx="4"
              fill="var(--diag-node-bg)"
              stroke="var(--signal-cyan-border)"
              strokeWidth="1"
            />
            <text
              x="300"
              y="27"
              textAnchor="middle"
              fill="var(--signal-cyan)"
              fontSize="9.8"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              REQUEST: USER -&gt; AS200 -&gt; ORIGIN
            </text>
          </g>
          <g>
            <rect
              x="188"
              y="242"
              width="224"
              height="22"
              rx="4"
              fill="var(--diag-node-bg)"
              stroke="var(--signal-purple-border)"
              strokeWidth="1"
            />
            <text
              x="300"
              y="257"
              textAnchor="middle"
              fill="var(--signal-purple)"
              fontSize="9.8"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              REPLY: ORIGIN -&gt; AS300 -&gt; USER
            </text>
          </g>
        </>
      )}
      {id === 'multipath' && triggered && (
        <g>
          <rect
            x="212"
            y="126"
            width="176"
            height="24"
            rx="4"
            fill="var(--diag-node-bg)"
            stroke="var(--signal-live-border)"
            strokeWidth="1"
          />
          <text
            x="300"
            y="142"
            textAnchor="middle"
            fill="var(--signal-live)"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            50% / 50% ECMP LOAD SPLIT
          </text>
        </g>
      )}

      <DiagramNode x={66} y={138} label="USER ISP" sub="AS64500" stroke="var(--signal-cyan)" />
      <DiagramNode
        x={300}
        y={74}
        label="AS200"
        sub={id === 'withdrawals' && triggered ? 'Session Down' : 'Peer A'}
        stroke={topActive ? topColor : 'var(--diag-node-stroke)'}
        offline={id === 'withdrawals' && triggered}
      />
      <DiagramNode
        x={300}
        y={202}
        label="AS300"
        sub={id === 'withdrawals' && triggered ? 'Backup Active' : 'Peer B'}
        stroke={bottomActive ? bottomColor : 'var(--diag-node-stroke)'}
      />
      <DiagramNode
        x={534}
        y={138}
        label="AS64512"
        sub="203.0.113/24"
        stroke="var(--signal-live)"
      />
    </svg>
  );
}
