import { useState } from 'react';
import { AlertOctagon, ArrowRight, RotateCcw } from 'lucide-react';

interface FsmStateInfo {
  id: string;
  index: number;
  name: string;
  shortNote: string;
  rfcEvent: string;
  detail: string;
  color: string;
}

const FSM_STATES: FsmStateInfo[] = [
  {
    id: 'idle',
    index: 1,
    name: 'Idle',
    shortNote: 'Session down',
    rfcEvent: 'Start event / Admin reset',
    detail:
      'Initial resting state. The router refuses incoming BGP connections, clears peer resources, and waits for a manual start or retry timer before initiating TCP.',
    color: 'var(--text-muted)',
  },
  {
    id: 'connect',
    index: 2,
    name: 'Connect',
    shortNote: 'Dialing TCP 179',
    rfcEvent: 'TCP SYN sent to port 179',
    detail:
      'The router starts an outbound TCP three-way handshake on port 179. If TCP succeeds, it immediately transmits an OPEN message and jumps straight to OpenSent.',
    color: 'var(--signal-cyan)',
  },
  {
    id: 'active',
    index: 3,
    name: 'Active',
    shortNote: 'Retrying / Listening',
    rfcEvent: 'TCP failed; awaiting peer',
    detail:
      'Commonly misunderstood: Active does not mean the session is healthy. It means the initial TCP attempt failed or timed out, so the router is actively listening and retrying TCP port 179.',
    color: 'var(--signal-amber)',
  },
  {
    id: 'opensent',
    index: 4,
    name: 'OpenSent',
    shortNote: 'OPEN transmitted',
    rfcEvent: 'TCP up; validating peer OPEN',
    detail:
      'TCP port 179 is up and our OPEN packet is on the wire. The router waits for the peer OPEN message and verifies BGP version, ASN match, hold timer, and optional capabilities.',
    color: 'var(--signal-blue)',
  },
  {
    id: 'openconfirm',
    index: 5,
    name: 'OpenConfirm',
    shortNote: 'KEEPALIVE sent',
    rfcEvent: 'OPEN accepted; awaiting KEEPALIVE',
    detail:
      'Both routers agreed on session parameters. Our router sends its first 19-byte KEEPALIVE and waits for one back before declaring the peering session live.',
    color: 'var(--signal-purple)',
  },
  {
    id: 'established',
    index: 6,
    name: 'Established',
    shortNote: 'Exchanging routes',
    rfcEvent: 'UPDATE & KEEPALIVE active',
    detail:
      'Full BGP adjacency is online. Routers exchange full routing tables via UPDATE messages and monitor session health with periodic KEEPALIVEs. Any NOTIFICATION drops straight back to Idle.',
    color: 'var(--signal-live)',
  },
];

export function BgpFsmDiagram() {
  const [activeIndex, setActiveIndex] = useState(5);
  const [lastTransition, setLastTransition] = useState('KEEPALIVE received -> Session Established');

  const current = FSM_STATES[activeIndex];

  const handleNext = () => {
    if (activeIndex === 0) {
      setActiveIndex(1);
      setLastTransition('Manual start -> Initiate TCP 179 handshake (Connect)');
    } else if (activeIndex === 1) {
      setActiveIndex(3);
      setLastTransition('TCP 3-way handshake complete -> Send OPEN (skips Active)');
    } else if (activeIndex === 2) {
      setActiveIndex(3);
      setLastTransition('Inbound TCP 179 accepted -> Send OPEN (OpenSent)');
    } else if (activeIndex === 3) {
      setActiveIndex(4);
      setLastTransition('Peer OPEN validated -> Send KEEPALIVE (OpenConfirm)');
    } else if (activeIndex === 4) {
      setActiveIndex(5);
      setLastTransition('Peer KEEPALIVE received -> Session Established');
    } else {
      setActiveIndex(0);
      setLastTransition('Session reset -> Back to Idle');
    }
  };

  const handleTcpRetry = () => {
    setActiveIndex(2);
    setLastTransition('TCP ConnectRetry timer expired -> Waiting in Active');
  };

  const handleNotification = () => {
    setActiveIndex(0);
    setLastTransition('NOTIFICATION sent/received -> Immediate drop to Idle');
  };

  return (
    <div className="hud-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-subtle)]">
        <span className="font-mono-num text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
          RFC 4271 Finite State Machine (TCP Port 179)
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleNext} className="btn btn-ghost">
            <ArrowRight size={14} aria-hidden="true" />
            <span>{activeIndex === 5 ? 'Restart Handshake' : 'Advance State'}</span>
          </button>
          <button type="button" onClick={handleTcpRetry} className="btn btn-ghost">
            <span>Simulate TCP Timeout</span>
          </button>
          <button type="button" onClick={handleNotification} className="btn btn-ghost">
            <AlertOctagon size={14} aria-hidden="true" />
            <span>NOTIFICATION Drop</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveIndex(0);
              setLastTransition('Reset to Idle');
            }}
            className="btn btn-ghost"
            aria-label="Reset FSM to Idle"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* State Track */}
      <div className="p-4 sm:p-6 bg-[var(--surface-diagram)]">
        <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 list-none m-0 p-0">
          {FSM_STATES.map((st, idx) => {
            const isCurrent = idx === activeIndex;
            const isPassed = idx < activeIndex && !(idx === 2 && activeIndex >= 3);
            return (
              <li key={st.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setLastTransition(`Inspecting state: ${st.name}`);
                  }}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="w-full h-full text-left p-3 rounded-[6px] border transition-all cursor-pointer flex flex-col gap-1.5"
                  style={{
                    backgroundColor: isCurrent ? 'var(--surface-elevated)' : 'var(--surface)',
                    borderColor: isCurrent
                      ? st.color
                      : isPassed
                        ? 'var(--border-bright)'
                        : 'var(--border-subtle)',
                    boxShadow: isCurrent ? 'var(--panel-shadow-sm)' : 'none',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-num text-[0.7rem] font-bold px-1.5 py-0.5 rounded-[4px]"
                      style={{
                        backgroundColor: isCurrent ? st.color : 'var(--surface-subtle)',
                        color: isCurrent ? '#03060c' : 'var(--text-muted)',
                      }}
                    >
                      0{st.index}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isCurrent || isPassed ? st.color : 'var(--border)',
                      }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="font-display font-bold uppercase tracking-[0.04em] text-[1.05rem] leading-tight text-[var(--text-primary)]">
                    {st.name}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] leading-snug">{st.shortNote}</div>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Transition readout */}
        <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-display font-bold uppercase tracking-[0.04em] text-base"
                style={{ color: current.color }}
              >
                {current.name}
              </span>
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                [{current.rfcEvent}]
              </span>
            </div>
            <p className="m-0 text-sm text-[var(--text-secondary)] leading-relaxed">
              {current.detail}
            </p>
          </div>
          <div className="hud-subpanel px-3 py-2 shrink-0 self-start">
            <div className="font-mono-num text-[0.68rem] uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Last Transition
            </div>
            <div className="font-mono-num text-xs text-[var(--text-primary)] mt-0.5">
              {lastTransition}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
