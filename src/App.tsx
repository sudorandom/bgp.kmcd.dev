import React, { useState, useEffect, useMemo } from 'react';
import { Activity, Database, Search, Moon, Sun, AlertTriangle, RadioTower } from 'lucide-react';

// --- MOCK DATA SIMULATION ---
const MOCK_ASN_INDEX: Record<string, string> = {
  '15169': 'Google LLC',
  '13335': 'Cloudflare, Inc.',
  '2914': 'NTT America, Inc.',
  '16509': 'Amazon.com, Inc.',
  '3356': 'Level 3 Parent, LLC',
};

const MOCK_EVENT_FILES: Record<string, any[]> = {
  '/asn/2023-10-26/15169.json': [
    { type: 'LEAK', timestamp: '10:05:12', prefix: '8.8.8.0/24', peer: '2914', details: 'Route leaked via NTT' },
    { type: 'FLAP', timestamp: '12:30:01', prefix: '104.16.0.0/12', peer: '3356', details: 'Unstable path detected' },
  ],
  '/asn/2023-10-26/13335.json': [
    { type: 'HIJACK', timestamp: '08:15:22', prefix: '1.1.1.0/24', origin: '16509', details: 'Invalid origin AS detected' },
  ],
  // CIDR Bucketed File: covers everything under 8.8.0.0/16
  '/prefix/2023-10-26/ipv4/8.8.json': [ 
    { type: 'OUTAGE', timestamp: '14:00:55', prefix: '8.8.8.0/24', origin: '15169', details: 'Prefix withdrawn' },
    { type: 'OUTAGE', timestamp: '14:02:10', prefix: '8.8.4.0/24', origin: '15169', details: 'Prefix withdrawn' },
    { type: 'DDOS', timestamp: '16:45:00', prefix: '8.8.12.0/24', origin: '15169', details: 'Traffic volume spike' }
  ],
};

const simulateFetch = (path: string): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (MOCK_EVENT_FILES[path]) {
        resolve(MOCK_EVENT_FILES[path]);
      } else {
        reject(new Error(`404: File not found`));
      }
    }, 600); // Simulate network latency
  });
};

// --- CIDR FILTERING LOGIC ---
const isPrefixIncluded = (searchPrefix: string, targetPrefix: string) => {
  if (!searchPrefix || !targetPrefix) return false;
  
  // Normalize user input from URL (e.g., 8.8.8.0-24 -> 8.8.8.0/24)
  const normalizedSearch = searchPrefix.replace('-', '/');
  const normalizedTarget = targetPrefix.replace('-', '/');
  
  if (normalizedSearch === normalizedTarget) return true;

  const [searchIP, searchMask] = normalizedSearch.split('/');
  const [targetIP] = normalizedTarget.split('/');

  const searchOctets = searchIP.split('.');
  const targetOctets = targetIP.split('.');

  // Basic mock check for demonstration purposes
  if (searchMask === '16' && searchOctets[0] === targetOctets[0] && searchOctets[1] === targetOctets[1]) return true;
  if (searchMask === '24' && searchOctets.slice(0,3).join('.') === targetOctets.slice(0,3).join('.')) return true;

  return false;
};

// --- COMPONENTS ---

export default function App() {
  const [isDark, setIsDark] = useState(true);
  // Manage routing completely in internal state to avoid iframe blob hash errors
  const [currentPath, setCurrentPath] = useState('/');

  const navigate = (path: string) => {
    setCurrentPath(path);
  };

  const toggleTheme = () => setIsDark(!isDark);

  // Parse custom routing
  const parts = currentPath.split('/').filter(Boolean);
  const currentView = parts[0] || 'stream'; // stream, asn, prefix
  const dateParam = parts[1] || '2023-10-26';
  const idParam = parts[2] || '';

  return (
    <div className={`${isDark ? 'dark' : ''} min-h-screen font-sans transition-colors duration-300`}>
      <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-[#050509] dark:text-[#c0c0f0]">
        
        {/* Sidebar Navigation */}
        <aside className="w-64 border-r border-slate-200 dark:border-[#1a1a2e] bg-white dark:bg-[#0a0a12] p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 mb-8 mt-2 px-2">
            <RadioTower className="text-blue-600 dark:text-[#00f2fe]" size={24} />
            <h1 className="font-bold text-lg tracking-wide text-slate-800 dark:text-[#00f2fe]">bgp.kmcd.dev</h1>
          </div>

          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/'); }} className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${currentView === 'stream' ? 'bg-blue-50 text-blue-700 dark:bg-[#1a1a2e] dark:text-[#00f2fe] font-semibold' : 'hover:bg-slate-100 dark:hover:bg-[#12121e]'}`}>
            <Activity size={18} />
            Live Stream
          </a>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/asn/2023-10-26'); }} className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${currentView === 'asn' ? 'bg-blue-50 text-blue-700 dark:bg-[#1a1a2e] dark:text-[#00f2fe] font-semibold' : 'hover:bg-slate-100 dark:hover:bg-[#12121e]'}`}>
            <Database size={18} />
            ASN Archive
          </a>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/prefix/2023-10-26'); }} className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${currentView === 'prefix' ? 'bg-blue-50 text-blue-700 dark:bg-[#1a1a2e] dark:text-[#00f2fe] font-semibold' : 'hover:bg-slate-100 dark:hover:bg-[#12121e]'}`}>
            <Search size={18} />
            Prefix Archive
          </a>

          <div className="mt-auto">
            <button 
              onClick={toggleTheme}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 dark:border-[#1a1a2e] rounded-md hover:bg-slate-100 dark:hover:bg-[#12121e] transition-colors"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            {currentView === 'stream' && <StreamView />}
            {(currentView === 'asn' || currentView === 'prefix') && (
              <ArchiveView type={currentView.toUpperCase()} date={dateParam} id={idParam} navigate={navigate} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

// --- SUBVIEWS ---

function StreamView() {
  const [streamStatus, setStreamStatus] = useState('LOADING');

  return (
    <div className="animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Global Internet Status</h2>
      
      <div className={`bg-white dark:bg-[#0a0a12] border-2 rounded-lg p-6 relative overflow-hidden transition-colors duration-300 ${
        streamStatus === 'ACTIVE' 
          ? 'border-green-500/50 dark:border-[#00ff41]/40 shadow-[0_0_15px_rgba(34,197,94,0.1)] dark:shadow-[0_0_15px_rgba(0,255,65,0.1)]'
          : streamStatus === 'OFFLINE'
          ? 'border-rose-500/50 dark:border-[#ff0055]/40 shadow-[0_0_15px_rgba(243,24,71,0.1)] dark:shadow-[0_0_15px_rgba(255,0,85,0.1)]'
          : 'border-slate-500/50 dark:border-slate-500/40'
      }`}>
        <div className="flex items-center gap-3 mb-6">
          <div className={`w-3 h-3 rounded-full ${
            streamStatus === 'ACTIVE' ? 'bg-green-500 dark:bg-[#00ff41] animate-pulse shadow-[0_0_8px_rgba(0,255,65,0.8)]' :
            streamStatus === 'OFFLINE' ? 'bg-rose-500 dark:bg-[#ff0055]' :
            'bg-slate-500 animate-pulse'
          }`}></div>
          <span className={`font-bold tracking-widest ${
            streamStatus === 'ACTIVE' ? 'text-green-700 dark:text-[#00ff41]' :
            streamStatus === 'OFFLINE' ? 'text-rose-700 dark:text-[#ff0055]' :
            'text-slate-600 dark:text-slate-400'
          }`}>
            {streamStatus === 'LOADING' ? 'CONNECTING...' : `STREAM ${streamStatus}`}
          </span>
        </div>
        
        <div className="relative w-full aspect-video rounded-md overflow-hidden bg-slate-100 dark:bg-[#050509] border border-slate-200 dark:border-[#1a1a2e]">
          <iframe 
            src="https://www.youtube.com/embed/live_stream?channel=UCA9eO4Gt-Ua6lAEGzWQHQFA" 
            className="absolute top-0 left-0 w-full h-full"
            frameBorder="0"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            onLoad={() => setStreamStatus('ACTIVE')}
            onError={() => setStreamStatus('OFFLINE')}
          ></iframe>
        </div>
      </div>
    </div>
  );
}

function ArchiveView({ type, date, id: rawId, navigate }: { type: string, date: string, id: string, navigate: (path: string) => void }) {
  // Normalize ASN input (e.g., AS15169 or ASN15169 -> 15169)
  const id = useMemo(() => {
    if (!rawId) return '';
    if (type === 'ASN') return rawId.replace(/^asn?\s*/i, '');
    return rawId;
  }, [rawId, type]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [searchInput, setSearchInput] = useState(id ? id.replace('-', '/') : '');
  const [fetchDebugPath, setFetchDebugPath] = useState('');

  // The critical bucketing logic happens here before fetching
  const staticPath = useMemo(() => {
    if (!id || !date) return null;

    if (type === 'ASN') {
      return `/asn/${date}/${id}.json`;
    } else if (type === 'PREFIX') {
      const normalizedPrefix = id.replace('-', '/');
      const [ip] = normalizedPrefix.split('/'); 
      const bucket = ip.split('.').slice(0, 2).join('.'); // Creates a /16 bucket string
      return `/prefix/${date}/ipv4/${bucket}.json`; 
    }
    return null;
  }, [id, date, type]);

  useEffect(() => {
    setSearchInput(id ? id.replace('-', '/') : '');
  }, [id]);

  useEffect(() => {
    if (staticPath) {
      setLoading(true);
      setError(null);
      setFetchDebugPath(staticPath);
      
      simulateFetch(staticPath)
        .then(data => {
          if (type === 'PREFIX') {
            // Frontend Filtering
            const filteredData = data.filter(evt => isPrefixIncluded(id, evt.prefix));
            setEvents(filteredData);
          } else {
            setEvents(data);
          }
        })
        .catch(err => {
          setError(err.message);
          setEvents([]);
        })
        .finally(() => setLoading(false));
    } else {
      setEvents([]);
      setFetchDebugPath('');
    }
  }, [staticPath, id, type]);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchInput) {
      let safeId = searchInput.trim();
      if (type === 'ASN') {
        safeId = safeId.replace(/^asn?\s*/i, '');
      } else {
        safeId = safeId.replace(/\//g, '-');
      }
      navigate(`/${type.toLowerCase()}/${date}/${safeId}`);
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    if (id) {
      navigate(`/${type.toLowerCase()}/${newDate}/${id}`);
    } else {
      navigate(`/${type.toLowerCase()}/${newDate}`);
    }
  };

  return (
    <div className="animate-in fade-in duration-300">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white capitalize">{type.toLowerCase()} Event Archive</h2>
      
      {/* Control Panel */}
      <div className="bg-white dark:bg-[#0a0a12] border border-slate-200 dark:border-[#1a1a2e] rounded-lg p-5 mb-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Date Segment</label>
            <input 
              type="date" 
              value={date} 
              onChange={handleDateChange}
              className="w-full bg-slate-50 dark:bg-[#050509] border border-slate-200 dark:border-[#1a1a2e] rounded px-3 py-2 text-slate-800 dark:text-[#c0c0f0] focus:outline-none focus:border-blue-500 dark:focus:border-[#00f2fe]"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
              Search {type === 'ASN' ? 'AS Number' : 'Prefix (e.g. 8.8.8.0/24)'}
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder={type === 'ASN' ? "Try 15169 or 13335..." : "Try 8.8.8.0/24..."}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearch}
                className="w-full bg-slate-50 dark:bg-[#050509] border border-slate-200 dark:border-[#1a1a2e] rounded pl-10 pr-4 py-2 text-slate-800 dark:text-[#c0c0f0] focus:outline-none focus:border-blue-500 dark:focus:border-[#00f2fe] placeholder:text-slate-400 dark:placeholder:text-[#c0c0f0]/30"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results Panel */}
      <div className="bg-white dark:bg-[#0a0a12] border border-slate-200 dark:border-[#1a1a2e] rounded-lg p-6 shadow-sm min-h-[400px]">
        {id && (
          <div className="border-b border-slate-100 dark:border-[#1a1a2e] pb-4 mb-4">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
              {type === 'ASN' ? (
                <>Events for {MOCK_ASN_INDEX[id] || `AS${id}`} <span className="text-slate-400 font-normal text-sm ml-2">({date})</span></>
              ) : (
                <>Events for {id.replace('-', '/')} <span className="text-slate-400 font-normal text-sm ml-2">({date})</span></>
              )}
            </h3>
            {fetchDebugPath && (
              <div className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-2">
                <Database size={12} />
                Client fetched static bucket: <span className="text-blue-600 dark:text-[#00f2fe]">{fetchDebugPath}</span>
                {type === 'PREFIX' && ' (Filtered locally)'}
              </div>
            )}
          </div>
        )}

        {!id && (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
            <Search size={48} className="mb-4 opacity-50" />
            <p>Enter a query above to fetch the static segment.</p>
          </div>
        )}

        {loading && (
          <div className="py-12 flex flex-col items-center justify-center text-blue-600 dark:text-[#00f2fe] animate-pulse">
            <Database size={32} className="mb-3" />
            <p className="font-mono text-sm">Fetching chunk from CDN...</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-md text-rose-600 dark:text-rose-400 flex items-start gap-3">
            <AlertTriangle size={20} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Fetch Failed</p>
              <p className="text-sm opacity-90">{error}. This chunk might not exist for the selected date.</p>
            </div>
          </div>
        )}

        {!loading && !error && id && events.length === 0 && (
          <div className="py-12 text-center text-slate-500 font-medium">
            No anomalous events found in this bucket.
          </div>
        )}

        {!loading && !error && events.map((evt, idx) => (
          <div key={idx} className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-slate-100 dark:border-[#1a1a2e] last:border-0 hover:bg-slate-50 dark:hover:bg-[#12121e] px-2 rounded -mx-2 transition-colors group">
            <div className="flex items-center gap-4 mb-2 sm:mb-0">
              <span className={`font-mono font-bold px-2.5 py-1 rounded text-xs border
                ${['HIJACK', 'OUTAGE', 'LEAK'].includes(evt.type) 
                  ? 'border-rose-500 text-rose-600 dark:text-[#ff0055] dark:border-[#ff0055]/50 bg-rose-50 dark:bg-[#ff0055]/10' 
                  : 'border-amber-500 text-amber-600 dark:text-amber-400 dark:border-amber-400/50 bg-amber-50 dark:bg-amber-400/10'}
              `}>
                {evt.type}
              </span>
              <div>
                <div className="font-bold text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-[#00f2fe] transition-colors">
                  {evt.prefix}
                </div>
                <div className="text-xs text-slate-500">{evt.details}</div>
              </div>
            </div>
            
            <div className="text-left sm:text-right font-mono text-sm">
              <div className="text-slate-600 dark:text-[#c0c0f0]">{evt.timestamp} UTC</div>
              {evt.origin && (
                <div className="text-xs text-slate-500">
                  Origin: AS{evt.origin} <span className="opacity-70">({MOCK_ASN_INDEX[evt.origin]})</span>
                </div>
              )}
              {evt.peer && (
                <div className="text-xs text-slate-500">
                  Peer: AS{evt.peer} <span className="opacity-70">({MOCK_ASN_INDEX[evt.peer]})</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
