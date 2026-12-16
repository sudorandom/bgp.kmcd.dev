export type PulseShape = 0 | 1 | 2 | 3;

export interface ChapterItem {
  id: string;
  label: string;
  dotColor: string;
  group: 'foundations' | 'livemap' | 'more';
}

export const CHAPTERS: ChapterItem[] = [
  { id: 'control-plane', label: 'Control Plane & Prefixes', dotColor: 'var(--signal-cyan)', group: 'foundations' },
  { id: 'gossip', label: 'The Gossip Protocol', dotColor: 'var(--signal-cyan)', group: 'foundations' },
  { id: 'sessions', label: 'Session Lifecycle & Messages', dotColor: 'var(--signal-live)', group: 'foundations' },
  { id: 'path-selection', label: 'Path Selection', dotColor: 'var(--signal-purple)', group: 'foundations' },
  { id: 'bgp-in-action', label: 'BGP in Action', dotColor: 'var(--signal-cyan)', group: 'foundations' },
  { id: 'state-breakdown', label: 'BGP State Breakdown', dotColor: 'var(--signal-cyan)', group: 'livemap' },
  { id: 'disruptions-alerts', label: 'Disruptions & BGP Alerts', dotColor: 'var(--signal-red)', group: 'livemap' },
  { id: 'flapping', label: 'Flappiest Networks', dotColor: 'var(--signal-amber)', group: 'livemap' },
  { id: 'regional-volatility', label: 'Regional Volatility', dotColor: 'var(--signal-coral)', group: 'livemap' },
  { id: 'rpki-security', label: 'RPKI Route Security', dotColor: 'var(--signal-live)', group: 'livemap' },
  { id: 'ipv6-adoption', label: 'IPv6 Adoption', dotColor: 'var(--signal-blue)', group: 'livemap' },
  { id: 'internet-backbone', label: 'Internet Backbone', dotColor: 'var(--signal-purple)', group: 'livemap' },
  { id: 'beyond-bgp', label: 'Beyond BGP & References', dotColor: 'var(--text-muted)', group: 'more' },
];

export interface LiveMapCapture {
  id: string;
  src: string;
  title: string;
  panelTag: string;
  caption: string;
  sectionId: string;
  dotColor: string;
}

export const LIVEMAP_CAPTURES: LiveMapCapture[] = [
  {
    id: 'live-pulses',
    src: '/screenshots/live-pulses.jpg',
    title: 'Live BGP Pulses',
    panelTag: 'BGP STATE BREAKDOWN',
    caption: 'Real-time routing chatter, link flaps, path hunting, and red anomaly flares over submarine fiber cables.',
    sectionId: 'state-breakdown',
    dotColor: 'var(--signal-cyan)',
  },
  {
    id: 'internet-backbone',
    src: '/screenshots/internet-backbone.jpg',
    title: 'Internet Backbone & IXPs',
    panelTag: 'INTERNET BACKBONE',
    caption: 'Regional peering capacity in terabits per second, submarine cable corridors, and top Tier-1 transit carriers.',
    sectionId: 'internet-backbone',
    dotColor: 'var(--signal-purple)',
  },
  {
    id: 'regional-volatility',
    src: '/screenshots/regional-volatility.jpg',
    title: 'Regional Volatility',
    panelTag: 'REGIONAL VOLATILITY',
    caption: 'Country-level routing churn paired with active Cloudflare Radar outage pins and BGP alert markers.',
    sectionId: 'regional-volatility',
    dotColor: 'var(--signal-coral)',
  },
  {
    id: 'rpki-security',
    src: '/screenshots/rpki-security.jpg',
    title: 'RPKI Route Security',
    panelTag: 'RPKI ROUTE SECURITY',
    caption: 'Global share of cryptographically signed IPv4 and IPv6 prefixes validated by Route Origin Authorizations.',
    sectionId: 'rpki-security',
    dotColor: 'var(--signal-live)',
  },
];

export interface PulseClassificationItem {
  id: string;
  name: string;
  shortName: string;
  shape: PulseShape;
  color: string;
  tier: 'Critical' | 'Instability' | 'Policy / Recovery' | 'Baseline';
  description: string;
  sectionId: string;
}

export const PULSE_CLASSIFICATIONS: PulseClassificationItem[] = [
  {
    id: 'hijack',
    name: 'BGP Hijack',
    shortName: 'HIJACK',
    shape: 2,
    color: 'var(--signal-red)',
    tier: 'Critical',
    description: 'An unauthorized AS announces a prefix it does not hold, often using a more specific /24 to steal traffic.',
    sectionId: 'disruptions-alerts',
  },
  {
    id: 'route-leak',
    name: 'Route Leak',
    shortName: 'ROUTE LEAK',
    shape: 1,
    color: 'var(--signal-red)',
    tier: 'Critical',
    description: 'A network violates valley-free routing by re-advertising routes learned from one upstream transit provider to another.',
    sectionId: 'disruptions-alerts',
  },
  {
    id: 'outage',
    name: 'Outage',
    shortName: 'OUTAGE',
    shape: 0,
    color: 'var(--signal-red)',
    tier: 'Critical',
    description: 'Sustained prefix withdrawals across multiple collectors after a fiber cut, power failure, or BGP session drop.',
    sectionId: 'disruptions-alerts',
  },
  {
    id: 'bogon',
    name: 'Bogon / Martian',
    shortName: 'BOGON',
    shape: 2,
    color: 'var(--signal-red)',
    tier: 'Critical',
    description: 'Unallocated, private (RFC 1918), or reserved IP space mistakenly leaked into the public routing table.',
    sectionId: 'disruptions-alerts',
  },
  {
    id: 'flap',
    name: 'Link Flap',
    shortName: 'FLAP',
    shape: 0,
    color: 'var(--signal-amber)',
    tier: 'Instability',
    description: 'A prefix repeatedly announces and withdraws from a flaky optical link or misconfigured router, churning global tables.',
    sectionId: 'flapping',
  },
  {
    id: 'path-hunting',
    name: 'Path Hunting',
    shortName: 'PATH HUNTING',
    shape: 0,
    color: 'var(--signal-purple)',
    tier: 'Policy / Recovery',
    description: 'After a link fails, routers explore backup paths one by one before realizing a prefix is unreachable or converging.',
    sectionId: 'state-breakdown',
  },
  {
    id: 'ddos',
    name: 'DDoS Mitigation',
    shortName: 'DDOS MITIG.',
    shape: 3,
    color: 'var(--signal-purple)',
    tier: 'Policy / Recovery',
    description: 'Emergency announcements steering traffic into scrubbing centers, or blackhole (/32) communities dropping attack traffic.',
    sectionId: 'disruptions-alerts',
  },
  {
    id: 'discovery',
    name: 'Discovery',
    shortName: 'DISCOVERY',
    shape: 0,
    color: 'var(--signal-cyan)',
    tier: 'Baseline',
    description: 'Routine neighbor announcements, policy tweaks, and table maintenance across more than 80,000 Autonomous Systems.',
    sectionId: 'state-breakdown',
  },
];

export interface PathSelectionStep {
  step: number;
  name: string;
  attribute: string;
  rfcUrl: string;
  rule: string;
  summary: string;
  color: string;
}

export const PATH_SELECTION_STEPS: PathSelectionStep[] = [
  {
    step: 1,
    name: 'Local Preference',
    attribute: 'LOCAL_PREF',
    rfcUrl: 'https://datatracker.ietf.org/doc/html/rfc4271#section-5.1.5',
    rule: 'Highest wins',
    summary: 'Internal policy score shared across an AS. Operators set higher values for customer routes and free peering than paid transit.',
    color: 'var(--signal-purple)',
  },
  {
    step: 2,
    name: 'AS Path Length',
    attribute: 'AS_PATH',
    rfcUrl: 'https://datatracker.ietf.org/doc/html/rfc4271#section-5.1.2',
    rule: 'Fewest hops wins',
    summary: 'Prefers the fewest Autonomous System hops to the destination. Operators prepend their own ASN to make a path look longer.',
    color: 'var(--signal-live)',
  },
  {
    step: 3,
    name: 'Origin Code',
    attribute: 'ORIGIN',
    rfcUrl: 'https://datatracker.ietf.org/doc/html/rfc4271#section-5.1.1',
    rule: 'IGP > EGP > Incomplete',
    summary: 'Prefers prefixes injected explicitly into BGP (IGP) over legacy EGP routes or redistributed routes marked Incomplete.',
    color: 'var(--signal-amber)',
  },
  {
    step: 4,
    name: 'Multi-Exit Discriminator',
    attribute: 'MED',
    rfcUrl: 'https://datatracker.ietf.org/doc/html/rfc4271#section-5.1.4',
    rule: 'Lowest wins (same neighbor AS)',
    summary: 'An optional hint sent to a neighboring network indicating which entry router is preferred when multiple links connect the two ASes.',
    color: 'var(--signal-coral)',
  },
  {
    step: 5,
    name: 'eBGP over iBGP',
    attribute: 'Session Type',
    rfcUrl: 'https://datatracker.ietf.org/doc/html/rfc4271#section-9.1.2.2',
    rule: 'External beats internal',
    summary: 'Hot-potato routing: exit your own backbone as early as possible by preferring routes learned directly from external peers.',
    color: 'var(--signal-blue)',
  },
  {
    step: 6,
    name: 'IGP Cost to Next Hop',
    attribute: 'NEXT_HOP',
    rfcUrl: 'https://datatracker.ietf.org/doc/html/rfc4271#section-9.1.2.2',
    rule: 'Lowest IGP metric wins',
    summary: 'Picks the exit router closest inside the local OSPF or IS-IS topology. Remaining ties break on oldest route or lowest BGP Router ID.',
    color: 'var(--signal-cyan)',
  },
];

export interface BgpMessageSpec {
  id: string;
  typeCode: number;
  title: string;
  accent: string;
  rfc: string;
  byteSummary: string;
  summary: string;
  fields: { key: string; value: string; note: string; accent?: string }[];
}

export const BGP_MESSAGE_SPECS: BgpMessageSpec[] = [
  {
    id: 'open',
    typeCode: 1,
    title: 'OPEN',
    accent: 'var(--signal-live)',
    rfc: 'RFC 4271 §4.2',
    byteSummary: '29+ bytes',
    summary: 'Sent immediately after the TCP port 179 handshake finishes. Negotiates BGP version, 4-byte ASN support, hold timers, and Multiprotocol capabilities (IPv6, FlowSpec, Route Refresh).',
    fields: [
      { key: 'TYPE', value: '1 (OPEN)', note: 'Message type in 19-byte header' },
      { key: 'VERSION', value: '4', note: 'BGP-4, the global standard since 1994' },
      { key: 'MY ASN', value: 'AS13335', note: 'Sender Autonomous System Number', accent: 'var(--signal-cyan)' },
      { key: 'HOLD TIME', value: '90s', note: 'Session drops if no message arrives before expiry' },
      { key: 'BGP IDENTIFIER', value: '198.51.100.1', note: '32-bit router ID used for final tie-breaking', accent: 'var(--signal-live)' },
      { key: 'CAPABILITIES', value: 'MP-BGP (IPv6), 4-Byte ASN, Route-Refresh', note: 'Optional extensions negotiated at startup', accent: 'var(--signal-purple)' },
    ],
  },
  {
    id: 'announcement',
    typeCode: 2,
    title: 'UPDATE (Announce)',
    accent: 'var(--signal-cyan)',
    rfc: 'RFC 4271 §4.3',
    byteSummary: 'Variable',
    summary: 'Advertises reachability for one or more IP prefixes that share identical path attributes. Every hop prepends its own ASN to AS_PATH before relaying the route.',
    fields: [
      { key: 'NLRI (PREFIX)', value: '203.0.113.0/24', note: 'Network Layer Reachability Information', accent: 'var(--signal-cyan)' },
      { key: 'ORIGIN', value: 'IGP', note: 'Originated directly inside the source AS' },
      { key: 'AS_PATH', value: '[3356, 2914, 64512]', note: 'Loop-prevention list and hop count metric', accent: 'var(--signal-purple)' },
      { key: 'NEXT_HOP', value: '198.51.100.254', note: 'IP address to forward packets toward' },
      { key: 'LOCAL_PREF', value: '150', note: 'Shared inside iBGP only; higher is preferred', accent: 'var(--signal-live)' },
      { key: 'COMMUNITIES', value: '65535:65281 (NO_EXPORT)', note: 'Optional policy tags attached to the route', accent: 'var(--signal-amber)' },
    ],
  },
  {
    id: 'withdrawal',
    typeCode: 2,
    title: 'UPDATE (Withdraw)',
    accent: 'var(--signal-red)',
    rfc: 'RFC 4271 §4.3',
    byteSummary: '23+ bytes',
    summary: 'Explicitly revokes previously advertised prefixes when a link fails, a peer session drops, or a network pulls a prefix during maintenance.',
    fields: [
      { key: 'TYPE', value: '2 (UPDATE)', note: 'Uses the same message type as announcements' },
      { key: 'WITHDRAWN ROUTES', value: '203.0.113.0/24, 2001:db8:42::/48', note: 'Prefixes no longer reachable via this peer', accent: 'var(--signal-red)' },
      { key: 'PATH ATTRIBUTES', value: '0 bytes', note: 'No attributes are required for pure withdrawals' },
      { key: 'EFFECT', value: 'Re-run Best-Path / Path Hunting', note: 'Receiver removes the path and searches backups', accent: 'var(--signal-amber)' },
    ],
  },
  {
    id: 'keepalive',
    typeCode: 4,
    title: 'KEEPALIVE',
    accent: 'var(--signal-blue)',
    rfc: 'RFC 4271 §4.4',
    byteSummary: '19 bytes (header only)',
    summary: 'The smallest valid BGP packet. Sent at one-third of the Hold Time (typically every 30 seconds) to prove the TCP session and remote routing daemon remain alive.',
    fields: [
      { key: 'MARKER', value: '16 x 0xFF', note: 'Synchronization bytes present on every BGP frame' },
      { key: 'LENGTH', value: '19 bytes', note: 'Minimum BGP message length; zero payload bytes', accent: 'var(--signal-blue)' },
      { key: 'TYPE', value: '4 (KEEPALIVE)', note: 'Resets the peer hold timer on arrival' },
      { key: 'CADENCE', value: 'Every 30s (Hold Time / 3)', note: 'Missing 3 consecutive keepalives tears down the session' },
    ],
  },
  {
    id: 'notification',
    typeCode: 3,
    title: 'NOTIFICATION',
    accent: 'var(--signal-amber)',
    rfc: 'RFC 4271 §4.5',
    byteSummary: '21+ bytes',
    summary: 'Signals a fatal protocol error, policy violation (such as hitting a max-prefix limit), or administrative shutdown. Sending or receiving NOTIFICATION immediately closes the TCP connection.',
    fields: [
      { key: 'TYPE', value: '3 (NOTIFICATION)', note: 'Fatal error frame' },
      { key: 'ERROR CODE', value: '6 (Cease)', note: 'Common codes: Header, OPEN, UPDATE, Hold Timer, FSM, Cease', accent: 'var(--signal-red)' },
      { key: 'ERROR SUBCODE', value: '1 (Max Prefixes Reached)', note: 'Protects routers from route leaks overflowing RAM', accent: 'var(--signal-amber)' },
      { key: 'RESULT', value: 'Session -> Idle', note: 'All routes from that peer are purged immediately' },
    ],
  },
  {
    id: 'route-refresh',
    typeCode: 5,
    title: 'ROUTE-REFRESH',
    accent: 'var(--signal-purple)',
    rfc: 'RFC 2918',
    byteSummary: '23 bytes',
    summary: 'Requests a peer to re-send its full routing table for a given address family (IPv4 or IPv6) after an operator updates inbound filters, avoiding a disruptive session reset.',
    fields: [
      { key: 'TYPE', value: '5 (ROUTE-REFRESH)', note: 'Negotiated via OPEN capabilities' },
      { key: 'AFI', value: '1 (IPv4) or 2 (IPv6)', note: 'Address Family Identifier', accent: 'var(--signal-purple)' },
      { key: 'SAFI', value: '1 (Unicast)', note: 'Subsequent Address Family Identifier' },
      { key: 'BENEFIT', value: 'Zero packet loss policy reload', note: 'Re-evaluates inbound filters without dropping TCP 179', accent: 'var(--signal-live)' },
    ],
  },
];

export const ADVANCED_TOPICS = [
  {
    category: 'Path & Scalability',
    items: [
      {
        title: 'eBGP vs iBGP',
        url: 'https://www.bgp.us/ibgp-and-ebgp/',
        note: 'External BGP connects independent Autonomous Systems; Internal BGP distributes those external routes inside a single network.',
      },
      {
        title: 'Route Reflection (RFC 4456)',
        url: 'https://datatracker.ietf.org/doc/html/rfc4456',
        note: 'Eliminates the O(n^2) iBGP full-mesh requirement by designating central routers to reflect routes to client peers.',
      },
      {
        title: 'BGP ADD-PATH (RFC 7911)',
        url: 'https://datatracker.ietf.org/doc/html/rfc7911',
        note: 'Advertises multiple candidate paths per prefix instead of only the single best route, improving ECMP and failover speed.',
      },
      {
        title: 'BGP PIC',
        url: 'https://datatracker.ietf.org/doc/html/draft-ietf-rtgwg-bgp-pic',
        note: 'Prefix Independent Convergence pre-installs backup next hops in hardware so failover completes in milliseconds.',
      },
      {
        title: 'Confederations (RFC 5065)',
        url: 'https://datatracker.ietf.org/doc/html/rfc5065',
        note: 'Splits one large AS into private sub-ASes internally while appearing as a single ASN to the outside world.',
      },
    ],
  },
  {
    category: 'Security & Integrity',
    items: [
      {
        title: 'RPKI ROV (RFC 6811)',
        url: 'https://datatracker.ietf.org/doc/html/rfc6811',
        note: 'Validates that the originating ASN and prefix length match a cryptographically signed Route Origin Authorization.',
      },
      {
        title: 'ASPA (Autonomous System Provider Auth)',
        url: 'https://blog.cloudflare.com/aspa-secure-internet/',
        note: 'Signed customer-to-provider records that let routers detect valley-free route leaks and forged AS_PATH hops.',
      },
      {
        title: 'BGPsec (RFC 8205)',
        url: 'https://datatracker.ietf.org/doc/html/rfc8205',
        note: 'Hop-by-hop cryptographic path signing. Strong guarantees, minimal deployment due to router CPU overhead.',
      },
      {
        title: 'BGP OPSEC (RFC 7454)',
        url: 'https://datatracker.ietf.org/doc/html/rfc7454',
        note: 'Operational playbook covering GTSM TTL security, max-prefix limits, bogon filtering, and IRR/RPKI hygiene.',
      },
    ],
  },
  {
    category: 'Traffic Engineering & Monitoring',
    items: [
      {
        title: 'BGP FlowSpec (RFC 5575 / 8955)',
        url: 'https://datatracker.ietf.org/doc/html/rfc8955',
        note: 'Distributes granular L3/L4 firewall filter rules over BGP to block DDoS signatures right at the network edge.',
      },
      {
        title: 'Graceful Restart (RFC 4724)',
        url: 'https://datatracker.ietf.org/doc/html/rfc4724',
        note: 'Keeps forwarding packets using stale forwarding entries while a peer router restarts its control plane.',
      },
      {
        title: 'EVPN (RFC 7432)',
        url: 'https://datatracker.ietf.org/doc/html/rfc7432',
        note: 'Extends MP-BGP to carry Layer 2 MAC and Layer 3 VPN reachability across modern data center fabrics.',
      },
      {
        title: 'BMP Monitoring (RFC 7854)',
        url: 'https://datatracker.ietf.org/doc/html/rfc7854',
        note: 'Streams raw pre-policy and post-policy BGP updates from routers to collectors like RouteViews without affecting forwarding.',
      },
    ],
  },
];

export const TOOLING_RESOURCES = [
  {
    title: 'livemap.kmcd.dev',
    url: 'https://livemap.kmcd.dev/',
    note: 'Live 4K WebGL global BGP map streaming RIPE RIS Live, RouteViews, and Cloudflare Radar alerts.',
  },
  {
    title: 'map.kmcd.dev',
    url: 'https://map.kmcd.dev/',
    note: 'Interactive physical internet map of submarine fiber cables, IXP peering bandwidth, and historical telecom routes.',
  },
  {
    title: 'Cloudflare Radar',
    url: 'https://radar.cloudflare.com/routing',
    note: 'Global routing table visibility, RPKI stats, verified outage reports, and route leak tracking.',
  },
  {
    title: 'PeeringDB',
    url: 'https://www.peeringdb.com/',
    note: 'Public directory of Autonomous Systems, IXP exchange ports, peering policies, and colocation facilities.',
  },
  {
    title: 'Hurricane Electric BGP Toolkit',
    url: 'https://bgp.he.net/',
    note: 'Fast lookup for ASN peers, announced IPv4/IPv6 prefixes, IRR records, and RPKI validity.',
  },
  {
    title: 'RIPE NCC RIS & RouteViews',
    url: 'https://ris-live.ripe.net/',
    note: 'Open global BGP collectors publishing live routing updates and historical MRT dumps for researchers.',
  },
  {
    title: 'Is BGP Safe Yet?',
    url: 'https://isbgpsafeyet.com/',
    note: 'Cloudflare tracker monitoring RPKI Route Origin Validation deployment across major ISPs worldwide.',
  },
  {
    title: 'NANOG & MANRS',
    url: 'https://www.manrs.org/',
    note: 'Operator conference archives and Mutually Agreed Norms for Routing Security.',
  },
];
