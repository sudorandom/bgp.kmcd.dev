import { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { ShapeGlyph } from './ShapeGlyph';
import type { PulseShape } from '../data/guideData';

interface SecurityScenario {
  id: 'hijack' | 'rpki' | 'leak' | 'rtbh' | 'flowspec';
  title: string;
  tag: string;
  shape: PulseShape;
  accent: string;
  actionLabel: string;
  beforeText: string;
  afterText: string;
  verdictBefore: string;
  verdictAfter: string;
}

const SECURITY_SCENARIOS: SecurityScenario[] = [
  {
    id: 'hijack',
    title: 'Route Hijack',
    tag: 'HIJACK',
    shape: 2,
    accent: 'var(--signal-red)',
    actionLabel: 'Announce Rogue /24',
    beforeText:
      'Legitimate Origin AS13335 announces 203.0.112.0/23. Traffic from the User ISP flows safely to the real destination.',
    afterText:
      'Rogue AS666 announces a more specific 203.0.113.0/24 covering half the block. Longest Prefix Match overrides AS Path length and pulls global traffic to the attacker.',
    verdictBefore: 'ROUTING TO AS13335 (203.0.112.0/23)',
    verdictAfter: 'TRAFFIC HIJACKED BY AS666 (203.0.113.0/24)',
  },
  {
    id: 'rpki',
    title: 'RPKI ROV Filtering',
    tag: 'RPKI VALID',
    shape: 0,
    accent: 'var(--signal-live)',
    actionLabel: 'Validate with ROA',
    beforeText:
      'Rogue AS666 announces 203.0.113.0/24, while AS13335 has published a signed Route Origin Authorization (ROA) stating only AS13335 may originate 203.0.112.0/23.',
    afterText:
      'The transit router checks its local RPKI validator cache, flags AS666 as RPKI Invalid, and drops the rogue update at ingress. Traffic stays on AS13335.',
    verdictBefore: 'AWAITING ROA CHECK',
    verdictAfter: 'INVALID ROUTE DROPPED · TRAFFIC PROTECTED',
  },
  {
    id: 'leak',
    title: 'Route Leak',
    tag: 'ROUTE LEAK',
    shape: 1,
    accent: 'var(--signal-red)',
    actionLabel: 'Trigger Export Error',
    beforeText:
      'Small Customer AS65050 buys transit from both Tier-1 A and Tier-1 B. Under valley-free rules, it must only announce its own prefixes upward.',
    afterText:
      'A missing export filter causes AS65050 to re-advertise Tier-1 B routes into Tier-1 A. Tier-1 A prefers customer routes over peers, flooding AS65050 links and causing an outage.',
    verdictBefore: 'VALLEY-FREE POLICY INTACT',
    verdictAfter: 'TRANSIT LEAKED THROUGH CUSTOMER · LINK SATURATED',
  },
  {
    id: 'rtbh',
    title: 'BGP RTBH',
    tag: 'DDOS MITIG.',
    shape: 3,
    accent: 'var(--signal-purple)',
    actionLabel: 'Send 65535:666',
    beforeText:
      'A volumetric DDoS flood targets 203.0.113.42, saturating the victim ISP access link and hurting unrelated customers on the same circuit.',
    afterText:
      'The victim announces 203.0.113.42/32 tagged with well-known BLACKHOLE community 65535:666. Upstream providers drop attack packets at their edge before they reach the victim link.',
    verdictBefore: 'VICTIM LINK SATURATED BY FLOOD',
    verdictAfter: 'TARGET /32 BLACKHOLED AT UPSTREAM EDGE',
  },
  {
    id: 'flowspec',
    title: 'BGP FlowSpec',
    tag: 'DDOS MITIG.',
    shape: 3,
    accent: 'var(--signal-purple)',
    actionLabel: 'Push Filter Rule',
    beforeText:
      'UDP port 123 amplification packets hammer 203.0.113.42 while legitimate HTTPS (TCP 443) customers still need to reach the same server.',
    afterText:
      'A BGP FlowSpec rule (RFC 8955) propagates a surgical L3/L4 filter: drop UDP/123 at upstream routers while letting clean TCP/443 traffic pass untouched.',
    verdictBefore: 'MIXED ATTACK + CLEAN TRAFFIC',
    verdictAfter: 'UDP/123 DROPPED · TCP/443 DELIVERED',
  },
];

export function SecuritySimulator() {
  const [selectedId, setSelectedId] = useState<SecurityScenario['id']>('hijack');
  const [active, setActive] = useState(false);

  const scenario = SECURITY_SCENARIOS.find((s) => s.id === selectedId) ?? SECURITY_SCENARIOS[0];

  const handleSelect = (id: SecurityScenario['id']) => {
    setSelectedId(id);
    setActive(false);
  };

  return (
    <div className="hud-panel overflow-hidden">
      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 px-3 py-3 border-b border-[var(--border)] bg-[var(--surface-subtle)]">
        {SECURITY_SCENARIOS.map((item) => {
          const isSelected = item.id === scenario.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-pressed={isSelected}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[5px] text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: isSelected ? 'var(--surface)' : 'transparent',
                borderColor: isSelected ? item.accent : 'var(--border-subtle)',
                color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              <ShapeGlyph shape={item.shape} color={item.accent} size={14} />
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 bg-[var(--surface-diagram)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <h4 className="m-0 font-display font-bold uppercase tracking-[0.04em] text-xl text-[var(--text-primary)]">
              {scenario.title}
            </h4>
            <p className="m-0 text-sm text-[var(--text-secondary)] leading-relaxed">
              {active ? scenario.afterText : scenario.beforeText}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActive(false)}
              disabled={!active}
              className="btn btn-ghost"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setActive(true)}
              disabled={active}
              className="btn btn-primary"
            >
              <Play size={14} aria-hidden="true" />
              <span>{scenario.actionLabel}</span>
            </button>
          </div>
        </div>

        {/* SVG Scene */}
        <SecuritySvg id={scenario.id} active={active} />

        {/* Status strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] font-mono-num text-xs">
          <span className="text-[var(--text-muted)] uppercase">Simulation State</span>
          <span
            className="font-semibold uppercase tracking-[0.04em]"
            style={{ color: active ? scenario.accent : 'var(--signal-cyan)' }}
          >
            {active ? scenario.verdictAfter : scenario.verdictBefore}
          </span>
        </div>
      </div>
    </div>
  );
}

function NodeBox({
  x,
  y,
  title,
  sub,
  stroke,
}: {
  x: number;
  y: number;
  title: string;
  sub: string;
  stroke: string;
}) {
  return (
    <g>
      <rect
        x={x - 56}
        y={y - 22}
        width="112"
        height="44"
        rx="6"
        fill="var(--diag-node-bg)"
        stroke={stroke}
        strokeWidth="1.8"
      />
      <text
        x={x}
        y={y - 3}
        textAnchor="middle"
        fill="var(--diag-label)"
        fontSize="11"
        fontFamily="var(--font-mono)"
        fontWeight="700"
      >
        {title}
      </text>
      <text
        x={x}
        y={y + 13}
        textAnchor="middle"
        fill="var(--diag-sublabel)"
        fontSize="9"
        fontFamily="var(--font-sans)"
        fontWeight="600"
      >
        {sub}
      </text>
    </g>
  );
}

function SecuritySvg({ id, active }: { id: SecurityScenario['id']; active: boolean }) {
  if (id === 'leak') {
    return (
      <svg viewBox="0 0 600 264" className="w-full h-auto block" role="img" aria-label="BGP valley-free route leak diagram">
        {/* Normal Tier-1 peering */}
        <line
          x1="156"
          y1="66"
          x2="444"
          y2="66"
          stroke={active ? 'var(--diag-edge)' : 'var(--signal-live)'}
          strokeWidth={active ? 1.6 : 2.8}
          strokeDasharray={active ? '4 4' : '8 5'}
          className={active ? '' : 'svg-flow'}
        />
        {/* Customer links */}
        <line
          x1="120"
          y1="88"
          x2="262"
          y2="176"
          stroke={active ? 'var(--signal-red)' : 'var(--diag-edge)'}
          strokeWidth={active ? 3 : 1.6}
          strokeDasharray={active ? '8 5' : '4 4'}
          className={active ? 'svg-flow' : ''}
        />
        <line
          x1="338"
          y1="176"
          x2="480"
          y2="88"
          stroke={active ? 'var(--signal-red)' : 'var(--diag-edge)'}
          strokeWidth={active ? 3 : 1.6}
          strokeDasharray={active ? '8 5' : '4 4'}
          className={active ? 'svg-flow' : ''}
        />

        {/* Top status pill cleanly above peering line */}
        <rect
          x="194"
          y="22"
          width="212"
          height="22"
          rx="4"
          fill="var(--diag-node-bg)"
          stroke={active ? 'var(--border)' : 'var(--signal-live-border)'}
          strokeWidth="1"
        />
        <text
          x="300"
          y="37"
          textAnchor="middle"
          fill={active ? 'var(--diag-sublabel)' : 'var(--signal-live)'}
          fontSize="9.6"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {active ? 'DIRECT PEERING BYPASSED' : 'NORMAL PEERING (VALLEY-FREE)'}
        </text>

        {/* Leak alert pill sits cleanly below AS65050, completely clear of diagonal links */}
        {active && (
          <g>
            <rect
              x="148"
              y="230"
              width="304"
              height="22"
              rx="4"
              fill="var(--diag-node-bg)"
              stroke="var(--signal-red)"
              strokeWidth="1.1"
            />
            <text
              x="300"
              y="245"
              textAnchor="middle"
              fill="var(--signal-red)"
              fontSize="9.6"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              LEAKED TRANSIT FLOODS CUSTOMER LINK
            </text>
          </g>
        )}

        <NodeBox x={100} y={66} title="TIER-1 A" sub="AS3356 (Transit)" stroke="var(--signal-cyan)" />
        <NodeBox x={500} y={66} title="TIER-1 B" sub="AS2914 (Transit)" stroke="var(--signal-cyan)" />
        <NodeBox
          x={300}
          y={194}
          title="AS65050"
          sub={active ? 'Leaking Customer' : 'Stub Customer'}
          stroke={active ? 'var(--signal-red)' : 'var(--diag-node-stroke)'}
        />
      </svg>
    );
  }

  if (id === 'rtbh' || id === 'flowspec') {
    const isFlowspec = id === 'flowspec';
    return (
      <svg viewBox="0 0 600 250" className="w-full h-auto block" role="img" aria-label={`BGP ${id} DDoS mitigation diagram`}>
        <line
          x1="156"
          y1="72"
          x2="244"
          y2="118"
          stroke="var(--signal-red)"
          strokeWidth="2.8"
          strokeDasharray="7 4"
          className="svg-flow"
        />
        <line
          x1="156"
          y1="184"
          x2="244"
          y2="138"
          stroke="var(--signal-live)"
          strokeWidth="2.4"
          strokeDasharray="7 4"
          className="svg-flow"
        />
        <line
          x1="356"
          y1="128"
          x2="444"
          y2="128"
          stroke={
            !active
              ? 'var(--signal-red)'
              : isFlowspec
                ? 'var(--signal-live)'
                : 'var(--diag-edge)'
          }
          strokeWidth={!active ? 3.5 : isFlowspec ? 2.6 : 1.6}
          strokeDasharray={!active || isFlowspec ? '7 4' : '3 5'}
          className={!active || isFlowspec ? 'svg-flow' : ''}
        />

        {active && (
          <g>
            <line
              x1="300"
              y1="48"
              x2="300"
              y2="106"
              stroke="var(--signal-purple)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <rect
              x="220"
              y="22"
              width="160"
              height="26"
              rx="4"
              fill="var(--diag-node-bg)"
              stroke="var(--signal-purple)"
              strokeWidth="1.2"
            />
            <text
              x="300"
              y="39"
              textAnchor="middle"
              fill="var(--signal-purple)"
              fontSize="10"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              {isFlowspec ? 'DROP UDP/123 ONLY' : 'BLACKHOLE 65535:666'}
            </text>
          </g>
        )}

        <NodeBox x={100} y={72} title="BOTNET" sub="UDP/123 Flood" stroke="var(--signal-red)" />
        <NodeBox x={100} y={184} title="CLIENTS" sub="Clean TCP/443" stroke="var(--signal-live)" />
        <NodeBox
          x={300}
          y={128}
          title="UPSTREAM"
          sub={active ? (isFlowspec ? 'FlowSpec Filtering' : 'Null0 Edge Drop') : 'Forwarding All'}
          stroke={active ? 'var(--signal-purple)' : 'var(--signal-cyan)'}
        />
        <NodeBox
          x={500}
          y={128}
          title="TARGET /32"
          sub={active ? (isFlowspec ? 'Online & Clean' : 'Offline, Link Saved') : 'Overloaded'}
          stroke={active ? (isFlowspec ? 'var(--signal-live)' : 'var(--signal-amber)') : 'var(--signal-red)'}
        />
      </svg>
    );
  }

  // Hijack & RPKI ROV
  const isRpki = id === 'rpki';
  const hijacked = !isRpki && active;
  const blocked = isRpki && active;

  return (
    <svg viewBox="0 0 600 264" className="w-full h-auto block" role="img" aria-label="BGP route hijack and RPKI filtering diagram">
      <line
        x1="136"
        y1="126"
        x2="234"
        y2="126"
        stroke={hijacked ? 'var(--signal-red)' : 'var(--signal-live)'}
        strokeWidth="2.8"
        strokeDasharray="8 5"
        className="svg-flow"
      />
      <line
        x1="346"
        y1="114"
        x2="444"
        y2="66"
        stroke={hijacked ? 'var(--diag-edge)' : 'var(--signal-live)'}
        strokeWidth={hijacked ? 1.6 : 2.8}
        strokeDasharray={hijacked ? '4 4' : '8 5'}
        className={hijacked ? '' : 'svg-flow'}
      />
      <line
        x1="346"
        y1="138"
        x2="444"
        y2="186"
        stroke={hijacked ? 'var(--signal-red)' : blocked ? 'var(--signal-amber)' : 'var(--diag-edge)'}
        strokeWidth={hijacked ? 3 : 1.6}
        strokeDasharray={hijacked ? '8 5' : '4 4'}
        className={hijacked ? 'svg-flow' : ''}
      />

      {/* Callout pills sit cleanly below the bottom diagonal, never obscuring the connection */}
      {blocked && (
        <g>
          <rect
            x="294"
            y="222"
            width="136"
            height="24"
            rx="4"
            fill="var(--diag-node-bg)"
            stroke="var(--signal-live)"
            strokeWidth="1.2"
          />
          <text
            x="362"
            y="238"
            textAnchor="middle"
            fill="var(--signal-live)"
            fontSize="9.8"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            ROA: INVALID DROPPED
          </text>
        </g>
      )}

      {hijacked && (
        <g>
          <rect
            x="294"
            y="222"
            width="136"
            height="24"
            rx="4"
            fill="var(--diag-node-bg)"
            stroke="var(--signal-red)"
            strokeWidth="1.2"
          />
          <text
            x="362"
            y="238"
            textAnchor="middle"
            fill="var(--signal-red)"
            fontSize="9.8"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            /24 BEATS /23 (LPM)
          </text>
        </g>
      )}

      <NodeBox x={80} y={126} title="USER ISP" sub="AS64500" stroke="var(--signal-cyan)" />
      <NodeBox
        x={290}
        y={126}
        title="TRANSIT"
        sub={isRpki ? (blocked ? 'ROV Enabled' : 'Checking ROA...') : 'No RPKI Filter'}
        stroke={blocked ? 'var(--signal-live)' : hijacked ? 'var(--signal-red)' : 'var(--signal-cyan)'}
      />
      <NodeBox
        x={500}
        y={66}
        title="AS13335"
        sub="Valid: /23"
        stroke="var(--signal-live)"
      />
      <NodeBox
        x={500}
        y={186}
        title="AS666"
        sub={active ? 'Rogue: /24' : 'Dormant Attacker'}
        stroke={active ? 'var(--signal-red)' : 'var(--diag-node-stroke)'}
      />
    </svg>
  );
}
