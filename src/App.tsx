import { useEffect, useState } from 'react';
import { ArrowUpRight, Moon, Radio, Sun } from 'lucide-react';
import {
  ADVANCED_TOPICS,
  CHAPTERS,
  PATH_SELECTION_STEPS,
  PULSE_CLASSIFICATIONS,
  TOOLING_RESOURCES,
} from './data/guideData';
import { LiveMapShowcase } from './components/LiveMapShowcase';
import { ShapeGlyph } from './components/ShapeGlyph';
import { GossipVisualizer } from './components/GossipVisualizer';
import { BgpFsmDiagram } from './components/BgpFsmDiagram';
import { MessageAnatomy } from './components/MessageAnatomy';
import { PathSelectionLab } from './components/PathSelectionLab';
import { RoutingInAction } from './components/RoutingInAction';
import { SecuritySimulator } from './components/SecuritySimulator';
import { FlapDampingVisualizer } from './components/FlapDampingVisualizer';
import { IspSafetyTest } from './components/IspSafetyTest';
import { Ipv6ScaleDiagram } from './components/Ipv6ScaleDiagram';

type ThemeMode = 'dark' | 'light';

function readInitialTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'light' ? 'light' : 'dark';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [activeChapter, setActiveChapter] = useState<string>(CHAPTERS[0].id);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('bgp-kmcd-theme', theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [theme]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        }
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
    );

    const nodes = CHAPTERS.map((ch) => document.getElementById(ch.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Topbar matching livemap.kmcd.dev & map.kmcd.dev */}
      <header className="topbar">
        <div className="topbar-inner">
          <a href="#top" className="brand-link">
            <span className="brand-dot" aria-hidden="true" />
            <span className="brand-name">bgp.kmcd.dev</span>
          </a>

          <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Primary navigation">
            <a
              href="https://livemap.kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link nav-link-primary"
            >
              <Radio size={14} aria-hidden="true" />
              <span>Live Map</span>
            </a>
            <a
              href="https://map.kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link hide-mobile"
            >
              Cables &amp; IXPs
            </a>
            <a
              href="https://kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link hide-mobile"
            >
              kmcd.dev
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              className="theme-toggle-btn"
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <Sun size={17} aria-hidden="true" />
              ) : (
                <Moon size={17} aria-hidden="true" />
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Shell */}
      <main id="top" className="guide-shell flex-1">
        <LiveMapShowcase />

        <div className="guide-grid">
          {/* Left Sticky Chapter Rail */}
          <nav className="chapter-rail" aria-label="Guide chapters">
            <div className="chapter-track" aria-hidden="true" />
            <ol className="chapter-list">
              {CHAPTERS.map((ch) => {
                const isCurrent = activeChapter === ch.id;
                return (
                  <li key={ch.id}>
                    <a
                      href={`#${ch.id}`}
                      aria-current={isCurrent ? 'location' : undefined}
                      className="chapter-link"
                    >
                      <span
                        className="chapter-dot"
                        style={
                          isCurrent
                            ? { backgroundColor: ch.dotColor, borderColor: ch.dotColor }
                            : undefined
                        }
                        aria-hidden="true"
                      />
                      <span className="truncate">{ch.label}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Guide Narrative & Interactive Diagrams */}
          <div className="guide-column">
            {/* 1. CONTROL PLANE & PREFIXES */}
            <section id="control-plane" className="guide-section">
              <h2 className="section-heading">The Internet&apos;s Control Plane</h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="hud-panel p-5 sm:p-6 space-y-3.5">
                  <h3 className="section-subheading">Autonomous Systems</h3>
                  <p className="prose-copy text-[0.96rem]">
                    The internet is not one unified network. It is a patchwork of more than 80,000
                    independent networks called{' '}
                    <a
                      href="https://datatracker.ietf.org/doc/html/rfc1930"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      Autonomous Systems
                    </a>{' '}
                    (ASes), each identified by a unique Autonomous System Number (ASN) such as{' '}
                    <code className="inline-code">AS13335</code> or{' '}
                    <code className="inline-code">AS15169</code>.
                  </p>
                  <p className="prose-copy text-[0.96rem]">
                    Interior protocols like OSPF and IS-IS move packets inside a single company.
                    BGP operates at the borders between organizations, trading reachability
                    announcements driven by business relationships and routing policy.
                  </p>
                </div>

                <div className="hud-panel p-5 sm:p-6 space-y-3.5">
                  <h3 className="section-subheading">IP Prefixes &amp; Longest Match</h3>
                  <p className="prose-copy text-[0.96rem]">
                    Routers do not advertise individual IP addresses. They announce contiguous CIDR
                    blocks called <strong>prefixes</strong>, written in slash notation such as{' '}
                    <code className="inline-code">203.0.113.0/24</code> (256 IPv4 addresses) or{' '}
                    <code className="inline-code">2001:db8::/48</code>.
                  </p>
                  <ul className="m-0 pl-5 space-y-2 text-sm text-[var(--text-secondary)]">
                    <li>
                      <strong className="text-[var(--text-primary)]">Longest Prefix Match:</strong>{' '}
                      Forwarding hardware always picks the most specific matching route. A{' '}
                      <code className="inline-code">/24</code> beats an overlapping{' '}
                      <code className="inline-code">/23</code>, regardless of hop count.
                    </li>
                    <li>
                      <strong className="text-[var(--text-primary)]">Minimum Routable Size:</strong>{' '}
                      Global carriers generally filter announcements more specific than{' '}
                      <code className="inline-code">/24</code> for IPv4 and{' '}
                      <code className="inline-code">/48</code> for IPv6, keeping router memory
                      manageable (with narrow exceptions like <code className="inline-code">/32</code>{' '}
                      blackhole routes).
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 2. THE GOSSIP PROTOCOL */}
            <section id="gossip" className="guide-section">
              <h2 className="section-heading">The Gossip Protocol</h2>
              <p className="prose-copy">
                No central map or controller tells routers where every IP prefix lives. BGP builds
                the global routing table through neighbor-to-neighbor gossip. An Autonomous System
                tells its direct peers which IP blocks it holds, and each peer appends its own ASN
                before relaying the message outward.
              </p>
              <GossipVisualizer />
            </section>

            {/* 3. SESSION LIFECYCLE & MESSAGES */}
            <section id="sessions" className="guide-section">
              <h2 className="section-heading">Session Lifecycle &amp; Wire Messages</h2>
              <p className="prose-copy">
                Before exchanging a single prefix, two BGP peers establish a reliable session over{' '}
                <strong>TCP port 179</strong>. Each router steps through the six-state Finite State
                Machine defined in RFC 4271.
              </p>

              <BgpFsmDiagram />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="hud-panel p-5 space-y-2.5">
                  <h3 className="section-subheading">Session Authentication</h3>
                  <p className="prose-copy text-sm">
                    Unprotected TCP sessions can be torn down by spoofed RST packets. Operators sign
                    BGP segments using legacy{' '}
                    <a
                      href="https://datatracker.ietf.org/doc/html/rfc2385"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      TCP MD5 (RFC 2385)
                    </a>{' '}
                    or the modern{' '}
                    <a
                      href="https://datatracker.ietf.org/doc/html/rfc5925"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      TCP Authentication Option (RFC 5925)
                    </a>
                    .
                  </p>
                </div>

                <div className="hud-panel p-5 space-y-2.5">
                  <h3 className="section-subheading">TTL Security (GTSM)</h3>
                  <p className="prose-copy text-sm">
                    The{' '}
                    <a
                      href="https://datatracker.ietf.org/doc/html/rfc5082"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      Generalized TTL Security Mechanism (RFC 5082)
                    </a>{' '}
                    transmits directly connected eBGP packets with IP TTL 255 and drops any incoming
                    packet below 255. A remote attacker several router hops away cannot forge a
                    packet that arrives with an undecremented TTL of 255.
                  </p>
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <h3 className="section-subheading">Anatomy of BGP-4 Messages</h3>
                <p className="prose-copy text-[0.95rem]">
                  Every BGP frame opens with a fixed 19-byte header: 16 marker bytes, a 2-byte
                  length, and a 1-byte message type. Inspect each packet type below.
                </p>
                <MessageAnatomy />
              </div>
            </section>

            {/* 4. PATH SELECTION */}
            <section id="path-selection" className="guide-section">
              <h2 className="section-heading">Path Selection</h2>
              <p className="prose-copy">
                A router frequently learns several valid paths to the same IP prefix. BGP evaluates
                every candidate through a deterministic tie-breaker chain. Policy comes first, hop
                count comes second, and geography is never measured directly.
              </p>

              <PathSelectionLab />

              <div className="hud-panel p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="section-subheading">RFC 4271 Decision Order</h3>
                  <span className="font-mono-num text-xs text-[var(--text-muted)]">
                    Vendor metrics like Cisco Weight evaluate prior to Step 01
                  </span>
                </div>

                <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 list-none m-0 p-0">
                  {PATH_SELECTION_STEPS.map((item) => (
                    <li key={item.step} className="hud-subpanel p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono-num text-xs font-bold"
                          style={{ color: item.color }}
                        >
                          0{item.step} · {item.attribute}
                        </span>
                        <span className="font-mono-num text-[0.7rem] text-[var(--text-muted)]">
                          {item.rule}
                        </span>
                      </div>
                      <div className="font-display font-bold uppercase tracking-[0.03em] text-base text-[var(--text-primary)]">
                        <a
                          href={item.rfcUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prose-link"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.name}
                        </a>
                      </div>
                      <p className="m-0 text-xs text-[var(--text-secondary)] leading-relaxed">
                        {item.summary}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* 5. BGP IN ACTION */}
            <section id="bgp-in-action" className="guide-section">
              <h2 className="section-heading">BGP in Action</h2>
              <p className="prose-copy">
                Walk through six core routing behaviors on a live topology: prefix announcement,
                shortest-path tie-breaking, link failure recovery, asymmetric return paths, ECMP
                multipath, and global anycast failover.
              </p>
              <RoutingInAction />
            </section>

            {/* 6. LIVEMAP PANEL TOPIC: BGP STATE BREAKDOWN */}
            <section id="state-breakdown" className="guide-section">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="section-heading">BGP State Breakdown</h2>
                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-tag hover:opacity-90"
                >
                  livemap panel · BGP State Breakdown
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>

              <p className="prose-copy">
                On{' '}
                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="prose-link"
                >
                  livemap.kmcd.dev
                </a>
                , every BGP update pulled from RIPE RIS Live and RouteViews is classified in real
                time by color and pulse shape. Each glyph separates normal routing churn from
                genuine incidents.
              </p>

              <div className="hud-panel overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                  {PULSE_CLASSIFICATIONS.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 border-b border-r border-[var(--border-subtle)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ShapeGlyph shape={item.shape} color={item.color} size={17} />
                          <span
                            className="font-display font-bold uppercase tracking-[0.04em] text-base"
                            style={{ color: item.color }}
                          >
                            {item.name}
                          </span>
                        </div>
                      </div>
                      <div className="font-mono-num text-[0.68rem] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                        {item.tier}
                      </div>
                      <p className="m-0 text-xs text-[var(--text-secondary)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="hud-panel p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <ShapeGlyph shape={0} color="var(--signal-purple)" size={18} />
                  <h3 className="section-subheading">Why Does the Whole Map Flash Purple?</h3>
                </div>
                <p className="prose-copy text-[0.95rem]">
                  Every so often, a massive purple wave sweeps across multiple continents on the
                  live map. That burst is <strong>path hunting</strong>. When a major transit link
                  or core router drops, thousands of prefixes lose their preferred route at once.
                  Routers try backup paths one after another, firing a cascade of{' '}
                  <code className="inline-code">UPDATE</code> messages until the global routing
                  table converges on stable alternatives.
                </p>
              </div>
            </section>

            {/* 7. LIVEMAP PANEL TOPICS: ACTIVE DISRUPTIONS & BGP ALERTS */}
            <section id="disruptions-alerts" className="guide-section">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="section-heading">Active Disruptions &amp; BGP Alerts</h2>
                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-tag hover:opacity-90"
                  style={{
                    color: 'var(--signal-red)',
                    borderColor: 'var(--signal-red-border)',
                    backgroundColor: 'var(--signal-red-soft)',
                  }}
                >
                  livemap panels · Active Disruptions &amp; BGP Alerts
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>

              <p className="prose-copy">
                The live map separates two alert layers. <strong>Red pins</strong> mark verified
                disruptions reported by{' '}
                <a
                  href="https://radar.cloudflare.com/outages"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="prose-link"
                >
                  Cloudflare Radar
                </a>{' '}
                (subsea cable cuts, power grid failures, and regional shutdowns).{' '}
                <strong>Yellow pins</strong> flag automated anomalies detected directly in the raw
                BGP feed: hijacks, valley-free route leaks, bogons, and sudden mass withdrawals.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="hud-panel p-5 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <ShapeGlyph shape={0} color="var(--signal-red)" size={16} />
                    <h3 className="section-subheading">Verified Outages vs. Mass Withdrawals</h3>
                  </div>
                  <p className="prose-copy text-sm">
                    When a data center loses power or a subsea cable snaps, upstream routers tear
                    down dead sessions and withdraw hundreds of prefixes simultaneously. Other
                    outages drop traffic inside a country while BGP routes stay advertised, which
                    is why correlating BGP telemetry with traffic-layer sources like Cloudflare
                    Radar catches both failure modes.
                  </p>
                </div>

                <div className="hud-panel p-5 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <ShapeGlyph shape={2} color="var(--signal-red)" size={16} />
                    <h3 className="section-subheading">Hijacks, Leaks, and Bogons</h3>
                  </div>
                  <p className="prose-copy text-sm">
                    A <strong>hijack</strong> announces someone else&apos;s IP space, either
                    maliciously or by typo. A <strong>route leak</strong> re-broadcasts routes from
                    one upstream carrier into another, turning a small network into accidental
                    transit. <strong>Bogons</strong> are private or unallocated blocks like{' '}
                    <code className="inline-code">10.0.0.0/8</code> escaping onto the public table.
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <h3 className="section-subheading">Interactive Threats &amp; Defenses Simulator</h3>
                <SecuritySimulator />
              </div>
            </section>

            {/* 8. LIVEMAP PANEL TOPIC: FLAPPIEST NETWORKS */}
            <section id="flapping" className="guide-section">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="section-heading">Flappiest Networks &amp; Link Flaps</h2>
                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-tag hover:opacity-90"
                  style={{
                    color: 'var(--signal-amber)',
                    borderColor: 'var(--signal-amber-border)',
                    backgroundColor: 'var(--signal-amber-soft)',
                  }}
                >
                  livemap panel · Flappiest Networks
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>

              <p className="prose-copy">
                A <strong>link flap</strong> happens when a prefix bounces rapidly between announced
                and withdrawn. A dirty fiber optic connector, failing transceiver, or buggy timer on
                one router forces tens of thousands of peers around the world to recompute their
                forwarding tables over and over.
              </p>

              <FlapDampingVisualizer />
            </section>

            {/* 9. LIVEMAP PANEL TOPIC: REGIONAL VOLATILITY */}
            <section id="regional-volatility" className="guide-section">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="section-heading">Regional Volatility</h2>
                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-tag hover:opacity-90"
                  style={{
                    color: 'var(--signal-coral)',
                    borderColor: 'var(--signal-coral-border)',
                    backgroundColor: 'var(--signal-coral-soft)',
                  }}
                >
                  livemap panel · Regional Volatility
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6 space-y-3.5">
                  <p className="prose-copy text-[0.96rem]">
                    Routing churn rarely spreads evenly across the globe. It clusters sharply inside
                    one country or metro area at a time. Power grid brownouts, scheduled overnight
                    maintenance windows, and submarine cable faults hitting a shared landing station
                    all show up as localized volatility spikes.
                  </p>
                  <p className="prose-copy text-[0.96rem]">
                    Measuring the share of a country&apos;s prefixes experiencing abnormal updates
                    separates a noisy single-network misconfiguration from a broader national
                    infrastructure event.
                  </p>
                  <div className="pt-1">
                    <a
                      href="https://livemap.kmcd.dev/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link text-sm inline-flex items-center gap-1"
                    >
                      View live Regional Volatility choropleth on livemap.kmcd.dev
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg:col-span-6 hud-panel overflow-hidden block group"
                >
                  <img
                    src="/screenshots/regional-volatility.jpg"
                    alt="Regional Volatility lens on livemap.kmcd.dev highlighting elevated routing churn across countries"
                    className="w-full aspect-[16/9] object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                  <div className="px-3.5 py-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2 text-xs font-mono-num text-[var(--text-muted)]">
                    <span>REGIONAL VOLATILITY LENS</span>
                    <span className="text-[var(--signal-cyan)] inline-flex items-center gap-1">
                      Open Live Map <ArrowUpRight size={12} aria-hidden="true" />
                    </span>
                  </div>
                </a>
              </div>
            </section>

            {/* 10. LIVEMAP PANEL TOPIC: RPKI ROUTE SECURITY */}
            <section id="rpki-security" className="guide-section">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="section-heading">RPKI Route Security</h2>
                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-tag hover:opacity-90"
                  style={{
                    color: 'var(--signal-live)',
                    borderColor: 'var(--signal-live-border)',
                    backgroundColor: 'var(--signal-live-soft)',
                  }}
                >
                  livemap panel · RPKI Route Security
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>

              <p className="prose-copy">
                BGP still operates mostly on the honor system: any router can claim ownership of
                any IP prefix. <strong>Resource Public Key Infrastructure (RPKI)</strong> adds
                cryptographic verification anchored at the five Regional Internet Registries (ARIN,
                RIPE NCC, APNIC, LACNIC, and AFRINIC). Network operators sign{' '}
                <strong>Route Origin Authorizations (ROAs)</strong> naming which ASN may originate
                a prefix and its maximum prefix length.
              </p>

              {/* RPKI states + capture */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6 space-y-3">
                  <div className="hud-panel p-4 space-y-3">
                    <div className="font-mono-num text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                      Route Origin Validation (ROV) Outcomes
                    </div>
                    <div className="space-y-2.5 text-sm">
                      <div className="hud-subpanel p-3 flex items-start gap-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: 'var(--signal-live)' }}
                          aria-hidden="true"
                        />
                        <div>
                          <strong className="text-[var(--signal-live)] font-mono-num text-xs uppercase">
                            Valid
                          </strong>
                          <p className="m-0 text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                            Origin ASN and prefix length match an active signed ROA. Accepted
                            normally.
                          </p>
                        </div>
                      </div>
                      <div className="hud-subpanel p-3 flex items-start gap-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: 'var(--signal-red)' }}
                          aria-hidden="true"
                        />
                        <div>
                          <strong className="text-[var(--signal-red)] font-mono-num text-xs uppercase">
                            Invalid
                          </strong>
                          <p className="m-0 text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                            A ROA covers this block, yet the announcing ASN or prefix length does
                            not match. ROV-enforcing routers drop the update immediately.
                          </p>
                        </div>
                      </div>
                      <div className="hud-subpanel p-3 flex items-start gap-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: 'var(--text-muted)' }}
                          aria-hidden="true"
                        />
                        <div>
                          <strong className="text-[var(--text-primary)] font-mono-num text-xs uppercase">
                            Not Found (Unsigned)
                          </strong>
                          <p className="m-0 text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                            No ROA exists for the prefix yet. Routers accept the route so legacy
                            networks stay reachable while global adoption continues.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg:col-span-6 hud-panel overflow-hidden block group"
                >
                  <img
                    src="/screenshots/rpki-security.jpg"
                    alt="RPKI Route Security lens on livemap.kmcd.dev showing country-by-country signed prefix share"
                    className="w-full aspect-[16/9] object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                  <div className="px-3.5 py-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2 text-xs font-mono-num text-[var(--text-muted)]">
                    <span>RPKI ROUTE SECURITY LENS</span>
                    <span className="text-[var(--signal-cyan)] inline-flex items-center gap-1">
                      Open Live Map <ArrowUpRight size={12} aria-hidden="true" />
                    </span>
                  </div>
                </a>
              </div>

              {/* Client-side ISP RPKI Safety Test */}
              <IspSafetyTest />

              {/* Three eras of routing trust & next-gen defenses */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="hud-panel p-5 space-y-2">
                  <div className="font-mono-num text-xs font-semibold text-[var(--signal-cyan)]">
                    1989 to 1997
                  </div>
                  <h3 className="section-subheading text-base">Implicit Trust</h3>
                  <p className="m-0 text-xs text-[var(--text-secondary)] leading-relaxed">
                    Early operators knew each other personally. That era ended in April 1997 during
                    the AS7007 incident, when a misconfigured router accidentally leaked most of the
                    internet&apos;s routing table and blackholed global traffic.
                  </p>
                </div>

                <div className="hud-panel p-5 space-y-2">
                  <div className="font-mono-num text-xs font-semibold text-[var(--signal-amber)]">
                    1997 to 2012
                  </div>
                  <h3 className="section-subheading text-base">Internet Routing Registries</h3>
                  <p className="m-0 text-xs text-[var(--text-secondary)] leading-relaxed">
                    Operators documented routing policies in{' '}
                    <a
                      href="https://www.irr.net/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      IRR databases
                    </a>
                    . Many entries lacked strong authentication and went stale, making automated
                    prefix filter generation brittle across networks.
                  </p>
                </div>

                <div className="hud-panel p-5 space-y-2">
                  <div className="font-mono-num text-xs font-semibold text-[var(--signal-live)]">
                    2012 to Present
                  </div>
                  <h3 className="section-subheading text-base">RPKI, ASPA &amp; MANRS</h3>
                  <p className="m-0 text-xs text-[var(--text-secondary)] leading-relaxed">
                    Signed ROAs now cover over half of routed prefixes globally. Standard RPKI only
                    validates the origin AS, so{' '}
                    <a
                      href="https://blog.cloudflare.com/aspa-secure-internet/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      ASPA
                    </a>{' '}
                    adds signed provider lists to catch route leaks and forged AS paths, backed by{' '}
                    <a
                      href="https://www.manrs.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      MANRS
                    </a>{' '}
                    operational norms.
                  </p>
                </div>
              </div>
            </section>

            {/* 11. LIVEMAP PANEL TOPIC: IPV6 ADOPTION */}
            <section id="ipv6-adoption" className="guide-section">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="section-heading">IPv6 Adoption</h2>
                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-tag hover:opacity-90"
                  style={{
                    color: 'var(--signal-blue)',
                    borderColor: 'var(--signal-blue-border)',
                    backgroundColor: 'var(--signal-blue-soft)',
                  }}
                >
                  livemap panel · IPv6 Adoption
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>

              <p className="prose-copy">
                IPv4&apos;s 32-bit address space holds roughly 4.3 billion addresses and ran dry
                years ago. Mobile carriers and residential ISPs bridged the gap with Carrier-Grade
                NAT while rolling out 128-bit{' '}
                <a
                  href="https://datatracker.ietf.org/doc/html/rfc8200"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="prose-link"
                >
                  IPv6 (RFC 8200)
                </a>{' '}
                over Multiprotocol BGP (RFC 4760).
              </p>

              <Ipv6ScaleDiagram />

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <a
                  href="https://www.google.com/intl/en/ipv6/statistics.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  Google IPv6 Statistics
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a
                  href="https://radar.cloudflare.com/adoption-and-usage"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  Cloudflare Radar IPv6 Adoption
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </section>

            {/* 12. LIVEMAP PANEL TOPIC: INTERNET BACKBONE */}
            <section id="internet-backbone" className="guide-section">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="section-heading">Internet Backbone, Peering &amp; IXPs</h2>
                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-tag hover:opacity-90"
                  style={{
                    color: 'var(--signal-purple)',
                    borderColor: 'var(--signal-purple-border)',
                    backgroundColor: 'var(--signal-purple-soft)',
                  }}
                >
                  livemap panel · Internet Backbone
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6 space-y-3.5">
                  <p className="prose-copy text-[0.96rem]">
                    Routing paths follow economics. A small group of global <strong>Tier-1</strong>{' '}
                    carriers (such as Lumen AS3356, Cogent AS174, Arelion AS1299, and NTT AS2914)
                    interconnect across submarine fiber corridors through settlement-free peering
                    without buying transit from anyone.
                  </p>
                  <p className="prose-copy text-[0.96rem]">
                    Regional networks and content providers avoid paid transit wherever possible by
                    meeting directly at <strong>Internet Exchange Points (IXPs)</strong> in hubs
                    like Amsterdam, Frankfurt, Sao Paulo, and Singapore. Explore every submarine
                    cable and IXP port on{' '}
                    <a
                      href="https://map.kmcd.dev/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      map.kmcd.dev
                    </a>
                    .
                  </p>
                </div>

                <a
                  href="https://livemap.kmcd.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg:col-span-6 hud-panel overflow-hidden block group"
                >
                  <img
                    src="/screenshots/internet-backbone.jpg"
                    alt="Internet Backbone lens on livemap.kmcd.dev displaying IXP peering capacity, submarine cables, and Tier-1 carriers"
                    className="w-full aspect-[16/9] object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                  <div className="px-3.5 py-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2 text-xs font-mono-num text-[var(--text-muted)]">
                    <span>INTERNET BACKBONE &amp; IXPS LENS</span>
                    <span className="text-[var(--signal-cyan)] inline-flex items-center gap-1">
                      Open Live Map <ArrowUpRight size={12} aria-hidden="true" />
                    </span>
                  </div>
                </a>
              </div>

              {/* Core Economic & Operational Concepts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="hud-panel p-5 space-y-3">
                  <h3 className="section-subheading">Transit vs. Peering</h3>
                  <dl className="m-0 space-y-2.5 text-sm">
                    <div>
                      <dt className="font-mono-num text-xs font-semibold uppercase text-[var(--signal-cyan)]">
                        Transit (Paid)
                      </dt>
                      <dd className="m-0 mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                        A network pays an upstream carrier for full reachability to the entire
                        global routing table.
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono-num text-xs font-semibold uppercase text-[var(--signal-live)]">
                        Peering (Settlement-Free)
                      </dt>
                      <dd className="m-0 mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                        Two networks exchange traffic for their own prefixes and direct customers
                        only, lowering latency and transit bills. Coordinates via{' '}
                        <a
                          href="https://www.peeringdb.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prose-link"
                        >
                          PeeringDB
                        </a>
                        .
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="hud-panel p-5 space-y-3">
                  <h3 className="section-subheading">BGP Communities</h3>
                  <dl className="m-0 space-y-2.5 text-sm">
                    <div>
                      <dt className="font-mono-num text-xs font-semibold uppercase text-[var(--signal-purple)]">
                        65535:666 (BLACKHOLE)
                      </dt>
                      <dd className="m-0 mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                        Well-known RFC 7999 tag instructing upstream peers to drop traffic destined
                        for a targeted <code className="inline-code">/32</code> during DDoS floods.
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono-num text-xs font-semibold uppercase text-[var(--signal-amber)]">
                        NO_EXPORT &amp; Steering Tags
                      </dt>
                      <dd className="m-0 mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                        Operators attach standard tags like <code className="inline-code">NO_EXPORT</code>{' '}
                        (RFC 1997) or carrier-specific communities to control Local Preference and
                        AS-Path prepending upstream.
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </section>

            {/* 13. BEYOND BGP & REFERENCES */}
            <section id="beyond-bgp" className="guide-section">
              <h2 className="section-heading">Beyond BGP &amp; References</h2>

              <p className="prose-copy">
                BGP handles inter-domain reachability, sitting between physical glass fiber below
                and modern transport protocols above. Undersea DWDM lasers and optical amplifiers
                carry the raw wavelengths (covered in detail at{' '}
                <a
                  href="https://map.kmcd.dev/learn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="prose-link"
                >
                  map.kmcd.dev/learn
                </a>
                ), while IP, TCP, QUIC, HTTP/3, and DNS rely on BGP tables to traverse the globe.
              </p>

              {/* Advanced Standards */}
              <div className="hud-panel p-5 sm:p-6 space-y-5">
                <h3 className="section-subheading">Advanced Standards &amp; Extensions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {ADVANCED_TOPICS.map((group) => (
                    <div key={group.category} className="space-y-3">
                      <h4 className="m-0 font-mono-num text-xs font-semibold uppercase tracking-[0.06em] text-[var(--signal-cyan)]">
                        {group.category}
                      </h4>
                      <ul className="m-0 p-0 list-none space-y-3">
                        {group.items.map((item) => (
                          <li key={item.title} className="space-y-0.5">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="prose-link text-sm font-semibold"
                            >
                              {item.title}
                            </a>
                            <p className="m-0 text-xs text-[var(--text-secondary)] leading-relaxed">
                              {item.note}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tooling & Looking Glasses */}
              <div className="hud-panel p-5 sm:p-6 space-y-4">
                <h3 className="section-subheading">Looking Glasses, Collectors &amp; Companion Maps</h3>
                <ul className="m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {TOOLING_RESOURCES.map((res) => (
                    <li key={res.title} className="hud-subpanel p-3.5 space-y-1">
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="prose-link text-sm font-semibold inline-flex items-center gap-1"
                      >
                        <span>{res.title}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                      <p className="m-0 text-xs text-[var(--text-secondary)] leading-relaxed">
                        {res.note}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Footer matching livemap.kmcd.dev */}
      <footer className="border-t border-[var(--border-subtle)] mt-8">
        <div
          className="mx-auto px-5 py-6 flex flex-wrap items-center justify-between gap-4 text-sm text-[var(--text-muted)]"
          style={{ maxWidth: 'var(--max-width)' }}
        >
          <p className="m-0">
            Companion guide to{' '}
            <a
              href="https://livemap.kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="prose-link"
            >
              livemap.kmcd.dev
            </a>{' '}
            and{' '}
            <a
              href="https://map.kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="prose-link"
            >
              map.kmcd.dev
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center gap-5 font-medium text-[var(--text-secondary)]">
            <a
              href="https://livemap.kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--signal-cyan)] transition-colors"
            >
              livemap.kmcd.dev
            </a>
            <a
              href="https://map.kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--signal-cyan)] transition-colors"
            >
              map.kmcd.dev
            </a>
            <a
              href="https://kmcd.dev/posts/live-internet-map/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--signal-cyan)] transition-colors"
            >
              Writeup
            </a>
            <a
              href="https://kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--signal-cyan)] transition-colors"
            >
              kmcd.dev
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
