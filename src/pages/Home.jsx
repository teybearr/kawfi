import { useEffect, useState } from 'react';
import { getLogs, calculateStreak, deleteLog, updateLog } from '../services/storage';
import StatCard from '../components/StatCard';
import LogItem from '../components/LogItem';

function getTodayString() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export default function Home() {
  const [logs, setLogs] = useState([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const [fetchedLogs, currentStreak] = await Promise.all([
      getLogs(),
      calculateStreak(),
    ]);
    setLogs(fetchedLogs);
    setStreak(currentStreak);
    setLoading(false);
  }

  async function handleDelete(id) {
    const confirmed = window.confirm('Delete this coffee log?');
    if (!confirmed) return;

    setDeletingId(id);
    try {
      const updatedLogs = await deleteLog(id);
      setLogs(updatedLogs);
      setStreak(await calculateStreak());
    } catch (err) {
      console.error('Failed to delete log:', err);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleUpdate(id, updates) {
    const updatedLogs = await updateLog(id, updates);
    setLogs(updatedLogs);
    setStreak(await calculateStreak());
  }

  const currentYear = new Date().getFullYear();
  const yearlyTotal = logs.filter(
    (log) => new Date(`${log.date}T00:00:00`).getFullYear() === currentYear
  ).length;

  const today = getTodayString();
  const todaysLogs = logs.filter((log) => log.date === today);

  if (loading) {
    return (
      <div className="page">
        <p className="empty-state">Loading your kawfi history...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h5 style={{ marginBottom: '0px' }}>so... </h5>
      <h2 style={{ marginTop: '0px' }}>what kawfi did u have today? :P</h2>
      <hr />

      <div className="stats-row">
        <StatCard label="Day Streak" value={streak} />
        <StatCard label={`${currentYear} Total`} value={yearlyTotal} />
      </div>

      <h3>Today's Coffee</h3>
      {todaysLogs.length === 0 ? (
        <p className="empty-state">No caffeine yet today! Time for a brew break? ☕</p>
      ) : (
        <div className="log-card">
          <ul className="activity-feed">
            {todaysLogs.map((log) => (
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
      )}
    </div>
  );
}