import { useEffect, useState } from 'react';
import { getLogs } from '../services/storage';
import StatCard from '../components/StatCard';
import { CupIcon, HeartIcon } from '../components/Icons';

function getTodayString() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function formatShortDate(dateStr, withWeekday = false) {
  const d = new Date(`${dateStr}T00:00:00`);
  const md = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  if (withWeekday) {
    return `${d.toLocaleDateString(undefined, { weekday: 'short' })}, ${md}`;
  }
  return d.getFullYear() === new Date().getFullYear() ? md : `${md}, ${d.getFullYear()}`;
}

function daysBetween(fromStr, toStr) {
  const ms = new Date(`${toStr}T00:00:00`) - new Date(`${fromStr}T00:00:00`);
  return Math.max(0, Math.round(ms / 86400000));
}

export default function Home({ onLogUsual }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLogs(await getLogs());
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="page">
        <p className="empty-state">brewing your kawfi history...</p>
      </div>
    );
  }

  const today = getTodayString();
  const currentYear = new Date().getFullYear();
  const todaysLogs = logs.filter((log) => log.date === today);
  const yearlyTotal = logs.filter(
    (log) => new Date(`${log.date}T00:00:00`).getFullYear() === currentYear
  ).length;

  // Most recent log by date (ties keep getLogs() order, newest first)
  const lastLog = logs.reduce(
    (best, log) => (!best || log.date > best.date ? log : best),
    null
  );
  const daysWithout = lastLog ? daysBetween(lastLog.date, today) : null;

  // Most common coffee type, for the "log my usual" chip
  const typeCounts = {};
  for (const log of logs) {
    typeCounts[log.coffeeType] = (typeCounts[log.coffeeType] || 0) + 1;
  }
  const usual = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  const gapHint =
    daysWithout === null ? '' : daysWithout === 0 ? 'fully caffeinated!' : 'miss u, kawfi';

  return (
    <div className="page">
      <h5 style={{ marginBottom: '0px' }}>so... </h5>
      <h2 style={{ marginTop: '0px' }}>what kawfi did u have today? :P</h2>
      <hr />

      <div className="stats-row">
        <StatCard
          icon={<CupIcon />}
          label="days without coffee"
          value={daysWithout ?? '–'}
          hint={gapHint}
        />
        <StatCard icon={<HeartIcon />} label={`${currentYear} total`} value={yearlyTotal} />
      </div>

      <div className="ticket-wrap">
        <section className="ticket" aria-label="Coffee of the day">
          <header className="ticket-head">
            <span className="ticket-title">coffee of the day</span>
            <span className="ticket-date">{formatShortDate(today, true)}</span>
          </header>

          <div className="ticket-body">
            {todaysLogs.length > 0 ? (
              <ul className="ticket-list">
                {todaysLogs.map((log) => (
                  <li key={log.id} className="ticket-item">
                    <span className="ticket-item-type">{log.coffeeType}</span>
                    <span className="ticket-item-shop">{log.shopName}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="ticket-empty">
                <p className="ticket-empty-title">no kawfi yet today !!</p>
                {lastLog && (
                  <p className="ticket-empty-last">
                    u last had {lastLog.coffeeType} at {lastLog.shopName} on{' '}
                    {formatShortDate(lastLog.date)}
                  </p>
                )}
              </div>
            )}
          </div>

          <footer className="ticket-foot">
            {todaysLogs.length > 0
              ? `${todaysLogs.length} ${todaysLogs.length === 1 ? 'cup' : 'cups'} · thank u, come again ♡`
              : 'thank u, come again ♡'}
          </footer>
        </section>
      </div>

      {usual && (
        <button type="button" className="usual-chip" onClick={() => onLogUsual?.(usual)}>
          <CupIcon width={18} height={18} />
          <span className="usual-text">
            log my usual: <strong>{usual}</strong>
          </span>
        </button>
      )}
    </div>
  );
}