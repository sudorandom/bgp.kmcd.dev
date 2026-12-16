import { useState } from 'react';
import { RotateCcw, ShieldAlert, ShieldCheck, ShieldQuestion, Zap } from 'lucide-react';

type ProbeState = 'pending' | 'reachable' | 'blocked';

interface ProbeResult {
  label: string;
  url: string;
  expected: string;
  status: ProbeState;
}

interface IspInfo {
  org: string;
  asn: string;
}

const INITIAL_PROBES: ProbeResult[] = [
  {
    label: 'RPKI Valid Prefix',
    url: 'https://valid.rpki.cloudflare.com/',
    expected: 'Should connect',
    status: 'pending',
  },
  {
    label: 'RPKI Invalid Prefix',
    url: 'https://invalid.rpki.cloudflare.com/',
    expected: 'Should be dropped',
    status: 'pending',
  },
];

export function IspSafetyTest() {
  const [status, setStatus] = useState<'idle' | 'testing' | 'safe' | 'unsafe' | 'error'>('idle');
  const [ispInfo, setIspInfo] = useState<IspInfo | null>(null);
  const [probes, setProbes] = useState<ProbeResult[]>(INITIAL_PROBES);

  const runTest = async () => {
    setStatus('testing');
    const nextProbes: ProbeResult[] = INITIAL_PROBES.map((p) => ({ ...p, status: 'pending' }));
    setProbes(nextProbes);

    const timeout = (ms: number) =>
      new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('timeout')), ms));

    const probeOne = async (idx: number) => {
      try {
        await Promise.race([
          fetch(nextProbes[idx].url, { mode: 'no-cors', cache: 'no-store' }),
          timeout(5000),
        ]);
        nextProbes[idx] = { ...nextProbes[idx], status: 'reachable' };
      } catch {
        nextProbes[idx] = { ...nextProbes[idx], status: 'blocked' };
      }
      setProbes([...nextProbes]);
    };

    try {
      const ispPromise = fetch('https://ipapi.co/json/')
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const [ispData] = await Promise.all([ispPromise, probeOne(0), probeOne(1)]);

      if (ispData && (ispData.org || ispData.asn)) {
        setIspInfo({
          org: String(ispData.org || 'Unknown Network'),
          asn: String(ispData.asn || ''),
        });
      }

      const validOk = nextProbes[0].status === 'reachable';
      const invalidOk = nextProbes[1].status === 'reachable';

      if (!validOk) {
        setStatus('error');
      } else if (invalidOk) {
        setStatus('unsafe');
      } else {
        setStatus('safe');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div id="safety-test" className="hud-panel p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {status === 'safe' ? (
            <ShieldCheck size={20} style={{ color: 'var(--signal-live)' }} aria-hidden="true" />
          ) : status === 'unsafe' ? (
            <ShieldAlert size={20} style={{ color: 'var(--signal-red)' }} aria-hidden="true" />
          ) : (
            <ShieldQuestion size={20} style={{ color: 'var(--signal-cyan)' }} aria-hidden="true" />
          )}
          <h3 className="m-0 font-display font-bold uppercase tracking-[0.04em] text-xl text-[var(--text-primary)]">
            Test Your ISP&apos;s RPKI Filtering
          </h3>
        </div>

        {status !== 'idle' && status !== 'testing' && (
          <button type="button" onClick={runTest} className="btn btn-ghost text-xs">
            <RotateCcw size={13} aria-hidden="true" />
            <span>Run Again</span>
          </button>
        )}
      </div>

      {status === 'idle' && (
        <div className="space-y-4">
          <p className="m-0 text-sm text-[var(--text-secondary)] leading-relaxed">
            This client-side check tests whether your current network drops cryptographically
            invalid BGP routes. It attempts one request to a valid Cloudflare RPKI endpoint and one
            to an intentionally invalid prefix. No test runs until you click the button.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={runTest} className="btn btn-primary">
              <Zap size={15} aria-hidden="true" />
              <span>Run RPKI Probe</span>
            </button>
            <a
              href="https://isbgpsafeyet.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="prose-link text-xs"
            >
              Compare global ISPs on isbgpsafeyet.com
            </a>
          </div>
        </div>
      )}

      {status === 'testing' && (
        <div className="py-6 flex items-center gap-3 font-mono-num text-xs uppercase tracking-[0.06em] text-[var(--signal-cyan)]">
          <span
            className="inline-block w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
            aria-hidden="true"
          />
          <span>Probing valid and invalid RPKI test prefixes...</span>
        </div>
      )}

      {(status === 'safe' || status === 'unsafe' || status === 'error') && (
        <div
          aria-live="polite"
          className="rounded-[6px] border p-4 space-y-4"
          style={{
            borderColor:
              status === 'safe'
                ? 'var(--signal-live-border)'
                : status === 'unsafe'
                  ? 'var(--signal-red-border)'
                  : 'var(--border-bright)',
            backgroundColor:
              status === 'safe'
                ? 'var(--signal-live-soft)'
                : status === 'unsafe'
                  ? 'var(--signal-red-soft)'
                  : 'var(--surface-subtle)',
          }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span
              className="font-display font-bold uppercase tracking-[0.04em] text-2xl leading-none"
              style={{
                color:
                  status === 'safe'
                    ? 'var(--signal-live)'
                    : status === 'unsafe'
                      ? 'var(--signal-red)'
                      : 'var(--text-primary)',
              }}
            >
              {status === 'safe'
                ? 'Protected (ROV Active)'
                : status === 'unsafe'
                  ? 'Unfiltered (ROV Missing)'
                  : 'Probe Inconclusive'}
            </span>
            {ispInfo && (
              <span className="font-mono-num text-xs text-[var(--text-secondary)]">
                {ispInfo.org} {ispInfo.asn ? `[${ispInfo.asn}]` : ''}
              </span>
            )}
          </div>

          <p className="m-0 text-sm text-[var(--text-primary)] leading-relaxed">
            {status === 'safe'
              ? 'Your network reached the valid prefix and dropped the RPKI-invalid prefix. Route Origin Validation is protecting your connection against invalid origin hijacks.'
              : status === 'unsafe'
                ? 'Your connection reached an RPKI-invalid prefix. Your ISP or upstream transit provider is not dropping invalid BGP origins yet.'
                : 'The browser could not reach the baseline valid endpoint. A local firewall, VPN, or offline connection may be blocking the probe.'}
          </p>

          <div className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-diagram)] p-3 font-mono-num text-xs space-y-2">
            {probes.map((p) => (
              <div
                key={p.url}
                className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)] last:border-0 last:pb-0"
              >
                <div>
                  <div className="text-[var(--text-primary)] font-semibold">{p.label}</div>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="prose-link text-[0.72rem]"
                  >
                    {p.url}
                  </a>
                </div>
                <span
                  className="font-bold uppercase"
                  style={{
                    color:
                      p.status === 'reachable'
                        ? p.label.includes('Valid')
                          ? 'var(--signal-live)'
                          : 'var(--signal-red)'
                        : p.status === 'blocked'
                          ? p.label.includes('Invalid')
                            ? 'var(--signal-live)'
                            : 'var(--signal-amber)'
                          : 'var(--text-muted)',
                  }}
                >
                  [{p.status}]
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
