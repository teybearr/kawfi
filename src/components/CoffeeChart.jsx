import { useState } from 'react';

const COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];
const OTHER_COLOR = '#D8C3B3';
const TOP_N = 5; // slices/rows shown before everything else is grouped into "other"

/**
 * Donut chart of coffee types. data: [{ label, count }] sorted high → low.
 * Only the top TOP_N types get their own slice; the long tail is grouped into
 * one "other" slice, which expands in the legend to show every remaining type.
 */
export function DonutChart({ data }) {
  const [showRest, setShowRest] = useState(false);

  const total = data.reduce((sum, d) => sum + d.count, 0);
  const top = data.slice(0, TOP_N);
  const rest = data.slice(TOP_N);
  const restCount = rest.reduce((sum, d) => sum + d.count, 0);

  const slices = top.map((d, i) => ({ ...d, color: COLORS[i % COLORS.length] }));
  if (rest.length > 0) {
    slices.push({
      label: `${rest.length} other ${rest.length === 1 ? 'type' : 'types'}`,
      count: restCount,
      color: OTHER_COLOR,
    });
  }

  const radius = 60;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;
  const GAP = 2; // small breathing gap between slices

  let offsetAccum = 0;
  const segments = slices.map((s) => {
    const fraction = total > 0 ? s.count / total : 0;
    const full = fraction * circumference;
    const dash = Math.max(full - (slices.length > 1 ? GAP : 0), 0);
    const seg = {
      key: s.label,
      color: s.color,
      dash,
      gap: circumference - dash,
      offset: -offsetAccum,
    };
    offsetAccum += full;
    return seg;
  });

  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  return (
    <div>
      <div className="donut-chart-wrap">
        <svg viewBox="0 0 160 160" width="168" height="168" role="img" aria-label={`${total} coffees logged`}>
          <g transform="rotate(-90 80 80)">
            {segments.map((s) => (
              <circle
                key={s.key}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={s.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${s.dash} ${s.gap}`}
                strokeDashoffset={s.offset}
              />
            ))}
          </g>
          <text x="80" y="78" textAnchor="middle" dominantBaseline="middle" className="donut-center-text">
            {total}
          </text>
          <text x="80" y="102" textAnchor="middle" className="donut-center-sub">
            logged
          </text>
        </svg>
      </div>

      <ul className="type-list">
        {top.map((d, i) => (
          <li key={d.label}>
            <div className="type-row">
              <span className="type-swatch" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="type-name">{d.label}</span>
              <span className="type-count">{d.count}</span>
              <span className="type-pct">{pct(d.count)}%</span>
            </div>
          </li>
        ))}

        {rest.length > 0 && (
          <li>
            <button
              type="button"
              className="type-row type-row--other"
              aria-expanded={showRest}
              onClick={() => setShowRest((v) => !v)}
            >
              <span className="type-swatch" style={{ background: OTHER_COLOR }} />
              <span className="type-name">
                {rest.length} other {rest.length === 1 ? 'type' : 'types'}
              </span>
              <span className="type-count">{restCount}</span>
              <span className="type-pct">{pct(restCount)}%</span>
              <span className="type-chevron" aria-hidden="true">▾</span>
            </button>

            {showRest && (
              <ul className="type-rest">
                {rest.map((d) => (
                  <li key={d.label}>
                    <span className="type-name">{d.label}</span>
                    <span className="type-count">{d.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )}
      </ul>
    </div>
  );
}

/**
 * CSS-based monthly bar chart. data: [{ month, count }] for Jan–Dec.
 * The current month is highlighted; the peak and current months show their value.
 */
export function MonthlyBarChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const currentIdx = new Date().getMonth();

  return (
    <div className="bar-chart">
      {data.map((d, i) => {
        const isCurrent = i === currentIdx;
        const showValue = d.count > 0 && (isCurrent || d.count === max);
        return (
          <div className="bar-col" key={d.month}>
            <div
              className={`bar-fill ${isCurrent ? 'bar-fill--current' : ''}`}
              style={{ height: `${(d.count / max) * 100}%` }}
              title={`${d.month}: ${d.count}`}
            >
              {showValue && <span className="bar-value">{d.count}</span>}
            </div>
            <span className={`bar-label ${isCurrent ? 'bar-label--current' : ''}`}>{d.month}</span>
          </div>
        );
      })}
    </div>
  );
}