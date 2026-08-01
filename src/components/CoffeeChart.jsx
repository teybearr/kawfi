const COLORS = [
  '#ff8fc7', '#ffb6d9', '#c77dff', '#7dc4ff',
  '#7dffcf', '#ffd97d', '#ff7d7d', '#a0a0ff',
];

/**
 * Custom SVG donut chart. data: [{ label, count }]
 */
export function DonutChart({ data }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const radius = 60;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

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

  return (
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

      <ul className="donut-legend">
        {data.map((d, i) => (
          <li key={d.label}>
            <span className="legend-swatch" style={{ background: COLORS[i % COLORS.length] }} />
            {d.label} <span className="legend-count">({d.count})</span>
          </li>
        ))}
      </ul>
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