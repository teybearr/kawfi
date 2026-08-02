import { useEffect, useState } from 'react';
import { getLogs, deleteLog, updateLog } from '../services/storage';
import { DonutChart, MonthlyBarChart } from '../components/CoffeeChart';
import LogItem from '../components/LogItem';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDateHeading(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  const monthDay = date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
  const weekday = date.toLocaleDateString(undefined, { weekday: 'long' });

  // Only call out the year when it isn't the current one, to keep the
  // common case ("May 21 · Thursday") clean without losing clarity
  // for older entries.
  const isCurrentYear = date.getFullYear() === new Date().getFullYear();
  return isCurrentYear ? `${monthDay} · ${weekday}` : `${monthDay}, ${date.getFullYear()} · ${weekday}`;
}

export default function Stats() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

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

  // Top shop
  const shopCounts = {};
  for (const log of logs) {
    shopCounts[log.shopName] = (shopCounts[log.shopName] || 0) + 1;
  }
  const [topShopName, topShopCount] = Object.entries(shopCounts).sort((a, b) => b[1] - a[1])[0];

  // Group logs by date for the full log list, preserving desc order from getLogs()
  const groups = [];
  let currentGroup = null;
  for (const log of logs) {
    if (!currentGroup || currentGroup.date !== log.date) {
      currentGroup = { date: log.date, items: [] };
      groups.push(currentGroup);
    }
    currentGroup.items.push(log);
  }

  return (
    <div className="page">
      <h2>your kawfi stats</h2>

      <h3>Coffee Type Breakdown</h3>
      <DonutChart data={typeData} />

      <h3>{currentYear} Monthly Consumption</h3>
      <MonthlyBarChart data={monthlyData} />

      <h3>Top Coffee Shop</h3>
      <div className="top-shop-card">
        <span className="top-shop-name">{topShopName}</span>
        <span className="top-shop-count">{topShopCount} logs</span>
      </div>

      <h3>All Coffee Logs</h3>
      <p className="log-count">{logs.length} total logs</p>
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
    </div>
  );
}