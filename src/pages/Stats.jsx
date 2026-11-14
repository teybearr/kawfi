import { useEffect, useState } from 'react';
import { getLogs, deleteLog, updateLog } from '../services/storage';
import { DonutChart, MonthlyBarChart } from '../components/CoffeeChart';
import LogItem from '../components/LogItem';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FIRST_VISITS_SHOWN = 4;

function formatDateHeading(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  const monthDay = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const weekday = date.toLocaleDateString(undefined, { weekday: 'long' });

  // Only call out the year when it isn't the current one.
  const isCurrentYear = date.getFullYear() === new Date().getFullYear();
  return isCurrentYear ? `${monthDay} · ${weekday}` : `${monthDay}, ${date.getFullYear()} · ${weekday}`;
}

function formatMonthYear(ym) {
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

function formatShortDate(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  const md = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return date.getFullYear() === new Date().getFullYear() ? md : `${md}, ${date.getFullYear()}`;
}

export default function Stats() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [view, setView] = useState('overview'); // 'overview' | 'logs'
  const [showAllFirsts, setShowAllFirsts] = useState(false);
  const [filterMonth, setFilterMonth] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterShop, setFilterShop] = useState('all');
  const [sortDir, setSortDir] = useState('desc'); // 'desc' = newest first

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const fetched = await getLogs();
    setLogs(fetched);
    setLoading(false);
  }

  async function handleDelete(id) {
    const confirmed = window.confirm('Delete this coffee log?');
    if (!confirmed) return;

    setDeletingId(id);
    try {
      const updated = await deleteLog(id);
      setLogs(updated);
    } catch (err) {
      console.error('Failed to delete log:', err);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleUpdate(id, updates) {
    const updated = await updateLog(id, updates);
    setLogs(updated);
  }

  if (loading) {
    return (
      <div className="page">
        <p className="empty-state">Brewing up your stats...</p>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="page">
        <h2>your kawfi stats</h2>
        <p className="empty-state">No sips tracked yet — log your first kawfi to see stats here! ☕</p>
      </div>
    );
  }

  // Coffee type breakdown
  const typeCounts = {};
  for (const log of logs) {
    typeCounts[log.coffeeType] = (typeCounts[log.coffeeType] || 0) + 1;
  }
  const typeData = Object.entries(typeCounts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  // Monthly consumption for the current year
  const currentYear = new Date().getFullYear();
  const monthCounts = new Array(12).fill(0);
  for (const log of logs) {
    const d = new Date(`${log.date}T00:00:00`);
    if (d.getFullYear() === currentYear) {
      monthCounts[d.getMonth()] += 1;
    }
  }
  const monthlyData = MONTH_LABELS.map((month, i) => ({ month, count: monthCounts[i] }));
  const peakCount = Math.max(...monthCounts);
  const peakMonth = peakCount > 0 ? MONTH_LABELS[monthCounts.indexOf(peakCount)] : null;

  // Top shop
  const shopCounts = {};
  for (const log of logs) {
    shopCounts[log.shopName] = (shopCounts[log.shopName] || 0) + 1;
  }
  const [topShopName, topShopCount] = Object.entries(shopCounts).sort((a, b) => b[1] - a[1])[0];

  // First log at each shop = the first visit. Compare by date, then by creation time.
  const firstByShop = {};
  for (const log of logs) {
    const key = log.shopName.trim().toLowerCase();
    const current = firstByShop[key];
    if (
      !current ||
      log.date < current.date ||
      (log.date === current.date && log.timestamp < current.timestamp)
    ) {
      firstByShop[key] = log;
    }
  }
  const firstVisits = Object.values(firstByShop).sort(
    (a, b) => b.date.localeCompare(a.date) || b.timestamp - a.timestamp
  );
  const newThisYear = firstVisits.filter(
    (log) => new Date(`${log.date}T00:00:00`).getFullYear() === currentYear
  ).length;
  const visibleFirsts = showAllFirsts ? firstVisits : firstVisits.slice(0, FIRST_VISITS_SHOWN);

  // ---- Logs view: filters + sort ----
  const monthOptions = [...new Set(logs.map((log) => log.date.slice(0, 7)))].sort().reverse();
  const typeOptions = Object.keys(typeCounts).sort((x, y) => x.localeCompare(y));
  const shopOptions = Object.keys(shopCounts).sort((x, y) => x.localeCompare(y));

  // If an edit/delete removes the selected option, fall back to "all"
  const activeMonth = monthOptions.includes(filterMonth) ? filterMonth : 'all';
  const activeType = typeOptions.includes(filterType) ? filterType : 'all';
  const activeShop = shopOptions.includes(filterShop) ? filterShop : 'all';
  const filtersActive = activeMonth !== 'all' || activeType !== 'all' || activeShop !== 'all';

  const dir = sortDir === 'asc' ? 1 : -1;
  const visibleLogs = logs
    .filter(
      (log) =>
        (activeMonth === 'all' || log.date.startsWith(activeMonth)) &&
        (activeType === 'all' || log.coffeeType === activeType) &&
        (activeShop === 'all' || log.shopName === activeShop)
    )
    .sort((x, y) => dir * (x.date.localeCompare(y.date) || x.timestamp - y.timestamp));

  function clearFilters() {
    setFilterMonth('all');
    setFilterType('all');
    setFilterShop('all');
  }

  // Group by date, preserving the sorted order
  const groups = [];
  let currentGroup = null;
  for (const log of visibleLogs) {
    if (!currentGroup || currentGroup.date !== log.date) {
      currentGroup = { date: log.date, items: [] };
      groups.push(currentGroup);
    }
    currentGroup.items.push(log);
  }

  return (
    <div className="page">
      <h2>your kawfi stats</h2>

      <div className="seg" role="tablist" aria-label="Stats view">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'overview'}
          className={`seg-btn ${view === 'overview' ? 'active' : ''}`}
          onClick={() => setView('overview')}
        >
          overview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'logs'}
          className={`seg-btn ${view === 'logs' ? 'active' : ''}`}
          onClick={() => setView('logs')}
        >
          logs
        </button>
      </div>

      {view === 'overview' ? (
        <>
          <h3>Coffee Type Breakdown</h3>
          <DonutChart data={typeData} />

          <h3>{currentYear} Monthly Consumption</h3>
          <MonthlyBarChart data={monthlyData} />
          {peakMonth && (
            <p className="chart-caption">
              busiest month: <strong>{peakMonth}</strong> · {peakCount} {peakCount === 1 ? 'kawfi' : 'kawfis'}
            </p>
          )}

          <h3>Shops</h3>
          <div className="top-shop-card">
            <span className="top-shop-label">most visited</span>
            <span className="top-shop-name">{topShopName}</span>
            <span className="top-shop-count">{topShopCount} logs</span>
          </div>

          <div className="shops-card">
            <div className="shops-head">
              <div>
                <div className="shops-count">{firstVisits.length}</div>
                <div className="shops-count-label">shops tried</div>
              </div>
              {newThisYear > 0 && <span className="shops-new">+{newThisYear} new in {currentYear}</span>}
            </div>

            <ul className="first-list">
              {visibleFirsts.map((log) => (
                <li key={log.id} className="first-item">
                  <span className="first-shop">{log.shopName}</span>
                  <span className="first-meta">
                    first visit · {formatShortDate(log.date)} · {log.coffeeType}
                  </span>
                </li>
              ))}
            </ul>

            {firstVisits.length > FIRST_VISITS_SHOWN && (
              <button
                type="button"
                className="shops-toggle"
                onClick={() => setShowAllFirsts((v) => !v)}
              >
                {showAllFirsts ? 'show less' : `see all ${firstVisits.length} shops`}
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="log-filters">
            <select
              className={`filter-select ${activeMonth !== 'all' ? 'is-active' : ''}`}
              value={activeMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              aria-label="Filter by month"
            >
              <option value="all">all months</option>
              {monthOptions.map((ym) => (
                <option key={ym} value={ym}>
                  {formatMonthYear(ym)}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="filter-sort"
              onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
              aria-label={`Sorted ${sortDir === 'desc' ? 'newest' : 'oldest'} first. Tap to reverse.`}
            >
              {sortDir === 'desc' ? 'newest first ↓' : 'oldest first ↑'}
            </button>

            <select
              className={`filter-select ${activeType !== 'all' ? 'is-active' : ''}`}
              value={activeType}
              onChange={(e) => setFilterType(e.target.value)}
              aria-label="Filter by coffee type"
            >
              <option value="all">all coffees</option>
              {typeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              className={`filter-select ${activeShop !== 'all' ? 'is-active' : ''}`}
              value={activeShop}
              onChange={(e) => setFilterShop(e.target.value)}
              aria-label="Filter by shop"
            >
              <option value="all">all shops</option>
              {shopOptions.map((shop) => (
                <option key={shop} value={shop}>
                  {shop}
                </option>
              ))}
            </select>
          </div>

          <div className="filters-meta">
            <p className="log-count">
              {filtersActive ? `${visibleLogs.length} of ${logs.length} logs` : `${logs.length} total logs`}
            </p>
            {filtersActive && (
              <button type="button" className="filters-clear" onClick={clearFilters}>
                clear filters
              </button>
            )}
          </div>

          {groups.length === 0 && (
            <p className="empty-state">No kawfis match those filters ☕</p>
          )}

          {groups.map((group) => (
            <div key={group.date} className="history-group log-card">
              <h4 className="history-date">{formatDateHeading(group.date)}</h4>
              <ul className="activity-feed">
                {group.items.map((log) => (
                  <LogItem
                    key={log.id}
                    log={log}
                    onDelete={handleDelete}
                    onUpdate={handleUpdate}
                    deleting={deletingId === log.id}
                  />
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
    </div>
  );
}