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
  const leafMidPath = isPrepend ? '[500, 200, 100]' : '[500, 200, 100]';
  const leafRightPath = isPrepend ? '[600, 300, 100, 100, 100]' : '[600, 300, 100]';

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
          viewBox="0 0 640 310"
          className="w-full h-auto block"
          role="img"
          aria-label="Interactive diagram of BGP gossip propagation, reverse data flow, and AS-Path prepending"
        >
          {/* Subtle coordinate grid */}
          <defs>
            <pattern id="gossip-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="var(--diag-grid)"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="640" height="310" fill="url(#gossip-grid)" rx="6" />

          {/* Edges: Hop 1 */}
          <line
            x1="320"
            y1="56"
            x2="180"
            y2="146"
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
            x1="320"
            y1="56"
            x2="460"
            y2="146"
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
            x1="180"
            y1="146"
            x2="95"
            y2="246"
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
            x1="180"
            y1="146"
            x2="265"
            y2="246"
            stroke={
              isPrepend && hop2Active
                ? 'var(--signal-live)'
                : hop2Active && !isTraffic
                  ? 'var(--signal-cyan)'
                  : 'var(--diag-edge)'
            }
            strokeWidth={hop2Active && !isTraffic ? 2.3 : 1.5}
            strokeDasharray={hop2Active && !isTraffic ? '7 5' : 'none'}
            className={hop2Active && !isTraffic ? 'svg-flow' : ''}
          />
          <line
            x1="460"
            y1="146"
            x2="375"
            y2="246"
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
            x1="460"
            y1="146"
            x2="545"
            y2="246"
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

          {/* Cross-peer link between AS 500 and AS 300 in Prepend mode to show route choice */}
          {isPrepend && (
            <line
              x1="460"
              y1="146"
              x2="265"
              y2="246"
              stroke="var(--signal-amber)"
              strokeWidth="1.5"
              strokeDasharray="3 4"
              opacity="0.6"
            />
          )}

          {/* Edge annotations */}
          {isPrepend && (
            <g>
              <rect
                x="398"
                y="76"
                width="142"
                height="22"
                rx="4"
                fill="var(--diag-node-bg)"
                stroke="var(--signal-amber)"
                strokeWidth="1"
              />
              <text
                x="469"
                y="91"
                textAnchor="middle"
                fill="var(--signal-amber)"
                fontSize="10.5"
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
                x="116"
                y="74"
                width="136"
                height="22"
                rx="4"
                fill="var(--diag-node-bg)"
                stroke="var(--signal-live)"
                strokeWidth="1"
              />
              <text
                x="184"
                y="89"
                textAnchor="middle"
                fill="var(--signal-live)"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight="600"
              >
                DATA: 400 -&gt; 200 -&gt; 100
              </text>
            </g>
          )}

          {/* Origin AS 100 */}
          <g>
            <circle
              cx="320"
              cy="56"
              r="20"
              fill="var(--signal-cyan-soft)"
              stroke="var(--signal-cyan)"
              strokeWidth="2"
            />
            <text
              x="320"
              y="60"
              textAnchor="middle"
              fill="var(--diag-label)"
              fontSize="11.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              AS100
            </text>
            <text
              x="320"
              y="26"
              textAnchor="middle"
              fill="var(--signal-cyan)"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="600"
            >
              Originates 203.0.113.0/24 | Path: [100]
            </text>
          </g>

          {/* Hop 1: AS 200 & AS 300 */}
          {[
            { cx: 180, cy: 146, label: 'AS200', path: leftHopPath, color: isTraffic ? 'var(--signal-live)' : 'var(--signal-cyan)' },
            { cx: 460, cy: 146, label: 'AS300', path: rightHopPath, color: isPrepend ? 'var(--signal-amber)' : 'var(--signal-cyan)' },
          ].map((node) => (
            <g key={node.label}>
              <circle
                cx={node.cx}
                cy={node.cy}
                r="18"
                fill="var(--diag-node-bg)"
                stroke={hop1Active ? node.color : 'var(--diag-node-stroke)'}
                strokeWidth={hop1Active ? 2 : 1.5}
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
                  <rect
                    x={node.cx - (isPrepend && node.label === 'AS300' ? 76 : 42)}
                    y={node.cy + 21}
                    width={isPrepend && node.label === 'AS300' ? 152 : 84}
                    height="18"
                    rx="4"
                    fill="var(--diag-node-bg)"
                    stroke="var(--border-subtle)"
                    strokeWidth="1"
                  />
                  <text
                    x={node.cx}
                    y={node.cy + 33}
                    textAnchor="middle"
                    fill={node.color}
                    fontSize="10.2"
                    fontFamily="var(--font-mono)"
                    fontWeight="600"
                  >
                    {node.path}
                  </text>
                </g>
              )}
            </g>
          ))}

          {/* Hop 2: AS 400, 500, 600, 700 */}
          {[
            {
              cx: 95,
              cy: 246,
              label: 'AS400',
              path: leafLeftPath,
              color: isTraffic ? 'var(--signal-live)' : 'var(--signal-cyan)',
              badge: isTraffic ? 'Sender' : undefined,
            },
            {
              cx: 265,
              cy: 246,
              label: 'AS500',
              path: leafMidPath,
              color: isPrepend ? 'var(--signal-live)' : 'var(--signal-cyan)',
              badge: isPrepend ? 'Picks AS200 (3 hops)' : undefined,
            },
            {
              cx: 375,
              cy: 246,
              label: 'AS600',
              path: isPrepend ? '[600, 300, 100x3]' : '[600, 300, 100]',
              color: isPrepend ? 'var(--signal-amber)' : 'var(--signal-cyan)',
            },
            {
              cx: 545,
              cy: 246,
              label: 'AS700',
              path: leafRightPath,
              color: isPrepend ? 'var(--signal-amber)' : 'var(--signal-cyan)',
            },
          ].map((node) => (
            <g key={node.label}>
              <circle
                cx={node.cx}
                cy={node.cy}
                r="17"
                fill="var(--diag-node-bg)"
                stroke={hop2Active ? node.color : 'var(--diag-node-stroke)'}
                strokeWidth={hop2Active ? 2 : 1.5}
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
                  y={node.cy + 32}
                  textAnchor="middle"
                  fill={node.color}
                  fontSize="9.8"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                >
                  {node.path}
                </text>
              )}
              {hop2Active && node.badge && (
                <text
                  x={node.cx}
                  y={node.cy + 46}
                  textAnchor="middle"
                  fill="var(--diag-sublabel)"
                  fontSize="9.5"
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
