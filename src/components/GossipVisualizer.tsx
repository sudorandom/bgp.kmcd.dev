import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

type GossipMode = 'announce' | 'traffic' | 'prepend';

export function GossipVisualizer() {
  const [mode, setMode] = useState<GossipMode>('announce');
  const [step, setStep] = useState(2);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % 3);
    }, 1800);
    return () => window.clearInterval(id);
  }, [playing]);

  const handleMode = (next: GossipMode) => {
    setMode(next);
    setPlaying(false);
    setStep(2);
  };

  const hop1Active = step >= 1;
  const hop2Active = step >= 2;
  const isTraffic = mode === 'traffic';
  const isPrepend = mode === 'prepend';

  const leftHopPath = '[200, 100]';
  const rightHopPath = isPrepend ? '[300, 100, 100, 100]' : '[300, 100]';
  const leafLeftPath = '[400, 200, 100]';
  const leafMidPath = '[500, 200, 100]';
  const leafRightMidPath = isPrepend ? '[600, 300, 100x3]' : '[600, 300, 100]';
  const leafRightPath = isPrepend ? '[700, 300, 100x3]' : '[700, 300, 100]';

  return (
    <div className="hud-panel overflow-hidden">
      {/* Control header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-subtle)]">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Gossip diagram mode">
          {(
            [
              { id: 'announce', label: 'Announcement Spread' },
              { id: 'traffic', label: 'Reverse Data Flow' },
              { id: 'prepend', label: 'AS-Path Prepending' },
            ] as const
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMode(item.id)}
                aria-pressed={active}
                className="px-3 py-1.5 rounded-[5px] text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--signal-cyan-soft)' : 'transparent',
                  borderColor: active ? 'var(--signal-cyan-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--signal-cyan)' : 'var(--text-secondary)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="btn btn-ghost"
            aria-label={playing ? 'Pause propagation animation' : 'Play propagation animation'}
          >
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Animate'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 1) % 3);
            }}
            className="btn btn-ghost"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Hop {step}/2</span>
          </button>
        </div>
      </div>

      {/* SVG Topology */}
      <div className="p-4 sm:p-5 bg-[var(--surface-diagram)]">
        <svg
          viewBox="0 0 680 330"
          className="w-full h-auto block"
          role="img"
          aria-label="Interactive diagram of BGP gossip propagation, reverse data flow, and AS-Path prepending"
        >
          <defs>
            <pattern id="gossip-grid" width="34" height="34" patternUnits="userSpaceOnUse">
              <path
                d="M 34 0 L 0 0 0 34"
                fill="none"
                stroke="var(--diag-grid)"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="680" height="330" fill="url(#gossip-grid)" rx="6" />

          {/* Edges: Hop 1 */}
          <line
            x1="340"
            y1="62"
            x2="205"
            y2="152"
            stroke={
              isTraffic
                ? 'var(--signal-live)'
                : hop1Active
                  ? 'var(--signal-cyan)'
                  : 'var(--diag-edge)'
            }
            strokeWidth={hop1Active || isTraffic ? 2.5 : 1.5}
            strokeDasharray={hop1Active || isTraffic ? '7 5' : 'none'}
            className={isTraffic ? 'svg-flow-reverse' : hop1Active ? 'svg-flow' : ''}
          />
          <line
            x1="340"
            y1="62"
            x2="475"
            y2="152"
            stroke={
              isPrepend
                ? 'var(--signal-amber)'
                : isTraffic
                  ? 'var(--diag-edge)'
                  : hop1Active
                    ? 'var(--signal-cyan)'
                    : 'var(--diag-edge)'
            }
            strokeWidth={isPrepend ? 2.2 : hop1Active && !isTraffic ? 2.5 : 1.5}
            strokeDasharray={isPrepend ? '4 5' : hop1Active && !isTraffic ? '7 5' : 'none'}
            className={!isTraffic && hop1Active ? 'svg-flow' : ''}
          />

          {/* Edges: Hop 2 */}
          <line
            x1="205"
            y1="152"
            x2="95"
            y2="256"
            stroke={
              isTraffic
                ? 'var(--signal-live)'
                : hop2Active
                  ? 'var(--signal-cyan)'
                  : 'var(--diag-edge)'
            }
            strokeWidth={hop2Active || isTraffic ? 2.5 : 1.5}
            strokeDasharray={hop2Active || isTraffic ? '7 5' : 'none'}
            className={isTraffic ? 'svg-flow-reverse' : hop2Active ? 'svg-flow' : ''}
          />
          <line
            x1="205"
            y1="152"
            x2="262"
            y2="256"
            stroke={
              isPrepend && hop2Active
                ? 'var(--signal-live)'
                : hop2Active && !isTraffic
                  ? 'var(--signal-cyan)'
                  : 'var(--diag-edge)'
            }
            strokeWidth={hop2Active && !isTraffic ? 2.4 : 1.5}
            strokeDasharray={hop2Active && !isTraffic ? '7 5' : 'none'}
            className={hop2Active && !isTraffic ? 'svg-flow' : ''}
          />
          <line
            x1="475"
            y1="152"
            x2="418"
            y2="256"
            stroke={
              isPrepend
                ? 'var(--diag-edge)'
                : hop2Active && !isTraffic
                  ? 'var(--signal-cyan)'
                  : 'var(--diag-edge)'
            }
            strokeWidth={hop2Active && !isTraffic && !isPrepend ? 2.2 : 1.4}
            strokeDasharray={hop2Active && !isTraffic && !isPrepend ? '7 5' : '3 4'}
            className={hop2Active && !isTraffic && !isPrepend ? 'svg-flow' : ''}
          />
          <line
            x1="475"
            y1="152"
            x2="585"
            y2="256"
            stroke={
              isPrepend
                ? 'var(--signal-amber)'
                : hop2Active && !isTraffic
                  ? 'var(--signal-cyan)'
                  : 'var(--diag-edge)'
            }
            strokeWidth={hop2Active && !isTraffic ? 2.2 : 1.5}
            strokeDasharray={hop2Active && !isTraffic ? '7 5' : 'none'}
            className={hop2Active && !isTraffic ? 'svg-flow' : ''}
          />

          {/* Cross-peer backup link in Prepend mode (curves gently below center, clear of labels) */}
          {isPrepend && (
            <path
              d="M 475 152 Q 368 206 262 256"
              fill="none"
              stroke="var(--signal-amber)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.65"
            />
          )}

          {/* Callout badges placed cleanly outside the triangle, never crossing edges */}
          {isPrepend && (
            <g>
              <rect
                x="472"
                y="68"
                width="168"
                height="24"
                rx="4"
                fill="var(--diag-node-bg)"
                stroke="var(--signal-amber)"
                strokeWidth="1.1"
              />
              <text
                x="556"
                y="84"
                textAnchor="middle"
                fill="var(--signal-amber)"
                fontSize="10.2"
                fontFamily="var(--font-mono)"
                fontWeight="600"
              >
                PREPEND 3x: [100,100,100]
              </text>
            </g>
          )}

          {isTraffic && (
            <g>
              <rect
                x="38"
                y="68"
                width="156"
                height="24"
                rx="4"
                fill="var(--diag-node-bg)"
                stroke="var(--signal-live)"
                strokeWidth="1.1"
              />
              <text
                x="116"
                y="84"
                textAnchor="middle"
                fill="var(--signal-live)"
                fontSize="10.2"
                fontFamily="var(--font-mono)"
                fontWeight="600"
              >
                DATA: 400 -&gt; 200 -&gt; 100
              </text>
            </g>
          )}

          {/* Origin AS 100 */}
          <g>
            <rect
              x="212"
              y="12"
              width="256"
              height="22"
              rx="4"
              fill="var(--diag-node-bg)"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
            <text
              x="340"
              y="27"
              textAnchor="middle"
              fill="var(--signal-cyan)"
              fontSize="10.5"
              fontFamily="var(--font-mono)"
              fontWeight="600"
            >
              Originates 203.0.113.0/24 · [100]
            </text>
            <circle
              cx="340"
              cy="62"
              r="20"
              fill="var(--diag-node-bg)"
              stroke="var(--signal-cyan)"
              strokeWidth="2.2"
            />
            <text
              x="340"
              y="66"
              textAnchor="middle"
              fill="var(--diag-label)"
              fontSize="11.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              AS100
            </text>
          </g>

          {/* Hop 1: AS 200 & AS 300 — path labels sit cleanly to the OUTER left/right, zero edge crossing */}
          {[
            {
              cx: 205,
              cy: 152,
              label: 'AS200',
              path: leftHopPath,
              color: isTraffic ? 'var(--signal-live)' : 'var(--signal-cyan)',
              pillX: 78,
              pillW: 96,
              side: 'left' as const,
            },
            {
              cx: 475,
              cy: 152,
              label: 'AS300',
              path: rightHopPath,
              color: isPrepend ? 'var(--signal-amber)' : 'var(--signal-cyan)',
              pillX: 506,
              pillW: isPrepend ? 156 : 96,
              side: 'right' as const,
            },
          ].map((node) => (
            <g key={node.label}>
              <circle
                cx={node.cx}
                cy={node.cy}
                r="19"
                fill="var(--diag-node-bg)"
                stroke={hop1Active ? node.color : 'var(--diag-node-stroke)'}
                strokeWidth={hop1Active ? 2.2 : 1.5}
              />
              <text
                x={node.cx}
                y={node.cy + 4}
                textAnchor="middle"
                fill="var(--diag-label)"
                fontSize="11"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {node.label}
              </text>
              {hop1Active && (
                <g>
                  <line
                    x1={node.side === 'left' ? node.cx - 19 : node.cx + 19}
                    y1={node.cy}
                    x2={node.side === 'left' ? node.pillX + node.pillW : node.pillX}
                    y2={node.cy}
                    stroke="var(--border-bright)"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={node.pillX}
                    y={node.cy - 11}
                    width={node.pillW}
                    height="22"
                    rx="4"
                    fill="var(--diag-node-bg)"
                    stroke="var(--border)"
                    strokeWidth="1"
                  />
                  <text
                    x={node.pillX + node.pillW / 2}
                    y={node.cy + 3.5}
                    textAnchor="middle"
                    fill={node.color}
                    fontSize="10"
                    fontFamily="var(--font-mono)"
                    fontWeight="600"
                  >
                    {node.path}
                  </text>
                </g>
              )}
            </g>
          ))}

          {/* Hop 2: AS 400, 500, 600, 700 — labels sit cleanly beneath nodes with generous spacing */}
          {[
            {
              cx: 95,
              cy: 256,
              label: 'AS400',
              path: leafLeftPath,
              color: isTraffic ? 'var(--signal-live)' : 'var(--signal-cyan)',
              badge: isTraffic ? 'Packet Sender' : undefined,
            },
            {
              cx: 262,
              cy: 256,
              label: 'AS500',
              path: leafMidPath,
              color: isPrepend ? 'var(--signal-live)' : 'var(--signal-cyan)',
              badge: isPrepend ? 'Picks AS200 (3 hops)' : undefined,
            },
            {
              cx: 418,
              cy: 256,
              label: 'AS600',
              path: leafRightMidPath,
              color: isPrepend ? 'var(--signal-amber)' : 'var(--signal-cyan)',
            },
            {
              cx: 585,
              cy: 256,
              label: 'AS700',
              path: leafRightPath,
              color: isPrepend ? 'var(--signal-amber)' : 'var(--signal-cyan)',
            },
          ].map((node) => (
            <g key={node.label}>
              <circle
                cx={node.cx}
                cy={node.cy}
                r="18"
                fill="var(--diag-node-bg)"
                stroke={hop2Active ? node.color : 'var(--diag-node-stroke)'}
                strokeWidth={hop2Active ? 2.2 : 1.5}
              />
              <text
                x={node.cx}
                y={node.cy + 4}
                textAnchor="middle"
                fill="var(--diag-label)"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {node.label}
              </text>
              {hop2Active && (
                <text
                  x={node.cx}
                  y={node.cy + 34}
                  textAnchor="middle"
                  fill={node.color}
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                >
                  {node.path}
                </text>
              )}
              {hop2Active && node.badge && (
                <text
                  x={node.cx}
                  y={node.cy + 50}
                  textAnchor="middle"
                  fill="var(--diag-sublabel)"
                  fontSize="9.8"
                  fontFamily="var(--font-sans)"
                  fontWeight="600"
                >
                  {node.badge}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* Mode explanation bar */}
      <div className="px-4 py-3 border-t border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text-secondary)]">
        {mode === 'announce' && (
          <p className="m-0">
            <strong className="text-[var(--text-primary)]">Neighbor-by-neighbor spread:</strong>{' '}
            AS100 announces <code className="inline-code">203.0.113.0/24</code> to direct peers. Each
            Autonomous System prepends its own ASN to <code className="inline-code">AS_PATH</code>{' '}
            before passing the route along. Any router that spots its own ASN in the list drops the
            route to prevent routing loops.
          </p>
        )}
        {mode === 'traffic' && (
          <p className="m-0">
            <strong className="text-[var(--text-primary)]">Announcements flow opposite to traffic:</strong>{' '}
            The announcement traveled <code className="inline-code">AS100 -&gt; AS200 -&gt; AS400</code>.
            Packets sent by a user inside AS400 walk that path backward through{' '}
            <code className="inline-code">AS200</code> to reach <code className="inline-code">AS100</code>.
          </p>
        )}
        {mode === 'prepend' && (
          <p className="m-0">
            <strong className="text-[var(--text-primary)]">Steering inbound traffic:</strong>{' '}
            AS100 repeats its own number three times toward AS300. Dual-homed AS500 compares a 3-hop
            path via AS200 against a 5-hop path via AS300 and sends traffic through AS200 instead.
          </p>
        )}
      </div>
    </div>
  );
}
