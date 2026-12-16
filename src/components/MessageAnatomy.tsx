import { useState } from 'react';
import { BGP_MESSAGE_SPECS } from '../data/guideData';

export function MessageAnatomy() {
  const [selectedId, setSelectedId] = useState(BGP_MESSAGE_SPECS[0].id);
  const spec = BGP_MESSAGE_SPECS.find((m) => m.id === selectedId) ?? BGP_MESSAGE_SPECS[0];

  return (
    <div className="hud-panel overflow-hidden">
      {/* Tabs */}
      <div
        className="flex flex-wrap border-b border-[var(--border)] bg-[var(--surface-subtle)] px-2 pt-2 gap-1"
        role="tablist"
        aria-label="BGP message types"
      >
        {BGP_MESSAGE_SPECS.map((item) => {
          const active = item.id === spec.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(item.id)}
              className="px-3.5 py-2 text-xs font-mono-num font-semibold uppercase tracking-[0.05em] rounded-t-[6px] border border-b-0 transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--surface)' : 'transparent',
                borderColor: active ? 'var(--border)' : 'transparent',
                color: active ? item.accent : 'var(--text-muted)',
                marginBottom: active ? '-1px' : '0',
              }}
            >
              {item.title}
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="p-4 sm:p-6 space-y-5" role="tabpanel">
        {/* Wire-format header strip */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num text-[var(--text-muted)]">
            <span>BGP-4 WIRE FRAME LAYOUT (19-BYTE COMMON HEADER + PAYLOAD)</span>
            <span style={{ color: spec.accent }}>
              {spec.rfc} · {spec.byteSummary}
            </span>
          </div>
          <div className="grid grid-cols-12 gap-1 font-mono-num text-[0.72rem]">
            <div className="col-span-5 sm:col-span-4 px-2.5 py-2 rounded-[4px] border border-[var(--border)] bg-[var(--surface-diagram)]">
              <div className="text-[0.65rem] text-[var(--text-muted)]">16 BYTES</div>
              <div className="text-[var(--text-primary)] font-semibold truncate">Marker (0xFF...)</div>
            </div>
            <div className="col-span-3 sm:col-span-2 px-2.5 py-2 rounded-[4px] border border-[var(--border)] bg-[var(--surface-diagram)]">
              <div className="text-[0.65rem] text-[var(--text-muted)]">2 BYTES</div>
              <div className="text-[var(--text-primary)] font-semibold truncate">Length</div>
            </div>
            <div
              className="col-span-4 sm:col-span-2 px-2.5 py-2 rounded-[4px] border bg-[var(--surface-diagram)]"
              style={{ borderColor: spec.accent }}
            >
              <div className="text-[0.65rem] text-[var(--text-muted)]">1 BYTE</div>
              <div className="font-bold truncate" style={{ color: spec.accent }}>
                Type = {spec.typeCode}
              </div>
            </div>
            <div className="col-span-12 sm:col-span-4 px-2.5 py-2 rounded-[4px] border border-[var(--border)] bg-[var(--surface-subtle)]">
              <div className="text-[0.65rem] text-[var(--text-muted)]">
                {spec.id === 'keepalive' ? '0 BYTES' : 'VARIABLE'}
              </div>
              <div className="text-[var(--text-secondary)] font-semibold truncate">
                {spec.id === 'keepalive' ? 'No payload (header only)' : `${spec.title} Payload`}
              </div>
            </div>
          </div>
        </div>

        {/* Fields + Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 overflow-x-auto border border-[var(--border)] rounded-[6px] bg-[var(--surface-diagram)]">
            <table className="w-full text-left border-collapse">
              <caption className="sr-only">{spec.title} message fields</caption>
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)]">
                  <th className="py-2.5 px-3.5 font-mono-num text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Field
                  </th>
                  <th className="py-2.5 px-3.5 font-mono-num text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Sample Value
                  </th>
                  <th className="py-2.5 px-3.5 font-mono-num text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)] hidden sm:table-cell">
                    Role
                  </th>
                </tr>
              </thead>
              <tbody className="text-xs font-mono-num">
                {spec.fields.map((field) => (
                  <tr
                    key={field.key}
                    className="border-b border-[var(--border-subtle)] last:border-0"
                  >
                    <td className="py-2.5 px-3.5 font-semibold text-[var(--text-muted)] whitespace-nowrap">
                      {field.key}
                    </td>
                    <td
                      className="py-2.5 px-3.5 font-semibold"
                      style={{ color: field.accent ?? 'var(--text-primary)' }}
                    >
                      {field.value}
                    </td>
                    <td className="py-2.5 px-3.5 font-sans text-[var(--text-secondary)] hidden sm:table-cell">
                      {field.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="hud-subpanel p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: spec.accent }}
                aria-hidden="true"
              />
              <h4 className="m-0 font-display font-bold uppercase tracking-[0.04em] text-lg text-[var(--text-primary)]">
                {spec.title}
              </h4>
            </div>
            <p className="m-0 text-sm text-[var(--text-secondary)] leading-relaxed">{spec.summary}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
