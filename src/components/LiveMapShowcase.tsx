import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Radio } from 'lucide-react';
import { LIVEMAP_CAPTURES } from '../data/guideData';

export function LiveMapShowcase() {
  const [activeId, setActiveId] = useState(LIVEMAP_CAPTURES[0].id);
  const active = LIVEMAP_CAPTURES.find((c) => c.id === activeId) ?? LIVEMAP_CAPTURES[0];

  return (
    <section className="space-y-4 min-w-0" aria-label="Introduction and live global BGP map preview">
      {/* Opening Thesis Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-4xl min-w-0">
          <h1
            className="font-display font-bold uppercase tracking-[0.025em] leading-[1.04] text-[var(--text-primary)]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.7rem)' }}
          >
            How the Internet Routes Traffic
          </h1>
          <p className="prose-copy text-[0.98rem]">
            The Border Gateway Protocol binds more than 80,000 independent networks into one global
            internet. Explore the mechanics behind every pulse, outage beacon, and security lens
            shown on{' '}
            <a
              href="https://livemap.kmcd.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="prose-link"
            >
              livemap.kmcd.dev
            </a>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="https://livemap.kmcd.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <Radio size={15} aria-hidden="true" />
            <span>Watch Live Map</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <a href="#bgp-in-action" className="btn btn-secondary">
            <span>Interactive Diagrams</span>
            <ArrowDownRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* 16:9 Stream Screenshot Stage linking to livemap.kmcd.dev */}
      <div className="hud-panel overflow-hidden">
        <a
          href="https://livemap.kmcd.dev/"
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block w-full aspect-[16/9] bg-[#02050a] overflow-hidden"
          aria-label={`Open livemap.kmcd.dev (${active.title} stream preview)`}
        >
          <img
            src={active.src}
            alt={`${active.title}: ${active.caption}`}
            className="w-full h-full object-cover block transition-transform duration-300 ease-out group-hover:scale-[1.012]"
          />

          <span
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] text-xs font-semibold border transition-colors"
            style={{
              backgroundColor: 'rgba(3, 6, 12, 0.86)',
              borderColor: 'rgba(154, 204, 250, 0.36)',
              color: '#f4f8fd',
            }}
          >
            <span>Open livemap.kmcd.dev</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </span>
        </a>

        {/* Stage Caption & Lens Switcher Bar (matching livemap.kmcd.dev stage bar) */}
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-3 py-3 sm:px-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-0.5">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <span className="mono-tag">{active.panelTag}</span>
              <p className="m-0 text-sm text-[var(--text-secondary)] leading-snug">
                {active.caption}
              </p>
            </div>
            <a
              href={`#${active.sectionId}`}
              className="prose-link text-xs shrink-0"
            >
              Read section
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {LIVEMAP_CAPTURES.map((cap) => {
              const isSelected = cap.id === active.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setActiveId(cap.id)}
                  aria-pressed={isSelected}
                  className="min-w-0 flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-[6px] text-left border transition-colors cursor-pointer overflow-hidden"
                  style={{
                    backgroundColor: isSelected ? 'var(--signal-cyan-soft)' : 'transparent',
                    borderColor: isSelected ? 'var(--signal-cyan-border)' : 'var(--border-subtle)',
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: cap.dotColor }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-bold uppercase tracking-[0.03em] text-[0.88rem] sm:text-[0.95rem] leading-tight text-[var(--text-primary)] truncate">
                      {cap.title}
                    </span>
                    <span className="hidden sm:block font-mono-num text-[0.68rem] uppercase tracking-[0.05em] text-[var(--text-muted)] truncate mt-0.5">
                      {cap.panelTag}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
