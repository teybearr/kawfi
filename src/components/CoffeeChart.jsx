import { useState } from 'react';

const COLORS = [
  'var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)',
  'var(--chart-5)', 'var(--chart-6)', 'var(--chart-7)', 'var(--chart-8)',
];

const LEGEND_LIMIT = 6;

/**
 * Custom SVG donut chart. data: [{ label, count }]
 * Renders the full arc breakdown, plus a legend limited to the top
 * LEGEND_LIMIT items with a "See full list" accordion for the rest.
 */
export function DonutChart({ data }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const radius = 60;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

  const [expanded, setExpanded] = useState(false);

  let offsetAccum = 0;
  const segments = data.map((d, i) => {
    const fraction = total > 0 ? d.count / total : 0;
    const dash = fraction * circumference;
    const segment = {
      key: d.label,
      color: COLORS[i % COLORS.length],
      dash,
      gap: circumference - dash,
      offset: -offsetAccum,
    };
    offsetAccum += dash;
    return segment;
  });

  const visibleData = expanded ? data : data.slice(0, LEGEND_LIMIT);
  const hiddenCount = data.length - LEGEND_LIMIT;

  return (
    <div>
      <div className="donut-chart-wrap">
        <svg viewBox="0 0 160 160" width="160" height="160">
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
          <text x="80" y="80" textAnchor="middle" dominantBaseline="middle" className="donut-center-text">
            {total}
          </text>
        </svg>
      </div>

      <div className="legend-grid">
        {visibleData.map((d, i) => (
          <div className="legend-card" key={d.label}>
            <span className="legend-swatch" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="legend-name">{d.label}</span>
            <span className="legend-count">{d.count}</span>
          </div>
        ))}
      </div>

      {hiddenCount > 0 && (
        <button
          type="button"
          className="legend-toggle"
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded ? 'Show less' : `See full list (+${hiddenCount} more)`}
        </button>
      )}
    </div>
  );
}

/**
 * CSS-based monthly bar chart. data: [{ month, count }]
 */
export function MonthlyBarChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="bar-chart">
      {data.map((d) => (
        <div className="bar-col" key={d.month}>
          <div
            className="bar-fill"
            style={{ height: `${(d.count / max) * 100}%` }}
            title={`${d.month}: ${d.count}`}
          />
          <span className="bar-label">{d.month}</span>
        </div>
      ))}
    </div>
  );
}