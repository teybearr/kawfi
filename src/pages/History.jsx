import { useEffect, useState } from 'react';
import { getLogs, deleteLog } from '../services/storage';

function formatDateHeading(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function History() {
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

  if (loading) {
    return (
      <div className="page">
        <p className="empty-state">Loading all your coffee logs...</p>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="page">
        <h2>all your kawfi</h2>
        <p className="empty-state">No logs yet — go log your first coffee! ☕</p>
      </div>
    );
  }

  // Group logs by date, preserving the desc order already returned by getLogs()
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
      <h2>all your kawfi</h2>
      <p className="log-count">{logs.length} total logs</p>

      {groups.map((group) => (
        <div key={group.date} className="history-group">
          <h4 className="history-date">{formatDateHeading(group.date)}</h4>
          <ul className="activity-feed">
            {group.items.map((log) => (
              <li key={log.id} className="activity-item">
                <span className="activity-time">{log.time}</span>
                <span className="activity-type">{log.coffeeType}</span>
                <span className="activity-shop">{log.shopName}</span>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(log.id)}
                  disabled={deletingId === log.id}
                  aria-label="Delete this log"
                >
                  {deletingId === log.id ? '...' : '✕'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}