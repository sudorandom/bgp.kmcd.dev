export function Ipv6ScaleDiagram() {
  return (
    <div className="hud-panel p-5 sm:p-6 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* IPv4 Column */}
        <div className="diagram-surface p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-bold uppercase tracking-[0.04em] text-lg text-[var(--text-primary)]">
              IPv4 (RFC 791)
            </span>
            <span className="font-mono-num text-xs font-semibold text-[var(--signal-cyan)]">
              32-BIT · ~4.3B IPs
            </span>
          </div>

          <div className="space-y-2 text-xs text-[var(--text-secondary)]">
            <div className="flex justify-between font-mono-num py-1.5 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)]">Min global prefix</span>
              <span className="text-[var(--text-primary)] font-semibold">/24 (256 addresses)</span>
            </div>
            <div className="flex justify-between font-mono-num py-1.5 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)]">Typical BGP table</span>
              <span className="text-[var(--text-primary)] font-semibold">~1.0M - 1.1M prefixes</span>
            </div>
            <div className="flex justify-between font-mono-num py-1.5">
              <span className="text-[var(--text-muted)]">Scarcity workaround</span>
              <span className="text-[var(--text-primary)] font-semibold">CGNAT &amp; transfer markets</span>
            </div>
          </div>
        </div>

        {/* IPv6 Column */}
        <div className="diagram-surface p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-bold uppercase tracking-[0.04em] text-lg text-[var(--text-primary)]">
              IPv6 (RFC 8200)
            </span>
            <span className="font-mono-num text-xs font-semibold text-[var(--signal-blue)]">
              128-BIT · 3.4e38 IPs
            </span>
          </div>

          <div className="space-y-2 text-xs text-[var(--text-secondary)]">
            <div className="flex justify-between font-mono-num py-1.5 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)]">Min global prefix</span>
              <span className="text-[var(--text-primary)] font-semibold">/48 (65,536 /64 LANs)</span>
            </div>
            <div className="flex justify-between font-mono-num py-1.5 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)]">Typical BGP table</span>
              <span className="text-[var(--text-primary)] font-semibold">~250K - 300K prefixes</span>
            </div>
            <div className="flex justify-between font-mono-num py-1.5">
              <span className="text-[var(--text-muted)]">BGP transport</span>
              <span className="text-[var(--text-primary)] font-semibold">MP-BGP (RFC 4760)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reference bar: BGP Table Share vs User Traffic */}
      <div className="space-y-3 pt-1">
        <div className="space-y-1.5">
          <div className="flex justify-between font-mono-num text-xs">
            <span className="text-[var(--text-secondary)] font-semibold">
              Global BGP Table Prefix Share (approx.)
            </span>
            <span className="text-[var(--text-muted)]">~78% IPv4 · ~22% IPv6</span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden flex bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
            <div style={{ width: '78%', backgroundColor: 'var(--signal-cyan)' }} />
            <div style={{ width: '22%', backgroundColor: 'var(--signal-blue)' }} />
          </div>
        </div>

        <p className="m-0 text-xs text-[var(--text-muted)] leading-relaxed">
          Prefix count is not user adoption. IPv4 exhaustion fragmented legacy allocations into
          hundreds of thousands of tiny <code className="inline-code">/24</code> blocks, while a
          single IPv6 <code className="inline-code">/32</code> announced by a mobile carrier can
          serve tens of millions of handsets cleanly.
        </p>
      </div>
    </div>
  );
}
